import { ConsultationStatus } from '../types/userProfile';

/**
 * HITRO Consultation Resolution Engine
 * 
 * Handles no-show scenarios, reschedule validation, refund calculation,
 * and credit allocation following fair resolution policies.
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type ResolutionScenario = 
  | 'CLIENT_NO_SHOW' 
  | 'CONSULTANT_NO_SHOW' 
  | 'BOTH_ABSENT'
  | 'DISPUTED'
  | 'TECHNICAL_FAILURE';

export type ResolutionActionType = 
  | 'RESCHEDULE' 
  | 'REFUND' 
  | 'CREDIT'
  | 'PENALTY'
  | 'ESCALATE';

export interface ResolutionOption {
  action: ResolutionActionType;
  label: {
    pl: string;
    en: string;
  };
  description: {
    pl: string;
    en: string;
  };
  isPrimary: boolean; // Recommended action
  metadata?: {
    creditAmount?: number;
    refundPercentage?: number;
    bonusMinutes?: number;
    requiresApproval?: boolean;
    priority?: 'normal' | 'high' | 'urgent';
  };
}

export interface RescheduleEligibility {
  isEligible: boolean;
  reason?: string;
  freeReschedulesRemaining: number;
  requiresPayment?: boolean;
  paymentAmount?: number;
  expiresAt?: string; // ISO datetime
}

export interface ResolutionMetadata {
  consultationId: string;
  userId: string;
  scenario: ResolutionScenario;
  reason?: string;
  notes?: string;
  proposedDate?: string;
  proposedTime?: string;
}

export interface ResolutionResult {
  success: boolean;
  message: {
    pl: string;
    en: string;
  };
  actions: Array<{
    type: 'NOTIFICATION' | 'CREDIT' | 'REFUND' | 'STATUS_UPDATE' | 'PENALTY';
    target: string; // user ID
    details: any;
  }>;
}

export interface PrepaidMinutes {
  totalMinutes: number;
  usedMinutes: number;
  remainingMinutes: number;
  expiresAt?: string;
}

// ============================================================================
// RESOLUTION POLICIES (Configuration)
// ============================================================================

const RESOLUTION_POLICIES = {
  CLIENT_NO_SHOW: {
    freeReschedules: 1, // One free reschedule per consultation
    rescheduleWindowDays: 14, // Must reschedule within 14 days
    secondNoShowPenalty: 0.5, // Lose 50% of value on second no-show
    refundEligible: true,
    refundRequiresReview: true,
  },
  CONSULTANT_NO_SHOW: {
    autoRefundEligible: true,
    clientBonusMinutes: 15, // +15 min free on reschedule
    consultantPenalty: 'NO_PAYOUT', // Consultant doesn't get paid
    reputationImpact: true,
    priorityReschedule: true,
  },
  BOTH_ABSENT: {
    freeReschedules: 1,
    requiresEscalation: false, // Can auto-resolve
    refundEligible: true,
  },
  TECHNICAL_FAILURE: {
    autoReschedule: true,
    noPenalty: true,
    creditBonus: 0, // No bonus, just reschedule
  },
  DISPUTED: {
    requiresAdminReview: true,
    escalateImmediately: true,
  }
};

// ============================================================================
// CONSULTATION RESOLUTION ENGINE
// ============================================================================

export class ConsultationResolutionEngine {
  
  /**
   * Get available resolution options based on scenario
   */
  static getResolutionOptions(
    consultation: ConsultationStatus,
    scenario: ResolutionScenario,
    userType: 'client' | 'consultant'
  ): ResolutionOption[] {
    const options: ResolutionOption[] = [];

    switch (scenario) {
      case 'CLIENT_NO_SHOW':
        if (userType === 'client') {
          options.push({
            action: 'RESCHEDULE',
            label: { pl: 'Przełóż (bez dopłaty)', en: 'Reschedule (no charge)' },
            description: { 
              pl: 'Jedno darmowe przełożenie w ramach zakupionej konsultacji', 
              en: 'One free reschedule within your purchased consultation' 
            },
            isPrimary: true,
            metadata: {
              requiresApproval: false,
              priority: 'normal'
            }
          });

          options.push({
            action: 'REFUND',
            label: { pl: 'Poproś o zwrot', en: 'Request refund' },
            description: { 
              pl: 'Możesz poprosić o zwrot środków (wymaga review)', 
              en: 'You can request a refund (requires review)' 
            },
            isPrimary: false,
            metadata: {
              refundPercentage: 100,
              requiresApproval: true
            }
          });
        } else {
          // Consultant view
          options.push({
            action: 'RESCHEDULE',
            label: { pl: 'Zaproponuj nowe terminy', en: 'Offer new slots' },
            description: { 
              pl: 'Pomóż klientowi przełożyć konsultację', 
              en: 'Help client reschedule consultation' 
            },
            isPrimary: true
          });
        }
        break;

      case 'CONSULTANT_NO_SHOW':
        if (userType === 'client') {
          options.push({
            action: 'RESCHEDULE',
            label: { pl: 'Przełóż ASAP', en: 'Reschedule ASAP' },
            description: { 
              pl: 'Dostaniesz priorytetowy termin + 15 min gratis', 
              en: 'You\'ll get priority scheduling + 15 min free' 
            },
            isPrimary: true,
            metadata: {
              bonusMinutes: 15,
              priority: 'high'
            }
          });

          options.push({
            action: 'REFUND',
            label: { pl: 'Zwrot środków', en: 'Get refund' },
            description: { 
              pl: 'Zwrot pełnej kwoty bez pytań', 
              en: 'Full refund, no questions asked' 
            },
            isPrimary: false,
            metadata: {
              refundPercentage: 100,
              requiresApproval: false // Auto-approved
            }
          });
        } else {
          // Consultant view
          options.push({
            action: 'ESCALATE',
            label: { pl: 'Wyjaśnij sytuację', en: 'Explain situation' },
            description: { 
              pl: 'Opisz co się stało i zaproponuj rozwiązanie', 
              en: 'Describe what happened and propose a solution' 
            },
            isPrimary: true,
            metadata: {
              requiresApproval: true
            }
          });
        }
        break;

      case 'BOTH_ABSENT':
        options.push({
          action: 'RESCHEDULE',
          label: { pl: 'Przełóż teraz', en: 'Reschedule now' },
          description: { 
            pl: 'Znajdźmy nowy termin który pasuje obu stronom', 
            en: 'Let\'s find a new time that works for both' 
          },
          isPrimary: true
        });

        options.push({
          action: 'ESCALATE',
          label: { pl: 'Poproś HITRO o rozwiązanie', en: 'Ask HITRO to resolve' },
          description: { 
            pl: 'Pomożemy wyjaśnić co się stało', 
            en: 'We\'ll help clarify what happened' 
          },
          isPrimary: false,
          metadata: {
            requiresApproval: true
          }
        });
        break;

      case 'TECHNICAL_FAILURE':
        options.push({
          action: 'RESCHEDULE',
          label: { pl: 'Przełóż bez kary', en: 'Reschedule (no penalty)' },
          description: { 
            pl: 'Problemy techniczne - reschedule bez opłat', 
            en: 'Technical issues - reschedule free of charge' 
          },
          isPrimary: true,
          metadata: {
            priority: 'high'
          }
        });
        break;

      case 'DISPUTED':
        options.push({
          action: 'ESCALATE',
          label: { pl: 'Zgłoś spór', en: 'Report dispute' },
          description: { 
            pl: 'Administrator przejrzy sytuację i rozstrzygnie', 
            en: 'Admin will review and resolve' 
          },
          isPrimary: true,
          metadata: {
            requiresApproval: true
          }
        });
        break;
    }

    return options;
  }

  /**
   * Validate if user can reschedule consultation
   */
  static validateReschedule(
    consultation: ConsultationStatus,
    userHistory?: {
      totalNoShows: number;
      previousReschedules: number;
    }
  ): RescheduleEligibility {
    const history = userHistory || { totalNoShows: 0, previousReschedules: 0 };
    
    // Check if already used free reschedule
    const freeReschedulesUsed = history.previousReschedules;
    const freeReschedulesRemaining = Math.max(
      0, 
      RESOLUTION_POLICIES.CLIENT_NO_SHOW.freeReschedules - freeReschedulesUsed
    );

    // If second+ no-show, may require payment
    if (history.totalNoShows > 1) {
      return {
        isEligible: true,
        freeReschedulesRemaining: 0,
        requiresPayment: true,
        paymentAmount: (consultation.price || 0) * RESOLUTION_POLICIES.CLIENT_NO_SHOW.secondNoShowPenalty,
        reason: 'Multiple no-shows require rebooking fee'
      };
    }

    // Calculate expiry (14 days from original booking)
    let expiresAt: string | undefined;
    if (consultation.bookingDate) {
      const expiryDate = new Date(consultation.bookingDate);
      expiryDate.setDate(expiryDate.getDate() + RESOLUTION_POLICIES.CLIENT_NO_SHOW.rescheduleWindowDays);
      expiresAt = expiryDate.toISOString();
    }

    return {
      isEligible: true,
      freeReschedulesRemaining,
      requiresPayment: freeReschedulesRemaining === 0,
      paymentAmount: freeReschedulesRemaining === 0 ? (consultation.price || 0) : 0,
      expiresAt
    };
  }

  /**
   * Apply resolution action
   */
  static async applyResolution(
    action: ResolutionActionType,
    metadata: ResolutionMetadata
  ): Promise<ResolutionResult> {
    const { consultationId, userId, scenario, reason, notes, proposedDate, proposedTime } = metadata;

    const actions: ResolutionResult['actions'] = [];

    switch (action) {
      case 'RESCHEDULE':
        // Update consultation status to RESCHEDULED
        actions.push({
          type: 'STATUS_UPDATE',
          target: consultationId,
          details: {
            status: 'RESCHEDULED',
            rescheduleProposal: {
              proposedBy: 'CLIENT',
              proposedByUserId: userId,
              proposedDate: proposedDate || '',
              proposedTime: proposedTime || '',
              reason: reason || 'No-show reschedule',
              status: 'PENDING_TALENT_APPROVAL',
              proposedAt: new Date().toISOString()
            }
          }
        });

        // Add bonus minutes if consultant no-show
        if (scenario === 'CONSULTANT_NO_SHOW') {
          actions.push({
            type: 'CREDIT',
            target: userId,
            details: {
              creditMinutes: RESOLUTION_POLICIES.CONSULTANT_NO_SHOW.clientBonusMinutes,
              reason: 'Apology bonus for consultant no-show'
            }
          });
        }

        // Notify other party
        actions.push({
          type: 'NOTIFICATION',
          target: 'OTHER_PARTY',
          details: {
            type: 'RESCHEDULE_REQUESTED',
            message: 'Client has requested to reschedule'
          }
        });

        return {
          success: true,
          message: {
            pl: 'Propozycja przełożenia wysłana',
            en: 'Reschedule proposal sent'
          },
          actions
        };

      case 'REFUND':
        // Process refund
        actions.push({
          type: 'REFUND',
          target: userId,
          details: {
            consultationId,
            amount: metadata.scenario === 'CONSULTANT_NO_SHOW' ? 100 : 100, // 100% refund
            requiresApproval: scenario === 'CLIENT_NO_SHOW', // Client no-show requires review
            reason: reason || 'Consultation no-show refund'
          }
        });

        actions.push({
          type: 'STATUS_UPDATE',
          target: consultationId,
          details: {
            status: 'CANCELLED'
          }
        });

        actions.push({
          type: 'NOTIFICATION',
          target: userId,
          details: {
            type: 'REFUND_INITIATED',
            message: scenario === 'CLIENT_NO_SHOW' 
              ? 'Refund request submitted for review'
              : 'Refund processed automatically'
          }
        });

        return {
          success: true,
          message: {
            pl: scenario === 'CLIENT_NO_SHOW' 
              ? 'Wniosek o zwrot wysłany do rozpatrzenia'
              : 'Zwrot środków przetwarzany automatycznie',
            en: scenario === 'CLIENT_NO_SHOW'
              ? 'Refund request submitted for review'
              : 'Refund processed automatically'
          },
          actions
        };

      case 'CREDIT':
        // Add consultation credit
        actions.push({
          type: 'CREDIT',
          target: userId,
          details: {
            creditMinutes: metadata.scenario === 'CONSULTANT_NO_SHOW' ? 15 : 0,
            reason: 'No-show compensation'
          }
        });

        return {
          success: true,
          message: {
            pl: 'Kredyt dodany do konta',
            en: 'Credit added to account'
          },
          actions
        };

      case 'ESCALATE':
        // Create admin review task
        actions.push({
          type: 'NOTIFICATION',
          target: 'ADMIN',
          details: {
            type: 'REQUIRES_REVIEW',
            consultationId,
            scenario,
            reason,
            notes,
            priority: scenario === 'DISPUTED' ? 'high' : 'normal'
          }
        });

        actions.push({
          type: 'STATUS_UPDATE',
          target: consultationId,
          details: {
            status: scenario === 'DISPUTED' ? 'DISPUTED' : 'CANCELLED'
          }
        });

        return {
          success: true,
          message: {
            pl: 'Sprawa przekazana do rozpatrzenia przez administratora',
            en: 'Case escalated to admin review'
          },
          actions
        };

      case 'PENALTY':
        // Apply penalty (typically for consultant)
        actions.push({
          type: 'PENALTY',
          target: userId,
          details: {
            consultationId,
            type: 'NO_PAYOUT',
            reputationImpact: true
          }
        });

        return {
          success: true,
          message: {
            pl: 'Kara zastosowana',
            en: 'Penalty applied'
          },
          actions
        };

      default:
        return {
          success: false,
          message: {
            pl: 'Nieznana akcja',
            en: 'Unknown action'
          },
          actions: []
        };
    }
  }

  /**
   * Calculate prepaid minutes status
   */
  static getPrepaidMinutes(consultation: ConsultationStatus): PrepaidMinutes {
    const totalMinutes = consultation.duration || 0;
    const usedMinutes = consultation.attendance?.actualDurationMinutes || 0;
    const remainingMinutes = Math.max(0, totalMinutes - usedMinutes);

    // Calculate expiry (e.g., 30 days from booking)
    let expiresAt: string | undefined;
    if (consultation.bookingDate) {
      const expiry = new Date(consultation.bookingDate);
      expiry.setDate(expiry.getDate() + 30);
      expiresAt = expiry.toISOString();
    }

    return {
      totalMinutes,
      usedMinutes,
      remainingMinutes,
      expiresAt
    };
  }

  /**
   * Calculate refund amount based on scenario
   */
  static calculateRefundAmount(
    consultation: ConsultationStatus,
    scenario: ResolutionScenario
  ): number {
    const baseAmount = consultation.price || 0;

    switch (scenario) {
      case 'CONSULTANT_NO_SHOW':
        return baseAmount; // 100% refund

      case 'CLIENT_NO_SHOW':
        // Depends on admin review, but default 100%
        return baseAmount;

      case 'BOTH_ABSENT':
        return baseAmount; // 100% refund

      case 'TECHNICAL_FAILURE':
        return baseAmount; // 100% refund

      case 'DISPUTED':
        return 0; // Requires admin decision

      default:
        return 0;
    }
  }

  /**
   * Get scenario from consultation status
   */
  static getScenario(consultation: ConsultationStatus): ResolutionScenario {
    switch (consultation.status) {
      case 'MISSED_CLIENT_NO_SHOW':
        return 'CLIENT_NO_SHOW';
      case 'MISSED_CONSULTANT_NO_SHOW':
        return 'CONSULTANT_NO_SHOW';
      case 'MISSED_BOTH_ABSENT':
        return 'BOTH_ABSENT';
      case 'DISPUTED':
        return 'DISPUTED';
      case 'TECHNICAL_FAILURE':
        return 'TECHNICAL_FAILURE';
      default:
        return 'CLIENT_NO_SHOW'; // Default fallback
    }
  }
}
