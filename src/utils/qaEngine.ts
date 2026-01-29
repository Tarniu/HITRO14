import { TalentLevel } from './gamificationEngine';

export type GatingStatus = 'hard-gated' | 'soft-gated' | 'eligible';

export interface RiskFlag {
  id: string;
  type: 'no-show' | 'high-decline' | 'low-sla' | 'frequent-reschedule' | 'rate-anomaly' | 'missing-critical';
  label: string;
  description: string;
  detectedAt: Date;
  severity: 'high' | 'medium' | 'low';
}

export interface MissingItem {
  id: string;
  label: string;
  type: 'availability' | 'portfolio' | 'payout' | 'legal' | 'tools' | 'calendar';
  isHardGate: boolean;
}

export interface TalentQAProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  role: string;
  level: TalentLevel;
  city: string;
  completenessScore: number; // 0-100
  gatingStatus: GatingStatus;
  missingItems: MissingItem[];
  riskFlags: RiskFlag[];
  lastUpdated: Date;
  
  // Detailed stats for review
  stats: {
    slaResponse: number; // %
    onTimeDelivery: number; // %
    declineRate: number; // %
    noShows: number;
    completedProjects: number;
  };

  // Statuses
  payoutReady: boolean;
  legalConsents: boolean;
  mentorOptIn: boolean;
  hasDemoMode: boolean;
}

// MOCK DATA GENERATOR
export const generateMockQATalents = (): TalentQAProfile[] => {
  return [
    {
      id: 't1',
      name: 'Anna Kowalska',
      email: 'anna@example.com',
      role: 'Video Editor',
      level: 'Pro',
      city: 'Warsaw',
      completenessScore: 92,
      gatingStatus: 'eligible',
      missingItems: [],
      riskFlags: [],
      lastUpdated: new Date(),
      stats: { slaResponse: 98, onTimeDelivery: 100, declineRate: 5, noShows: 0, completedProjects: 12 },
      payoutReady: true,
      legalConsents: true,
      mentorOptIn: false,
      hasDemoMode: true
    },
    {
      id: 't2',
      name: 'John Smith',
      email: 'john@example.com',
      role: 'Camera Operator',
      level: 'Starter',
      city: 'Krakow',
      completenessScore: 45,
      gatingStatus: 'hard-gated',
      missingItems: [
        { id: 'm1', label: 'Payout Setup', type: 'payout', isHardGate: true },
        { id: 'm2', label: 'Legal Consents', type: 'legal', isHardGate: true }
      ],
      riskFlags: [
        { id: 'r1', type: 'missing-critical', label: 'Critical Data Missing', description: 'Cannot pay talent', detectedAt: new Date(), severity: 'high' }
      ],
      lastUpdated: new Date(Date.now() - 86400000 * 2),
      stats: { slaResponse: 0, onTimeDelivery: 0, declineRate: 0, noShows: 0, completedProjects: 0 },
      payoutReady: false,
      legalConsents: false,
      mentorOptIn: true,
      hasDemoMode: false
    },
    {
      id: 't3',
      name: 'Marek Nowak',
      email: 'marek@example.com',
      role: 'Sound Engineer',
      level: 'Pro',
      city: 'Gdansk',
      completenessScore: 78,
      gatingStatus: 'soft-gated',
      missingItems: [
        { id: 'm3', label: 'Portfolio (1 more link)', type: 'portfolio', isHardGate: false }
      ],
      riskFlags: [
        { id: 'r2', type: 'low-sla', label: 'Low SLA Response', description: 'Avg response > 4h', detectedAt: new Date(), severity: 'medium' }
      ],
      lastUpdated: new Date(Date.now() - 86400000 * 5),
      stats: { slaResponse: 60, onTimeDelivery: 90, declineRate: 15, noShows: 0, completedProjects: 5 },
      payoutReady: true,
      legalConsents: true,
      mentorOptIn: false,
      hasDemoMode: true
    },
    {
      id: 't4',
      name: 'Ewa Wiśniewska',
      email: 'ewa@example.com',
      role: 'Colorist',
      level: 'Elite',
      city: 'Remote',
      completenessScore: 88,
      gatingStatus: 'eligible',
      missingItems: [],
      riskFlags: [
        { id: 'r3', type: 'high-decline', label: 'High Decline Rate', description: 'Declined 50% of recent offers', detectedAt: new Date(), severity: 'low' }
      ],
      lastUpdated: new Date(),
      stats: { slaResponse: 95, onTimeDelivery: 99, declineRate: 50, noShows: 0, completedProjects: 45 },
      payoutReady: true,
      legalConsents: true,
      mentorOptIn: false,
      hasDemoMode: true
    }
  ];
};

export const getMessageTemplate = (missingType: string, talentName: string) => {
  switch (missingType) {
    case 'availability':
      return `Hi ${talentName}, we noticed your availability calendar is empty. To match you with offers, please define your working hours. It takes 30 seconds.`;
    case 'portfolio':
      return `Hi ${talentName}, your profile needs 1-3 more portfolio links to unlock premium clients. Can you update this today?`;
    case 'payout':
      return `Hi ${talentName}, critical update: please complete your payout setup so we can process payments for your upcoming tasks.`;
    case 'legal':
      return `Hi ${talentName}, please accept the latest legal consents to remain eligible for new offers.`;
    default:
      return `Hi ${talentName}, there is an update required on your profile to improve your matching score.`;
  }
};
