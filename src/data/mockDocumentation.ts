/**
 * HITRO Documentation System - Mock Data
 * Sample articles with role-based visibility and redaction
 */

import { 
  Article, 
  ArticleCollection, 
  ReleaseNote, 
  QuickTile,
  ContentBlock,
  ArticleSection 
} from '../types/documentation';
import { gamificationArticles } from './gamificationArticles';

// ============================================================================
// ARTICLES
// ============================================================================

const baseArticles: Article[] = [
  // ========================================
  // CLIENT ARTICLES
  // ========================================
  {
    id: 'client-getting-started',
    slug: 'getting-started-client',
    title: {
      pl: 'Pierwsze kroki w HITRO',
      en: 'Getting Started with HITRO'
    },
    category: 'getting-started',
    visibility: ['client', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-14T15:30:00Z',
    publishedAt: '2024-01-10T12:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 5,
    tldr: {
      what: {
        pl: 'HITRO to platforma do zamawiania produkcji wideo dla firm B2B/SaaS',
        en: 'HITRO is a platform for ordering video production for B2B/SaaS companies'
      },
      how: {
        pl: 'Wybierz pakiet → Uzupełnij brief → My dobierzemy talent → Śledź postęp',
        en: 'Choose package → Fill brief → We match talent → Track progress'
      },
      next: {
        pl: 'Przeglądnij pakiety w Filmshop lub zarezerwuj konsultację',
        en: 'Browse packages in Filmshop or book a consultation'
      }
    },
    sections: [
      {
        id: 'intro',
        title: {
          pl: 'Czym jest HITRO?',
          en: 'What is HITRO?'
        },
        blocks: [
          {
            id: 'intro-1',
            type: 'text',
            content: {
              pl: 'HITRO to platforma premium do zamawiania produkcji wideo dla firm. Skupiamy się na B2B i SaaS: explainer videos, product demos, testimoniale, social media content.',
              en: 'HITRO is a premium platform for ordering video production for companies. We focus on B2B and SaaS: explainer videos, product demos, testimonials, social media content.'
            },
            visibility: ['client', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['client', 'admin']
      },
      {
        id: 'how-it-works',
        title: {
          pl: 'Jak to działa?',
          en: 'How it works?'
        },
        blocks: [
          {
            id: 'steps',
            type: 'steps',
            content: {
              pl: '1. Wybierz pakiet w Filmshop\n2. Wypełnij brief z detalami projektu\n3. My automatycznie dobierzemy najlepszy talent\n4. Śledź postęp w czasie rzeczywistym\n5. Zatwierdź finalny materiał',
              en: '1. Choose package in Filmshop\n2. Fill brief with project details\n3. We automatically match the best talent\n4. Track progress in real-time\n5. Approve final deliverable'
            },
            visibility: ['client', 'admin'],
            isSensitive: false
          },
          {
            id: 'matching-details',
            type: 'text',
            content: {
              pl: 'System matchingu używa algorytmu scoringu talentów opartego na portfolio, dostępności, reliability score i past performance. Każdy talent ma wagi dopasowane do różnych typów projektów.',
              en: 'Matching system uses talent scoring algorithm based on portfolio, availability, reliability score and past performance. Each talent has weights calibrated for different project types.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['matching-algorithm', 'scoring-weights'],
            redactionReplacement: {
              pl: 'Dobieramy talent na podstawie portfolio, dostępności i jakości wcześniejszych prac.',
              en: 'We match talent based on portfolio, availability and quality of previous work.'
            }
          }
        ],
        visibility: ['client', 'admin']
      }
    ],
    stepGuide: {
      steps: [
        {
          number: 1,
          title: { pl: 'Przeglądnij pakiety', en: 'Browse packages' },
          description: { 
            pl: 'Wejdź do Filmshop i wybierz pakiet odpowiedni dla Twojego projektu',
            en: 'Go to Filmshop and choose package suitable for your project'
          },
          visibility: ['client', 'admin']
        },
        {
          number: 2,
          title: { pl: 'Wypełnij brief', en: 'Fill brief' },
          description: { 
            pl: 'Podaj szczegóły: data, lokacja, styl, vibe, referencje',
            en: 'Provide details: date, location, style, vibe, references'
          },
          visibility: ['client', 'admin']
        },
        {
          number: 3,
          title: { pl: 'Opłać projekt', en: 'Pay for project' },
          description: { 
            pl: 'Zapłać przez Stripe. Po płatności zaczynamy matching.',
            en: 'Pay via Stripe. After payment we start matching.'
          },
          visibility: ['client', 'admin']
        }
      ]
    },
    hasSensitiveContent: true,
    sensitiveTopics: ['matching-algorithm'],
    relatedArticleIds: ['client-ordering', 'client-payments'],
    keywords: ['start', 'początek', 'getting started', 'pierwsze kroki', 'jak zacząć'],
    showContactSupport: true,
    viewCount: 245,
    helpfulVotes: 189,
    unhelpfulVotes: 12
  },

  {
    id: 'client-ordering',
    slug: 'how-to-order',
    title: {
      pl: 'Jak złożyć zamówienie?',
      en: 'How to place an order?'
    },
    category: 'ordering',
    visibility: ['client', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T11:00:00Z',
    updatedAt: '2024-01-12T09:15:00Z',
    publishedAt: '2024-01-10T14:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 4,
    tldr: {
      what: {
        pl: 'Zamówienie = wybór pakietu + brief + płatność',
        en: 'Order = package choice + brief + payment'
      },
      how: {
        pl: 'Filmshop → wybierz → wypełnij wizard → zapłać',
        en: 'Filmshop → choose → fill wizard → pay'
      },
      next: {
        pl: 'Po płatności dostaniesz powiadomienie o przypisanym talencie',
        en: 'After payment you\'ll get notification about assigned talent'
      }
    },
    sections: [
      {
        id: 'ordering-process',
        title: {
          pl: 'Proces zamawiania',
          en: 'Ordering process'
        },
        blocks: [
          {
            id: 'order-1',
            type: 'text',
            content: {
              pl: 'Zamawianie w HITRO jest proste i szybkie. Większość zamówień to 3-4 kliknięcia.',
              en: 'Ordering in HITRO is simple and fast. Most orders are 3-4 clicks.'
            },
            visibility: ['client', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['client', 'admin']
      }
    ],
    doDont: {
      do: [
        { 
          pl: 'Wybierz pakiet pasujący do budżetu i czasu',
          en: 'Choose package matching budget and timeline'
        },
        { 
          pl: 'Przygotuj referencje i brand assets wcześniej',
          en: 'Prepare references and brand assets in advance'
        },
        { 
          pl: 'Podaj dokładną datę potrzebną',
          en: 'Provide exact needed date'
        }
      ],
      dont: [
        { 
          pl: 'Nie zostawiaj brief pustego - to opóźni matching',
          en: 'Don\'t leave brief empty - it delays matching'
        },
        { 
          pl: 'Nie zamawiaj na ostatnią chwilę bez rush fee',
          en: 'Don\'t order last minute without rush fee'
        },
        { 
          pl: 'Nie zmieniaj scope po płatności bez Change Order',
          en: 'Don\'t change scope after payment without Change Order'
        }
      ]
    },
    hasSensitiveContent: false,
    sensitiveTopics: [],
    relatedArticleIds: ['client-getting-started', 'client-payments'],
    keywords: ['order', 'zamówienie', 'jak zamówić', 'filmshop'],
    showContactSupport: true,
    viewCount: 178,
    helpfulVotes: 142,
    unhelpfulVotes: 8
  },

  {
    id: 'client-payments',
    slug: 'payments-and-invoices',
    title: {
      pl: 'Płatności i faktury',
      en: 'Payments and Invoices'
    },
    category: 'payments',
    visibility: ['client', 'admin'],
    status: 'published',
    createdAt: '2024-01-11T09:00:00Z',
    updatedAt: '2024-01-13T16:45:00Z',
    publishedAt: '2024-01-11T10:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 3,
    tldr: {
      what: {
        pl: 'Płatności przez Stripe, faktury automatycznie',
        en: 'Payments via Stripe, invoices automatically'
      },
      how: {
        pl: 'Zapłać kartą → otrzymasz fakturę e-mail → projekt startuje',
        en: 'Pay by card → receive invoice email → project starts'
      },
      next: {
        pl: 'Faktury znajdziesz w zakładce Billing',
        en: 'Find invoices in Billing tab'
      }
    },
    sections: [
      {
        id: 'payment-methods',
        title: {
          pl: 'Metody płatności',
          en: 'Payment methods'
        },
        blocks: [
          {
            id: 'pay-1',
            type: 'text',
            content: {
              pl: 'Akceptujemy płatności kartą przez Stripe (Visa, Mastercard, Amex).',
              en: 'We accept card payments via Stripe (Visa, Mastercard, Amex).'
            },
            visibility: ['client', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['client', 'admin']
      },
      {
        id: 'pricing-margin',
        title: {
          pl: 'Wewnętrzne marże i cost structure',
          en: 'Internal margins and cost structure'
        },
        blocks: [
          {
            id: 'margin-1',
            type: 'text',
            content: {
              pl: 'HITRO stosuje marżę 30-45% w zależności od typu pakietu i poziomu klienta. Premium clients dostają 5-10% discount. Rush projects mają 50% markup.',
              en: 'HITRO applies 30-45% margin depending on package type and client tier. Premium clients get 5-10% discount. Rush projects have 50% markup.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['margins', 'pricing-rules'],
            redactionReplacement: {
              pl: 'Ceny są ustalane tak, aby zapewnić najwyższą jakość talentów i obsługi.',
              en: 'Prices are set to ensure highest quality of talent and service.'
            }
          }
        ],
        visibility: ['admin']
      }
    ],
    hasSensitiveContent: true,
    sensitiveTopics: ['margins', 'pricing-rules'],
    relatedArticleIds: ['client-ordering'],
    keywords: ['payment', 'płatność', 'invoice', 'faktura', 'stripe'],
    showContactSupport: true,
    viewCount: 156,
    helpfulVotes: 124,
    unhelpfulVotes: 6
  },

  // ========================================
  // TALENT ARTICLES
  // ========================================
  {
    id: 'talent-getting-started',
    slug: 'getting-started-talent',
    title: {
      pl: 'Pierwsze kroki jako talent',
      en: 'Getting Started as Talent'
    },
    category: 'getting-started',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T10:30:00Z',
    updatedAt: '2024-01-14T14:00:00Z',
    publishedAt: '2024-01-10T12:30:00Z',
    author: 'admin-1',
    readingTimeMinutes: 6,
    tldr: {
      what: {
        pl: 'Jako talent dostajesz oferty projektów dopasowane do Twoich umiejętności',
        en: 'As talent you receive project offers matched to your skills'
      },
      how: {
        pl: 'Uzupełnij profil → Ustaw dostępność → Odbieraj oferty → Realizuj projekty',
        en: 'Complete profile → Set availability → Receive offers → Execute projects'
      },
      next: {
        pl: 'Uzupełnij Setup XP do 100% aby odblokować premium oferty',
        en: 'Complete Setup XP to 100% to unlock premium offers'
      }
    },
    sections: [
      {
        id: 'talent-intro',
        title: {
          pl: 'Witaj w HITRO',
          en: 'Welcome to HITRO'
        },
        blocks: [
          {
            id: 'talent-intro-1',
            type: 'text',
            content: {
              pl: 'HITRO to platforma łącząca talenty filmowe z klientami B2B. Dostajesz oferty dopasowane do Twoich umiejętności, dostępności i lokalizacji.',
              en: 'HITRO is a platform connecting film talents with B2B clients. You receive offers matched to your skills, availability and location.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['talent', 'admin']
      },
      {
        id: 'matching-algorithm',
        title: {
          pl: 'Jak działa matching?',
          en: 'How does matching work?'
        },
        blocks: [
          {
            id: 'matching-public',
            type: 'text',
            content: {
              pl: 'System dobiera Cię do projektów na podstawie: portfolio, dostępności, Setup XP, Reliability Score i Quality Score.',
              en: 'System matches you to projects based on: portfolio, availability, Setup XP, Reliability Score and Quality Score.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'matching-internal',
            type: 'text',
            content: {
              pl: 'Algorytm matching używa wag: 40% portfolio match, 25% reliability, 20% quality, 10% location, 5% rate competitiveness. Dodatkowo anty-fraud score <20 dyskwalifikuje. Response SLA >90 min obniża ranking o 15 punktów.',
              en: 'Matching algorithm uses weights: 40% portfolio match, 25% reliability, 20% quality, 10% location, 5% rate competitiveness. Additionally anti-fraud score <20 disqualifies. Response SLA >90 min lowers ranking by 15 points.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['matching-algorithm', 'scoring-weights', 'anti-fraud'],
            redactionReplacement: {
              pl: 'Skupiaj się na wysokiej jakości portfolio, szybkich odpowiedziach i terminowym wykonaniu zadań.',
              en: 'Focus on high quality portfolio, fast responses and on-time task delivery.'
            }
          }
        ],
        visibility: ['talent', 'admin']
      }
    ],
    stepGuide: {
      steps: [
        {
          number: 1,
          title: { pl: 'Uzupełnij profil', en: 'Complete profile' },
          description: { 
            pl: 'Dodaj portfolio (min 3 linki), ustaw stawki, wypełnij bio',
            en: 'Add portfolio (min 3 links), set rates, fill bio'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 2,
          title: { pl: 'Ustaw dostępność', en: 'Set availability' },
          description: { 
            pl: 'Zaznacz dni kiedy jesteś dostępny - wpływa na matching',
            en: 'Mark days when you\'re available - affects matching'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 3,
          title: { pl: 'Czekaj na oferty', en: 'Wait for offers' },
          description: { 
            pl: 'Odbieraj powiadomienia i odpowiadaj szybko (<60 min)',
            en: 'Receive notifications and respond quickly (<60 min)'
          },
          visibility: ['talent', 'admin']
        }
      ]
    },
    hasSensitiveContent: true,
    sensitiveTopics: ['matching-algorithm', 'scoring-weights'],
    relatedArticleIds: ['talent-offers', 'talent-availability'],
    keywords: ['start', 'talent', 'getting started', 'pierwsze kroki'],
    showContactSupport: true,
    viewCount: 312,
    helpfulVotes: 267,
    unhelpfulVotes: 18
  },

  {
    id: 'talent-offers',
    slug: 'how-offers-work',
    title: {
      pl: 'Jak działają oferty projektów?',
      en: 'How do project offers work?'
    },
    category: 'offers',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-11T08:00:00Z',
    updatedAt: '2024-01-13T11:20:00Z',
    publishedAt: '2024-01-11T09:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 4,
    tldr: {
      what: {
        pl: 'Oferty to zaproszenia do projektów dopasowanych do Ciebie',
        en: 'Offers are invitations to projects matched to you'
      },
      how: {
        pl: 'Powiadomienie → Zobacz szczegóły → Zaakceptuj/Odrzuć w <60 min',
        en: 'Notification → View details → Accept/Reject in <60 min'
      },
      next: {
        pl: 'Po akceptacji widzisz pełne zadania i timeline',
        en: 'After accepting you see full tasks and timeline'
      }
    },
    sections: [
      {
        id: 'offer-flow',
        title: {
          pl: 'Jak działa flow ofert?',
          en: 'How does offer flow work?'
        },
        blocks: [
          {
            id: 'offer-1',
            type: 'text',
            content: {
              pl: 'Gdy klient opłaci projekt, system automatycznie dopasowuje talenty i wysyła oferty. Masz 60 minut na odpowiedź.',
              en: 'When client pays for project, system automatically matches talents and sends offers. You have 60 minutes to respond.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['talent', 'admin']
      }
    ],
    doDont: {
      do: [
        { 
          pl: 'Odpowiadaj na oferty w <60 minut',
          en: 'Respond to offers in <60 minutes'
        },
        { 
          pl: 'Sprawdzaj kalendarz przed akceptacją',
          en: 'Check calendar before accepting'
        },
        { 
          pl: 'Jeśli odrzucasz, podaj powód',
          en: 'If rejecting, provide reason'
        }
      ],
      dont: [
        { 
          pl: 'Nie akceptuj jeśli nie jesteś pewien dostępności',
          en: 'Don\'t accept if not sure about availability'
        },
        { 
          pl: 'Nie ignoruj ofert - wpływa na Reliability Score',
          en: 'Don\'t ignore offers - affects Reliability Score'
        }
      ]
    },
    hasSensitiveContent: false,
    sensitiveTopics: [],
    relatedArticleIds: ['talent-getting-started', 'talent-sla'],
    keywords: ['offers', 'oferty', 'projects', 'projekty', 'accept'],
    showContactSupport: true,
    viewCount: 234,
    helpfulVotes: 198,
    unhelpfulVotes: 14
  },

  // ========================================
  // ADMIN ARTICLES
  // ========================================
  {
    id: 'admin-system-overview',
    slug: 'admin-system-overview',
    title: {
      pl: 'Przegląd systemu HITRO',
      en: 'HITRO System Overview'
    },
    category: 'system',
    visibility: ['admin'],
    status: 'published',
    createdAt: '2024-01-09T10:00:00Z',
    updatedAt: '2024-01-14T17:00:00Z',
    publishedAt: '2024-01-09T11:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 15,
    tldr: {
      what: {
        pl: 'HITRO to marketplace B2B z automatycznym matchingiem, scoring system i full audit trail',
        en: 'HITRO is B2B marketplace with automatic matching, scoring system and full audit trail'
      },
      how: {
        pl: 'Client → Order → Matching algorithm → Talent → PM oversight → Delivery',
        en: 'Client → Order → Matching algorithm → Talent → PM oversight → Delivery'
      },
      next: {
        pl: 'Zobacz szczegółową dokumentację każdego modułu',
        en: 'See detailed documentation of each module'
      }
    },
    sections: [
      {
        id: 'architecture',
        title: {
          pl: 'Architektura systemu',
          en: 'System architecture'
        },
        blocks: [
          {
            id: 'arch-1',
            type: 'text',
            content: {
              pl: 'HITRO składa się z: OrderContext (global state), matching engine, scoring system, audit log, notification system, payment gateway (Stripe), PM dashboard.',
              en: 'HITRO consists of: OrderContext (global state), matching engine, scoring system, audit log, notification system, payment gateway (Stripe), PM dashboard.'
            },
            visibility: ['admin'],
            isSensitive: false
          }
        ],
        visibility: ['admin']
      },
      {
        id: 'matching-engine',
        title: {
          pl: 'Matching Engine - szczegóły',
          en: 'Matching Engine - details'
        },
        blocks: [
          {
            id: 'matching-weights',
            type: 'text',
            content: {
              pl: 'Wagi matchingu: Portfolio match 40%, Reliability 25%, Quality 20%, Location 10%, Rate 5%. Anti-fraud threshold: 20 (poniżej = auto-reject). Response SLA penalty: -15 pkt za >90 min. Rush project bonus: +10 pkt dla Reliability >85.',
              en: 'Matching weights: Portfolio match 40%, Reliability 25%, Quality 20%, Location 10%, Rate 5%. Anti-fraud threshold: 20 (below = auto-reject). Response SLA penalty: -15 pts for >90 min. Rush project bonus: +10 pts for Reliability >85.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['matching-algorithm', 'scoring-weights', 'anti-fraud']
          },
          {
            id: 'matching-code',
            type: 'code',
            content: {
              pl: 'function calculateMatchScore(talent, project) {\n  const portfolioScore = matchPortfolio(talent.portfolio, project.styles) * 0.4;\n  const reliabilityScore = talent.reliabilityScore * 0.25;\n  const qualityScore = talent.qualityScore * 0.2;\n  const locationScore = matchLocation(talent, project) * 0.1;\n  const rateScore = (1 - talent.rate / project.budget) * 0.05;\n  \n  let total = portfolioScore + reliabilityScore + qualityScore + locationScore + rateScore;\n  \n  // Anti-fraud check\n  if (talent.antiFraudScore < 20) return 0;\n  \n  // SLA penalty\n  if (talent.responseSLA > 90) total -= 15;\n  \n  // Rush bonus\n  if (project.isRush && talent.reliabilityScore > 85) total += 10;\n  \n  return total;\n}',
              en: 'function calculateMatchScore(talent, project) {\n  const portfolioScore = matchPortfolio(talent.portfolio, project.styles) * 0.4;\n  const reliabilityScore = talent.reliabilityScore * 0.25;\n  const qualityScore = talent.qualityScore * 0.2;\n  const locationScore = matchLocation(talent, project) * 0.1;\n  const rateScore = (1 - talent.rate / project.budget) * 0.05;\n  \n  let total = portfolioScore + reliabilityScore + qualityScore + locationScore + rateScore;\n  \n  // Anti-fraud check\n  if (talent.antiFraudScore < 20) return 0;\n  \n  // SLA penalty\n  if (talent.responseSLA > 90) total -= 15;\n  \n  // Rush bonus\n  if (project.isRush && talent.reliabilityScore > 85) total += 10;\n  \n  return total;\n}'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['matching-algorithm', 'anti-fraud']
          }
        ],
        visibility: ['admin']
      }
    ],
    hasSensitiveContent: true,
    sensitiveTopics: ['matching-algorithm', 'scoring-weights', 'anti-fraud'],
    relatedArticleIds: ['admin-ops-playbook'],
    keywords: ['admin', 'system', 'overview', 'architecture', 'matching'],
    showContactSupport: false,
    viewCount: 89,
    helpfulVotes: 76,
    unhelpfulVotes: 2
  }
];

// Combine base articles with gamification articles
const allArticlesArr = [...baseArticles, ...gamificationArticles];

// Re-export as mockArticles with all articles included
export { allArticlesArr as mockArticles };

// ============================================================================
// COLLECTIONS
// ============================================================================

export const mockCollections: ArticleCollection[] = [
  // CLIENT COLLECTIONS
  {
    id: 'client-getting-started-collection',
    name: {
      pl: 'Pierwsze kroki',
      en: 'Getting Started'
    },
    description: {
      pl: 'Wszystko co musisz wiedzieć na początek',
      en: 'Everything you need to know to start'
    },
    icon: 'Rocket',
    visibility: ['client', 'admin'],
    articleIds: ['client-getting-started', 'client-ordering'],
    order: 1
  },
  {
    id: 'client-payments-collection',
    name: {
      pl: 'Płatności i rozliczenia',
      en: 'Payments & Billing'
    },
    description: {
      pl: 'Jak płacić, faktury, Change Orders',
      en: 'How to pay, invoices, Change Orders'
    },
    icon: 'CreditCard',
    visibility: ['client', 'admin'],
    articleIds: ['client-payments'],
    order: 2
  },

  // TALENT COLLECTIONS
  {
    id: 'talent-getting-started-collection',
    name: {
      pl: 'Start jako talent',
      en: 'Getting Started as Talent'
    },
    description: {
      pl: 'Jak zacząć pracę w HITRO',
      en: 'How to start working in HITRO'
    },
    icon: 'Star',
    visibility: ['talent', 'admin'],
    articleIds: ['talent-getting-started', 'talent-offers'],
    order: 1
  },

  // ADMIN COLLECTIONS
  {
    id: 'admin-system-collection',
    name: {
      pl: 'System i architektura',
      en: 'System & Architecture'
    },
    description: {
      pl: 'Pełna dokumentacja techniczna',
      en: 'Full technical documentation'
    },
    icon: 'Settings',
    visibility: ['admin'],
    articleIds: ['admin-system-overview'],
    order: 1
  }
];

// ============================================================================
// QUICK TILES
// ============================================================================

export const mockQuickTiles: QuickTile[] = [
  // CLIENT TILES
  {
    id: 'client-tile-order',
    title: {
      pl: 'Jak złożyć zamówienie',
      en: 'How to order'
    },
    icon: 'ShoppingCart',
    targetArticleId: 'client-ordering',
    visibility: ['client', 'admin'],
    order: 1
  },
  {
    id: 'client-tile-payment',
    title: {
      pl: 'Płatności',
      en: 'Payments'
    },
    icon: 'CreditCard',
    targetArticleId: 'client-payments',
    visibility: ['client', 'admin'],
    order: 2
  },

  // TALENT TILES
  {
    id: 'talent-tile-offers',
    title: {
      pl: 'Oferty projektów',
      en: 'Project offers'
    },
    icon: 'Briefcase',
    targetArticleId: 'talent-offers',
    visibility: ['talent', 'admin'],
    order: 1
  },
  {
    id: 'talent-tile-availability',
    title: {
      pl: 'Dostępność',
      en: 'Availability'
    },
    icon: 'Calendar',
    targetArticleId: 'talent-getting-started',
    visibility: ['talent', 'admin'],
    order: 2
  }
];

// ============================================================================
// RELEASE NOTES
// ============================================================================

export const mockReleaseNotes: ReleaseNote[] = [
  {
    id: 'release-v1.0.0',
    version: 'v1.0.0 "Concierge"',
    date: '2024-01-14',
    visibility: ['client', 'talent', 'admin'],
    changes: [
      {
        type: 'feature',
        title: {
          pl: 'Nowy system Help Center',
          en: 'New Help Center system'
        },
        description: {
          pl: 'Role-based dokumentacja z wyszukiwarką i TLDR',
          en: 'Role-based documentation with search and TLDR'
        }
      },
      {
        type: 'improvement',
        title: {
          pl: 'Szybsze powiadomienia',
          en: 'Faster notifications'
        },
        description: {
          pl: 'Powiadomienia real-time o nowych ofertach',
          en: 'Real-time notifications about new offers'
        }
      }
    ]
  }
];