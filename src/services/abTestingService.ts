/**
 * A/B Testing Service for Notification Copy
 * 
 * Test different notification messages, titles, and CTAs to optimize engagement.
 */

import { User } from '../App';

export type ABTestVariant = {
  id: string;
  name: string;
  title: string;
  message: string;
  cta?: string; // Call-to-action text
  emoji?: string;
  weight?: number; // Weight for weighted random selection (default: 1)
};

export type ABTest = {
  id: string;
  name: string;
  description: string;
  notificationType: string; // e.g., 'TASK_OVERDUE', 'TASK_APPROACHING'
  variants: ABTestVariant[];
  startDate: string;
  endDate?: string;
  active: boolean;
  
  // Targeting
  targetUserRole?: 'client' | 'talent' | 'admin';
  targetLanguage?: 'pl' | 'en';
  
  // Results
  totalSent: number;
  variantStats: Record<string, {
    sent: number;
    opened: number;
    clicked: number;
    dismissed: number;
    conversionRate: number; // clicked / sent
  }>;
};

// Store active tests
const activeTests = new Map<string, ABTest>();

// User variant assignments (userId -> testId -> variantId)
const userAssignments = new Map<string, Map<string, string>>();

// Create new A/B test
export function createABTest(test: Omit<ABTest, 'totalSent' | 'variantStats'>): ABTest {
  const fullTest: ABTest = {
    ...test,
    totalSent: 0,
    variantStats: {},
  };

  // Initialize variant stats
  test.variants.forEach(variant => {
    fullTest.variantStats[variant.id] = {
      sent: 0,
      opened: 0,
      clicked: 0,
      dismissed: 0,
      conversionRate: 0,
    };
  });

  activeTests.set(test.id, fullTest);
  saveTestsToStorage();

  console.log(`✅ A/B Test created: ${test.name} with ${test.variants.length} variants`);
  return fullTest;
}

// Get variant for user (with consistent assignment)
export function getVariantForUser(
  testId: string,
  userId: string,
  user: User
): ABTestVariant | null {
  const test = activeTests.get(testId);
  
  if (!test || !test.active) {
    return null;
  }

  // Check if test applies to this user
  if (test.targetUserRole && user.type !== test.targetUserRole) {
    return null;
  }

  if (test.targetLanguage && user.profile?.preferredLanguage !== test.targetLanguage) {
    return null;
  }

  // Check if user already has variant assigned
  let userTests = userAssignments.get(userId);
  if (!userTests) {
    userTests = new Map();
    userAssignments.set(userId, userTests);
  }

  let variantId = userTests.get(testId);
  
  // If no assignment, pick variant
  if (!variantId) {
    variantId = selectVariantWeighted(test.variants);
    userTests.set(testId, variantId);
    saveAssignmentsToStorage();
  }

  const variant = test.variants.find(v => v.id === variantId);
  return variant || null;
}

// Select variant using weighted random selection
function selectVariantWeighted(variants: ABTestVariant[]): string {
  const totalWeight = variants.reduce((sum, v) => sum + (v.weight || 1), 0);
  let random = Math.random() * totalWeight;

  for (const variant of variants) {
    random -= variant.weight || 1;
    if (random <= 0) {
      return variant.id;
    }
  }

  return variants[0].id; // Fallback
}

// Log notification sent
export function logNotificationSent(testId: string, variantId: string): void {
  const test = activeTests.get(testId);
  if (!test) return;

  test.totalSent++;
  if (test.variantStats[variantId]) {
    test.variantStats[variantId].sent++;
  }

  updateConversionRates(test);
  saveTestsToStorage();
}

// Log notification opened
export function logNotificationOpened(testId: string, variantId: string): void {
  const test = activeTests.get(testId);
  if (!test) return;

  if (test.variantStats[variantId]) {
    test.variantStats[variantId].opened++;
  }

  updateConversionRates(test);
  saveTestsToStorage();
}

// Log notification clicked
export function logNotificationClicked(testId: string, variantId: string): void {
  const test = activeTests.get(testId);
  if (!test) return;

  if (test.variantStats[variantId]) {
    test.variantStats[variantId].clicked++;
  }

  updateConversionRates(test);
  saveTestsToStorage();
}

// Log notification dismissed
export function logNotificationDismissed(testId: string, variantId: string): void {
  const test = activeTests.get(testId);
  if (!test) return;

  if (test.variantStats[variantId]) {
    test.variantStats[variantId].dismissed++;
  }

  updateConversionRates(test);
  saveTestsToStorage();
}

// Update conversion rates
function updateConversionRates(test: ABTest): void {
  Object.keys(test.variantStats).forEach(variantId => {
    const stats = test.variantStats[variantId];
    stats.conversionRate = stats.sent > 0 ? (stats.clicked / stats.sent) * 100 : 0;
  });
}

// Get test results
export function getTestResults(testId: string): {
  test: ABTest;
  winner?: ABTestVariant;
  confidence?: number;
  insights: string[];
} | null {
  const test = activeTests.get(testId);
  if (!test) return null;

  // Find best performing variant
  let winner: ABTestVariant | undefined;
  let maxConversionRate = 0;

  test.variants.forEach(variant => {
    const stats = test.variantStats[variant.id];
    if (stats.conversionRate > maxConversionRate && stats.sent >= 30) { // Min 30 sends for statistical significance
      maxConversionRate = stats.conversionRate;
      winner = variant;
    }
  });

  // Calculate confidence (simplified chi-square test)
  const confidence = winner ? calculateConfidence(test, winner.id) : 0;

  // Generate insights
  const insights: string[] = [];

  if (test.totalSent < 100) {
    insights.push('⚠️ Need more data for statistical significance (min 100 sends)');
  }

  if (winner) {
    insights.push(`🏆 Winner: "${winner.name}" with ${maxConversionRate.toFixed(1)}% conversion rate`);
  }

  if (confidence > 95) {
    insights.push(`✅ High confidence (${confidence.toFixed(1)}%) - safe to implement winner`);
  } else if (confidence > 80) {
    insights.push(`⚠️ Moderate confidence (${confidence.toFixed(1)}%) - consider running test longer`);
  } else {
    insights.push(`❌ Low confidence (${confidence.toFixed(1)}%) - keep testing`);
  }

  // Emoji analysis
  const emojiVariants = test.variants.filter(v => v.emoji);
  if (emojiVariants.length > 0) {
    const avgWithEmoji = calculateAverageConversionRate(test, emojiVariants.map(v => v.id));
    const avgWithoutEmoji = calculateAverageConversionRate(
      test,
      test.variants.filter(v => !v.emoji).map(v => v.id)
    );
    
    if (avgWithEmoji > avgWithoutEmoji * 1.2) {
      insights.push('📊 Emojis improve engagement by ~20%+');
    }
  }

  return {
    test,
    winner,
    confidence,
    insights,
  };
}

// Calculate confidence level (simplified)
function calculateConfidence(test: ABTest, winnerVariantId: string): number {
  const winnerStats = test.variantStats[winnerVariantId];
  
  if (!winnerStats || winnerStats.sent < 30) {
    return 0;
  }

  // Compare winner to all other variants
  let totalDiff = 0;
  let count = 0;

  Object.entries(test.variantStats).forEach(([variantId, stats]) => {
    if (variantId !== winnerVariantId && stats.sent >= 30) {
      const diff = winnerStats.conversionRate - stats.conversionRate;
      totalDiff += Math.abs(diff);
      count++;
    }
  });

  if (count === 0) {
    return 0;
  }

  const avgDiff = totalDiff / count;
  
  // Simplified confidence calculation
  // In production, use proper statistical tests (chi-square, t-test)
  const confidence = Math.min(95, Math.max(0, avgDiff * 10));
  
  return confidence;
}

// Calculate average conversion rate for variants
function calculateAverageConversionRate(test: ABTest, variantIds: string[]): number {
  const rates = variantIds
    .map(id => test.variantStats[id]?.conversionRate || 0)
    .filter(rate => rate > 0);
  
  if (rates.length === 0) return 0;
  
  return rates.reduce((sum, rate) => sum + rate, 0) / rates.length;
}

// End test and implement winner
export function endTest(testId: string, implementWinner: boolean = true): void {
  const test = activeTests.get(testId);
  if (!test) return;

  test.active = false;
  test.endDate = new Date().toISOString();

  const results = getTestResults(testId);
  
  console.log(`🏁 A/B Test ended: ${test.name}`);
  
  if (results?.winner && implementWinner) {
    console.log(`✅ Implementing winner: ${results.winner.name}`);
    console.log(`   Conversion rate: ${test.variantStats[results.winner.id].conversionRate.toFixed(1)}%`);
    console.log(`   Confidence: ${results.confidence?.toFixed(1)}%`);
  }

  saveTestsToStorage();
}

// Get all active tests
export function getActiveTests(): ABTest[] {
  return Array.from(activeTests.values()).filter(t => t.active);
}

// Get test for notification type
export function getTestForNotificationType(
  notificationType: string,
  user: User
): ABTest | null {
  const tests = Array.from(activeTests.values());
  
  const matchingTest = tests.find(test => 
    test.active &&
    test.notificationType === notificationType &&
    (!test.targetUserRole || test.targetUserRole === user.type) &&
    (!test.targetLanguage || test.targetLanguage === user.profile?.preferredLanguage)
  );

  return matchingTest || null;
}

// Save to localStorage
function saveTestsToStorage(): void {
  try {
    const testsArray = Array.from(activeTests.entries());
    localStorage.setItem('ab_tests', JSON.stringify(testsArray));
  } catch (error) {
    console.error('Failed to save A/B tests:', error);
  }
}

function saveAssignmentsToStorage(): void {
  try {
    const assignmentsArray = Array.from(userAssignments.entries()).map(([userId, tests]) => [
      userId,
      Array.from(tests.entries()),
    ]);
    localStorage.setItem('ab_assignments', JSON.stringify(assignmentsArray));
  } catch (error) {
    console.error('Failed to save A/B assignments:', error);
  }
}

// Load from localStorage
export function loadABTests(): void {
  try {
    const testsData = localStorage.getItem('ab_tests');
    if (testsData) {
      const testsArray = JSON.parse(testsData);
      testsArray.forEach(([testId, test]: [string, ABTest]) => {
        activeTests.set(testId, test);
      });
    }

    const assignmentsData = localStorage.getItem('ab_assignments');
    if (assignmentsData) {
      const assignmentsArray = JSON.parse(assignmentsData);
      assignmentsArray.forEach(([userId, tests]: [string, [string, string][]]) => {
        userAssignments.set(userId, new Map(tests));
      });
    }
  } catch (error) {
    console.error('Failed to load A/B tests:', error);
  }
}

// Pre-defined test templates
export const testTemplates = {
  taskOverdue: {
    control: {
      id: 'control',
      name: 'Control (Standard)',
      title: '⚠️ Zadanie po terminie',
      message: 'Twoje zadanie wymaga natychmiastowej akcji.',
      cta: 'Otwórz zadanie',
    },
    urgent: {
      id: 'urgent',
      name: 'Urgent (Strong)',
      title: '🚨 PILNE: Zadanie po terminie!',
      message: 'Produkcja jest zablokowana. Działaj TERAZ!',
      cta: 'Rozwiąż teraz',
      emoji: '🚨',
    },
    friendly: {
      id: 'friendly',
      name: 'Friendly (Soft)',
      title: '👋 Hej! Przypomnienie o zadaniu',
      message: 'Mamy zadanie, które czeka na Ciebie 😊',
      cta: 'Zobacz co się dzieje',
      emoji: '👋',
    },
    quantified: {
      id: 'quantified',
      name: 'Quantified (Data-driven)',
      title: '⏱️ Zadanie po terminie: 3 dni',
      message: 'Koszty opóźnienia: 1500 PLN. Kliknij, aby działać.',
      cta: 'Sprawdź szczegóły',
    },
  },
  
  taskApproaching: {
    control: {
      id: 'control',
      name: 'Control (Standard)',
      title: '⏰ Zbliża się termin',
      message: 'Pozostało 24 godziny na wykonanie zadania.',
      cta: 'Zobacz zadanie',
    },
    motivating: {
      id: 'motivating',
      name: 'Motivating (Positive)',
      title: '🎯 Prawie gotowe!',
      message: 'Masz 24h na ukończenie. Już prawie!',
      cta: 'Dokończ teraz',
      emoji: '🎯',
    },
    timeSpecific: {
      id: 'timeSpecific',
      name: 'Time-Specific (Countdown)',
      title: '⏳ 24h do deadline',
      message: 'Czas ucieka. Zaplanuj czas na to zadanie.',
      cta: 'Zaplanuj',
    },
  },
};

// Initialize
loadABTests();

export default {
  createABTest,
  getVariantForUser,
  logNotificationSent,
  logNotificationOpened,
  logNotificationClicked,
  logNotificationDismissed,
  getTestResults,
  endTest,
  getActiveTests,
  getTestForNotificationType,
  testTemplates,
};
