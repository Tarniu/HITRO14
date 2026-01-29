/**
 * AUTO-QUOTE SERVICE
 * 
 * Generates A/B/C quote drafts from EstimationIntent.
 * Integrates with SOP Brain metrics for accuracy.
 */

import { Injectable, Logger, NotFoundException, forwardRef, Inject } from '@nestjs/common';
import { EstimationService } from '../estimation/estimation.service';
import {
  AutoQuoteSession,
  QuoteDraft,
  QuoteLineItem,
  QuoteDiscount,
  QuoteAssumption,
  CostDriver,
  SmartQuestion,
  AnsweredQuestion,
  CreateAutoQuoteDto,
  AnswerQuestionDto,
  ApproveQuoteDto,
  AutoQuoteResponseDto,
  QuoteDraftSummary,
  RateCard,
  DetectedCostDriver,
} from './auto-quote.types';
import { EstimationIntent, TimeEstimate, JobType } from '../estimation/estimation.types';
import { v4 as uuid } from 'uuid';

// ============================================================================
// DEFAULT RATE CARD (MVP - later from DB)
// ============================================================================

const DEFAULT_RATE_CARD: RateCard = {
  id: 'default-2025',
  version: 1,
  effectiveFrom: '2025-01-01',
  
  baseRates: {
    'INTERVIEW': { perPerson: 450, perHour: 300, perDay: 2000, currency: 'PLN' },
    'TESTIMONIAL': { perPerson: 500, perHour: 350, perDay: 2200, currency: 'PLN' },
    'PANEL': { perPerson: 400, perHour: 280, perDay: 1800, currency: 'PLN' },
    'TRAINING': { perPerson: 350, perHour: 250, perDay: 1600, currency: 'PLN' },
    'PODCAST': { perPerson: 550, perHour: 400, perDay: 2500, currency: 'PLN' },
    'PRODUCT_DEMO': { perPerson: 600, perHour: 450, perDay: 2800, currency: 'PLN' },
    'UGC': { perPerson: 300, perHour: 200, perDay: 1200, currency: 'PLN' },
    'SURVEY': { perPerson: 200, perHour: 150, perDay: 800, currency: 'PLN' },
    'FOCUS_GROUP': { perPerson: 350, perHour: 280, perDay: 1800, currency: 'PLN' },
    'SOCIAL_MEDIA': { perPerson: 400, perHour: 300, perDay: 2000, currency: 'PLN' },
  },
  
  multipliers: {
    rush: { level1: 1.25, level2: 1.5, level3: 1.75 },  // <7d, <3d, <24h
    weekend: 1.3,
    night: 1.4,
    holiday: 1.5,
  },
  
  travelRates: {
    perKm: 2.5,
    perHour: 100,
    dailyAllowance: 150,
    overnightAllowance: 300,
  },
  
  addOnPrices: {
    'studio_booking': { price: 800, isPerPerson: false, description: 'Studio rental' },
    'makeup': { price: 200, isPerPerson: true, description: 'Hair & Makeup' },
    'styling': { price: 300, isPerPerson: true, description: 'Wardrobe styling' },
    'catering': { price: 100, isPerPerson: true, description: 'Catering' },
    'transport': { price: 150, isPerPerson: true, description: 'Transport for participants' },
    'teleprompter': { price: 400, isPerPerson: false, description: 'Teleprompter setup' },
    'same_day_edit': { price: 1500, isPerPerson: false, description: 'Same-day rough cut' },
    'multicam': { price: 800, isPerPerson: false, description: 'Multi-camera setup' },
    'drone': { price: 1200, isPerPerson: false, description: 'Drone footage' },
  },
  
  createdBy: 'system',
  createdAt: new Date().toISOString(),
  isActive: true,
};

// ============================================================================
// VARIANT CONFIGURATIONS
// ============================================================================

const VARIANT_CONFIGS = {
  A: {
    label: 'Budget',
    labelPl: 'Ekonomiczny',
    description: 'Optimized for cost, basic equipment, standard delivery',
    descriptionPl: 'Zoptymalizowany pod kątem kosztów, standardowy sprzęt i dostawa',
    priceModifier: 0.85,
    deliveryModifier: 1.2,
    includesAddOns: false,
  },
  B: {
    label: 'Recommended',
    labelPl: 'Rekomendowany',
    description: 'Best value, professional quality, priority delivery',
    descriptionPl: 'Najlepsza wartość, profesjonalna jakość, priorytetowa dostawa',
    priceModifier: 1.0,
    deliveryModifier: 1.0,
    includesAddOns: true,
  },
  C: {
    label: 'Premium',
    labelPl: 'Premium',
    description: 'Full service, premium equipment, express delivery, all add-ons',
    descriptionPl: 'Pełna obsługa, sprzęt premium, ekspresowa dostawa, wszystkie dodatki',
    priceModifier: 1.35,
    deliveryModifier: 0.7,
    includesAddOns: true,
  },
};

// ============================================================================
// SERVICE
// ============================================================================

@Injectable()
export class AutoQuoteService {
  private readonly logger = new Logger(AutoQuoteService.name);
  
  constructor(
    @Inject(forwardRef(() => EstimationService))
    private readonly estimationService: EstimationService,
  ) {}
  
  // --------------------------------------------------------------------------
  // CREATE SESSION
  // --------------------------------------------------------------------------
  
  async createSession(dto: CreateAutoQuoteDto): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Creating auto-quote session for ${dto.projectName}`);
    
    // 1. Create EstimationIntent and get result
    const estimationResult = await this.estimationService.createIntent({
      jobType: dto.jobType as JobType,
      participantCount: dto.participantCount,
      segmentTypes: dto.segmentTypes,
      locationType: dto.locationType || 'tbd',
      travelDistanceKm: dto.travelDistanceKm,
      preferredDate: dto.preferredDate,
      isRush: dto.isRush,
      isWeekend: dto.isWeekend,
      addOns: dto.addOns,
    });
    
    // 2. Get the intent object and time estimate
    const estimationIntent = await this.estimationService.getIntent(estimationResult.intentId);
    if (!estimationIntent) {
      throw new Error('Failed to create estimation intent');
    }
    
    const timeEstimate = await this.estimationService.getEstimate(estimationResult.intentId);
    if (!timeEstimate) {
      throw new Error('Failed to calculate time estimate');
    }
    
    // 3. Get current rate card
    const rateCard = await this.getRateCard();
    
    // 4. Generate A/B/C drafts
    const drafts = await this.generateDrafts(estimationIntent, timeEstimate, rateCard, dto);
    
    // 5. Generate smart questions
    const pendingQuestions = this.generateSmartQuestions(estimationIntent, timeEstimate);
    
    // 6. Determine recommended draft
    const recommendedDraftId = drafts.find(d => d.variant === 'B')?.id || drafts[0].id;
    
    // 7. Create session
    const session: AutoQuoteSession = {
      id: uuid(),
      clientId: dto.clientId,
      brandId: dto.brandId,
      projectName: dto.projectName,
      estimationIntentId: estimationIntent.id,
      drafts,
      recommendedDraftId,
      pendingQuestions,
      answeredQuestions: [],
      status: 'draft',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
    };
    
    // 8. Store session
    await this.storeSession(session);
    
    // 9. Build response
    return this.buildResponse(session);
  }
  
  // --------------------------------------------------------------------------
  // ANSWER QUESTION
  // --------------------------------------------------------------------------
  
  async answerQuestion(sessionId: string, dto: AnswerQuestionDto): Promise<AutoQuoteResponseDto> {
    this.logger.log(`Answering question ${dto.questionId} in session ${sessionId}`);
    
    // 1. Get session
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }
    
    // 2. Find question
    const questionIndex = session.pendingQuestions.findIndex(q => q.id === dto.questionId);
    if (questionIndex === -1) {
      throw new NotFoundException(`Question ${dto.questionId} not found`);
    }
    
    const question = session.pendingQuestions[questionIndex];
    
    // 3. Record answer
    const answeredQuestion: AnsweredQuestion = {
      questionId: dto.questionId,
      questionKey: question.questionKey,
      answer: dto.answer,
      answeredAt: new Date().toISOString(),
    };
    
    session.answeredQuestions.push(answeredQuestion);
    session.pendingQuestions.splice(questionIndex, 1);
    
    // 4. Update estimation intent with answer
    await this.estimationService.answerQuestion(session.estimationIntentId, {
      questionId: question.id,
      answer: dto.answer,
    });
    
    // 5. Get updated estimate
    const timeEstimate = await this.estimationService.getEstimate(session.estimationIntentId);
    const estimationIntent = await this.estimationService.getIntent(session.estimationIntentId);
    
    if (!timeEstimate || !estimationIntent) {
      throw new Error('Failed to update estimation');
    }
    
    // 6. Regenerate drafts
    const rateCard = await this.getRateCard();
    session.drafts = await this.generateDrafts(
      estimationIntent,
      timeEstimate,
      rateCard,
      {
        projectName: session.projectName,
        clientId: session.clientId,
        brandId: session.brandId,
        jobType: estimationIntent.jobType,
        participantCount: estimationIntent.participantCount,
        segmentTypes: estimationIntent.segmentTypes,
      },
    );
    
    // 7. Update session
    session.updatedAt = new Date().toISOString();
    await this.updateSession(session);
    
    // 8. Return response
    return this.buildResponse(session);
  }
  
  // --------------------------------------------------------------------------
  // GET SESSION
  // --------------------------------------------------------------------------
  
  async getSessionById(sessionId: string): Promise<AutoQuoteResponseDto> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }
    return this.buildResponse(session);
  }
  
  // --------------------------------------------------------------------------
  // GET DRAFT DETAILS
  // --------------------------------------------------------------------------
  
  async getDraftDetails(sessionId: string, draftId: string): Promise<QuoteDraft> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }
    
    const draft = session.drafts.find(d => d.id === draftId);
    if (!draft) {
      throw new NotFoundException(`Draft ${draftId} not found`);
    }
    
    return draft;
  }
  
  // --------------------------------------------------------------------------
  // APPROVE QUOTE
  // --------------------------------------------------------------------------
  
  async approveQuote(sessionId: string, dto: ApproveQuoteDto): Promise<AutoQuoteResponseDto> {
    this.logger.log(`PM ${dto.pmId} approving draft ${dto.draftId} in session ${sessionId}`);
    
    // 1. Get session
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }
    
    // 2. Validate draft exists
    const draft = session.drafts.find(d => d.id === dto.draftId);
    if (!draft) {
      throw new NotFoundException(`Draft ${dto.draftId} not found`);
    }
    
    // 3. Update session status
    session.status = 'approved';
    session.approvedByPMId = dto.pmId;
    session.approvedAt = new Date().toISOString();
    session.recommendedDraftId = dto.draftId;
    session.updatedAt = new Date().toISOString();
    
    // 4. Mark draft as recommended
    session.drafts.forEach(d => {
      d.isRecommended = d.id === dto.draftId;
    });
    
    // 5. Update session
    await this.updateSession(session);
    
    // 6. Return response
    return this.buildResponse(session);
  }
  
  // --------------------------------------------------------------------------
  // SEND TO CLIENT
  // --------------------------------------------------------------------------
  
  async sendToClient(sessionId: string, draftId: string): Promise<{ quoteUrl: string; emailSent: boolean }> {
    this.logger.log(`Sending draft ${draftId} to client in session ${sessionId}`);
    
    // 1. Get session
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new NotFoundException(`Session ${sessionId} not found`);
    }
    
    if (session.status !== 'approved') {
      throw new Error('Quote must be approved by PM before sending to client');
    }
    
    // 2. Update status
    session.status = 'sent';
    session.updatedAt = new Date().toISOString();
    await this.updateSession(session);
    
    // 3. Generate quote URL (MVP: mock)
    const quoteUrl = `https://hitro.app/quotes/${sessionId}/${draftId}`;
    
    // 4. Return
    return {
      quoteUrl,
      emailSent: false, // MVP: no email integration yet
    };
  }
  
  // --------------------------------------------------------------------------
  // GENERATE DRAFTS
  // --------------------------------------------------------------------------
  
  private async generateDrafts(
    intent: EstimationIntent,
    timeEstimate: TimeEstimate,
    rateCard: RateCard,
    dto: Partial<CreateAutoQuoteDto>,
  ): Promise<QuoteDraft[]> {
    const variants: ('A' | 'B' | 'C')[] = ['A', 'B', 'C'];
    
    return variants.map(variant => this.generateDraft(variant, intent, timeEstimate, rateCard, dto));
  }
  
  private generateDraft(
    variant: 'A' | 'B' | 'C',
    intent: EstimationIntent,
    timeEstimate: TimeEstimate,
    rateCard: RateCard,
    dto: Partial<CreateAutoQuoteDto>,
  ): QuoteDraft {
    const config = VARIANT_CONFIGS[variant];
    
    // 1. Calculate line items
    const lineItems = this.calculateLineItems(variant, intent, timeEstimate, rateCard, config);
    
    // 2. Calculate discounts
    const discounts = this.calculateDiscounts(variant, intent, lineItems);
    
    // 3. Calculate totals
    const subtotal = lineItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const discountAmount = discounts.reduce((sum, d) => {
      return sum + (d.isPercentage ? subtotal * (d.amount / 100) : d.amount);
    }, 0);
    const totalPrice = Math.round((subtotal - discountAmount) * config.priceModifier);
    
    // 4. Calculate delivery days
    const baseDelivery = Math.ceil(timeEstimate.likely / 60 / 8); // Convert minutes to days
    const deliveryDays = Math.max(1, Math.ceil(baseDelivery * config.deliveryModifier));
    
    // 5. Generate assumptions
    const assumptions = this.generateAssumptions(intent, timeEstimate);
    
    // 6. Detect cost drivers
    const costDrivers = this.detectCostDrivers(intent, rateCard);
    
    // 7. Calculate confidence
    const confidence = this.calculateDraftConfidence(timeEstimate);
    
    return {
      id: uuid(),
      intentId: intent.id,
      variant,
      variantLabel: config.label,
      variantDescription: {
        pl: config.descriptionPl,
        en: config.description,
      },
      lineItems,
      subtotal,
      discounts,
      totalPrice,
      priceRange: confidence === 'LOW' ? {
        min: Math.round(totalPrice * 0.85),
        max: Math.round(totalPrice * 1.15),
      } : undefined,
      currency: 'PLN',
      timeEstimate: {
        min: timeEstimate.min,
        likely: timeEstimate.likely,
        max: timeEstimate.max,
      },
      deliveryDays,
      assumptions,
      costDrivers,
      confidence,
      confidenceScore: timeEstimate.confidence * 100,
      isRecommended: variant === 'B',
      requiresPMApproval: confidence === 'LOW' || totalPrice > 10000,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
  }
  
  // --------------------------------------------------------------------------
  // CALCULATE LINE ITEMS
  // --------------------------------------------------------------------------
  
  private calculateLineItems(
    variant: 'A' | 'B' | 'C',
    intent: EstimationIntent,
    timeEstimate: TimeEstimate,
    rateCard: RateCard,
    config: typeof VARIANT_CONFIGS['A'],
  ): QuoteLineItem[] {
    const items: QuoteLineItem[] = [];
    
    // 1. Labor cost
    const baseRate = rateCard.baseRates[intent.jobType] || rateCard.baseRates['INTERVIEW'];
    const laborCost = baseRate.perPerson * intent.participantCount;
    
    items.push({
      id: uuid(),
      category: 'labor',
      label: {
        pl: `${intent.jobType} - ${intent.participantCount} os.`,
        en: `${intent.jobType} - ${intent.participantCount} participants`,
      },
      description: {
        pl: 'Koszt pracy z uczestnikami',
        en: 'Work with participants',
      },
      unitType: 'person',
      quantity: intent.participantCount,
      unitPrice: baseRate.perPerson,
      totalPrice: laborCost,
      showToClient: true,
      breakdown: `${intent.participantCount} × ${baseRate.perPerson} PLN`,
    });
    
    // 2. Travel (if applicable)
    if (intent.travelDistanceKm && intent.travelDistanceKm > 0) {
      const travelCost = intent.travelDistanceKm * rateCard.travelRates.perKm * 2; // Round trip
      
      items.push({
        id: uuid(),
        category: 'logistics',
        label: {
          pl: `Dojazd (${intent.travelDistanceKm} km)`,
          en: `Travel (${intent.travelDistanceKm} km)`,
        },
        unitType: 'km',
        quantity: intent.travelDistanceKm * 2,
        unitPrice: rateCard.travelRates.perKm,
        totalPrice: travelCost,
        showToClient: true,
        breakdown: `${intent.travelDistanceKm * 2} km × ${rateCard.travelRates.perKm} PLN`,
      });
    }
    
    // 3. Rush fee (if applicable)
    if (intent.isRush) {
      const rushMultiplier = this.getRushMultiplier(intent, rateCard);
      const rushFee = Math.round(laborCost * (rushMultiplier - 1));
      
      items.push({
        id: uuid(),
        category: 'rush',
        label: {
          pl: 'Dopłata ekspresowa',
          en: 'Rush fee',
        },
        description: {
          pl: 'Dodatkowa opłata za przyspieszony termin',
          en: 'Additional fee for expedited timeline',
        },
        unitType: 'percent',
        quantity: Math.round((rushMultiplier - 1) * 100),
        unitPrice: laborCost,
        totalPrice: rushFee,
        multipliers: [{
          type: 'rush',
          value: rushMultiplier,
          reason: 'Expedited timeline',
        }],
        showToClient: true,
        breakdown: `${Math.round((rushMultiplier - 1) * 100)}% × ${laborCost} PLN`,
      });
    }
    
    // 4. Weekend fee (if applicable)
    if (intent.isWeekend) {
      const weekendFee = Math.round(laborCost * (rateCard.multipliers.weekend - 1));
      
      items.push({
        id: uuid(),
        category: 'rush',
        label: {
          pl: 'Dopłata weekendowa',
          en: 'Weekend fee',
        },
        unitType: 'percent',
        quantity: Math.round((rateCard.multipliers.weekend - 1) * 100),
        unitPrice: laborCost,
        totalPrice: weekendFee,
        showToClient: true,
      });
    }
    
    // 5. Add-ons (based on variant)
    if (config.includesAddOns && intent.addOns && intent.addOns.length > 0) {
      for (const addOnKey of intent.addOns) {
        const addOn = rateCard.addOnPrices[addOnKey];
        if (addOn) {
          const quantity = addOn.isPerPerson ? intent.participantCount : 1;
          const totalPrice = addOn.price * quantity;
          
          items.push({
            id: uuid(),
            category: 'addon',
            label: {
              pl: addOn.description,
              en: addOn.description,
            },
            unitType: addOn.isPerPerson ? 'person' : 'flat',
            quantity,
            unitPrice: addOn.price,
            totalPrice,
            showToClient: true,
          });
        }
      }
    }
    
    // 6. Premium extras (for variant C)
    if (variant === 'C') {
      const premiumItems = ['multicam', 'same_day_edit'];
      for (const key of premiumItems) {
        if (!intent.addOns?.includes(key)) {
          const addOn = rateCard.addOnPrices[key];
          if (addOn) {
            items.push({
              id: uuid(),
              category: 'addon',
              label: {
                pl: `${addOn.description} (Premium)`,
                en: `${addOn.description} (Premium)`,
              },
              unitType: 'flat',
              quantity: 1,
              unitPrice: addOn.price,
              totalPrice: addOn.price,
              showToClient: true,
            });
          }
        }
      }
    }
    
    return items;
  }
  
  // --------------------------------------------------------------------------
  // CALCULATE DISCOUNTS
  // --------------------------------------------------------------------------
  
  private calculateDiscounts(
    variant: 'A' | 'B' | 'C',
    intent: EstimationIntent,
    lineItems: QuoteLineItem[],
  ): QuoteDiscount[] {
    const discounts: QuoteDiscount[] = [];
    
    // Volume discount (5+ participants)
    if (intent.participantCount >= 5) {
      discounts.push({
        id: uuid(),
        type: 'volume',
        label: {
          pl: 'Rabat ilościowy',
          en: 'Volume discount',
        },
        amount: 5,
        isPercentage: true,
      });
    }
    
    // Budget variant discount
    if (variant === 'A') {
      discounts.push({
        id: uuid(),
        type: 'bundle',
        label: {
          pl: 'Pakiet ekonomiczny',
          en: 'Budget package',
        },
        amount: 10,
        isPercentage: true,
      });
    }
    
    return discounts;
  }
  
  // --------------------------------------------------------------------------
  // GENERATE ASSUMPTIONS
  // --------------------------------------------------------------------------
  
  private generateAssumptions(intent: EstimationIntent, timeEstimate: TimeEstimate): QuoteAssumption[] {
    const assumptions: QuoteAssumption[] = [];
    
    // Location assumption
    if (!intent.locationType || intent.locationType === 'tbd') {
      assumptions.push({
        key: 'location',
        value: 'studio',
        label: { pl: 'Lokalizacja', en: 'Location' },
        description: {
          pl: 'Przyjęto realizację w studiu. Lokalizacja u klienta może zmienić cenę.',
          en: 'Assumed studio location. Client location may change pricing.',
        },
        isCritical: true,
      });
    }
    
    // Timing assumption
    if (!intent.preferredDate) {
      assumptions.push({
        key: 'timing',
        value: 'standard',
        label: { pl: 'Termin', en: 'Timing' },
        description: {
          pl: 'Przyjęto standardowy termin (>7 dni). Realizacja ekspresowa wiąże się z dopłatą.',
          en: 'Assumed standard timeline (>7 days). Rush delivery incurs additional fees.',
        },
        isCritical: true,
      });
    }
    
    // Participant duration assumption
    assumptions.push({
      key: 'participant_duration',
      value: `${Math.round(timeEstimate.likely / intent.participantCount)} min`,
      label: { pl: 'Czas per uczestnik', en: 'Time per participant' },
      description: {
        pl: `Założono średnio ${Math.round(timeEstimate.likely / intent.participantCount)} minut na uczestnika`,
        en: `Assumed average ${Math.round(timeEstimate.likely / intent.participantCount)} minutes per participant`,
      },
      isCritical: false,
    });
    
    return assumptions;
  }
  
  // --------------------------------------------------------------------------
  // DETECT COST DRIVERS
  // --------------------------------------------------------------------------
  
  private detectCostDrivers(intent: EstimationIntent, rateCard: RateCard): CostDriver[] {
    const drivers: CostDriver[] = [];
    
    // Rush
    if (intent.isRush) {
      const multiplier = this.getRushMultiplier(intent, rateCard);
      drivers.push({
        id: uuid(),
        type: 'rush',
        label: { pl: 'Termin ekspresowy', en: 'Rush deadline' },
        description: {
          pl: 'Realizacja w trybie pilnym zwiększa koszt',
          en: 'Expedited timeline increases cost',
        },
        impact: {
          amount: Math.round((multiplier - 1) * 100),
          isRange: false,
        },
        canAvoid: true,
        avoidSuggestion: {
          pl: 'Zaplanuj realizację z co najmniej 7-dniowym wyprzedzeniem',
          en: 'Schedule production at least 7 days in advance',
        },
      });
    }
    
    // Weekend
    if (intent.isWeekend) {
      drivers.push({
        id: uuid(),
        type: 'weekend',
        label: { pl: 'Realizacja weekendowa', en: 'Weekend production' },
        description: {
          pl: 'Realizacja w weekend wiąże się z dopłatą',
          en: 'Weekend production incurs additional fees',
        },
        impact: {
          amount: Math.round((rateCard.multipliers.weekend - 1) * 100),
          isRange: false,
        },
        canAvoid: true,
        avoidSuggestion: {
          pl: 'Rozważ realizację w dni robocze',
          en: 'Consider weekday production',
        },
      });
    }
    
    // Travel
    if (intent.travelDistanceKm && intent.travelDistanceKm > 50) {
      const travelCost = intent.travelDistanceKm * rateCard.travelRates.perKm * 2;
      drivers.push({
        id: uuid(),
        type: 'travel',
        label: { pl: 'Dojazd poza miasto', en: 'Out-of-town travel' },
        description: {
          pl: `Dojazd ${intent.travelDistanceKm} km (w obie strony: ${intent.travelDistanceKm * 2} km)`,
          en: `Travel ${intent.travelDistanceKm} km (round trip: ${intent.travelDistanceKm * 2} km)`,
        },
        impact: {
          amount: travelCost,
          isRange: false,
        },
        canAvoid: true,
        avoidSuggestion: {
          pl: 'Rozważ realizację w studiu lub bliżej siedziby',
          en: 'Consider studio or closer location',
        },
      });
    }
    
    return drivers;
  }
  
  // --------------------------------------------------------------------------
  // GENERATE SMART QUESTIONS
  // --------------------------------------------------------------------------
  
  private generateSmartQuestions(intent: EstimationIntent, timeEstimate: TimeEstimate): SmartQuestion[] {
    const questions: SmartQuestion[] = [];
    
    // Location question (if not specified)
    if (!intent.locationType || intent.locationType === 'tbd') {
      questions.push({
        id: uuid(),
        questionKey: 'location_type',
        questionText: {
          pl: 'Gdzie ma odbyć się realizacja?',
          en: 'Where will the production take place?',
        },
        answerType: 'single_choice',
        options: [
          { value: 'studio', label: { pl: 'Studio HITRO', en: 'HITRO Studio' }, priceModifier: 800 },
          { value: 'client_location', label: { pl: 'Lokalizacja klienta', en: 'Client location' }, priceModifier: 0 },
          { value: 'outdoor', label: { pl: 'Plener', en: 'Outdoor' }, priceModifier: 500 },
        ],
        impactScore: 85,
        affectsField: 'locationType',
        isRequired: true,
        priceImpact: {
          description: 'Location affects equipment, travel, and setup costs',
          direction: 'both',
        },
      });
    }
    
    // Segment duration question
    questions.push({
      id: uuid(),
      questionKey: 'segment_duration',
      questionText: {
        pl: 'Jak długie powinny być segmenty z każdym uczestnikiem?',
        en: 'How long should each participant segment be?',
      },
      answerType: 'single_choice',
      options: [
        { value: 'short', label: { pl: 'Krótkie (5-10 min)', en: 'Short (5-10 min)' } },
        { value: 'standard', label: { pl: 'Standardowe (15-30 min)', en: 'Standard (15-30 min)' } },
        { value: 'extended', label: { pl: 'Rozbudowane (45+ min)', en: 'Extended (45+ min)' } },
      ],
      impactScore: 70,
      affectsField: 'segmentDuration',
      isRequired: false,
    });
    
    // Add-ons question (if none specified)
    if (!intent.addOns || intent.addOns.length === 0) {
      questions.push({
        id: uuid(),
        questionKey: 'add_ons',
        questionText: {
          pl: 'Czy potrzebujesz dodatkowych usług?',
          en: 'Do you need any additional services?',
        },
        answerType: 'multi_choice',
        options: [
          { value: 'makeup', label: { pl: 'Makijaż', en: 'Makeup' }, priceModifier: 200 },
          { value: 'styling', label: { pl: 'Stylizacja', en: 'Styling' }, priceModifier: 300 },
          { value: 'catering', label: { pl: 'Catering', en: 'Catering' }, priceModifier: 100 },
          { value: 'teleprompter', label: { pl: 'Teleprompter', en: 'Teleprompter' }, priceModifier: 400 },
        ],
        impactScore: 50,
        affectsField: 'addOns',
        isRequired: false,
        priceImpact: {
          description: 'Add-ons are charged per item or per person',
          direction: 'increase',
        },
      });
    }
    
    // Sort by impact and limit to 3
    return questions
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 3);
  }
  
  // --------------------------------------------------------------------------
  // HELPERS
  // --------------------------------------------------------------------------
  
  private getRushMultiplier(intent: EstimationIntent, rateCard: RateCard): number {
    if (!intent.preferredDate) return 1;
    
    const daysUntil = Math.ceil(
      (new Date(intent.preferredDate).getTime() - Date.now()) / (24 * 60 * 60 * 1000),
    );
    
    if (daysUntil < 1) return rateCard.multipliers.rush.level3;
    if (daysUntil < 3) return rateCard.multipliers.rush.level2;
    if (daysUntil < 7) return rateCard.multipliers.rush.level1;
    
    return 1;
  }
  
  private calculateDraftConfidence(timeEstimate: TimeEstimate): 'HIGH' | 'MEDIUM' | 'LOW' {
    if (timeEstimate.confidence >= 0.8) return 'HIGH';
    if (timeEstimate.confidence >= 0.6) return 'MEDIUM';
    return 'LOW';
  }
  
  private buildResponse(session: AutoQuoteSession): AutoQuoteResponseDto {
    const drafts: QuoteDraftSummary[] = session.drafts.map(d => ({
      id: d.id,
      variant: d.variant,
      variantLabel: d.variantLabel,
      totalPrice: d.totalPrice,
      priceRange: d.priceRange,
      deliveryDays: d.deliveryDays,
      confidence: d.confidence,
      isRecommended: d.isRecommended,
      highlights: this.getDraftHighlights(d),
    }));
    
    const lowestConfidence = session.drafts.reduce(
      (min, d) => (d.confidenceScore < min ? d.confidenceScore : min),
      100,
    );
    
    return {
      sessionId: session.id,
      status: session.status,
      drafts,
      recommendedDraftId: session.recommendedDraftId,
      pendingQuestions: session.pendingQuestions,
      answeredQuestions: session.answeredQuestions,
      overallConfidence: lowestConfidence >= 80 ? 'HIGH' : lowestConfidence >= 60 ? 'MEDIUM' : 'LOW',
      canSendToClient: session.status === 'approved' && session.pendingQuestions.length === 0,
      requiresMoreInfo: session.pendingQuestions.some(q => q.isRequired),
    };
  }
  
  private getDraftHighlights(draft: QuoteDraft): string[] {
    const highlights: string[] = [];
    
    switch (draft.variant) {
      case 'A':
        highlights.push('Najniższa cena');
        highlights.push('Standardowa dostawa');
        break;
      case 'B':
        highlights.push('Rekomendowany');
        highlights.push('Najlepsza wartość');
        highlights.push('Wszystkie dodatki');
        break;
      case 'C':
        highlights.push('Pełna obsługa');
        highlights.push('Ekspresowa dostawa');
        highlights.push('Sprzęt premium');
        break;
    }
    
    return highlights;
  }
  
  // --------------------------------------------------------------------------
  // DATABASE OPERATIONS (MVP: In-memory, later Supabase)
  // --------------------------------------------------------------------------
  
  private sessionsCache = new Map<string, AutoQuoteSession>();
  
  private async storeSession(session: AutoQuoteSession): Promise<void> {
    this.sessionsCache.set(session.id, session);
    // TODO: Persist to Supabase
    // await this.db.query(`INSERT INTO auto_quote_sessions ...`);
  }
  
  private async updateSession(session: AutoQuoteSession): Promise<void> {
    this.sessionsCache.set(session.id, session);
    // TODO: Update in Supabase
  }
  
  private async getSession(id: string): Promise<AutoQuoteSession | null> {
    return this.sessionsCache.get(id) || null;
    // TODO: Fetch from Supabase
  }
  
  private async getRateCard(): Promise<RateCard> {
    // TODO: Fetch active rate card from DB
    return DEFAULT_RATE_CARD;
  }
}
