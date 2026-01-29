import { User, Package, TalentProfile, Location, Order, OrderTask, Role, RoleName, Brand, TalentGearItem, GearCategory } from '../App';
import { packages } from './packages'; // CENTRALIZED PACKAGES

// Re-export for backward compatibility
export const mockPackages = packages;

// Re-export mockTalents from mockTalents.ts for components that import from mockData
export { mockTalents } from './mockTalents';

// Re-export mockOrders (empty - managed by OrderContext)
export { mockOrders } from './mockOrdersEmpty';

export const mockUsers: User[] = [
  {
    id: 'client1',
    name: 'Kamil Tarnowski',
    firstName: 'Kamil',
    lastName: 'Tarnowski',
    email: 'tarnowski.kamil95@gmail.com',
    type: 'client',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KamilT',
    phoneNumber: '+48 123 456 789',
    personalAddress: {
      street: 'Rynek',
      buildingNumber: '14',
      apartmentNumber: '5',
      postalCode: '50-101',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      instagram: '@kamiltarnowski',
      linkedin: 'https://linkedin.com/in/kamiltarnowski'
    },
    company: {
      companyName: 'Tarnowski Media Group',
      taxId: '1234567890',
      websiteUrl: 'https://tarnowskimedia.pl',
      companyAddress: {
        street: 'Świeradowska',
        buildingNumber: '47',
        postalCode: '50-559',
        city: 'Wrocław',
        country: 'Poland'
      }
    },
    // Extended profile with brands
    profile: {
      phone: '+48 123 456 789',
      preferredLanguage: 'pl',
      preferredCurrency: 'PLN',
      myBrands: [
        {
          id: 'brand-1',
          ownerUserId: 'client1',
          name: 'Tarnowski Media',
          companyName: 'Tarnowski Media Group',
          websiteUrl: 'https://tarnowskimedia.pl',
          logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=TM&backgroundColor=4f46e5',
          productsShortDesc: 'Agencja filmowa specjalizująca się w produkcji video dla B2B SaaS',
          brandVoice: {
            essence: 'Profesjonalizm z ludzką twarzą. Pomagamy firmom tworzyć autentyczne historie.',
            personality: 'Ciepły, profesjonalny, pomocny',
            toneOfVoice: 'Formalny ale przystępny, energetyczny',
            targetAudience: 'Founderzy SaaS, CMO, marketing managers',
            doSayExamples: ['Rozumiemy Twoje wyzwanie', 'Tworzymy filmy, które sprzedają', 'Od pomysłu do realizacji'],
            dontSayExamples: ['Najlepsi na rynku', 'Super oferta', 'Nie przegap okazji'],
            keywords: ['autentyczność', 'storytelling', 'ROI', 'konwersja'],
            forbiddenWords: ['tani', 'promocja', 'wyprzedaż'],
            visualNotes: 'Ciepłe kolory, naturalne światło, real people - no stock feel'
          },
          consultationStatus: {
            isBooked: true,
            type: 'short' as const,
            scheduledDate: 'piątek, 10 stycznia 2026',
            scheduledTime: '10:00',
            isPaid: true,
            price: 299,
            duration: 90,
            currency: 'PLN',
            status: 'SCHEDULED_AWAITING_CONFIRMATION' as const,
            bookingDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
            bookingId: 'booking-001',
            assignedSpecialistId: 'talent-brand-specialist-1',
            assignedSpecialistName: 'Anna Wiśniewska',
            brandId: 'brand-1',
            brandName: 'Tarnowski Media',
            specialistId: 'talent-brand-specialist-1',
            specialistName: 'Anna Wiśniewska',
            specialistAvatar: 'https://i.pravatar.cc/150?img=47',
            specialistRole: 'Brand Specialist & Creative Director',
            meetingLink: '',
            clientId: 'client1',
            clientName: 'Kamil Tarnowski',
            clientPhone: '+48 123 456 789',
            clientEmail: 'tarnowski.kamil95@gmail.com',
            confirmedByTalent: false,
            talentNotes: ''
          },
          createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'brand-2',
          ownerUserId: 'client1',
          name: 'FlowTask',
          companyName: 'FlowTask Technologies',
          websiteUrl: 'https://flowtask.io',
          logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=FT&backgroundColor=10b981',
          productsShortDesc: 'SaaS do zarządzania projektami dla zdalnych zespołów',
          brandVoice: {
            essence: 'Prosto, szybko, skutecznie. Productivity without the complexity.',
            personality: 'Minimalistyczny, nowoczesny, przyjazny',
            toneOfVoice: 'Casual, energiczny, inspirujący',
            targetAudience: 'Remote team leaders, product managers, startup founders',
            doSayExamples: ['Prostota to klucz', 'Zrób więcej, w mniej czasu', 'Flow state at work'],
            dontSayExamples: ['Skomplikowane funkcje', 'Enterprise-grade solution', 'All-in-one platform'],
            keywords: ['prostota', 'produktywność', 'flow', 'focus'],
            forbiddenWords: ['złożony', 'enterprise', 'korporacyjny'],
            visualNotes: 'Clean, minimal, bright colors (green accent), lots of white space'
          },
          createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: 'brand-3',
          ownerUserId: 'client1',
          name: 'EduVerse',
          companyName: 'EduVerse Learning Platform',
          websiteUrl: 'https://eduverse.pl',
          logoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=EV&backgroundColor=f59e0b',
          productsShortDesc: 'Platforma edukacyjna dla szkół i nauczycieli online',
          brandVoice: {
            essence: 'Edukacja przyszłości. Uczymy inaczej, lepiej, efektywniej.',
            personality: 'Inspirujący, merytoryczny, ciepły',
            toneOfVoice: 'Przyjazny, edukacyjny, motywujący',
            targetAudience: 'Nauczyciele, dyrektorzy szkół, edukatorzy online',
            doSayExamples: ['Każdy uczeń to unikatowa historia', 'Uczymy przyszłość', 'Edukacja bez barier'],
            dontSayExamples: ['Tradycyjne metody', 'Stare systemy', 'Nudne lekcje'],
            keywords: ['innowacja', 'personalizacja', 'zaangażowanie', 'rozwój'],
            forbiddenWords: ['nudny', 'tradycyjny', 'sztywny'],
            visualNotes: 'Vibrant, colorful, youthful energy, diverse people, bright learning environments'
          },
          createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
          updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
        }
      ]
    },
    // Client reward system data
    collaborationStats: {
      projectsTotal: 8,
      projectsCompleted: 7,
      avgOnTimeReviewsPercent: 85,
      avgResponseTimeHours: 6,
      clientReliabilityScore: 82,
      totalSpent: 28500,
      lastUpdated: new Date().toISOString(),
    },
    clientTier: 'PREMIUM',
    clientBenefits: {
      discountPercentNextProject: 10,
      priorityScheduling: true,
      dedicatedProducer: false,
    },
    // Availability - REQUIRED for all users
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '17:00' }, // Monday
        { dayOfWeek: 2, from: '09:00', to: '17:00' }, // Tuesday
        { dayOfWeek: 3, from: '09:00', to: '17:00' }, // Wednesday
        { dayOfWeek: 4, from: '09:00', to: '17:00' }, // Thursday
        { dayOfWeek: 5, from: '09:00', to: '15:00' }, // Friday
      ],
      exceptions: []
    },
    
    // ============================================
    // ONBOARDING FLAGS - this user has completed onboarding
    // ============================================
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(), // 120 days ago
    
    rewardHistory: [
      {
        id: 'r1',
        type: 'TIER_UP',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        description: "You've reached PREMIUM Client status! Thank you for your continued partnership.",
        details: { previousTier: 'LOYAL', newTier: 'PREMIUM' }
      },
      {
        id: 'r2',
        type: 'DISCOUNT_EARNED',
        date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        description: '10% discount unlocked for your next project',
        details: { discountPercent: 10 }
      }
    ]
  },
  {
    id: 'talent1',
    name: 'Universal Talent',
    firstName: 'Alex',
    lastName: 'Kowalski',
    email: 'tarniu95@gmail.com',
    type: 'talent',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=UniversalTalent',
    phoneNumber: '+48 987 654 321',
    personalAddress: {
      street: 'Grabiszyńska',
      buildingNumber: '241',
      postalCode: '53-234',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      instagram: '@alexkowalski_film',
      linkedin: 'https://linkedin.com/in/alexkowalski',
      youtube: 'https://youtube.com/@alexkowalskifilms'
    },
    company: {
      companyName: 'AK Productions',
      taxId: '0987654321',
      websiteUrl: 'https://akproductions.pl'
    },
    // Talent reward system data
    performanceStats: {
      tasksTotal: 24,
      tasksDoneOnTime: 22,
      tasksDoneLate: 2,
      avgLatenessHours: 0.8,
      avgClientRating: 4.7,
      avgAdminRating: 4.6,
      reliabilityScore: 87,
      lastUpdated: new Date().toISOString(),
    },
    rewardTier: 'GOLD',
    
    // Availability - REQUIRED for all users
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '08:00', to: '20:00' }, // Monday - flexible hours
        { dayOfWeek: 2, from: '08:00', to: '20:00' }, // Tuesday
        { dayOfWeek: 3, from: '08:00', to: '20:00' }, // Wednesday
        { dayOfWeek: 4, from: '08:00', to: '20:00' }, // Thursday
        { dayOfWeek: 5, from: '08:00', to: '18:00' }, // Friday
        { dayOfWeek: 6, from: '10:00', to: '16:00' }, // Saturday - limited
      ],
      exceptions: []
    },
    
    // ============================================
    // ONBOARDING FLAGS - this user has completed onboarding
    // ============================================
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(), // 90 days ago
    
    // NEW: Add profile with rolesWithLevels for testing
    profile: {
      rolesWithLevels: [
        { roleId: 'video-editor', level: 'advanced' },
        { roleId: 'colorist', level: 'intermediate' }
      ],
      portfolioLinks: [
        {
          id: 'pl1',
          type: 'youtube',
          url: 'https://youtube.com/watch?v=demo1',
          title: 'Commercial Reel 2025'
        },
        {
          id: 'pl2',
          type: 'vimeo',
          url: 'https://vimeo.com/demo2',
          title: 'Color Grading Showcase'
        },
        {
          id: 'pl3',
          type: 'website',
          url: 'https://akproductions.pl/portfolio',
          title: 'Full Portfolio'
        }
      ]
    },
    
    rewardHistory: [
      {
        id: 'r3',
        type: 'TIER_UP',
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Congratulations! You've been promoted to GOLD Talent tier for excellent performance.",
        details: { previousTier: 'SILVER', newTier: 'GOLD' }
      },
      {
        id: 'r4',
        type: 'BADGE_GAINED',
        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Earned "Reliable Pro" badge - 20+ tasks completed with high reliability!',
        details: { badge: 'RELIABLE_PRO' }
      }
    ]
  },
  {
    id: 'talent2',
    name: 'Kamil Nowak',
    firstName: 'Kamil',
    lastName: 'Nowak',
    email: 'kamil@hitro.cc',
    type: 'talent',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=KamilNowak',
    phoneNumber: '+48 502 345 678',
    personalAddress: {
      street: 'Świdnicka',
      buildingNumber: '30',
      postalCode: '50-068',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      instagram: '@kamilnowak.creative',
      linkedin: 'https://linkedin.com/in/kamilnowak'
    },
    company: {
      companyName: 'KN Creative Studio',
      taxId: '1122334455',
      websiteUrl: 'https://kncreative.pl'
    },
    // Talent reward system data
    performanceStats: {
      tasksTotal: 12,
      tasksDoneOnTime: 11,
      tasksDoneLate: 1,
      avgLatenessHours: 0.5,
      avgClientRating: 4.5,
      avgAdminRating: 4.6,
      reliabilityScore: 90,
      lastUpdated: new Date().toISOString(),
    },
    rewardTier: 'SILVER',
    
    // Availability - REQUIRED for all users
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '18:00' }, // Monday
        { dayOfWeek: 2, from: '09:00', to: '18:00' }, // Tuesday
        { dayOfWeek: 3, from: '09:00', to: '18:00' }, // Wednesday
        { dayOfWeek: 4, from: '09:00', to: '18:00' }, // Thursday
        { dayOfWeek: 5, from: '09:00', to: '17:00' }, // Friday
      ],
      exceptions: []
    },
    
    // ============================================
    // ONBOARDING FLAGS - this user has completed onboarding
    // ============================================
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), // 60 days ago
    
    rewardHistory: [
      {
        id: 'r5',
        type: 'TIER_UP',
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Congratulations! You've been promoted to SILVER Talent tier.",
        details: { previousTier: 'BRONZE', newTier: 'SILVER' }
      }
    ]
  },
  {
    id: 'admin1',
    name: 'Hitro Admin',
    firstName: 'Anna',
    lastName: 'Nowak',
    email: 'hitro.polska@gmail.com',
    type: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=HitroAdmin',
    phoneNumber: '+48 600 700 800',
    personalAddress: {
      street: 'Kazimierza Wielkiego',
      buildingNumber: '19A',
      postalCode: '50-077',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      instagram: '@hitro.polska',
      linkedin: 'https://linkedin.com/company/hitro',
      facebook: 'https://facebook.com/hitro.polska'
    },
    company: {
      companyName: 'Hitro Sp. z o.o.',
      taxId: '1122334455',
      regon: '123456789',
      websiteUrl: 'https://hitro.pl',
      companyAddress: {
        street: 'Powstańców Śląskich',
        buildingNumber: '95',
        postalCode: '53-332',
        city: 'Wrocław',
        country: 'Poland'
      }
    },
    // Producer reward system data
    producerStats: {
      projectsManagedTotal: 15,
      projectsOnTimeCount: 13,
      projectsOnTimePercent: 86.7,
      avgProjectMargin: 28.5,
      avgClientSatisfaction: 4.4,
      lastUpdated: new Date().toISOString(),
    },
    producerTier: 'SENIOR',
    
    // Availability - REQUIRED for all users
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '18:00' }, // Monday
        { dayOfWeek: 2, from: '09:00', to: '18:00' }, // Tuesday
        { dayOfWeek: 3, from: '09:00', to: '18:00' }, // Wednesday
        { dayOfWeek: 4, from: '09:00', to: '18:00' }, // Thursday
        { dayOfWeek: 5, from: '09:00', to: '17:00' }, // Friday
      ],
      exceptions: []
    },
    
    // ============================================
    // ONBOARDING FLAGS - this user has completed onboarding
    // ============================================
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(), // 365 days ago
    
    rewardHistory: [
      {
        id: 'r5',
        type: 'TIER_UP',
        date: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        description: "You've been promoted to SENIOR Producer for exceptional project management.",
        details: { previousTier: 'REGULAR', newTier: 'SENIOR' }
      }
    ]
  },
  {
    id: 'talent-brand-specialist-1',
    name: 'Anna Wiśniewska',
    firstName: 'Anna',
    lastName: 'Wiśniewska',
    email: 'anna.wisniewska@hitro.app',
    type: 'talent',
    avatar: 'https://i.pravatar.cc/150?img=47',
    phoneNumber: '+48 602 987 654',
    personalAddress: {
      street: 'Nowy Świat',
      buildingNumber: '42',
      postalCode: '00-004',
      city: 'Warszawa',
      country: 'Poland'
    },
    social: {
      linkedin: 'https://linkedin.com/in/annawisniewska',
      instagram: '@annawisniewska.brand'
    },
    company: {
      companyName: 'Wiśniewska Brand Strategy',
      taxId: '9988776655',
      websiteUrl: 'https://annawisniewska.com'
    },
    performanceStats: {
      tasksTotal: 67,
      tasksDoneOnTime: 65,
      tasksDoneLate: 2,
      avgLatenessHours: 0.5,
      avgClientRating: 4.9,
      avgAdminRating: 4.8,
      reliabilityScore: 95,
      lastUpdated: new Date().toISOString(),
    },
    rewardTier: 'PLATINUM',
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '17:30' },
        { dayOfWeek: 2, from: '09:00', to: '17:30' },
        { dayOfWeek: 3, from: '09:00', to: '17:30' },
        { dayOfWeek: 4, from: '09:00', to: '17:30' },
        { dayOfWeek: 5, from: '09:00', to: '15:00' },
      ],
      exceptions: []
    },
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000).toISOString(),
    rewardHistory: [
      {
        id: 'r-bs-1',
        type: 'TIER_UP',
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Congratulations! You've been promoted to PLATINUM Brand Specialist for exceptional client satisfaction.",
        details: { previousTier: 'GOLD', newTier: 'PLATINUM' }
      },
      {
        id: 'r-bs-2',
        type: 'BADGE_GAINED',
        date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Earned \"Client Whisperer\" badge - 50+ consultations with 4.8+ avg rating!',
        details: { badge: 'CLIENT_WHISPERER' }
      }
    ],
    // ✅ Brand Specialist specific profile data
    profile: {
      scheduledConsultations: [
        {
          brandId: 'brand-1',
          brandName: 'Tarnowski Media',
          clientId: 'client1',
          clientName: 'Kamil Tarnowski',
          isBooked: true,
          type: 'short' as const,
          scheduledDate: 'piątek, 10 stycznia 2026',
          scheduledTime: '10:00',
          isPaid: true,
          price: 299,
          duration: 90,
          currency: 'PLN',
          status: 'SCHEDULED_AWAITING_CONFIRMATION' as const,
          bookingDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
          bookingId: 'booking-001',
          assignedSpecialistId: 'talent-brand-specialist-1',
          assignedSpecialistName: 'Anna Wiśniewska',
          specialistId: 'talent-brand-specialist-1',
          specialistName: 'Anna Wiśniewska',
          specialistAvatar: 'https://i.pravatar.cc/150?img=47',
          specialistRole: 'Brand Specialist & Creative Director',
          meetingLink: '',
          clientPhone: '+48 123 456 789',
          clientEmail: 'tarnowski.kamil95@gmail.com',
          confirmedByTalent: false,
          talentNotes: ''
        }
      ]
    }
  },
  // New talent WITHOUT completed onboarding - for testing wizard
  {
    id: 'talent-new-1',
    name: 'Marek Nowicki',
    firstName: 'Marek',
    lastName: 'Nowicki',
    email: 'marek.nowicki@hitro.app',
    type: 'talent',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MarekNowicki',
    phoneNumber: '+48 600 123 456',
    personalAddress: {
      street: 'Powstańców Śląskich',
      buildingNumber: '95',
      postalCode: '53-332',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      instagram: '@mareknowicki',
      linkedin: 'https://linkedin.com/in/mareknowicki'
    },
    // NO hasCompletedOnboarding flag - defaults to false/undefined
    hasCompletedOnboarding: false,
    rewardHistory: []
  },
  // ========================================
  // DEV TEST USERS - simplified for quick testing
  // ========================================
  {
    id: 'dev-talent-1',
    name: 'Test Talent',
    firstName: 'Test',
    lastName: 'Talent',
    email: 'talent@test.dev',
    type: 'talent',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestTalent',
    phoneNumber: '+48 111 111 111',
    hasCompletedOnboarding: true,
    rewardHistory: []
  },
  {
    id: 'dev-client-1',
    name: 'Test Client',
    firstName: 'Test',
    lastName: 'Client',
    email: 'client@test.dev',
    type: 'client',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestClient',
    phoneNumber: '+48 222 222 222',
    hasCompletedOnboarding: true,
    rewardHistory: []
  },
  {
    id: 'dev-admin-1',
    name: 'Test Admin',
    firstName: 'Test',
    lastName: 'Admin',
    email: 'admin@test.dev',
    type: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestAdmin',
    phoneNumber: '+48 333 333 333',
    hasCompletedOnboarding: true,
    rewardHistory: []
  },
  {
    id: 'dev-worker-1',
    name: 'Test Worker',
    firstName: 'Test',
    lastName: 'Worker',
    email: 'worker@test.dev',
    type: 'client_worker',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestWorker',
    phoneNumber: '+48 444 444 444',
    parentClientId: 'dev-client-1',
    hasCompletedOnboarding: true,
    rewardHistory: []
  },
  // PM TEST USERS
  {
    id: 'pm1',
    name: 'Piotr Kowalczyk',
    firstName: 'Piotr',
    lastName: 'Kowalczyk',
    email: 'piotr.kowalczyk@hitro.app',
    type: 'pm',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=PiotrK',
    phoneNumber: '+48 601 234 567',
    personalAddress: {
      street: 'Legnicka',
      buildingNumber: '55',
      postalCode: '54-203',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      linkedin: 'https://linkedin.com/in/piotrkowalczyk'
    },
    producerStats: {
      projectsManagedTotal: 45,
      projectsOnTimeCount: 42,
      projectsOnTimePercent: 93.3,
      avgProjectMargin: 32.5,
      avgClientSatisfaction: 4.7,
      lastUpdated: new Date().toISOString(),
    },
    producerTier: 'SENIOR',
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '08:00', to: '18:00' },
        { dayOfWeek: 2, from: '08:00', to: '18:00' },
        { dayOfWeek: 3, from: '08:00', to: '18:00' },
        { dayOfWeek: 4, from: '08:00', to: '18:00' },
        { dayOfWeek: 5, from: '08:00', to: '16:00' },
      ],
      exceptions: []
    },
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000).toISOString(),
    rewardHistory: []
  },
  {
    id: 'pm2',
    name: 'Magdalena Nowakowska',
    firstName: 'Magdalena',
    lastName: 'Nowakowska',
    email: 'magdalena.nowakowska@hitro.app',
    type: 'pm',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=MagdaN',
    phoneNumber: '+48 602 345 678',
    personalAddress: {
      street: 'Sucha',
      buildingNumber: '10',
      apartmentNumber: '3',
      postalCode: '50-086',
      city: 'Wrocław',
      country: 'Poland'
    },
    social: {
      linkedin: 'https://linkedin.com/in/magdalenanowakowska'
    },
    producerStats: {
      projectsManagedTotal: 28,
      projectsOnTimeCount: 25,
      projectsOnTimePercent: 89.3,
      avgProjectMargin: 27.8,
      avgClientSatisfaction: 4.5,
      lastUpdated: new Date().toISOString(),
    },
    producerTier: 'REGULAR',
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '17:00' },
        { dayOfWeek: 2, from: '09:00', to: '17:00' },
        { dayOfWeek: 3, from: '09:00', to: '17:00' },
        { dayOfWeek: 4, from: '09:00', to: '17:00' },
        { dayOfWeek: 5, from: '09:00', to: '17:00' },
      ],
      exceptions: []
    },
    hasCompletedOnboarding: true,
    onboardingCompletedAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000).toISOString(),
    rewardHistory: []
  },
  {
    id: 'dev-pm-1',
    name: 'Test PM',
    firstName: 'Test',
    lastName: 'PM',
    email: 'pm@test.dev',
    type: 'pm',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=TestPM',
    phoneNumber: '+48 555 555 555',
    producerStats: {
      projectsManagedTotal: 10,
      projectsOnTimeCount: 9,
      projectsOnTimePercent: 90.0,
      avgProjectMargin: 25.0,
      avgClientSatisfaction: 4.3,
      lastUpdated: new Date().toISOString(),
    },
    producerTier: 'JUNIOR',
    availability: {
      weeklySlots: [
        { dayOfWeek: 1, from: '09:00', to: '18:00' },
        { dayOfWeek: 2, from: '09:00', to: '18:00' },
        { dayOfWeek: 3, from: '09:00', to: '18:00' },
        { dayOfWeek: 4, from: '09:00', to: '18:00' },
        { dayOfWeek: 5, from: '09:00', to: '18:00' },
      ],
      exceptions: []
    },
    hasCompletedOnboarding: true,
    rewardHistory: []
  }
];

export const mockLocations: Location[] = [
  // Public marketplace locations (no owner)
  {
    id: 'l1',
    name: 'Studio Białe',
    address: 'ul. Kleczkowska 20-24, 50-227 Wrocław',
    type: 'studio',
    lat: 51.1079,
    lng: 17.0385,
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'],
    pricePerHour: 150,
    amenities: ['Naturalne światło', 'Białe tło (cyclorama)', 'Profesjonalne oświetlenie', 'Garderoba', 'WiFi', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l2',
    name: 'Rynek Wrocławski - Stary Rynek',
    address: 'Rynek, 50-101 Wrocław',
    type: 'outdoor',
    lat: 51.1097,
    lng: 17.0314,
    images: ['https://images.unsplash.com/photo-1568515387631-8b650bbcdb90?w=800'],
    pricePerHour: 0,
    amenities: ['Architektura historyczna', 'Widoki', 'Publiczny dostęp', 'Centrum miasta'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l3',
    name: 'Concordia Design - Przestrzeń Kreatywna',
    address: 'pl. Solny 7-8, 50-062 Wrocław',
    type: 'venue',
    lat: 51.1102,
    lng: 17.0294,
    images: ['https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800'],
    pricePerHour: 200,
    amenities: ['Industrialny design', 'Wysokie sufity', 'Naturalne światło', 'Garderoba', 'Kuchnia', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l4',
    name: 'Fabryka Fotografii',
    address: 'ul. Białowieska 56, 54-234 Wrocław',
    type: 'studio',
    lat: 51.1335,
    lng: 16.9335,
    images: ['https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800'],
    pricePerHour: 120,
    amenities: ['Profesjonalne oświetlenie', 'Przestrzeń loftowa', 'Sprzęt fotograficzny', 'Garderoba', 'WiFi', 'Parking'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l5',
    name: 'Ostrów Tumski - Most Tumski',
    address: 'Most Tumski, 50-158 Wrocław',
    type: 'outdoor',
    lat: 51.1145,
    lng: 17.0445,
    images: ['https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=800'],
    pricePerHour: 0,
    amenities: ['Widok na Odrę', 'Zabytkowa dzielnica', 'Kłódki Miłości', 'Publiczny dostęp'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l6',
    name: 'Hub 65 - Przestrzeń Event & Foto',
    address: 'ul. Księcia Witolda 65, 50-202 Wrocław',
    type: 'studio',
    lat: 51.1052,
    lng: 17.0547,
    images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800'],
    pricePerHour: 180,
    amenities: ['Cegła loftowa', 'Wysokie sufity', 'Sprzęt profesjonalny', 'Strefa makijażu', 'Parking', 'Catering'],
    ownerId: null,
    isPublic: true
  },
  {
    id: 'l7',
    name: 'Wyspa Słodowa - Bulwar Odry',
    address: 'Wyspa Słodowa, 50-266 Wrocław',
    type: 'outdoor',
    lat: 51.1079,
    lng: 17.0478,
    images: ['https://images.unsplash.com/photo-1519327232521-1ea2c736d34d?w=800'],
    pricePerHour: 0,
    amenities: ['Widoki na Odrę', 'Zieleń', 'Urban landscape', 'Publiczny dostęp'],
    ownerId: null,
    isPublic: true
  },
  // User-owned public locations (shared with marketplace)
  {
    id: 'l8',
    name: 'Akademia Fotografii Wrocław',
    address: 'ul. Świdnicka 53, 50-030 Wrocław',
    type: 'studio',
    lat: 51.1065,
    lng: 17.0294,
    images: ['https://images.unsplash.com/photo-1497366412874-3415097a27e7?w=800'],
    pricePerHour: 140,
    amenities: ['Naturalne światło', 'Białe tło', 'Zestaw oświetleniowy', 'Garderoba', 'Strefa kawy'],
    ownerId: 't1',
    isPublic: true
  },
  {
    id: 'l9',
    name: 'Centrum Kongresowe Wrocław',
    address: 'ul. Pawia 11, 53-227 Wrocław',
    type: 'venue',
    lat: 51.0960,
    lng: 17.0618,
    images: ['https://images.unsplash.com/photo-1497366858526-0766cadbe8fa?w=800'],
    pricePerHour: 300,
    amenities: ['Sprzęt video', 'Green screen', 'Kabina dźwiękowa', 'Sala edycji', 'Lobby', 'Parking'],
    ownerId: 't2',
    isPublic: true
  },
  // Private user locations (only visible to owner)
  {
    id: 'l10',
    name: 'Studio Domowe - Nadodrze',
    address: 'ul. Jedności Narodowej 117, 50-301 Wrocław',
    type: 'studio',
    lat: 51.1179,
    lng: 17.0208,
    images: ['https://images.unsplash.com/photo-1497366672149-e5e4b4d34eb3?w=800'],
    pricePerHour: 0,
    amenities: ['Podstawowe oświetlenie', 'Tło', 'WiFi'],
    ownerId: 't1',
    isPublic: false
  },
  {
    id: 'l11',
    name: 'Biuro Klienta - Sky Tower',
    address: 'ul. Powstańców Śląskich 95, 53-332 Wrocław',
    type: 'venue',
    lat: 51.0964,
    lng: 17.0328,
    images: ['https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800'],
    pricePerHour: 0,
    amenities: ['Sala konferencyjna', 'Przestrzeń biurowa', 'WiFi', 'Prywatny dostęp'],
    ownerId: 'c1',
    isPublic: false
  },
  {
    id: 'l12',
    name: 'Ogród Botaniczny - prywatna część',
    address: 'ul. Sienkiewicza 23, 50-335 Wrocław',
    type: 'outdoor',
    lat: 51.1118,
    lng: 17.0759,
    images: ['https://images.unsplash.com/photo-1519327232521-1ea2c736d34d?w=800'],
    pricePerHour: 0,
    amenities: ['Otoczenie roślinne', 'Naturalne światło', 'Prywatność', 'Sezonowe kwiaty'],
    ownerId: 't3',
    isPublic: false
  }
];

// OLD MOCK ORDERS - DEPRECATED - Using empty export from mockOrdersEmpty.ts instead
// This is kept for reference but not exported to avoid conflicts
const _deprecatedMockOrders: Order[] = [
  // Legacy order example (Mini package - simple, single talent)
  {
    id: 'o1',
    clientId: 'client1',
    clientName: 'Kamil Tarnowski',
    packageId: 'p_mini',
    packageName: 'Mini',
    packageType: 'Mini',
    date: '2025-12-15',
    timeSlot: 'morning',
    locationId: 'l1',
    locationName: 'Studio Białe',
    selectedStyle: 'Social Media',
    selectedVibe: 'Trendy',
    functionality: ['Personal Branding', 'LinkedIn Profile', 'Website'],
    status: 'completed',
    assignedTalentId: 't1',
    assignedTalentName: 'Sarah Chen',
    totalPrice: 430,
    netPrice: 349.59, // Calculate netto (430 / 1.23)
    vatRate: 23,
    vatAmount: 80.41, // Calculate VAT (430 - 349.59)
    currency: 'PLN',
    createdAt: '2025-12-08T10:30:00Z',
    notes: 'Need professional headshots for new website launch',
    matchingScore: 95,
    requiresTravel: false,
    travelDistance: 2.3,
    expectedDeliveryDate: '2025-12-15T18:00:00Z',
    currentETA: '2025-12-15T17:30:00Z',
    // NEW: Payment status - needs payment!
    paymentStatus: 'PENDING', // Client needs to pay before project starts
    // Legacy - no tasks array
    // Legal Documents
    legalDocuments: [
      {
        id: 'doc_o1_1',
        orderId: 'o1',
        type: 'PRODUCTION_CONTRACT',
        title: 'Umowa produkcyjna - Mini Package',
        description: 'Główna umowa regulująca współpracę przy realizacji projektu',
        status: 'SIGNED',
        visibleToClient: true,
        visibilitySetBy: 'admin1',
        visibilitySetAt: '2025-12-08T11:00:00Z',
        requiredForThisProject: true,
        clientActionRequired: true,
        clientViewed: true,
        clientViewedAt: '2025-12-08T11:15:00Z',
        clientSigned: true,
        clientSignedAt: '2025-12-08T11:20:00Z',
        clientSignatureMethod: 'ELECTRONIC',
        uploadedBy: 'admin1',
        uploadedByName: 'Admin User',
        uploadedAt: '2025-12-08T10:45:00Z',
        fileName: 'umowa_produkcyjna_o1.pdf',
        fileSize: 245678,
        fileUrl: '/documents/umowa_produkcyjna_o1.pdf',
        updatedAt: '2025-12-08T11:20:00Z',
      },
      {
        id: 'doc_o1_2',
        orderId: 'o1',
        type: 'NDA',
        title: 'Umowa o poufności',
        description: 'Ochrona informacji biznesowych klienta',
        status: 'DRAFT',
        visibleToClient: false,
        requiredForThisProject: false,
        clientActionRequired: false,
        clientViewed: false,
        clientSigned: false,
        uploadedBy: 'admin1',
        uploadedByName: 'Admin User',
        uploadedAt: '2025-12-08T10:50:00Z',
        internalNotes: 'Do przygotowania przed projektem - czeka na prawnika',
        updatedAt: '2025-12-08T10:50:00Z',
      },
    ],
  },
  
  // New model example (Standard package - multiple tasks and roles)
  {
    id: 'o2',
    clientId: 'client1',
    clientName: 'Kamil Tarnowski',
    packageId: 'p_standard',
    packageName: 'Standard',
    packageType: 'Standard',
    date: '2025-12-18',
    timeSlot: 'afternoon',
    locationId: 'l3',
    locationName: 'Concordia Design - Przestrzeń Kreatywna',
    selectedStyle: 'Corporate',
    selectedVibe: 'Professional',
    functionality: ['Brand Story', 'Social Media'],
    status: 'completed',
    
    // NEW: Approval & Payment Status (for "Start Earlier" logic)
    paymentStatus: 'PAID',
    clientApprovalStatus: 'APPROVED', // APPROVED - client approved the project
    adminApprovalStatus: 'APPROVED',
    
    assignedTalentId: null, // Not used in new model
    assignedTalentName: null,
    totalPrice: 1875,
    totalBudget: 1875,
    currentCost: 0,
    marginPercent: 0,
    createdAt: '2025-12-09T14:20:00Z',
    notes: 'Looking for videographer for company profile',
    expectedDeliveryDate: '2025-12-24T17:00:00Z',
    currentETA: '2025-12-24T17:00:00Z',
    autoMatchingErrors: [
      {
        code: 'NO_TALENT_FOUND',
        message: 'Brak dostępnych talentów dla roli \"video\" w dacie 2025-12-18 w lokalizacji Concordia Design - Przestrzeń Kreatywna.',
        severity: 'critical'
      }
    ],
    // NEW: tasks array for Standard package
    tasks: [
      {
        id: 'task_o2_1',
        orderId: 'o2',
        name: 'Pre-production Call',
        type: 'preproduction',
        executionModuleType: 'BRIEF',
        durationEstimate: 1,
        buffer: 0.5,
        scheduledStart: '2025-12-15T10:00:00Z',
        scheduledEnd: '2025-12-15T11:00:00Z',
        isDateFixed: false, // FLEXIBLE - can start earlier
        taskType: 'REMOTE',
        dependencies: [],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['director'],
        assignments: [],
        ownerType: 'TALENT',
        ownerTalentId: 't2', // Assigned to Kamil Tarnowski (Director)
      },
      {
        id: 'task_o2_2',
        orderId: 'o2',
        name: 'Zdjęcia (6h)',
        type: 'shoot',
        executionModuleType: 'SHOOT_DAY',
        durationEstimate: 6,
        buffer: 2,
        scheduledStart: '2025-12-18T09:00:00Z',
        scheduledEnd: '2025-12-18T17:00:00Z',
        isDateFixed: true, // FIXED DATE - must be done on 2025-12-18 (shoot day)
        taskType: 'ON_SITE',
        locationId: 'l3',
        dependencies: ['task_o2_1'],
        status: 'PLANNED',
        priority: 'critical',
        requiredRoles: ['director', 'camera_operator', 'sound_engineer'],
        assignments: [],
        ownerType: 'TALENT',
      },
      {
        id: 'task_o2_3',
        orderId: 'o2',
        name: 'Montaż',
        type: 'edit',
        executionModuleType: 'EDITING',
        durationEstimate: 16,
        buffer: 4,
        scheduledStart: '2025-12-19T09:00:00Z',
        scheduledEnd: '2025-12-20T17:00:00Z',
        isDateFixed: false, // FLEXIBLE - can start earlier (e.g., right after shoot)
        taskType: 'REMOTE',
        dependencies: ['task_o2_2'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['editor'],
        assignments: [],
        ownerType: 'TALENT',
      },
      {
        id: 'task_o2_3b',
        orderId: 'o2',
        name: 'CLIENT: Przejrzyj i zatwierdź montaż',
        type: 'review',
        executionModuleType: 'CLIENT_REVIEW',
        durationEstimate: 4,
        buffer: 1,
        scheduledStart: '2025-12-21T09:00:00Z',
        scheduledEnd: '2025-12-21T17:00:00Z',
        isDateFixed: false, // FLEXIBLE
        taskType: 'REMOTE',
        dependencies: ['task_o2_3'],
        status: 'PLANNED',
        priority: 'critical',
        requiredRoles: ['editor'],
        assignments: [],
        taskOwnerType: 'CLIENT'
      },
      {
        id: 'task_o2_4',
        orderId: 'o2',
        name: 'Korekcja koloru',
        type: 'color',
        durationEstimate: 4,
        buffer: 1,
        scheduledStart: '2025-12-22T14:00:00Z',
        scheduledEnd: '2025-12-22T18:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o2_3b'],
        status: 'PLANNED',
        priority: 'medium',
        requiredRoles: ['colorist'],
        assignments: [],
        taskOwnerType: 'INTERNAL'
      },
      {
        id: 'task_o2_5',
        orderId: 'o2',
        name: 'Poprawki klienta',
        type: 'review',
        durationEstimate: 8,
        buffer: 2,
        scheduledStart: '2025-12-23T09:00:00Z',
        scheduledEnd: '2025-12-23T17:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o2_4'],
        status: 'PLANNED',
        priority: 'medium',
        requiredRoles: ['editor'],
        assignments: [],
        taskOwnerType: 'INTERNAL'
      },
      {
        id: 'task_o2_5b',
        orderId: 'o2',
        name: 'CLIENT: Finalna akceptacja',
        type: 'review',
        durationEstimate: 2,
        buffer: 0.5,
        scheduledStart: '2025-12-24T14:00:00Z',
        scheduledEnd: '2025-12-24T16:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o2_5'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['editor'],
        assignments: [],
        taskOwnerType: 'CLIENT'
      }
    ],
    
    // ============================================
    // FINANCIALS - UMOWA COMPLIANT (Example data)
    // ============================================
    financials: {
      // Wynagrodzenie Podstawowe
      baseFee: 1500.00,                // Netto
      baseFeeCurrency: 'PLN',
      baseFeeVatRate: 23,
      baseFeeVatAmount: 345.00,        // 1500 * 0.23
      baseFeeGross: 1845.00,           // 1500 + 345
      
      baseFeeScopeDescription: 'Wynagrodzenie obejmuje realizację projektu zgodnie z pakietem Standard: pre-production call, 6h zdjęć, montaż, korekcja koloru, poprawki klienta oraz finalna akceptacja. Zakres według specyfikacji ustalonej w momencie zawarcia umowy (Sekcja II).',
      baseFeeStatus: 'PAID' as const,
      baseFeeDueDate: '2025-12-16T23:59:59Z',  // 7 dni od zawarcia (9.12)
      baseFeePaidAt: '2025-12-10T14:30:00Z',
      baseFeePaidAmount: 1845.00,
      baseFeePaymentMethod: 'transfer' as const,
      
      canStartStageIII: true,  // Opłacone = można startować
      
      // Wynagrodzenie Dodatkowe
      additionalFees: [
        {
          id: 'fee-o2-1',
          orderId: 'o2',
          type: 'EXTRA_DAY' as const,
          causeCategory: 'CLIENT_DECISION_CHANGE' as const,  // NOWE
          title: 'Dodatkowy dzień zdjęciowy - 20.12.2025',
          description: 'Klient poprosił o dodatkowy dzień zdjęciowy w celu nakręcenia dodatkowych materiałów B-roll oraz rozszerzonych wywiadów. Zgodnie z umową § 6.5.1 - dodatkowe dni zdjęciowe rozliczane są kosztorysowo.',
          amount: 800.00,  // Netto
          currency: 'PLN',
          status: 'ACCEPTED' as const,
          legalReference: 'Umowa § 6.5.1',
          linkedTaskIds: [],                    // NOWE - brak powiązanych tasków (to było w pierwotnym zakresie)
          requiresUpfrontPayment: false,        // NOWE - dodatkowy dzień nie wymaga upfront (realizowany już)
          paid: true,                           // NOWE - opłacono
          paidAt: '2025-12-12T10:00:00Z',      // NOWE
          paidAmount: 984.00,                   // NOWE - brutto (800 + 23% VAT)
          internalNotes: 'Klient zaakceptował koszt w ciągu 12h od wysłania zestawienia.',
          createdAt: '2025-12-11T10:00:00Z',
          createdBy: 'admin1',
          sentToClientAt: '2025-12-11T10:15:00Z',
          clientResponseDeadline: '2025-12-12T10:15:00Z',  // 24h
          respondedAt: '2025-12-11T22:30:00Z',
          respondedBy: 'c1',
          clientFeedback: 'Akceptuję - materiały są niezbędne dla kampanii.',
        },
        {
          id: 'fee-o2-2',
          orderId: 'o2',
          type: 'SCOPE_CHANGE' as const,
          causeCategory: 'SCOPE_CHANGE' as const,  // NOWE
          title: 'Zmiana koncepcji - animacje motion graphics',
          description: 'Po montażu klient poprosił o dodanie 3 animacji motion graphics (intro, przerywniki, outro). Zgodnie z umową § 6.5.2 - zmiany koncepcji po stronie klienta skutkują dodatkowymi kosztami.',
          amount: 600.00,  // Netto
          currency: 'PLN',
          status: 'SENT_TO_CLIENT' as const,
          legalReference: 'Umowa § 6.5.2',
          linkedTaskIds: ['task_o2_motion'],    // NOWE - linkujemy do nowego taska motion graphics
          requiresUpfrontPayment: true,         // NOWE - ZMIANA wymaga zapłaty z góry (§ 6.4)
          paid: false,                          // NOWE - NIE opłacono jeszcze
          internalNotes: 'Motion designer wycenił 2 dni pracy (300 PLN/dzień netto).',
          createdAt: '2025-12-12T09:00:00Z',
          createdBy: 'admin1',
          sentToClientAt: '2025-12-12T09:30:00Z',
          clientResponseDeadline: '2025-12-13T09:30:00Z',  // 24h
        }
      ],
      
      totalAdditionalFeesNet: 800.00,   // Tylko ACCEPTED (fee-o2-1)
      totalAdditionalFeesVat: 184.00,   // 800 * 0.23
      totalAdditionalFeesGross: 984.00, // 800 + 184
      
      // Suma całkowita
      totalProjectValueNet: 2300.00,    // 1500 + 800
      totalProjectValueVat: 529.00,     // 345 + 184
      totalProjectValueGross: 2829.00,  // 1845 + 984
      
      // Metadata
      contractSignedAt: '2025-12-09T14:20:00Z',
      contractNumber: 'HITRO/2025/12/009',
      lastUpdatedAt: '2025-12-12T09:30:00Z',
      lastUpdatedBy: 'admin1',
      
      // ========================================
      // FAKTURY (§ 6.8-6.11)
      // ========================================
      
      invoices: [
        {
          id: 'inv-o2-base',
          orderId: 'o2',
          type: 'BASE_FEE' as const,
          amountNet: 1500.00,
          vatRate: 23,
          vatAmount: 345.00,
          amountGross: 1845.00,
          currency: 'PLN',
          issueDate: '2025-12-09T14:20:00Z',   // Data zawarcia umowy (§ 6.9)
          dueDate: '2025-12-16T23:59:59Z',      // +7 dni (§ 6.3)
          paymentDate: '2025-12-10T14:30:00Z',  // Dzień uznania środków (§ 6.11)
          sentDate: '2025-12-09T14:25:00Z',     // Wysłano elektronicznie (§ 6.10)
          status: 'PAID' as const,
          invoiceNumber: 'FV/2025/12/009',
          pdfUrl: 'https://hitro.pl/invoices/FV-2025-12-009.pdf',
          recipientEmail: 'tarnowski.kamil95@gmail.com',
          recipientName: 'Tarnowski Media Group',
          recipientAddress: 'ul. Świeradowska 47, 50-559 Wrocław',
          recipientTaxId: '1234567890',
          createdAt: '2025-12-09T14:20:00Z',
          createdBy: 'admin1',
          notes: 'Faktura za Wynagrodzenie Podstawowe - opłacona przelewem'
        },
        {
          id: 'inv-o2-add1',
          orderId: 'o2',
          type: 'ADDITIONAL_FEE' as const,
          amountNet: 800.00,
          vatRate: 23,
          vatAmount: 184.00,
          amountGross: 984.00,
          currency: 'PLN',
          issueDate: '2025-12-11T22:30:00Z',   // Data akceptacji przez klienta (§ 6.9)
          dueDate: '2025-12-18T23:59:59Z',      // +7 dni od akceptacji
          paymentDate: '2025-12-12T10:00:00Z',  // Opłacono
          sentDate: '2025-12-11T22:35:00Z',
          status: 'PAID' as const,
          additionalFeeIds: ['fee-o2-1'],       // Dodatkowy dzień zdjęciowy
          invoiceNumber: 'FV/2025/12/010',
          pdfUrl: 'https://hitro.pl/invoices/FV-2025-12-010.pdf',
          recipientEmail: 'tarnowski.kamil95@gmail.com',
          recipientName: 'Tarnowski Media Group',
          recipientAddress: 'ul. Świeradowska 47, 50-559 Wrocław',
          recipientTaxId: '1234567890',
          createdAt: '2025-12-11T22:30:00Z',
          createdBy: 'admin1',
          notes: 'Faktura za dodatkowy dzień zdjęciowy - zaakceptowany przez klienta'
        },
        {
          id: 'inv-o2-add2',
          orderId: 'o2',
          type: 'ADDITIONAL_FEE' as const,
          amountNet: 600.00,
          vatRate: 23,
          vatAmount: 138.00,
          amountGross: 738.00,
          currency: 'PLN',
          issueDate: '2025-12-12T09:30:00Z',   // Utworzono (oczekuje na akceptację)
          dueDate: '2025-12-19T23:59:59Z',      // +7 dni od potencjalnej akceptacji
          sentDate: '2025-12-12T09:35:00Z',
          status: 'SENT' as const,              // Czeka na płatność (klient jeszcze nie zaakceptował)
          additionalFeeIds: ['fee-o2-2'],       // Motion graphics
          invoiceNumber: 'FV/2025/12/011',
          pdfUrl: 'https://hitro.pl/invoices/FV-2025-12-011.pdf',
          recipientEmail: 'tarnowski.kamil95@gmail.com',
          recipientName: 'Tarnowski Media Group',
          recipientAddress: 'ul. Świeradowska 47, 50-559 Wrocław',
          recipientTaxId: '1234567890',
          createdAt: '2025-12-12T09:30:00Z',
          createdBy: 'admin1',
          notes: 'Faktura za motion graphics - oczekuje na akceptację klienta (24h deadline)'
        }
      ],
      
      baseFeeInvoiceId: 'inv-o2-base',
      
      // Konfiguracja bankowa (§ 6.8)
      paymentBankAccount: 'PL 1234 5678 9012 3456 7890 1234',
      paymentRecipient: 'Hitro Sp. z o.o., ul. Powstańców Śląskich 95, 53-332 Wrocław, NIP: 1122334455',
      
      // ========================================
      // PRZESTOJE (§ 6.12)
      // ========================================
      
      downtimeDays: [
        {
          id: 'downtime-o2-1',
          orderId: 'o2',
          date: '2025-12-17',
          reason: 'Brak materiałów od klienta - logo w wysokiej rozdzielczości i brand guidelines',
          responsibility: 'CLIENT' as const,
          dailyDowntimeRate: 500.00,          // Stawka dzienna z umowy
          currency: 'PLN',
          status: 'APPROVED' as const,
          affectedTaskIds: ['task_o2_3'],    // Montaż zablokowany
          createdAt: '2025-12-17T09:00:00Z',
          createdBy: 'admin1',
          approvedAt: '2025-12-17T14:00:00Z',
          approvedBy: 'admin1',
          notes: 'Klient powiadomiony o przestoju przez Chat & Activity. Materiały dostarczone 18.12.'
        },
        {
          id: 'downtime-o2-2',
          orderId: 'o2',
          date: '2025-12-19',
          reason: 'Brak akceptacji montażu w terminie - client task "Przejrzyj i zatwierdź montaż" przekroczony o 2 dni',
          responsibility: 'CLIENT' as const,
          dailyDowntimeRate: 500.00,
          currency: 'PLN',
          status: 'PENDING' as const,
          affectedTaskIds: ['task_o2_4', 'task_o2_5'],  // Korekcja koloru i poprawki czekają
          createdAt: '2025-12-19T09:00:00Z',
          createdBy: 'admin1',
          notes: 'Oczekuje na potwierdzenie przez admina. Klient został poinformowany o konsekwencjach opóźnienia.'
        }
      ],
      
      totalDowntimeNet: 500.00,              // Tylko APPROVED (downtime-o2-1)
      totalDowntimeVat: 115.00,              // 500 * 0.23
      totalDowntimeGross: 615.00,            // 500 + 115
      dailyDowntimeRate: 500.00,             // Stawka dzienna z umowy (konfigurowalna)
    }
  },
  
  // Advanced package example
  {
    id: 'o3',
    clientId: 'client1',
    clientName: 'Kamil Tarnowski',
    packageId: 'p_advanced',
    packageName: 'Advanced / Campaign',
    packageType: 'Advanced',
    date: '2025-12-20',
    timeSlot: 'afternoon',
    locationId: 'l2',
    locationName: 'Rynek Wrocławski - Stary Rynek',
    selectedStyle: 'TV Commercial',
    selectedVibe: 'Epic',
    functionality: ['Portfolio', 'Brand Campaign'],
    status: 'completed',
    assignedTalentId: null, // Not used for Advanced
    assignedTalentName: null,
    totalPrice: 15000,
    totalBudget: 15000,
    currentCost: 12500,
    marginPercent: 16.7,
    createdAt: '2025-12-09T16:45:00Z',
    notes: 'High-end brand campaign for fashion client',
    expectedDeliveryDate: '2026-01-15T17:00:00Z',
    currentETA: '2026-01-15T17:00:00Z',
    matchingScore: 92,
    requiresTravel: false,
    travelDistance: 5.2,
    // Example tasks for Advanced (simplified - real would have 30+)
    tasks: [
      {
        id: 'task_o3_1',
        orderId: 'o3',
        name: 'Pre-production Planning',
        type: 'preproduction',
        durationEstimate: 16,
        buffer: 4,
        scheduledStart: '2025-12-20T09:00:00Z',
        scheduledEnd: '2025-12-21T17:00:00Z',
        taskType: 'REMOTE',
        dependencies: [],
        status: 'IN_PROGRESS',
        priority: 'critical',
        requiredRoles: ['director', 'producer'],
        assignments: [
          {
            id: 'assign_o3_1_1',
            taskId: 'task_o3_1',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true, // Główny director projektu
            status: 'IN_PROGRESS',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_2',
        orderId: 'o3',
        name: 'Zdjęcia dzień 1',
        type: 'shoot',
        durationEstimate: 10,
        buffer: 2,
        scheduledStart: '2025-12-28T08:00:00Z',
        scheduledEnd: '2025-12-28T20:00:00Z',
        taskType: 'ON_SITE',
        locationId: 'l2',
        dependencies: ['task_o3_1'],
        status: 'PLANNED',
        priority: 'critical',
        requiredRoles: ['director', 'camera_operator', 'sound_engineer', 'gaffer'],
        assignments: [
          {
            id: 'assign_o3_2_1',
            taskId: 'task_o3_2',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true, // Ten sam director co w pre-prod
            status: 'CONFIRMED',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_3',
        orderId: 'o3',
        name: 'Montaż główny',
        type: 'edit',
        durationEstimate: 80,
        buffer: 16,
        scheduledStart: '2026-01-02T09:00:00Z',
        scheduledEnd: '2026-01-11T17:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_2'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['editor'],
        assignments: [
          {
            id: 'assign_o3_3_1',
            taskId: 'task_o3_3',
            role: 'editor',
            talentId: 't3',
            talentName: 'Elena Park',
            talentRate: 700,
            isOwnerRole: true, // Główny editor projektu
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 92
          }
        ]
      },
      {
        id: 'task_o3_4',
        orderId: 'o3',
        name: 'Color Grading',
        type: 'color',
        durationEstimate: 16,
        buffer: 4,
        scheduledStart: '2026-01-12T09:00:00Z',
        scheduledEnd: '2026-01-13T17:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_3'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['colorist'],
        assignments: [
          {
            id: 'assign_o3_4_1',
            taskId: 'task_o3_4',
            role: 'colorist',
            talentId: 't1',
            talentName: 'Sarah Chen',
            talentRate: 600,
            isOwnerRole: true, // Główny colorist projektu
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 88
          }
        ]
      },
      {
        id: 'task_o3_5',
        orderId: 'o3',
        name: 'Sound Design & Mix',
        type: 'sound',
        durationEstimate: 12,
        buffer: 2,
        scheduledStart: '2026-01-12T09:00:00Z',
        scheduledEnd: '2026-01-13T09:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_3'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['sound_engineer'],
        assignments: [
          {
            id: 'assign_o3_5_1',
            taskId: 'task_o3_5',
            role: 'sound_engineer',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 550,
            isOwnerRole: false,
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 89
          }
        ]
      },
      {
        id: 'task_o3_6',
        orderId: 'o3',
        name: 'Motion Graphics - Title Sequence',
        type: 'motion',
        durationEstimate: 24,
        buffer: 6,
        scheduledStart: '2026-01-05T09:00:00Z',
        scheduledEnd: '2026-01-08T17:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_1'],
        status: 'PLANNED',
        priority: 'medium',
        requiredRoles: ['motion_designer'],
        assignments: [
          {
            id: 'assign_o3_6_1',
            taskId: 'task_o3_6',
            role: 'motion_designer',
            talentId: 't3',
            talentName: 'Elena Park',
            talentRate: 650,
            isOwnerRole: false,
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 91
          }
        ]
      },
      {
        id: 'task_o3_7',
        orderId: 'o3',
        name: 'Zdjęcia dzień 2',
        type: 'shoot',
        durationEstimate: 10,
        buffer: 2,
        scheduledStart: '2025-12-29T08:00:00Z',
        scheduledEnd: '2025-12-29T20:00:00Z',
        taskType: 'ON_SITE',
        locationId: 'l2',
        dependencies: ['task_o3_2'],
        status: 'PLANNED',
        priority: 'critical',
        requiredRoles: ['director', 'camera_operator', 'gaffer', 'grip'],
        assignments: [
          {
            id: 'assign_o3_7_1',
            taskId: 'task_o3_7',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true,
            status: 'CONFIRMED',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_8',
        orderId: 'o3',
        name: 'Location Scouting',
        type: 'preproduction',
        durationEstimate: 8,
        buffer: 2,
        scheduledStart: '2025-12-22T09:00:00Z',
        scheduledEnd: '2025-12-22T17:00:00Z',
        taskType: 'ON_SITE',
        dependencies: [],
        status: 'DONE',
        priority: 'high',
        requiredRoles: ['director', 'producer'],
        assignments: [
          {
            id: 'assign_o3_8_1',
            taskId: 'task_o3_8',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true,
            status: 'COMPLETED',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_9',
        orderId: 'o3',
        name: 'Casting Sessions',
        type: 'preproduction',
        durationEstimate: 6,
        buffer: 1,
        scheduledStart: '2025-12-23T10:00:00Z',
        scheduledEnd: '2025-12-23T16:00:00Z',
        taskType: 'ON_SITE',
        dependencies: [],
        status: 'DONE',
        priority: 'medium',
        requiredRoles: ['director'],
        assignments: [
          {
            id: 'assign_o3_9_1',
            taskId: 'task_o3_9',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true,
            status: 'COMPLETED',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_10',
        orderId: 'o3',
        name: 'Rough Cut Review',
        type: 'review',
        durationEstimate: 4,
        buffer: 1,
        scheduledStart: '2026-01-06T14:00:00Z',
        scheduledEnd: '2026-01-06T18:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_3'],
        status: 'PLANNED',
        priority: 'high',
        requiredRoles: ['editor', 'director'],
        assignments: [
          {
            id: 'assign_o3_10_1',
            taskId: 'task_o3_10',
            role: 'editor',
            talentId: 't3',
            talentName: 'Elena Park',
            talentRate: 700,
            isOwnerRole: true,
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 92
          },
          {
            id: 'assign_o3_10_2',
            taskId: 'task_o3_10',
            role: 'director',
            talentId: 't2',
            talentName: 'Marcus Rodriguez',
            talentRate: 800,
            isOwnerRole: true,
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 95
          }
        ]
      },
      {
        id: 'task_o3_11',
        orderId: 'o3',
        name: 'Final Export & Delivery',
        type: 'export',
        durationEstimate: 4,
        buffer: 1,
        scheduledStart: '2026-01-14T09:00:00Z',
        scheduledEnd: '2026-01-14T13:00:00Z',
        taskType: 'REMOTE',
        dependencies: ['task_o3_4', 'task_o3_5'],
        status: 'PLANNED',
        priority: 'critical',
        requiredRoles: ['editor'],
        assignments: [
          {
            id: 'assign_o3_11_1',
            taskId: 'task_o3_11',
            role: 'editor',
            talentId: 't3',
            talentName: 'Elena Park',
            talentRate: 700,
            isOwnerRole: true,
            status: 'PLANNED',
            autoAssigned: true,
            matchingScore: 92
          }
        ]
      }
    ]
  },
  
  // NEW: Product Demo 2min - No consultation, 0% brief completeness
  {
    id: 'o-demo-brief-empty',
    clientId: 'client1',
    clientName: 'Kamil Tarnowski',
    packageId: 'saas-product-demo-2min',
    packageName: 'Product Demo 2min',
    packageType: 'Product Demo',
    date: '2025-12-20',
    timeSlot: 'morning',
    locationId: 'l1',
    locationName: 'Studio Białe',
    selectedStyle: 'Product Demo',
    selectedVibe: 'Clear',
    functionality: ['Product Demo', 'Tutorial'],
    status: 'completed',
    totalPrice: 4500,
    netPrice: 3658.54,
    vatRate: 23,
    vatAmount: 841.46,
    currency: 'PLN',
    createdAt: '2025-12-13T09:00:00Z',
    expectedDeliveryDate: '2025-12-27T17:00:00Z',
    currentETA: '2025-12-27T17:00:00Z',
    paymentStatus: 'PAID',
    adminApprovalStatus: 'APPROVED',
    
    // Brief - EMPTY (0%)
    brief: {
      completenessScore: 0,
      lastUpdated: '2025-12-13T09:00:00Z',
      answers: {}
    },
    
    // No consultation scheduled
    consultation: undefined,
    
    tasks: [],
  },
  
  // NEW: Explainer Video 90s - Consultation scheduled, 10% brief completeness
  {
    id: 'o-explainer-brief-consultation',
    clientId: 'client1',
    clientName: 'Kamil Tarnowski',
    packageId: 'saas-explainer-90s',
    packageName: 'Explainer Video 90s',
    packageType: 'Explainer',
    date: '2025-12-22',
    timeSlot: 'afternoon',
    locationId: 'l7',
    locationName: 'Studio Nagrań Audio',
    selectedStyle: 'Explainer',
    selectedVibe: 'Engaging',
    functionality: ['Explainer', 'SaaS'],
    status: 'completed',
    totalPrice: 8500,
    netPrice: 6910.57,
    vatRate: 23,
    vatAmount: 1589.43,
    currency: 'PLN',
    createdAt: '2025-12-13T10:00:00Z',
    expectedDeliveryDate: '2026-01-05T17:00:00Z',
    currentETA: '2026-01-05T17:00:00Z',
    paymentStatus: 'PAID',
    adminApprovalStatus: 'APPROVED',
    
    // Brief - PARTIAL (10%)
    brief: {
      completenessScore: 10,
      lastUpdated: '2025-12-13T10:30:00Z',
      answers: {
        projectGoal: 'Explain our SaaS product to potential customers'
      }
    },
    
    // Consultation SCHEDULED
    consultation: {
      id: 'cons-o-explainer-1',
      orderId: 'o-explainer-brief-consultation',
      status: 'SCHEDULED',
      type: 'BRIEF_CONSULTATION',
      scheduledStart: '2025-12-15T09:00:00Z',
      scheduledEnd: '2025-12-15T10:00:00Z',
      duration: 60,
      meetingUrl: 'https://meet.google.com/abc-def-ghi',
      participantTalentIds: ['t2'],
      participantAdminIds: [],
      notes: 'Brief consultation to clarify project goals and target audience',
      paymentStatus: 'PAID',
      price: 0,
      createdAt: '2025-12-13T11:00:00Z',
      createdBy: 'c1',
    },
    
    tasks: [],
  }
];

// Role definitions for the system
export const mockRoles: Role[] = [
  {
    id: 'role_director',
    name: 'director',
    isOwnerType: true, // OWNER role
    displayName: 'Director',
    requiredForPackages: ['Standard', 'Advanced'],
    averageDayRate: 800
  },
  {
    id: 'role_camera',
    name: 'camera_operator',
    isOwnerType: false,
    displayName: 'Camera Operator',
    requiredForPackages: ['Mini', 'Standard', 'Advanced'],
    averageDayRate: 700
  },
  {
    id: 'role_editor',
    name: 'editor',
    isOwnerType: true, // OWNER role
    displayName: 'Editor',
    requiredForPackages: ['Standard', 'Advanced'],
    averageDayRate: 700
  },
  {
    id: 'role_colorist',
    name: 'colorist',
    isOwnerType: true, // OWNER role
    displayName: 'Colorist',
    requiredForPackages: ['Standard', 'Advanced'],
    averageDayRate: 600
  },
  {
    id: 'role_sound',
    name: 'sound_engineer',
    isOwnerType: false,
    displayName: 'Sound Engineer',
    requiredForPackages: ['Standard', 'Advanced'],
    averageDayRate: 550
  },
  {
    id: 'role_photographer',
    name: 'photographer',
    isOwnerType: false,
    displayName: 'Photographer',
    requiredForPackages: ['Mini'],
    averageDayRate: 500
  },
  {
    id: 'role_motion',
    name: 'motion_designer',
    isOwnerType: false,
    displayName: 'Motion Designer',
    requiredForPackages: ['Advanced'],
    averageDayRate: 650
  },
  {
    id: 'role_gaffer',
    name: 'gaffer',
    isOwnerType: false,
    displayName: 'Gaffer',
    requiredForPackages: ['Advanced'],
    averageDayRate: 500
  },
  {
    id: 'role_grip',
    name: 'grip',
    isOwnerType: false,
    displayName: 'Grip',
    requiredForPackages: ['Advanced'],
    averageDayRate: 450
  },
  {
    id: 'role_producer',
    name: 'producer',
    isOwnerType: false,
    displayName: 'Producer',
    requiredForPackages: ['Advanced'],
    averageDayRate: 900
  }
];

// ============================================================================
// TALENT PROJECT ASSIGNMENTS - Managed Dynamically
// ============================================================================
// Assignments are created when talent accepts project invitations
// No mock data needed - keeps the system clean and realistic
export const mockTalentProjectAssignments: TalentProjectAssignment[] = [];