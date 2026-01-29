/**
 * ESTIMATION SERVICE
 * 
 * Predicts execution time using:
 * - Historical SOP step metrics (medians, percentiles)
 * - Rule-based adjustments for context
 * - Confidence scoring based on data quality
 * 
 * NO ML - purely statistical + rules
 */

import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../../core/database/database.module';
import { v4 as uuidv4 } from 'uuid';
import {
  EstimationIntent,
  TimeEstimate,
  StepEstimate,
  UncertaintySource,
  EstimationAssumption,
  CreateEstimationIntentDto,
  EstimationResultDto,
  FollowUpQuestion,
  AnswerFollowUpDto,
  JobType,
  JobTypeMetrics,
  StepMetricsRecord,
  CalibrationRecord,
} from './estimation.types';

// ============================================================================
// DEFAULT DURATIONS (fallback when no historical data)
// ============================================================================

const DEFAULT_STEP_DURATIONS: Record<string, { min: number; likely: number; max: number }> = {
  'setup': { min: 15, likely: 25, max: 45 },
  'sound_check': { min: 10, likely: 15, max: 30 },
  'lighting_setup': { min: 15, likely: 25, max: 45 },
  'briefing': { min: 5, likely: 10, max: 20 },
  'recording_qa': { min: 20, likely: 30, max: 50 },
  'recording_podcast': { min: 30, likely: 45, max: 75 },
  'recording_interview': { min: 25, likely: 40, max: 60 },
  'photo_session': { min: 15, likely: 25, max: 45 },
  'backup_transfer': { min: 10, likely: 15, max: 25 },
  'teardown': { min: 10, likely: 15, max: 25 },
  'travel': { min: 30, likely: 45, max: 90 },
  'break': { min: 15, likely: 20, max: 30 },
};

const JOB_TYPE_TEMPLATES: Record<JobType, string[]> = {
  'qa_4k': ['setup', 'sound_check', 'lighting_setup', 'briefing', 'recording_qa', 'photo_session', 'backup_transfer', 'teardown'],
  'podcast': ['setup', 'sound_check', 'briefing', 'recording_podcast', 'backup_transfer', 'teardown'],
  'photo_session': ['setup', 'lighting_setup', 'briefing', 'photo_session', 'backup_transfer', 'teardown'],
  'video_production': ['setup', 'sound_check', 'lighting_setup', 'briefing', 'recording_interview', 'photo_session', 'backup_transfer', 'teardown'],
  'corporate_interview': ['setup', 'sound_check', 'lighting_setup', 'briefing', 'recording_interview', 'backup_transfer', 'teardown'],
  'event_coverage': ['setup', 'sound_check', 'recording_interview', 'photo_session', 'backup_transfer', 'teardown'],
  'custom': ['setup', 'briefing', 'backup_transfer', 'teardown'],
};

// ============================================================================
// MULTIPLIERS
// ============================================================================

const PARTICIPANT_MULTIPLIER = (count: number): number => {
  if (count <= 1) return 1.0;
  if (count <= 3) return 1.0 + (count - 1) * 0.15;  // +15% per extra person
  if (count <= 6) return 1.3 + (count - 3) * 0.10;  // +10% per extra person after 3
  return 1.6 + (count - 6) * 0.05;  // +5% per extra person after 6
};

const LOCATION_MULTIPLIER: Record<string, number> = {
  'studio': 1.0,
  'client_location': 1.15,  // +15% for client location
  'outdoor': 1.25,          // +25% for outdoor
  'tbd': 1.20,              // +20% uncertainty
};

const RUSH_MULTIPLIER = 1.1;  // 10% faster but more variance
const SPLIT_DAY_MULTIPLIER = 1.3;  // 30% more time for split days
const WEEKEND_MULTIPLIER = 1.0;  // No time impact, just cost

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class EstimationService {
  private readonly logger = new Logger(EstimationService.name);
  
  // In-memory cache for job type metrics
  private metricsCache: Map<JobType, JobTypeMetrics> = new Map();
  private metricsCacheTime: number = 0;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
  ) {}

  // ============================================================================
  // MAIN API
  // ============================================================================

  /**
   * Create estimation intent and get initial estimate
   */
  async createIntent(dto: CreateEstimationIntentDto): Promise<EstimationResultDto> {
    const intent: EstimationIntent = {
      id: uuidv4(),
      jobType: dto.jobType,
      templateId: dto.templateId,
      participantCount: dto.participantCount,
      segmentTypes: dto.segmentTypes,
      locationType: dto.locationType,
      travelDistanceKm: dto.travelDistanceKm,
      preferredDate: dto.preferredDate,
      isRush: dto.isRush,
      isSplitDay: dto.isSplitDay,
      isWeekend: dto.isWeekend,
      addOns: dto.addOns || [],
      clientConstraints: dto.clientConstraints || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Store intent (for later answers)
    await this.saveIntent(intent);

    // Calculate estimate
    const timeEstimate = await this.calculateTimeEstimate(intent);
    
    // Generate follow-up questions
    const followUpQuestions = this.generateFollowUpQuestions(intent, timeEstimate);

    return {
      intentId: intent.id,
      timeEstimate,
      followUpQuestions,
      isActionable: timeEstimate.confidence >= 0.6,
      actionableThreshold: 0.6,
    };
  }

  /**
   * Answer a follow-up question and recalculate
   */
  async answerQuestion(intentId: string, dto: AnswerFollowUpDto): Promise<EstimationResultDto> {
    const intent = await this.loadIntent(intentId);
    if (!intent) {
      throw new Error(`Intent ${intentId} not found`);
    }

    // Update intent based on answer
    const updatedIntent = this.applyAnswer(intent, dto);
    await this.saveIntent(updatedIntent);

    // Recalculate
    const timeEstimate = await this.calculateTimeEstimate(updatedIntent);
    const followUpQuestions = this.generateFollowUpQuestions(updatedIntent, timeEstimate);

    return {
      intentId,
      timeEstimate,
      followUpQuestions,
      isActionable: timeEstimate.confidence >= 0.6,
      actionableThreshold: 0.6,
    };
  }

  /**
   * Get current estimate for an intent
   */
  async getEstimate(intentId: string): Promise<TimeEstimate | null> {
    const intent = await this.loadIntent(intentId);
    if (!intent) return null;

    return await this.calculateTimeEstimate(intent);
  }

  /**
   * Get the EstimationIntent by ID
   */
  async getIntent(intentId: string): Promise<EstimationIntent | null> {
    return await this.loadIntent(intentId);
  }

  /**
   * Get full estimation result (estimate + follow-up questions)
   */
  async getEstimationResult(intentId: string): Promise<EstimationResultDto | null> {
    const intent = await this.loadIntent(intentId);
    if (!intent) return null;

    const timeEstimate = await this.calculateTimeEstimate(intent);
    const followUpQuestions = this.generateFollowUpQuestions(intent, timeEstimate);

    return {
      intentId,
      timeEstimate,
      followUpQuestions,
      isActionable: timeEstimate.confidence >= 0.6,
      actionableThreshold: 0.6,
    };
  }

  // ============================================================================
  // ESTIMATION ALGORITHM
  // ============================================================================

  private async calculateTimeEstimate(intent: EstimationIntent): Promise<TimeEstimate> {
    // 1. Get steps for this job type
    const steps = JOB_TYPE_TEMPLATES[intent.jobType] || JOB_TYPE_TEMPLATES.custom;
    
    // 2. Get historical metrics for each step
    const stepEstimates = await this.calculateStepEstimates(steps, intent);
    
    // 3. Apply multipliers
    const multiplier = this.calculateTotalMultiplier(intent);
    
    // 4. Aggregate
    let totalMin = 0;
    let totalLikely = 0;
    let totalMax = 0;
    let totalSampleSize = 0;
    let totalVariance = 0;
    
    for (const step of stepEstimates) {
      totalMin += step.min * multiplier;
      totalLikely += step.likely * multiplier;
      totalMax += step.max * multiplier;
      totalSampleSize += step.sampleSize;
      totalVariance += step.variance;
    }
    
    // Add travel if needed
    if (intent.locationType !== 'studio' && intent.travelDistanceKm) {
      const travelTime = this.estimateTravelTime(intent.travelDistanceKm);
      totalMin += travelTime.min;
      totalLikely += travelTime.likely;
      totalMax += travelTime.max;
    }
    
    // 5. Calculate confidence
    const confidence = this.calculateConfidence(intent, stepEstimates, totalSampleSize);
    
    // 6. Gather uncertainty sources
    const uncertaintySources = this.identifyUncertaintySources(intent, stepEstimates);
    
    // 7. Document assumptions
    const assumptions = this.documentAssumptions(intent);

    return {
      min: Math.round(totalMin),
      likely: Math.round(totalLikely),
      max: Math.round(totalMax),
      confidence,
      breakdown: stepEstimates.map(s => ({
        ...s,
        min: Math.round(s.min * multiplier),
        likely: Math.round(s.likely * multiplier),
        max: Math.round(s.max * multiplier),
      })),
      uncertaintySources,
      assumptions,
    };
  }

  private async calculateStepEstimates(steps: string[], intent: EstimationIntent): Promise<StepEstimate[]> {
    const estimates: StepEstimate[] = [];
    
    // Try to get historical data for this job type
    const metrics = await this.getJobTypeMetrics(intent.jobType);
    
    for (const stepType of steps) {
      // Try historical first, fallback to defaults
      const stepMetrics = await this.getStepMetrics(stepType, intent.jobType);
      
      if (stepMetrics && stepMetrics.sampleSize >= 5) {
        estimates.push({
          stepId: `step-${stepType}`,
          stepName: this.formatStepName(stepType),
          stepType,
          min: stepMetrics.p25,
          likely: stepMetrics.p50,
          max: stepMetrics.p95,
          sampleSize: stepMetrics.sampleSize,
          variance: stepMetrics.variance,
        });
      } else {
        // Use defaults
        const defaults = DEFAULT_STEP_DURATIONS[stepType] || { min: 15, likely: 20, max: 30 };
        estimates.push({
          stepId: `step-${stepType}`,
          stepName: this.formatStepName(stepType),
          stepType,
          min: defaults.min,
          likely: defaults.likely,
          max: defaults.max,
          sampleSize: 0,
          variance: (defaults.max - defaults.min) / 4, // rough estimate
        });
      }
    }
    
    return estimates;
  }

  private calculateTotalMultiplier(intent: EstimationIntent): number {
    let multiplier = 1.0;
    
    // Participant count
    multiplier *= PARTICIPANT_MULTIPLIER(intent.participantCount);
    
    // Location type
    multiplier *= LOCATION_MULTIPLIER[intent.locationType] || 1.0;
    
    // Rush
    if (intent.isRush) {
      multiplier *= RUSH_MULTIPLIER;
    }
    
    // Split day
    if (intent.isSplitDay) {
      multiplier *= SPLIT_DAY_MULTIPLIER;
    }
    
    return multiplier;
  }

  private estimateTravelTime(distanceKm: number): { min: number; likely: number; max: number } {
    // Assume avg 40 km/h in city, round trip
    const baseMinutes = (distanceKm * 2) / 40 * 60;
    return {
      min: Math.round(baseMinutes * 0.7),
      likely: Math.round(baseMinutes),
      max: Math.round(baseMinutes * 1.5),
    };
  }

  private calculateConfidence(
    intent: EstimationIntent,
    steps: StepEstimate[],
    totalSampleSize: number,
  ): number {
    let confidence = 0.5; // Base confidence
    
    // More historical data = more confidence
    if (totalSampleSize >= 50) confidence += 0.2;
    else if (totalSampleSize >= 20) confidence += 0.15;
    else if (totalSampleSize >= 10) confidence += 0.1;
    else if (totalSampleSize >= 5) confidence += 0.05;
    
    // Known location = more confidence
    if (intent.locationType !== 'tbd') confidence += 0.1;
    
    // Fewer participants = more predictable
    if (intent.participantCount <= 3) confidence += 0.05;
    
    // Standard job type = more confidence
    if (intent.jobType !== 'custom') confidence += 0.1;
    
    // High variance in steps = less confidence
    const avgVariance = steps.reduce((sum, s) => sum + s.variance, 0) / steps.length;
    if (avgVariance > 20) confidence -= 0.15;
    else if (avgVariance > 10) confidence -= 0.1;
    
    // Clamp to 0-1
    return Math.max(0.1, Math.min(0.95, confidence));
  }

  private identifyUncertaintySources(
    intent: EstimationIntent,
    steps: StepEstimate[],
  ): UncertaintySource[] {
    const sources: UncertaintySource[] = [];
    
    // Location unknown
    if (intent.locationType === 'tbd') {
      sources.push({
        source: 'location_unknown',
        description: 'Lokacja nie została określona',
        impact: 'high',
        canResolve: true,
        resolutionQuestion: 'Czy nagranie odbędzie się w studio, u klienta, czy w plenerze?',
      });
    }
    
    // No travel distance for non-studio
    if (intent.locationType !== 'studio' && !intent.travelDistanceKm) {
      sources.push({
        source: 'travel_distance_unknown',
        description: 'Nieznana odległość dojazdu',
        impact: 'medium',
        canResolve: true,
        resolutionQuestion: 'Jaki jest adres lokacji?',
      });
    }
    
    // Low sample size for steps
    const lowDataSteps = steps.filter(s => s.sampleSize < 5);
    if (lowDataSteps.length > 0) {
      sources.push({
        source: 'limited_historical_data',
        description: `Mało danych historycznych dla ${lowDataSteps.length} kroków`,
        impact: 'medium',
        canResolve: false,
      });
    }
    
    // High variance steps
    const highVarianceSteps = steps.filter(s => s.variance > 15);
    if (highVarianceSteps.length > 0) {
      sources.push({
        source: 'high_variance_steps',
        description: `Duża zmienność czasu w ${highVarianceSteps.length} krokach`,
        impact: 'medium',
        canResolve: false,
      });
    }
    
    // Many participants
    if (intent.participantCount > 5) {
      sources.push({
        source: 'many_participants',
        description: `${intent.participantCount} uczestników zwiększa nieprzewidywalność`,
        impact: 'medium',
        canResolve: false,
      });
    }
    
    return sources;
  }

  private documentAssumptions(intent: EstimationIntent): EstimationAssumption[] {
    const assumptions: EstimationAssumption[] = [];
    
    assumptions.push({
      key: 'participants',
      value: String(intent.participantCount),
      description: `${intent.participantCount} uczestników nagrania`,
      affectsTime: true,
      affectsCost: true,
    });
    
    assumptions.push({
      key: 'location',
      value: intent.locationType,
      description: intent.locationType === 'studio' 
        ? 'Nagranie w studio HITRO' 
        : intent.locationType === 'client_location'
          ? 'Nagranie w lokacji klienta'
          : intent.locationType === 'outdoor'
            ? 'Nagranie w plenerze'
            : 'Lokacja do ustalenia',
      affectsTime: true,
      affectsCost: true,
    });
    
    if (intent.isRush) {
      assumptions.push({
        key: 'rush',
        value: 'true',
        description: 'Projekt z priorytetem RUSH',
        affectsTime: false,
        affectsCost: true,
      });
    }
    
    if (intent.isSplitDay) {
      assumptions.push({
        key: 'split_day',
        value: 'true',
        description: 'Nagranie podzielone na kilka sesji/lokacji',
        affectsTime: true,
        affectsCost: true,
      });
    }
    
    return assumptions;
  }

  // ============================================================================
  // FOLLOW-UP QUESTIONS
  // ============================================================================

  private generateFollowUpQuestions(
    intent: EstimationIntent,
    estimate: TimeEstimate,
  ): FollowUpQuestion[] {
    const questions: FollowUpQuestion[] = [];
    
    // Sort uncertainty sources by impact
    const highImpactSources = estimate.uncertaintySources
      .filter(s => s.canResolve)
      .sort((a, b) => {
        const impactOrder = { high: 3, medium: 2, low: 1 };
        return impactOrder[b.impact] - impactOrder[a.impact];
      });
    
    // Generate questions for top 3 resolvable sources
    for (const source of highImpactSources.slice(0, 3)) {
      if (source.source === 'location_unknown') {
        questions.push({
          id: uuidv4(),
          questionKey: 'location_type',
          questionText: {
            pl: 'Gdzie odbędzie się nagranie?',
            en: 'Where will the recording take place?',
          },
          answerType: 'single_choice',
          options: [
            { value: 'studio', label: { pl: 'Studio HITRO', en: 'HITRO Studio' } },
            { value: 'client_location', label: { pl: 'Lokacja klienta', en: 'Client location' } },
            { value: 'outdoor', label: { pl: 'Plener', en: 'Outdoor' } },
          ],
          impactScore: 85,
          affectsField: 'locationType',
        });
      }
      
      if (source.source === 'travel_distance_unknown') {
        questions.push({
          id: uuidv4(),
          questionKey: 'travel_distance',
          questionText: {
            pl: 'Jaka jest odległość do lokacji (km od centrum Warszawy)?',
            en: 'What is the distance to the location (km from Warsaw center)?',
          },
          answerType: 'number',
          impactScore: 60,
          affectsField: 'travelDistanceKm',
        });
      }
    }
    
    // Add delivery scope question if shorts not specified
    if (!intent.addOns.some(a => a.includes('shorts'))) {
      questions.push({
        id: uuidv4(),
        questionKey: 'delivery_scope',
        questionText: {
          pl: 'Czy potrzebujesz krótkich wideo (shorts) do social media?',
          en: 'Do you need short videos (shorts) for social media?',
        },
        answerType: 'single_choice',
        options: [
          { value: 'none', label: { pl: 'Nie, tylko główny materiał', en: 'No, just main content' } },
          { value: 'shorts_pack_10', label: { pl: 'Tak, pakiet 10 shorts', en: 'Yes, 10 shorts pack' } },
          { value: 'shorts_pack_30', label: { pl: 'Tak, pakiet 30 shorts', en: 'Yes, 30 shorts pack' } },
        ],
        impactScore: 45,
        affectsField: 'addOns',
      });
    }
    
    // Sort by impact and return top 3
    return questions.sort((a, b) => b.impactScore - a.impactScore).slice(0, 3);
  }

  private applyAnswer(intent: EstimationIntent, dto: AnswerFollowUpDto): EstimationIntent {
    // Find which field this question affects (simplified - in real impl, store question metadata)
    const updated = { ...intent, updatedAt: new Date().toISOString() };
    
    // Apply based on common patterns
    if (typeof dto.answer === 'string') {
      if (['studio', 'client_location', 'outdoor', 'tbd'].includes(dto.answer)) {
        updated.locationType = dto.answer as any;
      } else if (dto.answer.includes('shorts_pack')) {
        updated.addOns = [...updated.addOns, dto.answer];
      }
    } else if (typeof dto.answer === 'number') {
      updated.travelDistanceKm = dto.answer;
    }
    
    return updated;
  }

  // ============================================================================
  // HISTORICAL DATA ACCESS
  // ============================================================================

  private async getJobTypeMetrics(jobType: JobType): Promise<JobTypeMetrics | null> {
    // Check cache
    if (this.metricsCache.has(jobType) && Date.now() - this.metricsCacheTime < this.CACHE_TTL) {
      return this.metricsCache.get(jobType)!;
    }
    
    try {
      const { data, error } = await this.supabase
        .from('job_type_metrics')
        .select('*')
        .eq('job_type', jobType)
        .single();
      
      if (error || !data) return null;
      
      const metrics: JobTypeMetrics = {
        jobType: data.job_type,
        sampleSize: data.sample_size,
        durationP50: data.duration_p50,
        durationP80: data.duration_p80,
        durationP95: data.duration_p95,
        standardDeviation: data.standard_deviation,
        coefficientOfVariation: data.coefficient_of_variation,
        onTimeRate: data.on_time_rate,
        blockerRate: data.blocker_rate,
        avgRevisions: data.avg_revisions,
        calculatedAt: data.calculated_at,
      };
      
      this.metricsCache.set(jobType, metrics);
      this.metricsCacheTime = Date.now();
      
      return metrics;
    } catch (e) {
      this.logger.warn(`Failed to get job type metrics: ${e}`);
      return null;
    }
  }

  private async getStepMetrics(
    stepType: string,
    jobType: JobType,
  ): Promise<{ p25: number; p50: number; p95: number; sampleSize: number; variance: number } | null> {
    try {
      const { data, error } = await this.supabase
        .from('sop_step_metrics')
        .select('actual_duration_minutes')
        .eq('step_type', stepType)
        .eq('job_type', jobType)
        .order('completed_at', { ascending: false })
        .limit(100);
      
      if (error || !data || data.length < 5) return null;
      
      const durations = data.map(d => d.actual_duration_minutes).sort((a, b) => a - b);
      const n = durations.length;
      
      const p25 = durations[Math.floor(n * 0.25)];
      const p50 = durations[Math.floor(n * 0.5)];
      const p95 = durations[Math.floor(n * 0.95)];
      
      const mean = durations.reduce((a, b) => a + b, 0) / n;
      const variance = durations.reduce((sum, d) => sum + Math.pow(d - mean, 2), 0) / n;
      
      return { p25, p50, p95, sampleSize: n, variance };
    } catch (e) {
      return null;
    }
  }

  // ============================================================================
  // STORAGE (in-memory for MVP, DB in production)
  // ============================================================================

  private intentsCache: Map<string, EstimationIntent> = new Map();

  private async saveIntent(intent: EstimationIntent): Promise<void> {
    this.intentsCache.set(intent.id, intent);
    
    // Also persist to DB
    try {
      await this.supabase.from('estimation_intents').upsert({
        id: intent.id,
        job_type: intent.jobType,
        template_id: intent.templateId,
        participant_count: intent.participantCount,
        segment_types: intent.segmentTypes,
        location_type: intent.locationType,
        travel_distance_km: intent.travelDistanceKm,
        preferred_date: intent.preferredDate,
        is_rush: intent.isRush,
        is_split_day: intent.isSplitDay,
        is_weekend: intent.isWeekend,
        add_ons: intent.addOns,
        client_constraints: intent.clientConstraints,
        created_at: intent.createdAt,
        updated_at: intent.updatedAt,
      });
    } catch (e) {
      this.logger.warn(`Failed to persist intent: ${e}`);
    }
  }

  private async loadIntent(id: string): Promise<EstimationIntent | null> {
    // Try cache first
    if (this.intentsCache.has(id)) {
      return this.intentsCache.get(id)!;
    }
    
    // Try DB
    try {
      const { data, error } = await this.supabase
        .from('estimation_intents')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error || !data) return null;
      
      const intent: EstimationIntent = {
        id: data.id,
        jobType: data.job_type,
        templateId: data.template_id,
        participantCount: data.participant_count,
        segmentTypes: data.segment_types,
        locationType: data.location_type,
        travelDistanceKm: data.travel_distance_km,
        preferredDate: data.preferred_date,
        isRush: data.is_rush,
        isSplitDay: data.is_split_day,
        isWeekend: data.is_weekend,
        addOns: data.add_ons || [],
        clientConstraints: data.client_constraints || [],
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      };
      
      this.intentsCache.set(id, intent);
      return intent;
    } catch (e) {
      return null;
    }
  }

  // ============================================================================
  // CALIBRATION
  // ============================================================================

  /**
   * Record actual outcome for calibration
   */
  async recordCalibration(
    intentId: string,
    runId: string,
    actualDuration: number,
    actualBlockers: number,
    actualRevisions: number,
  ): Promise<void> {
    const intent = await this.loadIntent(intentId);
    if (!intent) {
      this.logger.warn(`Cannot calibrate: intent ${intentId} not found`);
      return;
    }
    
    const estimate = await this.calculateTimeEstimate(intent);
    
    const calibration: CalibrationRecord = {
      id: uuidv4(),
      intentId,
      runId,
      estimatedMin: estimate.min,
      estimatedLikely: estimate.likely,
      estimatedMax: estimate.max,
      estimatedConfidence: estimate.confidence,
      actualDuration,
      actualBlockers,
      actualRevisions,
      absoluteError: Math.abs(actualDuration - estimate.likely),
      percentageError: Math.abs(actualDuration - estimate.likely) / actualDuration,
      wasWithinRange: actualDuration >= estimate.min && actualDuration <= estimate.max,
      jobType: intent.jobType,
      participantCount: intent.participantCount,
      createdAt: new Date().toISOString(),
    };
    
    try {
      await this.supabase.from('estimation_calibrations').insert({
        id: calibration.id,
        intent_id: calibration.intentId,
        run_id: calibration.runId,
        estimated_min: calibration.estimatedMin,
        estimated_likely: calibration.estimatedLikely,
        estimated_max: calibration.estimatedMax,
        estimated_confidence: calibration.estimatedConfidence,
        actual_duration: calibration.actualDuration,
        actual_blockers: calibration.actualBlockers,
        actual_revisions: calibration.actualRevisions,
        absolute_error: calibration.absoluteError,
        percentage_error: calibration.percentageError,
        was_within_range: calibration.wasWithinRange,
        job_type: calibration.jobType,
        participant_count: calibration.participantCount,
        created_at: calibration.createdAt,
      });
      
      this.logger.log(`Calibration recorded: ${calibration.wasWithinRange ? 'IN RANGE' : 'OUT OF RANGE'}, error: ${Math.round(calibration.percentageError * 100)}%`);
    } catch (e) {
      this.logger.error(`Failed to record calibration: ${e}`);
    }
  }

  // ============================================================================
  // HELPERS
  // ============================================================================

  private formatStepName(stepType: string): string {
    const names: Record<string, string> = {
      'setup': 'Przygotowanie sprzętu',
      'sound_check': 'Sprawdzenie dźwięku',
      'lighting_setup': 'Ustawienie świateł',
      'briefing': 'Briefing z uczestnikami',
      'recording_qa': 'Nagranie Q&A',
      'recording_podcast': 'Nagranie podcastu',
      'recording_interview': 'Nagranie wywiadu',
      'photo_session': 'Sesja zdjęciowa',
      'backup_transfer': 'Backup materiałów',
      'teardown': 'Pakowanie sprzętu',
      'travel': 'Dojazd',
      'break': 'Przerwa',
    };
    return names[stepType] || stepType;
  }
}
