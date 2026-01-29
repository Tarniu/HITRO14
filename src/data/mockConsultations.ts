import { ConsultationStatus } from '../types/userProfile';

/**
 * Mock consultation data for testing all no-show scenarios
 */

// Helper to create dates relative to now
const getRelativeDate = (daysOffset: number, timeString: string = '10:00'): string => {
  const date = new Date();
  date.setDate(date.getDate() + daysOffset);
  const [hours, minutes] = timeString.split(':');
  date.setHours(parseInt(hours), parseInt(minutes), 0, 0);
  return date.toISOString();
};

const formatPolishDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

export const MOCK_CONSULTATIONS: ConsultationStatus[] = [
  // ============================================================================
  // UPCOMING CONSULTATIONS
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(2, '14:00')),
    scheduledTime: '14:00',
    scheduledDateTime: getRelativeDate(2, '14:00'),
    isPaid: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'CONFIRMED',
    bookingDate: getRelativeDate(-5),
    bookingId: 'upcoming-001',
    brandId: 'brand-nike',
    brandName: 'Nike Poland',
    specialistName: 'Anna Wiśniewska',
    specialistId: 'specialist-001',
    specialistAvatar: 'https://i.pravatar.cc/150?img=1',
    specialistRole: 'Brand Specialist',
    meetingLink: 'https://meet.google.com/abc-defg-hij',
    productionManagerName: 'Michał Kowalski',
    productionManagerId: 'pm-001',
  },

  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(0, '16:30')),
    scheduledTime: '16:30',
    scheduledDateTime: getRelativeDate(0, '16:30'),
    isPaid: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'CONFIRMED',
    bookingDate: getRelativeDate(-3),
    bookingId: 'upcoming-002',
    brandId: 'brand-adidas',
    brandName: 'Adidas Originals',
    specialistName: 'Tomasz Nowak',
    specialistId: 'specialist-002',
    specialistAvatar: 'https://i.pravatar.cc/150?img=12',
    specialistRole: 'Creative Director',
    meetingLink: 'https://zoom.us/j/123456789',
  },

  // ============================================================================
  // MISSED: CLIENT NO-SHOW
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-1, '10:00')),
    scheduledTime: '10:00',
    scheduledDateTime: getRelativeDate(-1, '10:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_CLIENT_NO_SHOW',
    bookingDate: getRelativeDate(-10),
    bookingId: 'missed-client-001',
    brandId: 'brand-redbull',
    brandName: 'Red Bull Poland',
    specialistName: 'Kasia Lewandowska',
    specialistId: 'specialist-003',
    specialistAvatar: 'https://i.pravatar.cc/150?img=5',
    specialistRole: 'Video Producer',
    meetingLink: 'https://meet.google.com/xyz-abcd-efg',
    noShowAt: getRelativeDate(-1, '10:12'),
    attendance: {
      clientJoinedAt: undefined,
      consultantJoinedAt: getRelativeDate(-1, '09:58'),
      consultantLeftAt: getRelativeDate(-1, '10:15'),
      joinedVia: 'web',
      clientRunningLate: false,
      consultantRunningLate: false,
    },
  },

  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-3, '14:00')),
    scheduledTime: '14:00',
    scheduledDateTime: getRelativeDate(-3, '14:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_CLIENT_NO_SHOW',
    bookingDate: getRelativeDate(-15),
    bookingId: 'missed-client-002',
    brandId: 'brand-samsung',
    brandName: 'Samsung Poland',
    specialistName: 'Piotr Mazur',
    specialistId: 'specialist-004',
    specialistAvatar: 'https://i.pravatar.cc/150?img=8',
    specialistRole: 'Tech Content Specialist',
    meetingLink: 'https://teams.microsoft.com/l/meetup',
    noShowAt: getRelativeDate(-3, '14:11'),
    attendance: {
      clientJoinedAt: undefined,
      consultantJoinedAt: getRelativeDate(-3, '13:59'),
      consultantLeftAt: getRelativeDate(-3, '14:12'),
      joinedVia: 'web',
    },
  },

  // ============================================================================
  // MISSED: CONSULTANT NO-SHOW
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-2, '11:00')),
    scheduledTime: '11:00',
    scheduledDateTime: getRelativeDate(-2, '11:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_CONSULTANT_NO_SHOW',
    bookingDate: getRelativeDate(-12),
    bookingId: 'missed-consultant-001',
    brandId: 'brand-ikea',
    brandName: 'IKEA Poland',
    specialistName: 'Ewa Dąbrowska',
    specialistId: 'specialist-005',
    specialistAvatar: 'https://i.pravatar.cc/150?img=9',
    specialistRole: 'Interior Content Creator',
    meetingLink: 'https://meet.google.com/ikea-consult',
    noShowAt: getRelativeDate(-2, '11:12'),
    attendance: {
      clientJoinedAt: getRelativeDate(-2, '10:58'),
      consultantJoinedAt: undefined,
      clientLeftAt: getRelativeDate(-2, '11:15'),
      joinedVia: 'web',
      clientRunningLate: false,
      consultantRunningLate: false,
    },
  },

  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-4, '09:30')),
    scheduledTime: '09:30',
    scheduledDateTime: getRelativeDate(-4, '09:30'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_CONSULTANT_NO_SHOW',
    bookingDate: getRelativeDate(-18),
    bookingId: 'missed-consultant-002',
    brandId: 'brand-zalando',
    brandName: 'Zalando Poland',
    specialistName: 'Jan Kowalczyk',
    specialistId: 'specialist-006',
    specialistAvatar: 'https://i.pravatar.cc/150?img=11',
    specialistRole: 'Fashion Content Director',
    meetingLink: 'https://zoom.us/j/zalando123',
    noShowAt: getRelativeDate(-4, '09:42'),
    attendance: {
      clientJoinedAt: getRelativeDate(-4, '09:28'),
      consultantJoinedAt: undefined,
      clientLeftAt: getRelativeDate(-4, '09:45'),
      joinedVia: 'mobile',
    },
  },

  // ============================================================================
  // MISSED: BOTH ABSENT
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-5, '15:00')),
    scheduledTime: '15:00',
    scheduledDateTime: getRelativeDate(-5, '15:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_BOTH_ABSENT',
    bookingDate: getRelativeDate(-20),
    bookingId: 'missed-both-001',
    brandId: 'brand-cocacola',
    brandName: 'Coca-Cola Poland',
    specialistName: 'Magda Zielińska',
    specialistId: 'specialist-007',
    specialistAvatar: 'https://i.pravatar.cc/150?img=20',
    specialistRole: 'Brand Strategist',
    meetingLink: 'https://meet.google.com/cocacola-meet',
    noShowAt: getRelativeDate(-5, '15:12'),
    attendance: {
      clientJoinedAt: undefined,
      consultantJoinedAt: undefined,
      joinedVia: 'web',
    },
  },

  // ============================================================================
  // DISPUTED
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-6, '13:00')),
    scheduledTime: '13:00',
    scheduledDateTime: getRelativeDate(-6, '13:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'DISPUTED',
    bookingDate: getRelativeDate(-25),
    bookingId: 'disputed-001',
    brandId: 'brand-spotify',
    brandName: 'Spotify Poland',
    specialistName: 'Łukasz Górski',
    specialistId: 'specialist-008',
    specialistAvatar: 'https://i.pravatar.cc/150?img=13',
    specialistRole: 'Audio Content Specialist',
    meetingLink: 'https://meet.google.com/spotify-audio',
    noShowAt: getRelativeDate(-6, '13:12'),
    attendance: {
      clientJoinedAt: undefined, // Client claims they joined
      consultantJoinedAt: getRelativeDate(-6, '13:01'),
      consultantLeftAt: getRelativeDate(-6, '13:15'),
      joinedVia: 'web',
    },
  },

  // ============================================================================
  // COMPLETED (PAST)
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-7, '10:00')),
    scheduledTime: '10:00',
    scheduledDateTime: getRelativeDate(-7, '10:00'),
    isPaid: true,
    isCompleted: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'COMPLETED',
    bookingDate: getRelativeDate(-30),
    bookingId: 'completed-001',
    brandId: 'brand-netflix',
    brandName: 'Netflix Poland',
    specialistName: 'Monika Wójcik',
    specialistId: 'specialist-009',
    specialistAvatar: 'https://i.pravatar.cc/150?img=25',
    specialistRole: 'Video Content Director',
    meetingLink: 'https://zoom.us/j/netflix789',
    completedAt: getRelativeDate(-7, '11:30'),
    summary: 'Omówiliśmy strategię content marketingu dla nowego serialu. Zaplanowaliśmy 5 kampanii video.',
    recommendations: [
      'Stwórz teaser campaign 2 tygodnie przed premierą',
      'Wykorzystaj influencerów do behind-the-scenes content',
      'Przygotuj interactive social media posts'
    ],
    attendance: {
      clientJoinedAt: getRelativeDate(-7, '09:58'),
      consultantJoinedAt: getRelativeDate(-7, '10:00'),
      clientLeftAt: getRelativeDate(-7, '11:28'),
      consultantLeftAt: getRelativeDate(-7, '11:30'),
      actualDurationMinutes: 90,
      joinedVia: 'web',
    },
  },

  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-14, '14:30')),
    scheduledTime: '14:30',
    scheduledDateTime: getRelativeDate(-14, '14:30'),
    isPaid: true,
    isCompleted: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'COMPLETED',
    bookingDate: getRelativeDate(-40),
    bookingId: 'completed-002',
    brandId: 'brand-apple',
    brandName: 'Apple Poland',
    specialistName: 'Bartosz Kowal',
    specialistId: 'specialist-010',
    specialistAvatar: 'https://i.pravatar.cc/150?img=33',
    specialistRole: 'Premium Brand Consultant',
    meetingLink: 'https://meet.google.com/apple-premium',
    completedAt: getRelativeDate(-14, '16:00'),
    summary: 'Przygotowaliśmy koncept premium video kampanii produktowej. Focus na storytelling i emocje.',
    recommendations: [
      'Minimalistyczny styl wizualny',
      'Muzyka emocjonalna, bez słów',
      'Długie kadry, slow motion'
    ],
    attendance: {
      clientJoinedAt: getRelativeDate(-14, '14:28'),
      consultantJoinedAt: getRelativeDate(-14, '14:30'),
      clientLeftAt: getRelativeDate(-14, '15:58'),
      consultantLeftAt: getRelativeDate(-14, '16:00'),
      actualDurationMinutes: 90,
      joinedVia: 'web',
    },
  },

  // ============================================================================
  // RESOLVED (with reschedule proposal)
  // ============================================================================
  
  {
    isBooked: true,
    type: 'short',
    scheduledDate: formatPolishDate(getRelativeDate(-8, '12:00')),
    scheduledTime: '12:00',
    scheduledDateTime: getRelativeDate(-8, '12:00'),
    isPaid: true,
    isCompleted: false,
    wasNoShow: true,
    price: 299,
    duration: 90,
    currency: 'PLN',
    status: 'MISSED_CLIENT_NO_SHOW',
    bookingDate: getRelativeDate(-35),
    bookingId: 'resolved-001',
    brandId: 'brand-puma',
    brandName: 'Puma Poland',
    specialistName: 'Kamila Nowacka',
    specialistId: 'specialist-011',
    specialistAvatar: 'https://i.pravatar.cc/150?img=28',
    specialistRole: 'Sports Content Creator',
    meetingLink: 'https://zoom.us/j/puma-sports',
    noShowAt: getRelativeDate(-8, '12:12'),
    attendance: {
      clientJoinedAt: undefined,
      consultantJoinedAt: getRelativeDate(-8, '11:59'),
      consultantLeftAt: getRelativeDate(-8, '12:15'),
      joinedVia: 'web',
    },
    rescheduleProposal: {
      proposedBy: 'CLIENT',
      proposedByUserId: 'client-001',
      proposedByUserName: 'Kamil Testowy',
      proposedDate: getRelativeDate(5),
      proposedTime: '15:00',
      proposedDateTime: getRelativeDate(5, '15:00'),
      reason: 'Emergency meeting at work, sorry for missing',
      status: 'ACCEPTED',
      proposedAt: getRelativeDate(-7, '18:00'),
      respondedAt: getRelativeDate(-7, '19:30'),
    },
  },
];

// ============================================================================
// MOCK ADMIN DATA (for Admin Calls Ops Panel)
// ============================================================================

export const MOCK_MISSED_CALLS_WITH_METADATA = MOCK_CONSULTATIONS
  .filter(c => 
    c.status?.includes('MISSED') || 
    c.status === 'DISPUTED'
  )
  .map(c => ({
    ...c,
    clientName: 'Kamil Testowy',
    clientId: 'client-001',
    consultantName: c.specialistName || 'Unknown',
    consultantId: c.specialistId || 'unknown',
    evidence: {
      clientJoined: !!c.attendance?.clientJoinedAt,
      consultantJoined: !!c.attendance?.consultantJoinedAt,
      clientJoinedAt: c.attendance?.clientJoinedAt,
      consultantJoinedAt: c.attendance?.consultantJoinedAt,
    },
    resolutionState: c.rescheduleProposal?.status === 'ACCEPTED' 
      ? 'RESOLVED' as const
      : c.status === 'DISPUTED'
      ? 'DISPUTED' as const
      : 'PENDING' as const,
  }));

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getConsultationsByStatus(
  consultations: ConsultationStatus[],
  status: ConsultationStatus['status']
): ConsultationStatus[] {
  return consultations.filter(c => c.status === status);
}

export function getUpcomingConsultations(
  consultations: ConsultationStatus[]
): ConsultationStatus[] {
  const now = new Date();
  return consultations.filter(c => {
    if (!c.scheduledDateTime) return false;
    const scheduled = new Date(c.scheduledDateTime);
    return scheduled >= now && (c.status === 'CONFIRMED' || c.status === 'SCHEDULED_AWAITING_CONFIRMATION');
  });
}

export function getMissedConsultations(
  consultations: ConsultationStatus[]
): ConsultationStatus[] {
  return consultations.filter(c => 
    c.status === 'MISSED_CLIENT_NO_SHOW' ||
    c.status === 'MISSED_CONSULTANT_NO_SHOW' ||
    c.status === 'MISSED_BOTH_ABSENT' ||
    c.status === 'DISPUTED' ||
    (c.status === 'NO_SHOW' && c.wasNoShow)
  );
}

export function getPastConsultations(
  consultations: ConsultationStatus[]
): ConsultationStatus[] {
  const now = new Date();
  return consultations.filter(c => {
    if (!c.scheduledDateTime) return false;
    const scheduled = new Date(c.scheduledDateTime);
    return scheduled < now && (c.status === 'COMPLETED' || c.status === 'CANCELLED');
  });
}
