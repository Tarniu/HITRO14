/**
 * Gamification System Articles - Migrated to new documentation system
 * With proper role-based visibility and sensitive content redaction
 */

import { Article } from '../types/documentation';

export const gamificationArticles: Article[] = [
  {
    id: 'gamification-overview',
    slug: 'what-is-gamification',
    title: {
      pl: 'Czym jest system punktacji HITRO?',
      en: 'What is HITRO Scoring System?'
    },
    category: 'getting-started',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-01-14T15:00:00Z',
    publishedAt: '2024-01-10T12:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 3,
    tldr: {
      what: {
        pl: 'System punktacji oparty o 3 wskaźniki: Setup XP, Reliability, Quality',
        en: 'Scoring system based on 3 metrics: Setup XP, Reliability, Quality'
      },
      how: {
        pl: 'Zdobywaj punkty poprzez kompletowanie profilu, terminowe dostawy i wysoką jakość',
        en: 'Earn points through profile completion, on-time delivery and high quality'
      },
      next: {
        pl: 'Uzupełnij Setup XP do 100% aby odblokować premium funkcje',
        en: 'Complete Setup XP to 100% to unlock premium features'
      }
    },
    sections: [
      {
        id: 'overview',
        title: {
          pl: 'Przegląd systemu',
          en: 'System Overview'
        },
        blocks: [
          {
            id: 'intro',
            type: 'text',
            content: {
              pl: 'System punktacji HITRO to kompleksowy mechanizm oceny talentów oparty o trzy główne wskaźniki: Setup XP (kompletność profilu), Reliability Score (niezawodność) oraz Quality Score (jakość pracy). System nagradza dowożenie zadań w terminie, wysoką jakość oraz profesjonalizm w komunikacji.',
              en: 'HITRO Scoring System is a comprehensive talent evaluation mechanism based on three main metrics: Setup XP (profile completeness), Reliability Score (dependability), and Quality Score (work quality). The system rewards on-time task delivery, high quality work, and professional communication.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['talent', 'admin']
      },
      {
        id: 'why-scoring',
        title: {
          pl: 'Dlaczego scoring?',
          en: 'Why scoring?'
        },
        blocks: [
          {
            id: 'benefits-talent',
            type: 'text',
            content: {
              pl: 'Wyższy score = lepsze oferty projektów, szybsze wypłaty, wyższe stawki i dostęp do premium brandów.',
              en: 'Higher score = better project offers, faster payouts, higher rates and access to premium brands.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'scoring-algorithm',
            type: 'text',
            content: {
              pl: 'Algorytm scoring wykorzystuje wagi: Setup XP 15%, Reliability 50%, Quality 35%. Dodatkowo streak bonusy +2% per tydzień (max +20%). Anti-fraud threshold: score <30 = auto-flag.',
              en: 'Scoring algorithm uses weights: Setup XP 15%, Reliability 50%, Quality 35%. Additionally streak bonuses +2% per week (max +20%). Anti-fraud threshold: score <30 = auto-flag.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['scoring-weights', 'anti-fraud'],
            redactionReplacement: {
              pl: 'Scoring uwzględnia kompletność profilu, niezawodność i jakość pracy. Systematyczna praca nad wszystkimi trzema obszarami zapewnia najlepsze wyniki.',
              en: 'Scoring considers profile completeness, reliability and work quality. Systematic work on all three areas ensures best results.'
            }
          }
        ],
        visibility: ['talent', 'admin']
      }
    ],
    hasSensitiveContent: true,
    sensitiveTopics: ['scoring-weights'],
    relatedArticleIds: ['setup-xp-article', 'reliability-score-article', 'quality-score-article'],
    keywords: ['gamification', 'system', 'scoring', 'punktacja', 'overview', 'introduction'],
    showContactSupport: false,
    viewCount: 456,
    helpfulVotes: 389,
    unhelpfulVotes: 24
  },

  {
    id: 'setup-xp-article',
    slug: 'setup-xp-profile-completeness',
    title: {
      pl: 'Setup XP - Kompletność profilu',
      en: 'Setup XP - Profile Completeness'
    },
    category: 'getting-started',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T10:30:00Z',
    updatedAt: '2024-01-13T14:20:00Z',
    publishedAt: '2024-01-10T12:30:00Z',
    author: 'admin-1',
    readingTimeMinutes: 4,
    tldr: {
      what: {
        pl: 'Setup XP mierzy jak kompletny jest Twój profil (0-100%)',
        en: 'Setup XP measures how complete your profile is (0-100%)'
      },
      how: {
        pl: 'Wypełnij dane, dodaj portfolio (3+), ustaw stawki, określ dostępność, zweryfikuj tożsamość',
        en: 'Fill data, add portfolio (3+), set rates, define availability, verify identity'
      },
      next: {
        pl: '100% Setup XP odblokowuje Pro tier i priorytetowe oferty',
        en: '100% Setup XP unlocks Pro tier and priority offers'
      }
    },
    sections: [
      {
        id: 'what-is-setup-xp',
        title: {
          pl: 'Czym jest Setup XP?',
          en: 'What is Setup XP?'
        },
        blocks: [
          {
            id: 'definition',
            type: 'text',
            content: {
              pl: 'Setup XP to wskaźnik kompletności Twojego profilu. Im więcej wypełnisz, tym wyższy procent. Maksymalny wynik 100% odblokowuje dostęp do premium funkcji i lepszych ofert.',
              en: 'Setup XP is an indicator of your profile completeness. The more you fill, the higher the percentage. Maximum score of 100% unlocks access to premium features and better offers.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['talent', 'admin']
      },
      {
        id: 'how-to-earn',
        title: {
          pl: 'Jak zdobywać Setup XP?',
          en: 'How to earn Setup XP?'
        },
        blocks: [
          {
            id: 'checklist',
            type: 'list',
            content: {
              pl: '✅ Dane osobowe (imię, nazwisko, email, telefon) - 10 pkt\n✅ Portfolio (min. 3 linki) - 20 pkt\n✅ Stawki godzinowe - 15 pkt\n✅ Dostępność kalendarzowa - 15 pkt\n✅ Weryfikacja tożsamości - 20 pkt\n✅ Weryfikacja umiejętności (portfolio review) - 20 pkt',
              en: '✅ Personal data (first, last name, email, phone) - 10 pts\n✅ Portfolio (min. 3 links) - 20 pts\n✅ Hourly rates - 15 pts\n✅ Calendar availability - 15 pts\n✅ Identity verification - 20 pts\n✅ Skills verification (portfolio review) - 20 pts'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'weights-internal',
            type: 'text',
            content: {
              pl: 'Wagi Setup XP: Dane 10%, Portfolio 20%, Rates 15%, Availability 15%, ID verify 20%, Skills verify 20%. Threshold dla Pro tier: 90%. Elite tier wymaga 100%.',
              en: 'Setup XP weights: Data 10%, Portfolio 20%, Rates 15%, Availability 15%, ID verify 20%, Skills verify 20%. Threshold for Pro tier: 90%. Elite tier requires 100%.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['scoring-weights'],
            redactionReplacement: {
              pl: 'Każdy element profilu przyczynia się do ogólnego wyniku. Wypełnij wszystkie sekcje dla maksymalnego wyniku.',
              en: 'Each profile element contributes to overall score. Fill all sections for maximum score.'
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
          title: { pl: 'Uzupełnij dane osobowe', en: 'Fill personal data' },
          description: {
            pl: 'Przejdź do Profile → Dane i wypełnij wszystkie pola',
            en: 'Go to Profile → Data and fill all fields'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 2,
          title: { pl: 'Dodaj portfolio', en: 'Add portfolio' },
          description: {
            pl: 'Dodaj minimum 3 linki do swojej pracy (Vimeo, YouTube, strona)',
            en: 'Add minimum 3 links to your work (Vimeo, YouTube, website)'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 3,
          title: { pl: 'Ustaw stawki', en: 'Set rates' },
          description: {
            pl: 'Określ swoje stawki godzinowe dla różnych typów projektów',
            en: 'Define your hourly rates for different project types'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 4,
          title: { pl: 'Oznacz dostępność', en: 'Mark availability' },
          description: {
            pl: 'Ustaw dostępność w kalendarzu - kiedy możesz pracować',
            en: 'Set availability in calendar - when you can work'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 5,
          title: { pl: 'Zweryfikuj tożsamość', en: 'Verify identity' },
          description: {
            pl: 'Prześlij dokument tożsamości dla weryfikacji',
            en: 'Submit identity document for verification'
          },
          visibility: ['talent', 'admin']
        }
      ]
    },
    hasSensitiveContent: true,
    sensitiveTopics: ['scoring-weights'],
    relatedArticleIds: ['gamification-overview', 'talent-levels-article'],
    keywords: ['setup', 'xp', 'profile', 'profil', 'kompletność', 'completeness', 'onboarding'],
    showContactSupport: true,
    viewCount: 387,
    helpfulVotes: 342,
    unhelpfulVotes: 19
  },

  {
    id: 'reliability-score-article',
    slug: 'reliability-score-dependability',
    title: {
      pl: 'Reliability Score - Niezawodność',
      en: 'Reliability Score - Dependability'
    },
    category: 'rules',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T11:00:00Z',
    updatedAt: '2024-01-14T09:30:00Z',
    publishedAt: '2024-01-10T13:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 5,
    tldr: {
      what: {
        pl: 'Reliability Score (0-100) ocenia Twoją niezawodność',
        en: 'Reliability Score (0-100) evaluates your dependability'
      },
      how: {
        pl: 'Odpowiadaj szybko (<60 min), dostarczaj w terminie, unikaj no-shows',
        en: 'Respond quickly (<60 min), deliver on time, avoid no-shows'
      },
      next: {
        pl: 'Reliability 80+ odblokowuje Priority Offers i Pro tier',
        en: 'Reliability 80+ unlocks Priority Offers and Pro tier'
      }
    },
    sections: [
      {
        id: 'overview',
        title: {
          pl: 'Co to jest Reliability Score?',
          en: 'What is Reliability Score?'
        },
        blocks: [
          {
            id: 'definition',
            type: 'text',
            content: {
              pl: 'Reliability Score (0-100) ocenia Twoją niezawodność w trzech obszarach: Response SLA (szybkość odpowiedzi na oferty - cel: poniżej 60 minut), On-time delivery (procent zadań dostarczonych w terminie), oraz No-show incidents (nieusprawiedliwione nieobecności).',
              en: 'Reliability Score (0-100) evaluates your dependability in three areas: Response SLA (offer response speed - target: under 60 minutes), On-time delivery (percentage of tasks delivered on time), and No-show incidents (unjustified absences).'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'formula',
            type: 'text',
            content: {
              pl: 'Wzór: (On-time delivery % × 0.7) + (Client ratings × 0.3). Response SLA >90 min = penalty -15 pkt. No-show = penalty -25 pkt per incident.',
              en: 'Formula: (On-time delivery % × 0.7) + (Client ratings × 0.3). Response SLA >90 min = penalty -15 pts. No-show = penalty -25 pts per incident.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['scoring-weights'],
            redactionReplacement: {
              pl: 'Reliability opiera się głównie na terminowym wykonaniu zadań i ocenach klientów. Szybka odpowiedź i obecność na wszystkich spotkaniach są kluczowe.',
              en: 'Reliability is mainly based on on-time task delivery and client ratings. Quick response and attendance at all meetings are crucial.'
            }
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
          pl: 'Dostarczaj zadania przed deadline',
          en: 'Deliver tasks before deadline'
        },
        {
          pl: 'Powiadamiaj z wyprzedzeniem o problemach',
          en: 'Notify in advance about problems'
        }
      ],
      dont: [
        {
          pl: 'Nie ignoruj powiadomień o ofertach',
          en: "Don't ignore offer notifications"
        },
        {
          pl: 'Nie przesuwaj deadline bez Change Order',
          en: "Don't move deadline without Change Order"
        },
        {
          pl: 'Nie opuszczaj spotkań bez usprawiedliwienia',
          en: "Don't skip meetings without excuse"
        }
      ]
    },
    hasSensitiveContent: true,
    sensitiveTopics: ['scoring-weights'],
    relatedArticleIds: ['gamification-overview', 'sla-streak-article'],
    keywords: ['reliability', 'niezawodność', 'punctuality', 'punktualność', 'sla', 'response', 'odpowiedzi'],
    showContactSupport: true,
    viewCount: 298,
    helpfulVotes: 256,
    unhelpfulVotes: 14
  },

  {
    id: 'quality-score-article',
    slug: 'quality-score-work-quality',
    title: {
      pl: 'Quality Score - Jakość pracy',
      en: 'Quality Score - Work Quality'
    },
    category: 'rules',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-10T11:30:00Z',
    updatedAt: '2024-01-13T16:45:00Z',
    publishedAt: '2024-01-10T13:30:00Z',
    author: 'admin-1',
    readingTimeMinutes: 4,
    tldr: {
      what: {
        pl: 'Quality Score ocenia jakość Twojej pracy (0-100)',
        en: 'Quality Score evaluates your work quality (0-100)'
      },
      how: {
        pl: 'First-pass approval, minimalna liczba rewizji, zero defektów krytycznych',
        en: 'First-pass approval, minimal revisions, zero critical defects'
      },
      next: {
        pl: 'Quality 70+ wymagane dla Pro, 85+ dla Elite tier',
        en: 'Quality 70+ required for Pro, 85+ for Elite tier'
      }
    },
    sections: [
      {
        id: 'overview',
        title: {
          pl: 'Czym jest Quality Score?',
          en: 'What is Quality Score?'
        },
        blocks: [
          {
            id: 'definition',
            type: 'text',
            content: {
              pl: 'Quality Score ocenia jakość Twojej pracy przez: First-pass approval (procent zadań zatwierdzonych za pierwszym razem), Revision rate (ile poprawek średnio potrzebujesz), oraz Defect rate (częstotliwość błędów krytycznych). Wyższy Quality Score = dostęp do lepiej płatnych projektów premium.',
              en: 'Quality Score evaluates your work quality through: First-pass approval (percentage of tasks approved first time), Revision rate (average number of revisions needed), and Defect rate (frequency of critical errors). Higher Quality Score = access to better-paid premium projects.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          }
        ],
        visibility: ['talent', 'admin']
      }
    ],
    hasSensitiveContent: false,
    sensitiveTopics: [],
    relatedArticleIds: ['gamification-overview', 'talent-levels-article'],
    keywords: ['quality', 'jakość', 'revision', 'rewizja', 'approval', 'zatwierdzenie', 'defects'],
    showContactSupport: true,
    viewCount: 234,
    helpfulVotes: 198,
    unhelpfulVotes: 11
  },

  {
    id: 'talent-levels-article',
    slug: 'talent-levels-starter-pro-elite',
    title: {
      pl: 'Poziomy talentów: Starter, Pro, Elite',
      en: 'Talent Levels: Starter, Pro, Elite'
    },
    category: 'rules',
    visibility: ['talent', 'admin'],
    status: 'published',
    createdAt: '2024-01-11T09:00:00Z',
    updatedAt: '2024-01-14T11:20:00Z',
    publishedAt: '2024-01-11T10:00:00Z',
    author: 'admin-1',
    readingTimeMinutes: 6,
    tldr: {
      what: {
        pl: '3 poziomy talentów: Starter (start), Pro (wymagania), Elite (premium)',
        en: '3 talent levels: Starter (start), Pro (requirements), Elite (premium)'
      },
      how: {
        pl: 'Awans przez budowanie Setup XP, Reliability i Quality Score',
        en: 'Advance by building Setup XP, Reliability and Quality Score'
      },
      next: {
        pl: 'Pro odblokowuje priorytet, Elite daje +15% stawki i szybsze wypłaty',
        en: 'Pro unlocks priority, Elite gives +15% rates and faster payouts'
      }
    },
    sections: [
      {
        id: 'levels-overview',
        title: {
          pl: 'Poziomy talentów',
          en: 'Talent levels'
        },
        blocks: [
          {
            id: 'starter',
            type: 'callout',
            content: {
              pl: '🔹 STARTER (domyślny): Brak wymagań. Dostęp do standardowych ofert. Wypłaty co 14 dni.',
              en: '🔹 STARTER (default): No requirements. Access to standard offers. Payouts every 14 days.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'pro',
            type: 'callout',
            content: {
              pl: '⭐ PRO: Setup XP >90%, Reliability >80, Quality >70. Odblokowuje priorytetowe oferty, projekty rush, wypłaty co 7 dni.',
              en: '⭐ PRO: Setup XP >90%, Reliability >80, Quality >70. Unlocks priority offers, rush projects, payouts every 7 days.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'elite',
            type: 'callout',
            content: {
              pl: '💎 ELITE: Setup XP 100%, Reliability >90, Quality >85. Premium brandy, wypłaty 3 dni, stawki +15%, dedykowany PM.',
              en: '💎 ELITE: Setup XP 100%, Reliability >90, Quality >85. Premium brands, 3-day payouts, +15% rates, dedicated PM.'
            },
            visibility: ['talent', 'admin'],
            isSensitive: false
          },
          {
            id: 'rate-multipliers',
            type: 'text',
            content: {
              pl: 'Rate multipliers: Pro tier +0%, Elite tier +15%. Premium brands mają dodatkowy multiplier +10-25% (total Elite + premium brand = +25-40% rate). Rush projects: +50% rate dla wszystkich tiers.',
              en: 'Rate multipliers: Pro tier +0%, Elite tier +15%. Premium brands have additional multiplier +10-25% (total Elite + premium brand = +25-40% rate). Rush projects: +50% rate for all tiers.'
            },
            visibility: ['admin'],
            isSensitive: true,
            sensitiveTopics: ['rate-card', 'pricing-rules'],
            redactionReplacement: {
              pl: 'Elite tier daje wyższe stawki i dostęp do premium projektów. Szczegóły stawek są indywidualne.',
              en: 'Elite tier provides higher rates and access to premium projects. Rate details are individual.'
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
          title: { pl: 'Zacznij od Setup XP', en: 'Start with Setup XP' },
          description: {
            pl: 'Uzupełnij profil do 90%+ - to najłatwiejszy quick win',
            en: 'Complete profile to 90%+ - easiest quick win'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 2,
          title: { pl: 'Buduj Reliability', en: 'Build Reliability' },
          description: {
            pl: 'Odpowiadaj szybko, dostarczaj w terminie przez kilka projektów',
            en: 'Respond quickly, deliver on time for several projects'
          },
          visibility: ['talent', 'admin']
        },
        {
          number: 3,
          title: { pl: 'Zwiększaj Quality', en: 'Increase Quality' },
          description: {
            pl: 'Cel: first-pass approval, zero rewizji, wysokie oceny',
            en: 'Goal: first-pass approval, zero revisions, high ratings'
          },
          visibility: ['talent', 'admin']
        }
      ]
    },
    hasSensitiveContent: true,
    sensitiveTopics: ['rate-card', 'pricing-rules'],
    relatedArticleIds: ['setup-xp-article', 'reliability-score-article', 'quality-score-article'],
    keywords: ['level', 'poziom', 'starter', 'pro', 'elite', 'tier', 'advancement', 'awans'],
    showContactSupport: true,
    viewCount: 412,
    helpfulVotes: 371,
    unhelpfulVotes: 18
  }
];
