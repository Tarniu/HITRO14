/**
 * DAY PLAN SERVICE
 * 
 * Auto Day Plan Generator with przestawki, coverage, crew scaling,
 * and non-linear complexity calculations.
 * 
 * MVP: Rules-based heuristics + SOP Brain metrics
 * NO ML - purely statistical + explainable rules
 */

import { Injectable, Logger, NotFoundException, BadRequestException, Optional, OnModuleInit } from '@nestjs/common';
import { ModuleRef } from '@nestjs/core';
import { DayPlanPresetsService } from './dayplan.presets.service';
import { v4 as uuid } from 'uuid';
import {
  DayPlan,
  DayPlanStatus,
  SceneBlock,
  SceneType,
  CoverageLevel,
  Setup,
  Przestawka,
  PrzestawkaType,
  TimelineBlock,
  TimelineBlockType,
  ComplexityProfile,
  CrewModel,
  CrewMember,
  CrewRole,
  GearModel,
  GearItem,
  CostDriver,
  CostDriverType,
  CostEstimate,
  DayPlanAssumption,
  DayPlanRisk,
  TimeRange,
  GenerateDayPlanDto,
  DayPlanSmartQuestion,
  DayPlanOptionsResponse,
  DayPlanOption,
  ComparisonMatrix,
  DayPlanEvent,
  DayPlanEventType,
  DayPlanHeuristics,
  ParticipantRole,
  LightingConfig,
  AudioConfig,
} from './dayplan.types';

// ============================================================================
// DEFAULT HEURISTICS (configurable)
// ============================================================================

const DEFAULT_HEURISTICS: DayPlanHeuristics = {
  przestawka: {
    minor: { min: 5, likely: 10, max: 15 },
    standard: { min: 15, likely: 25, max: 40 },
    major: { min: 30, likely: 45, max: 70 },
    locationChange: { min: 45, likely: 60, max: 90 },
  },
  
  coordinationOverhead: {
    upTo10: 1.0,
    upTo20: 1.15,
    upTo35: 1.35,
    upTo50: 1.60,
    over50: 2.0,
  },
  
  cameraCoverage: {
    PODCAST: { budget: 1, standard: 2, premium: 3 },
    INTERVIEW: { budget: 1, standard: 2, premium: 3 },
    SOLO_QA: { budget: 1, standard: 2, premium: 2 },
    PANEL: { budget: 2, standard: 3, premium: 4 },
    BROLL: { budget: 1, standard: 1, premium: 2 },
    PRODUCT_DEMO: { budget: 1, standard: 2, premium: 3 },
    TESTIMONIAL: { budget: 1, standard: 2, premium: 2 },
    TALKING_HEAD: { budget: 1, standard: 1, premium: 2 },
    SOCIAL_CONTENT: { budget: 1, standard: 2, premium: 3 },
    PHOTO_SESSION: { budget: 1, standard: 1, premium: 2 },
    CUSTOM: { budget: 1, standard: 2, premium: 3 },
  },
  
  setupCounts: {
    PODCAST: { static: 1, dynamic: 2 },
    INTERVIEW: { static: 1, dynamic: 3 },
    SOLO_QA: { static: 1, dynamic: 1 },
    PANEL: { static: 1, dynamic: 2 },
    BROLL: { static: 2, dynamic: 4 },
    PRODUCT_DEMO: { static: 2, dynamic: 4 },
    TESTIMONIAL: { static: 1, dynamic: 2 },
    TALKING_HEAD: { static: 1, dynamic: 1 },
    SOCIAL_CONTENT: { static: 2, dynamic: 4 },
    PHOTO_SESSION: { static: 2, dynamic: 5 },
    CUSTOM: { static: 1, dynamic: 2 },
  },
  
  buffers: {
    callBriefing: { min: 15, likely: 25, max: 40 },
    breakFrequencyMinutes: 120,
    breakDuration: { min: 10, likely: 15, max: 20 },
    lunchDuration: { min: 30, likely: 45, max: 60 },
    safetyBuffer: { min: 15, likely: 30, max: 45 },
    teardown: { min: 15, likely: 25, max: 40 },
  },
};

// ============================================================================
// SCENE TYPE DEFAULTS
// ============================================================================

const SCENE_TYPE_DEFAULTS: Record<SceneType, {
  recordingDuration: TimeRange;
  setupDuration: TimeRange;
  participantsOnCamera: number;
  lightingType: LightingConfig['type'];
  audioType: AudioConfig['type'];
}> = {
  PODCAST: {
    recordingDuration: { min: 30, likely: 45, max: 75 },
    setupDuration: { min: 20, likely: 30, max: 45 },
    participantsOnCamera: 2,
    lightingType: 'standard',
    audioType: 'lavs',
  },
  INTERVIEW: {
    recordingDuration: { min: 20, likely: 35, max: 50 },
    setupDuration: { min: 25, likely: 35, max: 50 },
    participantsOnCamera: 2,
    lightingType: 'standard',
    audioType: 'lavs',
  },
  SOLO_QA: {
    recordingDuration: { min: 15, likely: 25, max: 40 },
    setupDuration: { min: 15, likely: 20, max: 30 },
    participantsOnCamera: 1,
    lightingType: 'standard',
    audioType: 'lavs',
  },
  PANEL: {
    recordingDuration: { min: 45, likely: 60, max: 90 },
    setupDuration: { min: 35, likely: 50, max: 70 },
    participantsOnCamera: 4,
    lightingType: 'complex',
    audioType: 'multichannel',
  },
  BROLL: {
    recordingDuration: { min: 20, likely: 30, max: 50 },
    setupDuration: { min: 10, likely: 15, max: 25 },
    participantsOnCamera: 0,
    lightingType: 'natural',
    audioType: 'boom_only',
  },
  PRODUCT_DEMO: {
    recordingDuration: { min: 15, likely: 25, max: 40 },
    setupDuration: { min: 25, likely: 40, max: 60 },
    participantsOnCamera: 1,
    lightingType: 'complex',
    audioType: 'lavs',
  },
  TESTIMONIAL: {
    recordingDuration: { min: 10, likely: 20, max: 35 },
    setupDuration: { min: 15, likely: 25, max: 35 },
    participantsOnCamera: 1,
    lightingType: 'standard',
    audioType: 'lavs',
  },
  TALKING_HEAD: {
    recordingDuration: { min: 10, likely: 20, max: 30 },
    setupDuration: { min: 15, likely: 20, max: 30 },
    participantsOnCamera: 1,
    lightingType: 'standard',
    audioType: 'lavs',
  },
  SOCIAL_CONTENT: {
    recordingDuration: { min: 30, likely: 60, max: 120 },
    setupDuration: { min: 15, likely: 25, max: 40 },
    participantsOnCamera: 2,
    lightingType: 'basic',
    audioType: 'mixed',
  },
  PHOTO_SESSION: {
    recordingDuration: { min: 20, likely: 40, max: 60 },
    setupDuration: { min: 20, likely: 30, max: 45 },
    participantsOnCamera: 1,
    lightingType: 'complex',
    audioType: 'boom_only',
  },
  CUSTOM: {
    recordingDuration: { min: 20, likely: 30, max: 50 },
    setupDuration: { min: 20, likely: 30, max: 45 },
    participantsOnCamera: 2,
    lightingType: 'standard',
    audioType: 'lavs',
  },
};

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class DayPlanService implements OnModuleInit {
  constructor(private moduleRef: ModuleRef) {
    // Support tests that pass a mock presets service directly as the constructor parameter
    // (tests create `new DayPlanService(mockPresetSvc)` for convenience). If so, treat
    // this.moduleRef as the presets service itself.
    try {
      if (moduleRef && (moduleRef as any).getPresetByKey && typeof (moduleRef as any).getPresetByKey === 'function') {
        this.presetsService = (moduleRef as any) as DayPlanPresetsService;
      }
    } catch (e) {
      // ignore
    }
  }

  async onModuleInit() {
    try {
      this.presetsService = this.moduleRef.get(DayPlanPresetsService, { strict: false });
    } catch (e) {
      // Not available in some test contexts, that's fine
      this.presetsService = undefined;
    }
  }

  private readonly logger = new Logger(DayPlanService.name);
  
  // Optional presets service (resolved at runtime)
  private presetsService?: DayPlanPresetsService;

  // In-memory storage (replace with DB in production)
  private dayPlans = new Map<string, DayPlan>();
  private events: DayPlanEvent[] = [];
  private sessions = new Map<string, { dto: GenerateDayPlanDto; options: DayPlan[] }>();
  
  private heuristics: DayPlanHeuristics = DEFAULT_HEURISTICS;

  // ============================================================================
  // MAIN API: Generate Day Plan Options
  // ============================================================================

  /**
   * Generate A/B/C day plan options
   */
  async generateOptions(dto: GenerateDayPlanDto): Promise<DayPlanOptionsResponse> {
    const sessionId = uuid();
    const correlationId = uuid();
    
    this.emitEvent(sessionId, 'dayplan_generation_started', 'system', { dto });

    // If a preset was applied and we have a presetKey, try to fetch and merge defaults
    let effectiveDto = { ...dto } as GenerateDayPlanDto;
    if (dto.presetApplied && dto.presetKey && this.presetsService && typeof this.presetsService.getPresetByKey === 'function') {
      try {
        const preset = await this.presetsService.getPresetByKey(dto.presetKey);
        if (preset && preset.default_values) {
          const def = preset.default_values;
          if (def.coveragePreference) effectiveDto.coveragePreference = def.coveragePreference;
          if (!effectiveDto.estimatedPeopleOnSet && def.estimatedPeopleOnSet) effectiveDto.estimatedPeopleOnSet = def.estimatedPeopleOnSet;
          if (!effectiveDto.preferredCameraCount && def.preferredCameraCount) effectiveDto.preferredCameraCount = def.preferredCameraCount;
        }
      } catch (e) {
        this.logger.warn('Failed to load preset during generation', e);
      }
    }

    // Generate smart questions if needed
    const smartQuestions = this.generateSmartQuestions(effectiveDto);

    // Build prefilled answers from effectiveDto for known question ids
    const prefilledAnswers: Record<string, string> = {};
    smartQuestions.forEach(q => {
      if (q.id === 'coverage_preference' && effectiveDto.coveragePreference) {
        prefilledAnswers[q.id] = effectiveDto.coveragePreference;
      }
      if (q.id === 'people_on_set' && effectiveDto.estimatedPeopleOnSet) {
        const people = effectiveDto.estimatedPeopleOnSet;
        let bucket = '10';
        if (people <= 5) bucket = '5';
        else if (people <= 10) bucket = '10';
        else if (people <= 20) bucket = '20';
        else if (people <= 35) bucket = '35';
        else bucket = '50';
        prefilledAnswers[q.id] = bucket;
      }
      if (q.id === 'different_looks' && (effectiveDto as any).different_looks) {
        prefilledAnswers[q.id] = (effectiveDto as any).different_looks;
      }

      // Map preferred camera count to camera_count question if present
      if (q.id === 'camera_count' && typeof effectiveDto.preferredCameraCount === 'number') {
        prefilledAnswers[q.id] = String(effectiveDto.preferredCameraCount);
      }
    });

    // Even if smartQuestions are suppressed for small presets, still prefill known answers
    // (e.g., preferredCameraCount should map to camera_count for UI prefill)
    if (typeof effectiveDto.preferredCameraCount === 'number' && !prefilledAnswers['camera_count']) {
      prefilledAnswers['camera_count'] = String(effectiveDto.preferredCameraCount);
    }

    // Generate 3 variants using the effective DTO
    const optionA = await this.generateVariant(effectiveDto, 'A', 'budget');
    const optionB = await this.generateVariant(effectiveDto, 'B', 'balanced');
    const optionC = await this.generateVariant(effectiveDto, 'C', 'premium');
    
    // Store for later selection
    this.sessions.set(sessionId, { dto, options: [optionA.dayPlan, optionB.dayPlan, optionC.dayPlan] });
    
    // Build comparison matrix
    const comparisonMatrix = this.buildComparisonMatrix([optionA, optionB, optionC]);
    
    this.emitEvent(sessionId, 'dayplan_generated', 'system', {
      variantCount: 3,
      recommendedVariant: 'B',
    });
    
    return {
      sessionId,
      options: [optionA, optionB, optionC],
      smartQuestions: smartQuestions.length > 0 ? smartQuestions : undefined,
      prefilledAnswers: Object.keys(prefilledAnswers).length > 0 ? prefilledAnswers : undefined,
      comparisonMatrix,
    };
  }

  /**
   * Apply smart question answers for an existing session and regenerate options
   */
  async answerSmartQuestions(sessionId: string, answers: Record<string, string>) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new NotFoundException('Session not found');
    }

    const baseDto = { ...session.dto } as GenerateDayPlanDto & { [k: string]: any };

    // Map known answers into DTO fields
    if (answers['coverage_preference']) {
      baseDto.coveragePreference = answers['coverage_preference'] as any;
    }
    if (answers['people_on_set']) {
      const bucket = answers['people_on_set'];
      let val = 10;
      if (bucket === '5') val = 5;
      else if (bucket === '10') val = 10;
      else if (bucket === '20') val = 20;
      else if (bucket === '35') val = 35;
      else if (bucket === '50') val = 50;
      baseDto.estimatedPeopleOnSet = val;
    }
    if (answers['different_looks']) {
      (baseDto as any).different_looks = answers['different_looks'];
    }

    if (answers['camera_count']) {
      baseDto.preferredCameraCount = parseInt(answers['camera_count'], 10);
    }

    // Re-generate with merged DTO
    return this.generateOptions(baseDto as GenerateDayPlanDto);
  }

  /**
   * Generate a single variant
   */
  private async generateVariant(
    dto: GenerateDayPlanDto,
    variant: 'A' | 'B' | 'C',
    profile: 'budget' | 'balanced' | 'premium',
  ): Promise<DayPlanOption> {
    const dayPlanId = uuid();
    
    // Determine coverage level
    const coverageLevel: CoverageLevel = 
      profile === 'budget' ? 'basic' :
      profile === 'balanced' ? 'standard' : 'premium';
    
    // Generate scene blocks
    const sceneBlocks = this.generateSceneBlocks(dto, coverageLevel, profile);
    
    // Compute setups and przestawki
    const { setups, przestawki } = this.computeSetupsAndPrzestawki(sceneBlocks, coverageLevel, profile);
    
    // Update scene blocks with setups
    sceneBlocks.forEach((block, index) => {
      block.setups = setups.filter(s => s.sceneBlockId === block.id);
    });
    
    // Compute complexity
    const complexityProfile = this.computeComplexityProfile(
      sceneBlocks,
      setups,
      przestawki,
      dto.estimatedPeopleOnSet || this.estimatePeopleOnSet(dto.participants),
    );
    
    // Emit event
    this.emitEvent(dayPlanId, 'przestawka_count_estimated', 'system', {
      variant,
      przestawkaCount: przestawki.length,
      setupCount: setups.length,
    });
    
    // Compute crew model
    const crewModel = this.computeCrewModel(sceneBlocks, setups, coverageLevel);
    
    this.emitEvent(dayPlanId, 'crew_model_recommended', 'system', {
      variant,
      crewCount: crewModel.totalCrewCount,
    });
    
    // Compute gear model
    const gearModel = this.computeGearModel(sceneBlocks, setups, coverageLevel);
    
    // Generate timeline
    const timeline = this.generateTimeline(
      dto,
      sceneBlocks,
      setups,
      przestawki,
      complexityProfile,
    );
    
    // Compute total duration
    const totalDuration = this.computeTotalDuration(timeline, complexityProfile);
    
    // Compute cost drivers
    const costDrivers = this.computeCostDrivers(
      sceneBlocks,
      setups,
      przestawki,
      crewModel,
      gearModel,
      totalDuration,
      profile,
      dto,
    );
    
    // Estimate cost
    const estimatedCost = this.estimateCost(crewModel, gearModel, totalDuration, costDrivers);
    
    // Generate assumptions
    const assumptions = this.generateAssumptions(dto, sceneBlocks, coverageLevel);
    
    // Generate risks
    const risks = this.generateRisks(complexityProfile, totalDuration, dto);
    
    // Build day plan
    const dayPlan: DayPlan = {
      id: dayPlanId,
      projectId: dto.projectId,
      quoteId: dto.quoteId,
      
      date: dto.date,
      timezone: 'Europe/Warsaw',
      callTime: dto.callTime || '08:00',
      wrapTime: this.computeWrapTime(dto.callTime || '08:00', totalDuration.likely),
      
      locationName: dto.locationName || 'TBD',
      locationType: dto.locationType || 'tbd',
      
      sceneBlocks,
      timeline,
      complexityProfile,
      crewModel,
      gearModel,
      
      totalDuration,
      confidence: this.computeConfidence(complexityProfile, assumptions),
      
      costDrivers,
      estimatedCost,
      
      assumptions,
      risks,
      
      variant,
      variantLabel: this.getVariantLabel(variant),
      variantDescription: this.getVariantDescription(variant, profile),
      
      status: 'generated',
      
      createdBy: 'system',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    // Determine highlights and tradeoffs
    const { highlights, tradeoffs } = this.getVariantHighlightsAndTradeoffs(variant, profile, dayPlan);
    
    return {
      variant,
      label: this.getVariantLabel(variant),
      labelPl: this.getVariantLabelPl(variant),
      description: this.getVariantDescription(variant, profile),
      descriptionPl: this.getVariantDescriptionPl(variant, profile),
      dayPlan,
      isRecommended: variant === 'B',
      highlights,
      tradeoffs,
    };
  }

  // ============================================================================
  // CORE LOGIC: Setups & Przestawki
  // ============================================================================

  /**
   * Compute setups and przestawki based on scene blocks and coverage
   */
  private computeSetupsAndPrzestawki(
    sceneBlocks: SceneBlock[],
    coverageLevel: CoverageLevel,
    profile: 'budget' | 'balanced' | 'premium',
  ): { setups: Setup[]; przestawki: Przestawka[] } {
    const setups: Setup[] = [];
    const przestawki: Przestawka[] = [];
    
    for (const block of sceneBlocks) {
      const sceneDefaults = SCENE_TYPE_DEFAULTS[block.type];
      const coverageConfig = this.heuristics.cameraCoverage[block.type];
      const setupConfig = this.heuristics.setupCounts[block.type];
      
      // Determine camera count based on coverage
      const cameraCount = 
        coverageLevel === 'basic' ? coverageConfig.budget :
        coverageLevel === 'standard' ? coverageConfig.standard :
        coverageLevel === 'premium' ? coverageConfig.premium :
        coverageConfig.premium + 1;
      
      // Determine setup count
      const isStatic = profile === 'budget';
      const baseSetupCount = isStatic ? setupConfig.static : setupConfig.dynamic;
      
      // More cameras = fewer setups needed (coverage efficiency)
      const cameraEfficiency = Math.max(1, Math.ceil(baseSetupCount / Math.sqrt(cameraCount)));
      const setupCount = Math.max(1, cameraEfficiency);
      
      // Generate setups for this scene
      const sceneSetups: Setup[] = [];
      for (let i = 0; i < setupCount; i++) {
        const setupId = uuid();
        const setup: Setup = {
          id: setupId,
          sceneBlockId: block.id,
          orderIndex: i,
          
          name: `Setup ${i + 1}: ${block.title}`,
          description: this.getSetupDescription(block.type, i, setupCount),
          
          cameraCount,
          cameraAngles: this.getCameraAngles(cameraCount),
          lightingConfig: {
            type: sceneDefaults.lightingType,
            keyLightCount: Math.ceil(cameraCount * 0.5) + 1,
            fillLightCount: Math.ceil(cameraCount * 0.3),
            practicalLights: coverageLevel === 'premium' || coverageLevel === 'cinematic',
          },
          audioConfig: {
            type: sceneDefaults.audioType,
            micCount: Math.max(block.totalPeopleOnSet, 2),
            requiresSoundOperator: sceneDefaults.audioType !== 'boom_only',
          },
          
          setupDuration: this.applyOverhead(
            sceneDefaults.setupDuration,
            block.totalPeopleOnSet,
          ),
          recordingDuration: this.divideTimeRange(
            sceneDefaults.recordingDuration,
            setupCount,
          ),
        };
        
        sceneSetups.push(setup);
      }
      
      // Generate przestawki between setups within the same scene
      for (let i = 0; i < sceneSetups.length - 1; i++) {
        const fromSetup = sceneSetups[i];
        const toSetup = sceneSetups[i + 1];
        
        const przestawkaType = this.determinePrzestawkaType(fromSetup, toSetup);
        const przestawkaKey = przestawkaType.toLowerCase().replace('_', '') as 'minor' | 'standard' | 'major' | 'locationChange';
        const baseDuration = this.heuristics.przestawka[przestawkaKey];
        
        const przestawka: Przestawka = {
          id: uuid(),
          fromSetupId: fromSetup.id,
          toSetupId: toSetup.id,
          
          type: przestawkaType,
          description: this.getPrzestawkaDescription(przestawkaType),
          
          cameraReposition: true,
          lightingChange: przestawkaType !== 'MINOR',
          audioChange: przestawkaType === 'MAJOR' || przestawkaType === 'LOCATION_CHANGE',
          locationChange: przestawkaType === 'LOCATION_CHANGE',
          
          duration: this.applyGearComplexity(baseDuration, cameraCount),
          
          gearComplexityMultiplier: 1 + (cameraCount - 1) * 0.15,
          peopleOverheadMultiplier: this.computeOverheadFactor(block.totalPeopleOnSet),
        };
        
        fromSetup.przestawkaToNext = przestawka;
        przestawki.push(przestawka);
      }
      
      setups.push(...sceneSetups);
    }
    
    // Add przestawki between scene blocks
    for (let i = 0; i < sceneBlocks.length - 1; i++) {
      const fromBlock = sceneBlocks[i];
      const toBlock = sceneBlocks[i + 1];
      
      const lastSetup = setups.find(s => s.sceneBlockId === fromBlock.id && s.orderIndex === fromBlock.setups?.length - 1) 
        || setups.filter(s => s.sceneBlockId === fromBlock.id).pop();
      const firstSetup = setups.find(s => s.sceneBlockId === toBlock.id && s.orderIndex === 0);
      
      if (lastSetup && firstSetup) {
        const przestawkaType: PrzestawkaType = 'STANDARD'; // Between scenes is at least standard
        const baseDuration = this.heuristics.przestawka.standard;
        
        const przestawka: Przestawka = {
          id: uuid(),
          fromSetupId: lastSetup.id,
          toSetupId: firstSetup.id,
          
          type: przestawkaType,
          description: `Przejście z "${fromBlock.title}" do "${toBlock.title}"`,
          
          cameraReposition: true,
          lightingChange: true,
          audioChange: false,
          locationChange: false,
          
          duration: baseDuration,
          
          gearComplexityMultiplier: 1.2,
          peopleOverheadMultiplier: this.computeOverheadFactor(
            Math.max(fromBlock.totalPeopleOnSet, toBlock.totalPeopleOnSet)
          ),
        };
        
        lastSetup.przestawkaToNext = przestawka;
        przestawki.push(przestawka);
      }
    }
    
    return { setups, przestawki };
  }

  // ============================================================================
  // CORE LOGIC: Overhead Factor (Non-Linear Complexity)
  // ============================================================================

  /**
   * Compute coordination overhead factor based on people count
   * Non-linear scaling: more people = disproportionately more coordination time
   */
  private computeOverheadFactor(peopleCount: number): number {
    const { coordinationOverhead } = this.heuristics;
    
    if (peopleCount <= 10) return coordinationOverhead.upTo10;
    if (peopleCount <= 20) return coordinationOverhead.upTo20;
    if (peopleCount <= 35) return coordinationOverhead.upTo35;
    if (peopleCount <= 50) return coordinationOverhead.upTo50;
    return coordinationOverhead.over50;
  }

  /**
   * Apply overhead to a time range
   */
  private applyOverhead(time: TimeRange, peopleCount: number): TimeRange {
    const factor = this.computeOverheadFactor(peopleCount);
    return {
      min: Math.round(time.min * factor),
      likely: Math.round(time.likely * factor),
      max: Math.round(time.max * factor),
    };
  }

  // ============================================================================
  // CORE LOGIC: Complexity Profile
  // ============================================================================

  private computeComplexityProfile(
    sceneBlocks: SceneBlock[],
    setups: Setup[],
    przestawki: Przestawka[],
    totalPeopleOnSet: number,
  ): ComplexityProfile {
    const maxCameras = Math.max(...setups.map(s => s.cameraCount), 1);
    const talentCount = sceneBlocks.reduce((sum, b) => 
      sum + b.participants.filter(p => p.isOnCamera).length, 0);
    
    const crewCount = this.estimateCrewCount(setups, maxCameras);
    const clientCount = sceneBlocks.reduce((sum, b) => 
      sum + b.participants.filter(p => p.role === 'CLIENT_STAKEHOLDER' || p.role === 'OBSERVER').length, 0);
    const extrasCount = sceneBlocks.reduce((sum, b) => 
      sum + b.participants.filter(p => p.role === 'EXTRA').length, 0);
    
    const coordinationOverhead = this.computeOverheadFactor(totalPeopleOnSet);
    const gearComplexity = 1 + (maxCameras - 1) * 0.2 + przestawki.length * 0.05;
    
    // Coverage score: how well does the setup cover the content
    const avgCameras = setups.reduce((sum, s) => sum + s.cameraCount, 0) / setups.length;
    const coverageScore = Math.min(1, avgCameras / 3);
    
    // Overtime risk based on complexity
    const totalLikelyDuration = setups.reduce((sum, s) => 
      sum + s.setupDuration.likely + s.recordingDuration.likely, 0) +
      przestawki.reduce((sum, p) => sum + p.duration.likely, 0);
    
    const overtimeRisk: 'low' | 'medium' | 'high' = 
      totalLikelyDuration > 600 ? 'high' :
      totalLikelyDuration > 480 ? 'medium' : 'low';
    
    const bufferAdequacy: 'insufficient' | 'adequate' | 'comfortable' = 
      przestawki.length > 6 ? 'insufficient' :
      przestawki.length > 3 ? 'adequate' : 'comfortable';
    
    return {
      sceneCount: sceneBlocks.length,
      setupCount: setups.length,
      przestawkaCount: przestawki.length,
      cameraCount: maxCameras,
      
      talentCount,
      crewCount,
      clientCount,
      extrasCount,
      totalPeopleOnSet,
      
      coordinationOverhead,
      gearComplexity,
      coverageScore,
      
      overtimeRisk,
      bufferAdequacy,
    };
  }

  // ============================================================================
  // CREW MODEL
  // ============================================================================

  private computeCrewModel(
    sceneBlocks: SceneBlock[],
    setups: Setup[],
    coverageLevel: CoverageLevel,
  ): CrewModel {
    const maxCameras = Math.max(...setups.map(s => s.cameraCount), 1);
    const needsComplexLighting = setups.some(s => s.lightingConfig.type === 'complex');
    const needsSoundOp = setups.some(s => s.audioConfig.requiresSoundOperator);
    
    const minimum: CrewMember[] = [
      { role: 'CAMERA_OP', count: 1, isRequired: true },
      { role: 'PRODUCTION_ASSISTANT', count: 1, isRequired: true },
    ];
    
    const recommended: CrewMember[] = ([
      { role: 'DIRECTOR' as CrewRole, count: 1, isRequired: false },
      { role: 'CAMERA_OP' as CrewRole, count: Math.min(maxCameras, 2), isRequired: true },
      { role: 'GAFFER' as CrewRole, count: needsComplexLighting ? 1 : 0, isRequired: false },
      { role: 'SOUND_OP' as CrewRole, count: needsSoundOp ? 1 : 0, isRequired: false },
      { role: 'PRODUCTION_ASSISTANT' as CrewRole, count: 1, isRequired: true },
    ] as CrewMember[]).filter(c => c.count > 0);
    
    const premium: CrewMember[] = ([
      { role: 'DIRECTOR' as CrewRole, count: 1, isRequired: true },
      { role: 'CAMERA_OP' as CrewRole, count: maxCameras, isRequired: true },
      { role: 'GAFFER' as CrewRole, count: 1, isRequired: true },
      { role: 'GRIP' as CrewRole, count: 1, isRequired: false },
      { role: 'SOUND_OP' as CrewRole, count: 1, isRequired: true },
      { role: 'DIT' as CrewRole, count: 1, isRequired: false },
      { role: 'MAKEUP' as CrewRole, count: coverageLevel === 'premium' ? 1 : 0, isRequired: false },
      { role: 'PRODUCTION_ASSISTANT' as CrewRole, count: 2, isRequired: true },
    ] as CrewMember[]).filter(c => c.count > 0);
    
    const selectedCrew = 
      coverageLevel === 'basic' ? minimum :
      coverageLevel === 'standard' ? recommended : premium;
    
    return {
      recommended: selectedCrew,
      minimum,
      premium,
      totalCrewCount: selectedCrew.reduce((sum, c) => sum + c.count, 0),
      totalCost: selectedCrew.reduce((sum, c) => sum + c.count * this.getCrewRate(c.role), 0),
    };
  }

  private getCrewRate(role: CrewRole): number {
    const rates: Record<CrewRole, number> = {
      DIRECTOR: 1500,
      CAMERA_OP: 800,
      GAFFER: 700,
      SOUND_OP: 600,
      GRIP: 500,
      MAKEUP: 600,
      PRODUCTION_ASSISTANT: 400,
      DIT: 700,
      TELEPROMPTER_OP: 500,
      DRONE_OP: 1000,
    };
    return rates[role] || 500;
  }

  // ============================================================================
  // GEAR MODEL
  // ============================================================================

  private computeGearModel(
    sceneBlocks: SceneBlock[],
    setups: Setup[],
    coverageLevel: CoverageLevel,
  ): GearModel {
    const maxCameras = Math.max(...setups.map(s => s.cameraCount), 1);
    const lightConfig = setups[0]?.lightingConfig;
    const audioConfig = setups[0]?.audioConfig;
    
    const cameras: GearItem[] = [
      { type: 'camera', name: coverageLevel === 'premium' ? 'Cinema Camera' : 'Mirrorless Camera', 
        quantity: maxCameras, isRequired: true, dailyRate: coverageLevel === 'premium' ? 800 : 400 },
    ];
    
    const lighting: GearItem[] = [
      { type: 'key_light', name: 'Key Light', quantity: lightConfig?.keyLightCount || 2, isRequired: true, dailyRate: 100 },
      { type: 'fill_light', name: 'Fill Light', quantity: lightConfig?.fillLightCount || 1, isRequired: false, dailyRate: 80 },
    ];
    
    const audio: GearItem[] = [
      { type: 'lav', name: 'Lavalier Mic', quantity: audioConfig?.micCount || 2, isRequired: true, dailyRate: 50 },
      { type: 'recorder', name: 'Audio Recorder', quantity: 1, isRequired: true, dailyRate: 100 },
    ];
    
    const grip: GearItem[] = [
      { type: 'tripod', name: 'Tripod', quantity: maxCameras, isRequired: true, dailyRate: 30 },
      { type: 'c_stand', name: 'C-Stand', quantity: lightConfig?.keyLightCount || 2, isRequired: false, dailyRate: 20 },
    ];
    
    const allItems = [...cameras, ...lighting, ...audio, ...grip];
    
    return {
      cameras,
      lighting,
      audio,
      grip,
      special: [],
      totalItems: allItems.reduce((sum, i) => sum + i.quantity, 0),
      totalCost: allItems.reduce((sum, i) => sum + i.quantity * (i.dailyRate || 0), 0),
    };
  }

  // ============================================================================
  // TIMELINE GENERATION
  // ============================================================================

  private generateTimeline(
    dto: GenerateDayPlanDto,
    sceneBlocks: SceneBlock[],
    setups: Setup[],
    przestawki: Przestawka[],
    complexity: ComplexityProfile,
  ): TimelineBlock[] {
    const timeline: TimelineBlock[] = [];
    let currentTime = this.parseTime(dto.callTime || '08:00');
    let orderIndex = 0;
    
    // Call time & briefing
    const briefingDuration = Math.round(
      this.heuristics.buffers.callBriefing.likely * complexity.coordinationOverhead
    );
    timeline.push({
      id: uuid(),
      dayPlanId: '',
      orderIndex: orderIndex++,
      type: 'CALL_TIME',
      label: 'Call Time & Briefing',
      startTime: this.formatTime(currentTime),
      endTime: this.formatTime(currentTime + briefingDuration),
      duration: briefingDuration,
      status: 'scheduled',
    });
    currentTime += briefingDuration;
    
    let lastBreakTime = currentTime;
    const breakFrequency = this.heuristics.buffers.breakFrequencyMinutes;
    
    // Process each setup
    for (const setup of setups) {
      const sceneBlock = sceneBlocks.find(b => b.id === setup.sceneBlockId);
      
      // Check if we need a break
      if (currentTime - lastBreakTime >= breakFrequency) {
        const breakDuration = this.heuristics.buffers.breakDuration.likely;
        timeline.push({
          id: uuid(),
          dayPlanId: '',
          orderIndex: orderIndex++,
          type: 'BREAK',
          label: 'Przerwa',
          startTime: this.formatTime(currentTime),
          endTime: this.formatTime(currentTime + breakDuration),
          duration: breakDuration,
          status: 'scheduled',
        });
        currentTime += breakDuration;
        lastBreakTime = currentTime;
      }
      
      // Check for lunch (around 12:00-13:00)
      if (currentTime >= 240 && currentTime <= 300 && !timeline.some(t => t.type === 'LUNCH')) {
        const lunchDuration = this.heuristics.buffers.lunchDuration.likely;
        timeline.push({
          id: uuid(),
          dayPlanId: '',
          orderIndex: orderIndex++,
          type: 'LUNCH',
          label: 'Lunch',
          startTime: this.formatTime(currentTime),
          endTime: this.formatTime(currentTime + lunchDuration),
          duration: lunchDuration,
          status: 'scheduled',
        });
        currentTime += lunchDuration;
        lastBreakTime = currentTime;
      }
      
      // Setup block
      const setupDuration = setup.setupDuration.likely;
      timeline.push({
        id: uuid(),
        dayPlanId: '',
        orderIndex: orderIndex++,
        type: 'SETUP',
        label: `Setup: ${setup.name}`,
        description: setup.description,
        startTime: this.formatTime(currentTime),
        endTime: this.formatTime(currentTime + setupDuration),
        duration: setupDuration,
        sceneBlockId: sceneBlock?.id,
        setupId: setup.id,
        status: 'scheduled',
      });
      currentTime += setupDuration;
      
      // Recording block
      const recordDuration = setup.recordingDuration.likely;
      timeline.push({
        id: uuid(),
        dayPlanId: '',
        orderIndex: orderIndex++,
        type: 'RECORD',
        label: sceneBlock?.title || 'Recording',
        startTime: this.formatTime(currentTime),
        endTime: this.formatTime(currentTime + recordDuration),
        duration: recordDuration,
        sceneBlockId: sceneBlock?.id,
        setupId: setup.id,
        status: 'scheduled',
      });
      currentTime += recordDuration;
      
      // Przestawka (if exists)
      if (setup.przestawkaToNext) {
        const przestawka = setup.przestawkaToNext;
        const przestawkaDuration = Math.round(
          przestawka.duration.likely * przestawka.peopleOverheadMultiplier
        );
        timeline.push({
          id: uuid(),
          dayPlanId: '',
          orderIndex: orderIndex++,
          type: 'PRZESTAWKA',
          label: `Przestawka: ${przestawka.description}`,
          startTime: this.formatTime(currentTime),
          endTime: this.formatTime(currentTime + przestawkaDuration),
          duration: przestawkaDuration,
          przestawkaId: przestawka.id,
          status: 'scheduled',
        });
        currentTime += przestawkaDuration;
      }
    }
    
    // Safety buffer
    const bufferDuration = this.heuristics.buffers.safetyBuffer.likely;
    timeline.push({
      id: uuid(),
      dayPlanId: '',
      orderIndex: orderIndex++,
      type: 'BUFFER',
      label: 'Buffer',
      startTime: this.formatTime(currentTime),
      endTime: this.formatTime(currentTime + bufferDuration),
      duration: bufferDuration,
      status: 'scheduled',
    });
    currentTime += bufferDuration;
    
    // Teardown
    const teardownDuration = this.heuristics.buffers.teardown.likely;
    timeline.push({
      id: uuid(),
      dayPlanId: '',
      orderIndex: orderIndex++,
      type: 'TEARDOWN',
      label: 'Teardown',
      startTime: this.formatTime(currentTime),
      endTime: this.formatTime(currentTime + teardownDuration),
      duration: teardownDuration,
      status: 'scheduled',
    });
    currentTime += teardownDuration;
    
    // Wrap
    timeline.push({
      id: uuid(),
      dayPlanId: '',
      orderIndex: orderIndex++,
      type: 'WRAP',
      label: 'Wrap',
      startTime: this.formatTime(currentTime),
      endTime: this.formatTime(currentTime),
      duration: 0,
      status: 'scheduled',
    });
    
    return timeline;
  }

  // ============================================================================
  // COST DRIVERS
  // ============================================================================

  private computeCostDrivers(
    sceneBlocks: SceneBlock[],
    setups: Setup[],
    przestawki: Przestawka[],
    crewModel: CrewModel,
    gearModel: GearModel,
    totalDuration: TimeRange,
    profile: 'budget' | 'balanced' | 'premium',
    dto?: GenerateDayPlanDto,
  ): CostDriver[] {
    const drivers: CostDriver[] = [];
    
    const maxCameras = Math.max(...setups.map(s => s.cameraCount), 1);

    // Consider preferredCameraCount coming from presets or input
    const preferred = dto?.preferredCameraCount || null;
    if (preferred && preferred > maxCameras) {
      const extra = preferred - maxCameras;
      drivers.push({
        id: uuid(),
        type: 'EXTRA_CAMERA',
        label: `+${extra} dodatkowe kamery (preset)`,
        description: `Preset wymaga dodatkowych kamer (${preferred})`,
        impact: extra > 1 ? 'high' : 'medium',
        amount: extra * 400,
        isAvoidable: true,
        alternativeDescription: 'Możliwe nagranie z mniejszą liczbą kamer i dodatkowymi setupami',
      });
      this.emitEvent('', 'cost_driver_detected', 'system', { type: 'EXTRA_CAMERA', count: extra });
    }

    // Extra cameras detected by computed setup
    if (maxCameras > 1) {
      drivers.push({
        id: uuid(),
        type: 'EXTRA_CAMERA',
        label: `+${maxCameras - 1} dodatkowe kamery`,
        description: `Dodatkowe kamery zwiększają coverage i zmniejszają liczbę przestawek`,
        impact: maxCameras > 2 ? 'high' : 'medium',
        amount: (maxCameras - 1) * 400,
        isAvoidable: true,
        alternativeDescription: 'Możliwe nagranie na 1 kamerę z większą liczbą setupów',
      });
      
      this.emitEvent('', 'cost_driver_detected', 'system', { type: 'EXTRA_CAMERA', count: maxCameras - 1 });
    }

    // People overhead driver
    const people = dto?.estimatedPeopleOnSet || sceneBlocks.reduce((s, b) => s + b.totalPeopleOnSet, 0) || 0;
    if (people > 20) {
      const factor = people > 35 ? 1.35 : 1.15;
      drivers.push({
        id: uuid(),
        type: 'PEOPLE_OVERHEAD',
        label: `Coordination overhead (${people} people)`,
        description: 'Większa liczba osób zwiększa potrzebę koordynacji i buffers',
        impact: 'medium',
        amount: Math.round((factor - 1) * 1000),
        isAvoidable: true,
        alternativeDescription: 'Zmniejszyć liczbę uczestników lub podzielić plan na segmenty',
      });
    }

    // Extra crew
    if (crewModel.totalCrewCount > 3) {
      drivers.push({
        id: uuid(),
        type: 'EXTRA_CREW',
        label: `Rozszerzona ekipa (${crewModel.totalCrewCount} osób)`,
        description: 'Większa ekipa = szybsza realizacja i lepsza jakość',
        impact: 'medium',
        amount: crewModel.totalCost - 2400, // Baseline 3-person crew
        isAvoidable: true,
      });
    }

    // Overtime risk
    if (totalDuration.likely > 480) { // 8 hours
      const overtimeMinutes = totalDuration.likely - 480;
      drivers.push({
        id: uuid(),
        type: 'OVERTIME_RISK',
        label: `Ryzyko nadgodzin (~${Math.round(overtimeMinutes / 60)}h)`,
        description: 'Plan może wymagać pracy poza standardowe 8 godzin',
        impact: overtimeMinutes > 120 ? 'high' : 'medium',
        amount: Math.round(overtimeMinutes / 60) * 500,
        isAvoidable: false,
      });
    }
    
    // Weekend rate
    const date = new Date(sceneBlocks[0]?.id ? new Date() : new Date());
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      drivers.push({
        id: uuid(),
        type: 'WEEKEND_RATE',
        label: 'Stawka weekendowa (+30%)',
        description: 'Zdjęcia w weekend wiążą się z wyższymi stawkami ekipy',
        impact: 'high',
        isAvoidable: true,
        alternativeDescription: 'Przełożenie na dzień roboczy',
      });
    }
    
    return drivers;
  }

  // ============================================================================
  // SMART QUESTIONS
  // ============================================================================

  private generateSmartQuestions(dto: GenerateDayPlanDto): DayPlanSmartQuestion[] {
    // If a preset was applied, suppress low-impact questions unless we detect a conflict
    // or a large impact on time/cost (e.g., total likely duration > 450 minutes or large people count)
    if (dto.presetApplied) {
      let totalLikelyMinutes = 0;
      try {
        totalLikelyMinutes = dto.sceneTypes.reduce((sum, t) => {
          const defaults = SCENE_TYPE_DEFAULTS[t];
          return sum + (defaults.recordingDuration.likely + defaults.setupDuration.likely);
        }, 0);
        // Add a buffer
        totalLikelyMinutes = Math.round(totalLikelyMinutes * 1.1);
      } catch (e) {
        totalLikelyMinutes = 0;
      }

      const estimatedPeople = dto.estimatedPeopleOnSet || this.estimatePeopleOnSet(dto.participants);

      // If reasonable size and duration, don't ask any questions
      if (totalLikelyMinutes <= 450 && estimatedPeople <= 20) {
        return [];
      }
      // Otherwise, fall through and generate the normal questions so the user can confirm
    }

    const questions: DayPlanSmartQuestion[] = [];
    
    // Question 1: Coverage preference (if not specified)
    if (!dto.coveragePreference) {
      questions.push({
        id: 'coverage_preference',
        question: 'Prefer faster shoot or higher coverage?',
        questionPl: 'Preferujesz szybsze zdjęcia czy lepsze pokrycie kamer?',
        type: 'single_choice',
        options: [
          { value: 'budget', label: 'Faster / Lower cost', labelPl: 'Szybciej / Taniej', priceImpact: 'cheaper' },
          { value: 'balanced', label: 'Balanced', labelPl: 'Zrównoważone', priceImpact: 'neutral' },
          { value: 'premium', label: 'Maximum coverage', labelPl: 'Maksymalne pokrycie', priceImpact: 'premium' },
        ],
        impactScore: 85,
        affectsFields: ['cameraCount', 'setupCount', 'crewCount'],
        defaultValue: 'balanced',
      });
    }
    
    // Question 2: People on set (if not specified and likely high)
    if (!dto.estimatedPeopleOnSet && dto.participants.length > 3) {
      questions.push({
        id: 'people_on_set',
        question: 'How many people will be on set (approx.)?',
        questionPl: 'Ile osób będzie na planie (w przybliżeniu)?',
        type: 'single_choice',
        options: [
          { value: '5', label: '1-5 people', labelPl: '1-5 osób' },
          { value: '10', label: '6-10 people', labelPl: '6-10 osób' },
          { value: '20', label: '11-20 people', labelPl: '11-20 osób' },
          { value: '35', label: '21-35 people', labelPl: '21-35 osób' },
          { value: '50', label: '35+ people', labelPl: '35+ osób' },
        ],
        impactScore: 75,
        affectsFields: ['coordinationOverhead', 'bufferTime', 'crewCount'],
        defaultValue: '10',
      });
    }
    
    // Question 3: Different looks needed
    if (dto.sceneTypes.length > 1) {
      questions.push({
        id: 'different_looks',
        question: 'Do any scenes need a different look/area in the same location?',
        questionPl: 'Czy któreś sceny wymagają innego looku/miejsca w tej samej lokacji?',
        type: 'single_choice',
        options: [
          { value: 'no', label: 'No, same setup works', labelPl: 'Nie, jeden setup wystarczy', priceImpact: 'cheaper' },
          { value: 'minor', label: 'Minor changes', labelPl: 'Drobne zmiany', priceImpact: 'neutral' },
          { value: 'major', label: 'Yes, different areas/looks', labelPl: 'Tak, różne miejsca/looki', priceImpact: 'premium' },
        ],
        impactScore: 70,
        affectsFields: ['przestawkaCount', 'setupCount'],
        defaultValue: 'minor',
      });
    }

    // Question 4: Camera count preference (if not specified and relevant)
    if (!dto.preferredCameraCount && (dto.sceneTypes.includes('PODCAST') || dto.sceneTypes.includes('PANEL') || dto.participants.length > 2)) {
      questions.push({
        id: 'camera_count',
        question: 'How many cameras do you prefer for coverage?',
        questionPl: 'Ile kamer preferujesz na planie?',
        type: 'single_choice',
        options: [
          { value: '1', label: '1 camera', labelPl: '1 kamera' },
          { value: '2', label: '2 cameras', labelPl: '2 kamery' },
          { value: '3', label: '3 cameras', labelPl: '3 kamery' },
          { value: '4', label: '4+ cameras', labelPl: '4+ kamer', priceImpact: 'premium' },
        ],
        impactScore: 80,
        affectsFields: ['cameraCount', 'crewCount'],
        defaultValue: '2',
      });
    }
    
    // Return max 3 questions, sorted by impact
    return questions
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 3);
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  private generateSceneBlocks(
    dto: GenerateDayPlanDto,
    coverageLevel: CoverageLevel,
    profile: 'budget' | 'balanced' | 'premium',
  ): SceneBlock[] {
    return dto.sceneTypes.map((type, index) => {
      const defaults = SCENE_TYPE_DEFAULTS[type];
      const participants = dto.participants.map(p => ({
        id: uuid(),
        name: p.name,
        role: p.role,
        isOnCamera: p.isOnCamera,
        requiresMakeup: p.isOnCamera && profile !== 'budget',
        requiresMic: p.isOnCamera,
      }));
      
      return {
        id: uuid(),
        dayPlanId: '',
        orderIndex: index,
        type,
        title: this.getSceneTitle(type, index),
        participants,
        totalPeopleOnSet: dto.estimatedPeopleOnSet || this.estimatePeopleOnSet(dto.participants),
        setups: [],
        desiredCoverage: coverageLevel,
        recordingDuration: defaults.recordingDuration,
        totalDuration: { min: 0, likely: 0, max: 0 },
        priority: 'medium',
        isFlexible: true,
      };
    });
  }

  private estimatePeopleOnSet(participants: GenerateDayPlanDto['participants']): number {
    return participants.length + 4; // participants + minimal crew
  }

  private estimateCrewCount(setups: Setup[], maxCameras: number): number {
    return 2 + maxCameras + (setups.some(s => s.lightingConfig.type === 'complex') ? 1 : 0);
  }

  private getSceneTitle(type: SceneType, index: number): string {
    const titles: Record<SceneType, string> = {
      PODCAST: 'Podcast',
      INTERVIEW: 'Wywiad',
      SOLO_QA: 'Q&A Solo',
      PANEL: 'Panel',
      BROLL: 'B-Roll',
      PRODUCT_DEMO: 'Demo produktu',
      TESTIMONIAL: 'Testimonial',
      TALKING_HEAD: 'Talking Head',
      SOCIAL_CONTENT: 'Content Social',
      PHOTO_SESSION: 'Sesja foto',
      CUSTOM: `Scena ${index + 1}`,
    };
    return titles[type];
  }

  private getSetupDescription(type: SceneType, index: number, total: number): string {
    if (total === 1) return 'Statyczny setup';
    if (index === 0) return 'Master shot / wide';
    if (index === total - 1) return 'Close-up / detale';
    return `Ujęcie ${index + 1}`;
  }

  private getCameraAngles(count: number): string[] {
    const angles = ['wide', 'medium', 'close-up', 'side', 'top-down'];
    return angles.slice(0, count);
  }

  private determinePrzestawkaType(from: Setup, to: Setup): PrzestawkaType {
    const cameraChange = from.cameraCount !== to.cameraCount;
    const lightChange = from.lightingConfig.type !== to.lightingConfig.type;
    
    if (lightChange) return 'MAJOR';
    if (cameraChange) return 'STANDARD';
    return 'MINOR';
  }

  private getPrzestawkaDescription(type: PrzestawkaType): string {
    const descriptions: Record<PrzestawkaType, string> = {
      MINOR: 'Repozycja kamer (bez zmian oświetlenia)',
      STANDARD: 'Zmiana ustawienia (kamery + światła)',
      MAJOR: 'Pełna przebudowa sceny',
      LOCATION_CHANGE: 'Zmiana lokacji',
    };
    return descriptions[type];
  }

  private applyGearComplexity(time: TimeRange, cameraCount: number): TimeRange {
    const factor = 1 + (cameraCount - 1) * 0.15;
    return {
      min: Math.round(time.min * factor),
      likely: Math.round(time.likely * factor),
      max: Math.round(time.max * factor),
    };
  }

  private divideTimeRange(time: TimeRange, divisor: number): TimeRange {
    return {
      min: Math.round(time.min / divisor),
      likely: Math.round(time.likely / divisor),
      max: Math.round(time.max / divisor),
    };
  }

  private computeTotalDuration(timeline: TimelineBlock[], complexity: ComplexityProfile): TimeRange {
    const totalLikely = timeline.reduce((sum, block) => sum + block.duration, 0);
    return {
      min: Math.round(totalLikely * 0.85),
      likely: totalLikely,
      max: Math.round(totalLikely * 1.25 * complexity.coordinationOverhead),
    };
  }

  private computeWrapTime(callTime: string, durationMinutes: number): string {
    const startMinutes = this.parseTime(callTime);
    return this.formatTime(startMinutes + durationMinutes);
  }

  private computeConfidence(complexity: ComplexityProfile, assumptions: DayPlanAssumption[]): number {
    let confidence = 0.85;
    
    // Reduce for high complexity
    if (complexity.przestawkaCount > 5) confidence -= 0.1;
    if (complexity.coordinationOverhead > 1.3) confidence -= 0.1;
    if (complexity.overtimeRisk === 'high') confidence -= 0.1;
    
    // Reduce for many assumptions
    const highImpactAssumptions = assumptions.filter(a => a.impact === 'high').length;
    confidence -= highImpactAssumptions * 0.05;
    
    return Math.max(0.4, Math.min(0.95, confidence));
  }

  private estimateCost(
    crewModel: CrewModel,
    gearModel: GearModel,
    totalDuration: TimeRange,
    costDrivers: CostDriver[],
  ): CostEstimate {
    const baseCrew = crewModel.totalCost;
    const baseGear = gearModel.totalCost;
    const driversCost = costDrivers.reduce((sum, d) => sum + (d.amount || 0), 0);
    
    const likely = baseCrew + baseGear + driversCost;
    
    return {
      min: Math.round(likely * 0.85),
      likely,
      max: Math.round(likely * 1.35),
      currency: 'PLN',
      breakdown: [
        { category: 'crew', label: 'Ekipa', amount: baseCrew, isVariable: false },
        { category: 'gear', label: 'Sprzęt', amount: baseGear, isVariable: false },
        { category: 'other', label: 'Dodatkowe', amount: driversCost, isVariable: true },
      ],
    };
  }

  private generateAssumptions(
    dto: GenerateDayPlanDto,
    sceneBlocks: SceneBlock[],
    coverageLevel: CoverageLevel,
  ): DayPlanAssumption[] {
    const assumptions: DayPlanAssumption[] = [];
    
    if (!dto.estimatedPeopleOnSet) {
      assumptions.push({
        id: uuid(),
        category: 'participants',
        description: `Założono ~${this.estimatePeopleOnSet(dto.participants)} osób na planie`,
        impact: 'medium',
        canOverride: true,
      });
    }
    
    assumptions.push({
      id: uuid(),
      category: 'location',
      description: dto.locationType === 'studio' 
        ? 'Zdjęcia w studio (kontrolowane warunki)' 
        : 'Lokacja klienta (+15% na nieprzewidziane)',
      impact: dto.locationType !== 'studio' ? 'medium' : 'low',
      canOverride: false,
    });
    
    assumptions.push({
      id: uuid(),
      category: 'crew',
      description: `Standard crew dla coverage level: ${coverageLevel}`,
      impact: 'low',
      canOverride: true,
    });
    
    return assumptions;
  }

  private generateRisks(
    complexity: ComplexityProfile,
    totalDuration: TimeRange,
    dto: GenerateDayPlanDto,
  ): DayPlanRisk[] {
    const risks: DayPlanRisk[] = [];
    
    if (complexity.overtimeRisk !== 'low') {
      risks.push({
        id: uuid(),
        type: 'OVERTIME',
        description: 'Ryzyko przekroczenia 8h dnia zdjęciowego',
        probability: complexity.overtimeRisk === 'high' ? 'high' : 'medium',
        impact: 'high',
        mitigation: 'Dodaj buffer lub zredukuj przestawki',
      });
    }
    
    if (complexity.przestawkaCount > 4) {
      risks.push({
        id: uuid(),
        type: 'DELAY',
        description: 'Dużo przestawek może powodować kumulację opóźnień',
        probability: 'medium',
        impact: 'medium',
        mitigation: 'Rozważ dodatkową kamerę dla lepszego coverage',
      });
    }
    
    if (complexity.totalPeopleOnSet > 20) {
      risks.push({
        id: uuid(),
        type: 'COORDINATION',
        description: 'Duża liczba osób wymaga więcej koordynacji',
        probability: 'medium',
        impact: 'medium',
        mitigation: 'Upewnij się o obecności PA do koordynacji',
      });
    }
    
    return risks;
  }

  private getVariantLabel(variant: 'A' | 'B' | 'C'): string {
    const labels = { A: 'Budget', B: 'Recommended', C: 'Premium' };
    return labels[variant];
  }

  private getVariantLabelPl(variant: 'A' | 'B' | 'C'): string {
    const labels = { A: 'Ekonomiczny', B: 'Rekomendowany', C: 'Premium' };
    return labels[variant];
  }

  private getVariantDescription(variant: 'A' | 'B' | 'C', profile: string): string {
    const descriptions = {
      A: 'Optimized for cost. Fewer cameras, more setups, standard delivery.',
      B: 'Best value. Professional quality, balanced coverage, priority delivery.',
      C: 'Maximum coverage. More cameras, fewer setups, premium crew, fastest delivery.',
    };
    return descriptions[variant];
  }

  private getVariantDescriptionPl(variant: 'A' | 'B' | 'C', profile: string): string {
    const descriptions = {
      A: 'Zoptymalizowany pod kątem kosztu. Mniej kamer, więcej setupów.',
      B: 'Najlepsza wartość. Profesjonalna jakość, zbalansowane pokrycie.',
      C: 'Maksymalne pokrycie. Więcej kamer, mniej setupów, premium ekipa.',
    };
    return descriptions[variant];
  }

  private getVariantHighlightsAndTradeoffs(
    variant: 'A' | 'B' | 'C',
    profile: string,
    dayPlan: DayPlan,
  ): { highlights: string[]; tradeoffs: string[] } {
    const { complexityProfile: cp, costDrivers } = dayPlan;
    
    if (variant === 'A') {
      return {
        highlights: [
          'Najniższy koszt',
          'Mniej sprzętu = szybszy setup',
        ],
        tradeoffs: [
          `${cp.przestawkaCount} przestawek (więcej niż B/C)`,
          'Mniejsze pokrycie kamer',
          `${cp.setupCount} setupów`,
        ],
      };
    }
    
    if (variant === 'B') {
      return {
        highlights: [
          'Zbalansowany stosunek ceny do jakości',
          `${cp.cameraCount} kamery = lepsze coverage`,
          'Rekomendowany dla większości projektów',
        ],
        tradeoffs: [
          'Wyższy koszt niż wariant A',
          `${cp.przestawkaCount} przestawek`,
        ],
      };
    }
    
    return {
      highlights: [
        'Najlepsze pokrycie kamer',
        `Tylko ${cp.przestawkaCount} przestawek`,
        'Najszybsza realizacja',
        'Premium ekipa',
      ],
      tradeoffs: [
        'Najwyższy koszt',
        'Wymaga większej ekipy',
      ],
    };
  }

  private buildComparisonMatrix(options: DayPlanOption[]): ComparisonMatrix {
    return {
      variants: options.map(opt => ({
        variant: opt.variant,
        totalDuration: opt.dayPlan.totalDuration.likely,
        setupCount: opt.dayPlan.complexityProfile.setupCount,
        przestawkaCount: opt.dayPlan.complexityProfile.przestawkaCount,
        cameraCount: opt.dayPlan.complexityProfile.cameraCount,
        crewCount: opt.dayPlan.crewModel.totalCrewCount,
        estimatedCost: opt.dayPlan.estimatedCost?.likely || 0,
        coverageScore: opt.dayPlan.complexityProfile.coverageScore,
        overtimeRisk: opt.dayPlan.complexityProfile.overtimeRisk,
      })),
    };
  }

  private parseTime(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  }

  private emitEvent(
    dayPlanId: string,
    type: DayPlanEventType,
    actorType: 'system' | 'pm' | 'client',
    data?: Record<string, unknown>,
  ): void {
    const event: DayPlanEvent = {
      id: uuid(),
      dayPlanId,
      correlationId: dayPlanId,
      type,
      description: type.replace(/_/g, ' '),
      actorId: actorType,
      actorType,
      data,
      occurredAt: new Date().toISOString(),
    };
    this.events.push(event);
    this.logger.log(`Event: ${type}`, data);
  }

  // ============================================================================
  // PUBLIC API: Get, Select, Approve
  // ============================================================================

  async getDayPlan(id: string): Promise<DayPlan> {
    const plan = this.dayPlans.get(id);
    if (!plan) throw new NotFoundException(`DayPlan ${id} not found`);
    return plan;
  }

  async selectOption(sessionId: string, variant: 'A' | 'B' | 'C'): Promise<DayPlan> {
    const session = this.sessions.get(sessionId);
    if (!session) throw new NotFoundException(`Session ${sessionId} not found`);
    
    const selectedPlan = session.options.find(p => p.variant === variant);
    if (!selectedPlan) throw new BadRequestException(`Variant ${variant} not found`);
    
    selectedPlan.status = 'pm_review';
    this.dayPlans.set(selectedPlan.id, selectedPlan);
    
    this.emitEvent(selectedPlan.id, 'dayplan_option_selected', 'pm', { variant });
    
    return selectedPlan;
  }

  async approveDayPlan(id: string, approvedBy: string): Promise<DayPlan> {
    const plan = await this.getDayPlan(id);
    
    plan.status = 'approved';
    plan.approvedBy = approvedBy;
    plan.approvedAt = new Date().toISOString();
    plan.updatedAt = new Date().toISOString();
    
    this.emitEvent(id, 'dayplan_approved', 'pm', { approvedBy });
    
    return plan;
  }

  async getEvents(dayPlanId: string): Promise<DayPlanEvent[]> {
    return this.events.filter(e => e.dayPlanId === dayPlanId || e.correlationId === dayPlanId);
  }
}
