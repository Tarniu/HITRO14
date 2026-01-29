/**
 * Mock Data Helpers
 * Pomocnicze funkcje do testowania Commerce Intelligence
 */

import { Brand, ConsultationStatus } from '../types/userProfile';
import { Order } from '../App';

/**
 * Create mock brand with specific completeness score
 */
export function createMockBrand(config: {
  id: string;
  name: string;
  completeness?: 'low' | 'medium' | 'high';
  hasConsultation?: boolean;
  consultationState?: 'scheduled' | 'paid_unbooked' | 'completed' | 'no_show';
}): Brand {
  const { id, name, completeness = 'low', hasConsultation = false, consultationState = 'scheduled' } = config;
  
  // Base brand
  const brand: Brand = {
    id,
    name,
    brandVoice: {
      tone: 'professional'
    }
  };
  
  // Configure based on completeness
  if (completeness === 'low') {
    // < 40% - triggers brand_incomplete + no_brandbook
    brand.logo = undefined;
    brand.description = 'Basic description';
    brand.brandVoice = { tone: 'professional' };
    brand.directory = undefined;
  } else if (completeness === 'medium') {
    // 40-70% - some data but incomplete
    brand.logo = 'https://via.placeholder.com/150';
    brand.description = 'A creative media production company';
    brand.brandVoice = {
      tone: 'professional',
      keywords: ['creative', 'professional', 'innovative']
    };
    brand.tagline = 'Creating visual stories';
    brand.directory = {
      directoryUrl: 'https://drive.google.com/...',
      directoryType: 'google_drive'
    };
  } else {
    // > 80% - complete brand
    brand.logo = 'https://via.placeholder.com/150';
    brand.description = 'A creative media production company specializing in high-end video content';
    brand.brandVoice = {
      tone: 'professional',
      keywords: ['creative', 'professional', 'innovative', 'premium']
    };
    brand.tagline = 'Creating visual stories that inspire';
    brand.targetAudience = 'B2B tech companies, startups, scale-ups';
    brand.coreValues = ['Innovation', 'Quality', 'Trust', 'Transparency'];
    brand.brandColors = ['#FF6B6B', '#4ECDC4', '#45B7D1'];
    brand.website = 'https://tarnowskimedia.com';
    brand.directory = {
      directoryUrl: 'https://drive.google.com/drive/folders/abc123',
      directoryType: 'google_drive',
      brandBookUrl: 'https://drive.google.com/file/d/brandbook.pdf',
      brandBookInDirectory: false,
      assets: [
        {
          id: 'asset-1',
          name: 'Logo Package',
          type: 'logo',
          url: 'https://drive.google.com/...',
          addedBy: 'user-1',
          createdAt: new Date().toISOString()
        },
        {
          id: 'asset-2',
          name: 'Brand Photos',
          type: 'photos',
          url: 'https://drive.google.com/...',
          addedBy: 'user-1',
          createdAt: new Date().toISOString()
        }
      ],
      lastUpdatedAt: new Date().toISOString(),
      lastUpdatedBy: 'user-1'
    };
  }
  
  // Add consultation if requested
  if (hasConsultation) {
    brand.consultationStatus = createMockConsultationStatus(consultationState);
  }
  
  return brand;
}

/**
 * Create mock consultation status
 */
export function createMockConsultationStatus(
  state: 'scheduled' | 'paid_unbooked' | 'completed' | 'no_show'
): ConsultationStatus {
  const baseStatus: ConsultationStatus = {
    isBooked: false,
    isPaid: false
  };
  
  switch (state) {
    case 'scheduled':
      return {
        ...baseStatus,
        isBooked: true,
        type: 'short',
        scheduledDate: 'piątek, 10 stycznia 2026',
        scheduledTime: '10:00',
        isPaid: true,
        specialistId: 'talent-brand-specialist-1',
        specialistName: 'Anna Wiśniewska',
        specialistAvatar: 'https://i.pravatar.cc/150?img=47',
        specialistRole: 'Brand Specialist & Creative Director',
        meetingLink: 'https://meet.google.com/abc-defg-hij'
      };
      
    case 'paid_unbooked':
      return {
        ...baseStatus,
        isBooked: false,
        type: 'full',
        isPaid: true
      };
      
    case 'completed':
      return {
        ...baseStatus,
        isBooked: true,
        type: 'short',
        scheduledDate: 'wtorek, 17 grudnia 2024',
        scheduledTime: '14:30',
        isPaid: true,
        isCompleted: true,
        specialistId: 'talent-brand-specialist-1',
        specialistName: 'Anna Wiśniewska',
        specialistAvatar: 'https://i.pravatar.cc/150?img=47',
        specialistRole: 'Brand Specialist & Creative Director',
        completedAt: '2024-12-17T15:30:00Z',
        summary: 'Przeszliśmy przez wszystkie materiały brandowe. Brand jest gotowy do produkcji.',
        recommendations: [
          'Dodaj więcej referencji wizualnych do Brand Directory',
          'Uzupełnij sekcję "Dont\'s" w brand voice',
          'Rozważ stworzenie quick reference guide (1 strona A4)'
        ]
      };
      
    case 'no_show':
      return {
        ...baseStatus,
        isBooked: true,
        type: 'short',
        scheduledDate: 'środa, 18 grudnia 2024',
        scheduledTime: '11:00',
        isPaid: true,
        wasNoShow: true,
        noShowAt: '2024-12-18T11:15:00Z'
      };
  }
}

/**
 * Create mock order with specific triggers
 */
export function createMockOrder(config: {
  id: string;
  packageName: string;
  triggers?: Array<'rush' | 'missing_location' | 'high_revisions' | 'low_budget_cinematic' | 'incomplete_brief'>;
}): Partial<Order> {
  const { id, packageName, triggers = [] } = config;
  
  const order: Partial<Order> = {
    id,
    packageName,
    status: 'in_progress',
    totalPrice: 3500,
    clientId: 'client-1',
    createdAt: new Date().toISOString()
  };
  
  // Apply triggers
  triggers.forEach(trigger => {
    switch (trigger) {
      case 'rush':
        order.isRushProject = true;
        order.shootingStartDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(); // 3 days from now
        break;
        
      case 'missing_location':
        order.locationId = 'tbd';
        order.locationName = 'TBD';
        break;
        
      case 'high_revisions':
        order.tasks = [
          { id: 't1', title: 'Review Round 1', type: 'review', status: 'completed' },
          { id: 't2', title: 'Review Round 2', type: 'review', status: 'completed' },
          { id: 't3', title: 'Review Round 3', type: 'review', status: 'completed' },
          { id: 't4', title: 'Review Round 4', type: 'review', status: 'in_progress' }
        ] as any;
        break;
        
      case 'low_budget_cinematic':
        order.totalPrice = 2500; // Low budget
        order.selectedVibe = 'Cinematic, luxury, high-end';
        order.selectedStyle = 'Cinematic';
        break;
        
      case 'incomplete_brief':
        order.brief = {
          completenessScore: 45,
          goals: 'Create video',
          targetAudience: '',
          keyMessages: []
        } as any;
        break;
    }
  });
  
  return order;
}

/**
 * Test scenarios for Commerce Intelligence
 */
export const TEST_SCENARIOS = {
  // Scenario 1: New client, incomplete brand, no consultation
  newClientIncompleteBrand: {
    brand: createMockBrand({
      id: 'brand-1',
      name: 'Startup Inc',
      completeness: 'low',
      hasConsultation: false
    }),
    order: createMockOrder({
      id: 'order-1',
      packageName: 'Product Video',
      triggers: ['incomplete_brief']
    }),
    expectedSuggestions: [
      'brand-consult-short', // Brand incomplete
      'brief-consultation'   // Brief incomplete
    ]
  },
  
  // Scenario 2: Rush project without priority handling
  rushProject: {
    brand: createMockBrand({
      id: 'brand-2',
      name: 'Fast Corp',
      completeness: 'medium'
    }),
    order: createMockOrder({
      id: 'order-2',
      packageName: 'Corporate Video',
      triggers: ['rush', 'missing_location']
    }),
    expectedSuggestions: [
      'rush-priority',      // Rush mode
      'location-scouting'   // Missing location
    ]
  },
  
  // Scenario 3: Completed consultation with recommendations
  postConsultation: {
    brand: createMockBrand({
      id: 'brand-3',
      name: 'Pro Brand',
      completeness: 'high',
      hasConsultation: true,
      consultationState: 'completed'
    }),
    order: null,
    expectedSuggestions: [
      'post-consult-implementation' // Cross-sell: implement recommendations
    ]
  },
  
  // Scenario 4: Budget/quality mismatch
  budgetQualityMismatch: {
    brand: createMockBrand({
      id: 'brand-4',
      name: 'Ambitious Startup',
      completeness: 'medium'
    }),
    order: createMockOrder({
      id: 'order-4',
      packageName: 'Cinematic Commercial',
      triggers: ['low_budget_cinematic']
    }),
    expectedSuggestions: [
      'cine-look-addon' // Upsell: Cine Look package
    ]
  },
  
  // Scenario 5: High revision count
  manyRevisions: {
    brand: createMockBrand({
      id: 'brand-5',
      name: 'Perfectionist Co',
      completeness: 'high'
    }),
    order: createMockOrder({
      id: 'order-5',
      packageName: 'Brand Video',
      triggers: ['high_revisions']
    }),
    expectedSuggestions: [
      'revision-pack' // Upsell: Additional revision rounds
    ]
  }
};

/**
 * Run test scenario and log results
 */
export function runTestScenario(scenarioName: keyof typeof TEST_SCENARIOS) {
  const scenario = TEST_SCENARIOS[scenarioName];
  
  console.group(`🧪 Test Scenario: ${scenarioName}`);
  console.log('Brand:', scenario.brand);
  console.log('Order:', scenario.order);
  console.log('Expected Suggestions:', scenario.expectedSuggestions);
  
  // In real app, you would:
  // const suggestions = getSuggestionsForContext({
  //   brand: scenario.brand,
  //   order: scenario.order as Order,
  //   language: 'pl'
  // });
  // console.log('Actual Suggestions:', suggestions);
  
  console.groupEnd();
  
  return scenario;
}

/**
 * Test all scenarios
 */
export function runAllTestScenarios() {
  console.log('🚀 Running all Commerce Intelligence test scenarios...\n');
  
  Object.keys(TEST_SCENARIOS).forEach(scenarioName => {
    runTestScenario(scenarioName as keyof typeof TEST_SCENARIOS);
    console.log('\n');
  });
  
  console.log('✅ All scenarios tested');
}