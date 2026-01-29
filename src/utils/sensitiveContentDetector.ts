/**
 * Sensitive Content Detector
 * Automatically detects competitive moat content that should be redacted
 */

import { SensitiveTopicTag, ContentBlock } from '../types/documentation';

interface DetectionResult {
  isSensitive: boolean;
  detectedTopics: SensitiveTopicTag[];
  confidence: number; // 0-100
  matches: Array<{
    topic: SensitiveTopicTag;
    keyword: string;
    confidence: number;
  }>;
}

// Keyword patterns for each sensitive topic
const SENSITIVE_PATTERNS: Record<SensitiveTopicTag, string[]> = {
  'rate-card': [
    'stawka',
    'rate',
    'pricing',
    'cena za',
    'koszt',
    'cost per',
    'hourly rate',
    'stawka godzinowa',
    'cennik',
    'price list'
  ],
  'margins': [
    'marża',
    'margin',
    'markup',
    'narzut',
    'profit margin',
    'gross margin',
    'zysk',
    'profit',
    'przychód',
    'revenue split'
  ],
  'matching-algorithm': [
    'algorytm',
    'algorithm',
    'matching',
    'dopasowanie',
    'scoring',
    'punktacja',
    'waga',
    'weight',
    'formuła',
    'formula',
    'ranking',
    'score calculation'
  ],
  'scoring-weights': [
    'waga',
    'weight',
    'współczynnik',
    'coefficient',
    'multiplier',
    'mnożnik',
    'procent',
    'percentage',
    'threshold',
    'próg',
    'score weight'
  ],
  'anti-fraud': [
    'fraud',
    'oszustwo',
    'anty-fraud',
    'anti-fraud',
    'wykrywanie',
    'detection',
    'suspicious',
    'podejrzane',
    'red flag',
    'flag',
    'abuse',
    'nadużycie'
  ],
  'pricing-rules': [
    'pricing rule',
    'reguła cenowa',
    'price adjustment',
    'korekta ceny',
    'discount',
    'zniżka',
    'premium',
    'surge',
    'dynamic pricing',
    'cenowanie dynamiczne'
  ],
  'auto-negotiation': [
    'auto-negocjacja',
    'automatic negotiation',
    'counter-offer',
    'kontr-oferta',
    'bid adjustment',
    'korekta oferty',
    'negotiation strategy',
    'strategia negocjacji'
  ],
  'risk-scoring': [
    'risk score',
    'ocena ryzyka',
    'risk assessment',
    'assessment',
    'threat',
    'zagrożenie',
    'reliability penalty',
    'kara',
    'penalty'
  ],
  'internal-sla': [
    'internal sla',
    'wewnętrzne sla',
    'response time',
    'czas odpowiedzi',
    'escalation',
    'eskalacja',
    'operational metric',
    'metryka operacyjna',
    'target',
    'cel',
    'kpi'
  ]
};

/**
 * Detect sensitive content in a text block
 */
export function detectSensitiveContent(text: string): DetectionResult {
  const normalizedText = text.toLowerCase();
  const matches: Array<{ topic: SensitiveTopicTag; keyword: string; confidence: number }> = [];
  const detectedTopics = new Set<SensitiveTopicTag>();

  // Check each sensitive topic
  Object.entries(SENSITIVE_PATTERNS).forEach(([topic, keywords]) => {
    keywords.forEach((keyword) => {
      if (normalizedText.includes(keyword.toLowerCase())) {
        const confidence = calculateKeywordConfidence(keyword, normalizedText);
        matches.push({
          topic: topic as SensitiveTopicTag,
          keyword,
          confidence
        });
        detectedTopics.add(topic as SensitiveTopicTag);
      }
    });
  });

  // Calculate overall confidence
  const avgConfidence = matches.length > 0
    ? matches.reduce((sum, m) => sum + m.confidence, 0) / matches.length
    : 0;

  return {
    isSensitive: matches.length > 0,
    detectedTopics: Array.from(detectedTopics),
    confidence: Math.round(avgConfidence),
    matches
  };
}

/**
 * Calculate confidence for a keyword match
 * Higher confidence if:
 * - Keyword appears multiple times
 * - Keyword appears with context words (numbers, percentages, etc.)
 * - Keyword appears in proximity to other sensitive keywords
 */
function calculateKeywordConfidence(keyword: string, text: string): number {
  let confidence = 50; // Base confidence

  // Count occurrences
  const occurrences = (text.match(new RegExp(keyword.toLowerCase(), 'g')) || []).length;
  confidence += Math.min(occurrences * 10, 30); // +10 per occurrence, max +30

  // Check for numeric context (numbers, percentages)
  const hasNumericContext = /\d+%|\d+\.\d+|(\d+)\s*(pkt|pts|points|percent)/.test(text);
  if (hasNumericContext) {
    confidence += 15;
  }

  // Check for formula/calculation context
  const hasFormulaContext = /[×*+\-/]|calculate|oblicz|formula|formuła/.test(text);
  if (hasFormulaContext) {
    confidence += 10;
  }

  return Math.min(confidence, 100);
}

/**
 * Scan an entire article for sensitive content
 */
export function scanArticleForSensitiveContent(sections: Array<{
  blocks: Array<{
    content: { pl: string; en: string };
    isSensitive?: boolean;
  }>;
}>): {
  hasSensitiveContent: boolean;
  sensitiveTopics: SensitiveTopicTag[];
  flaggedBlocks: Array<{
    sectionIndex: number;
    blockIndex: number;
    detection: DetectionResult;
  }>;
} {
  const allTopics = new Set<SensitiveTopicTag>();
  const flaggedBlocks: Array<{
    sectionIndex: number;
    blockIndex: number;
    detection: DetectionResult;
  }> = [];

  sections.forEach((section, sectionIndex) => {
    section.blocks.forEach((block, blockIndex) => {
      // Skip blocks already marked as sensitive
      if (block.isSensitive) {
        return;
      }

      // Check both languages
      const plDetection = detectSensitiveContent(block.content.pl);
      const enDetection = detectSensitiveContent(block.content.en);

      // Combine results
      const isSensitive = plDetection.isSensitive || enDetection.isSensitive;
      const topics = [...plDetection.detectedTopics, ...enDetection.detectedTopics];
      const confidence = Math.max(plDetection.confidence, enDetection.confidence);

      if (isSensitive && confidence > 60) { // Only flag high-confidence matches
        const detection: DetectionResult = {
          isSensitive: true,
          detectedTopics: Array.from(new Set(topics)),
          confidence,
          matches: [...plDetection.matches, ...enDetection.matches]
        };

        flaggedBlocks.push({
          sectionIndex,
          blockIndex,
          detection
        });

        topics.forEach(topic => allTopics.add(topic));
      }
    });
  });

  return {
    hasSensitiveContent: flaggedBlocks.length > 0,
    sensitiveTopics: Array.from(allTopics),
    flaggedBlocks
  };
}

/**
 * Generate suggested redaction replacement text
 */
export function generateRedactionSuggestion(
  originalText: string,
  detectedTopics: SensitiveTopicTag[],
  language: 'pl' | 'en'
): string {
  const suggestions: Record<SensitiveTopicTag, { pl: string; en: string }> = {
    'rate-card': {
      pl: 'Szczegóły cenowe są ustalane indywidualnie dla każdego projektu.',
      en: 'Pricing details are determined individually for each project.'
    },
    'margins': {
      pl: 'Ceny są ustalane tak, aby zapewnić najwyższą jakość talentów i obsługi.',
      en: 'Prices are set to ensure highest quality of talent and service.'
    },
    'matching-algorithm': {
      pl: 'System dobiera talenty na podstawie portfolio, dostępności i jakości wcześniejszych prac.',
      en: 'System matches talents based on portfolio, availability and quality of previous work.'
    },
    'scoring-weights': {
      pl: 'Scoring uwzględnia kompletność profilu, niezawodność i jakość pracy.',
      en: 'Scoring considers profile completeness, reliability and work quality.'
    },
    'anti-fraud': {
      pl: 'System monitoruje aktywność w celu zapewnienia bezpieczeństwa platformy.',
      en: 'System monitors activity to ensure platform security.'
    },
    'pricing-rules': {
      pl: 'Ceny są dynamicznie dostosowywane w zależności od parametrów projektu.',
      en: 'Prices are dynamically adjusted based on project parameters.'
    },
    'auto-negotiation': {
      pl: 'System automatycznie dopasowuje oferty do potrzeb projektu.',
      en: 'System automatically adjusts offers to project needs.'
    },
    'risk-scoring': {
      pl: 'System ocenia projekty pod kątem ryzyka operacyjnego.',
      en: 'System evaluates projects for operational risk.'
    },
    'internal-sla': {
      pl: 'Zespół operacyjny działa zgodnie z wewnętrznymi standardami jakości.',
      en: 'Operations team follows internal quality standards.'
    }
  };

  // Use first detected topic's suggestion
  if (detectedTopics.length > 0) {
    return suggestions[detectedTopics[0]][language];
  }

  // Default generic redaction
  return language === 'pl'
    ? 'Ten szczegół jest wewnętrzny i nie jest dostępny.'
    : 'This detail is internal and not available.';
}
