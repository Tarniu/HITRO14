import { useState, useMemo } from 'react';
import { Search, Book, TrendingUp, Award, Calendar, Target, Zap, AlertCircle, CheckCircle, Clock, ArrowLeft, ChevronRight, Calculator } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

interface DocSection {
  id: string;
  title: { pl: string; en: string };
  category: 'overview' | 'scoring' | 'sla' | 'levels' | 'unlocks' | 'tips';
  icon: React.ElementType;
  content: { pl: string; en: string };
  keywords: string[];
}

const DOC_SECTIONS: DocSection[] = [
  {
    id: 'what-is-gamification',
    title: { pl: 'Czym jest system punktacji HITRO?', en: 'What is HITRO Scoring System?' },
    category: 'overview',
    icon: Book,
    keywords: ['gamification', 'system', 'scoring', 'punktacja', 'overview', 'introduction'],
    content: {
      pl: 'System punktacji HITRO to kompleksowy mechanizm oceny talentów oparty o trzy główne wskaźniki: Setup XP (kompletność profilu), Reliability Score (niezawodność) oraz Quality Score (jakość pracy). System nagradza dowożenie zadań w terminie, wysoką jakość oraz profesjonalizm w komunikacji.',
      en: 'HITRO Scoring System is a comprehensive talent evaluation mechanism based on three main metrics: Setup XP (profile completeness), Reliability Score (dependability), and Quality Score (work quality). The system rewards on-time task delivery, high quality work, and professional communication.'
    }
  },
  {
    id: 'setup-xp',
    title: { pl: 'Setup XP - Kompletność profilu', en: 'Setup XP - Profile Completeness' },
    category: 'scoring',
    icon: Target,
    keywords: ['setup', 'xp', 'profile', 'profil', 'kompletność', 'completeness', 'onboarding'],
    content: {
      pl: 'Setup XP mierzy jak kompletny jest Twój profil. Punkty zdobywasz za: wypełnienie danych osobowych, dodanie portfolio (min. 3 linki), określenie stawek, ustawienie dostępności, weryfikację tożsamości i umiejętności. Maksymalny wynik 100% odblokowuje dostęp do premium funkcji.',
      en: 'Setup XP measures how complete your profile is. You earn points for: filling personal information, adding portfolio (min. 3 links), setting rates, defining availability, identity verification, and skills verification. Maximum score of 100% unlocks access to premium features.'
    }
  },
  {
    id: 'reliability-score',
    title: { pl: 'Reliability Score - Niezawodność', en: 'Reliability Score - Dependability' },
    category: 'scoring',
    icon: TrendingUp,
    keywords: ['reliability', 'niezawodność', 'punctuality', 'punktualność', 'sla', 'response', 'odpowiedzi'],
    content: {
      pl: 'Reliability Score (0-100) ocenia Twoją niezawodność w trzech obszarach: Response SLA (szybkość odpowiedzi na oferty - cel: poniżej 60 minut), On-time delivery (procent zadań dostarczonych w terminie), oraz No-show incidents (nieusprawiedliwione nieobecności). Wzór: 70% terminowość + 30% oceny klientów.',
      en: 'Reliability Score (0-100) evaluates your dependability in three areas: Response SLA (offer response speed - target: under 60 minutes), On-time delivery (percentage of tasks delivered on time), and No-show incidents (unjustified absences). Formula: 70% timeliness + 30% client ratings.'
    }
  },
  {
    id: 'quality-score',
    title: { pl: 'Quality Score - Jakość pracy', en: 'Quality Score - Work Quality' },
    category: 'scoring',
    icon: Award,
    keywords: ['quality', 'jakość', 'revision', 'rewizja', 'approval', 'zatwierdzenie', 'defects'],
    content: {
      pl: 'Quality Score ocenia jakość Twojej pracy przez: First-pass approval (procent zadań zatwierdzonych za pierwszym razem), Revision rate (ile poprawek średnio potrzebujesz), oraz Defect rate (częstotliwość błędów krytycznych). Wyższy Quality Score = dostęp do lepiej płatnych projektów premium.',
      en: 'Quality Score evaluates your work quality through: First-pass approval (percentage of tasks approved first time), Revision rate (average number of revisions needed), and Defect rate (frequency of critical errors). Higher Quality Score = access to better-paid premium projects.'
    }
  },
  {
    id: 'sla-streak',
    title: { pl: 'SLA Streak - Seria niezawodności', en: 'SLA Streak - Dependability Series' },
    category: 'sla',
    icon: Zap,
    keywords: ['sla', 'streak', 'seria', 'bonus', 'multiplier', 'mnożnik', 'consecutive'],
    content: {
      pl: 'SLA Streak to liczba kolejnych okresów (tygodni), w których utrzymujesz wysoki standard jakości obsługi: odpowiadasz na wiadomości w <60 min, dostarczasz zadania w terminie, zero no-shows. Każdy tydzień w serii daje bonus +2% do Reliability Score (max +20%). Przerwanie serii resetuje licznik do 0.',
      en: 'SLA Streak is the number of consecutive periods (weeks) where you maintain high service quality standards: respond to messages in <60 min, deliver tasks on time, zero no-shows. Each week in streak gives +2% bonus to Reliability Score (max +20%). Breaking the streak resets counter to 0.'
    }
  },
  {
    id: 'response-sla',
    title: { pl: 'Response SLA - Czas odpowiedzi', en: 'Response SLA - Response Time' },
    category: 'sla',
    icon: Clock,
    keywords: ['response', 'odpowiedź', 'sla', 'time', 'czas', 'minutes', 'minuty', '60', 'target'],
    content: {
      pl: 'Response SLA mierzy jak szybko odpowiadasz na nowe oferty projektów. Standard: <60 minut od otrzymania oferty. Odpowiedź to kliknięcie "Zobacz szczegóły" lub "Zainteresowany/Nie zainteresowany". Mierzona jest mediana z ostatnich 20 ofert. Przekroczenie >90 min wpływa negatywnie na Reliability Score.',
      en: 'Response SLA measures how quickly you respond to new project offers. Standard: <60 minutes from receiving offer. Response means clicking "View details" or "Interested/Not interested". Median from last 20 offers is measured. Exceeding >90 min negatively affects Reliability Score.'
    }
  },
  {
    id: 'talent-levels',
    title: { pl: 'Poziomy talentów: Starter, Pro, Elite', en: 'Talent Levels: Starter, Pro, Elite' },
    category: 'levels',
    icon: TrendingUp,
    keywords: ['level', 'poziom', 'starter', 'pro', 'elite', 'tier', 'advancement', 'awans'],
    content: {
      pl: 'Starter (domyślny): brak wymagań. Pro: Setup XP >90%, Reliability >80, Quality >70 - odblokowuje priorytetowe oferty i projekty rush. Elite: Setup XP 100%, Reliability >90, Quality >85 - dostęp do premium brandów, szybsze wypłaty (3 dni zamiast 14), wyższe stawki (+15%).',
      en: 'Starter (default): no requirements. Pro: Setup XP >90%, Reliability >80, Quality >70 - unlocks priority offers and rush projects. Elite: Setup XP 100%, Reliability >90, Quality >85 - access to premium brands, faster payouts (3 days instead of 14), higher rates (+15%).'
    }
  },
  {
    id: 'unlocks-priority-offers',
    title: { pl: 'Odblokowywalne: Priority Offers', en: 'Unlockable: Priority Offers' },
    category: 'unlocks',
    icon: Zap,
    keywords: ['unlock', 'odblokowanie', 'priority', 'priorytet', 'offers', 'oferty', 'early access'],
    content: {
      pl: 'Priority Offers (wymaga: Reliability 80+): widzisz nowe oferty projektów 2 godziny wcześniej niż inni talenci. Daje przewagę przy wyborze najciekawszych projektów przed nasyceniem rynku. Szczególnie wartościowe przy projektach premium i rush.',
      en: 'Priority Offers (requires: Reliability 80+): see new project offers 2 hours before other talents. Gives advantage when choosing most interesting projects before market saturation. Especially valuable for premium and rush projects.'
    }
  },
  {
    id: 'unlocks-rush-eligible',
    title: { pl: 'Odblokowywalne: Rush Eligible', en: 'Unlockable: Rush Eligible' },
    category: 'unlocks',
    icon: Zap,
    keywords: ['unlock', 'odblokowanie', 'rush', 'urgent', 'pilne', 'premium', 'bonus rate'],
    content: {
      pl: 'Rush Eligible (wymaga: Reliability 80+ & Setup 100%): dostęp do pilnych zadań z bonusem +50% do stawki. Projekty rush wymagają szybkiej realizacji (często 24-48h) ale są znacznie lepiej płatne. System priorytetetyzuje najbardziej niezawodnych talentów.',
      en: 'Rush Eligible (requires: Reliability 80+ & Setup 100%): access to urgent tasks with +50% rate bonus. Rush projects require fast execution (often 24-48h) but are significantly better paid. System prioritizes most dependable talents.'
    }
  },
  {
    id: 'unlocks-higher-tier',
    title: { pl: 'Odblokowywalne: Higher Tier Clients', en: 'Unlockable: Higher Tier Clients' },
    category: 'unlocks',
    icon: Award,
    keywords: ['unlock', 'odblokowanie', 'tier', 'poziom', 'enterprise', 'premium', 'brands', 'marki'],
    content: {
      pl: 'Higher Tier Clients (wymaga: Pro level): dostęp do projektów enterprise i premium brandów (Fortune 500, międzynarodowe produkcje). Wyższe budżety, dłuższe projekty, lepsze warunki współpracy. Klienci premium wymagają udokumentowanej historii jakości.',
      en: 'Higher Tier Clients (requires: Pro level): access to enterprise and premium brand projects (Fortune 500, international productions). Higher budgets, longer projects, better collaboration terms. Premium clients require documented quality history.'
    }
  },
  {
    id: 'unlocks-fast-payout',
    title: { pl: 'Odblokowywalne: Faster Payouts', en: 'Unlockable: Faster Payouts' },
    category: 'unlocks',
    icon: CheckCircle,
    keywords: ['unlock', 'odblokowanie', 'payout', 'wypłata', 'payment', 'fast', 'szybka', 'elite'],
    content: {
      pl: 'Faster Payouts (wymaga: Elite level): twoje wypłaty przetwarzane są w 3 dni robocze zamiast standardowych 14. Wymaga utrzymania najwyższych standardów (Elite level) przez min. 2 miesiące. Benefit szczególnie ważny dla freelancerów z cash flow.',
      en: 'Faster Payouts (requires: Elite level): your payments processed in 3 business days instead of standard 14. Requires maintaining highest standards (Elite level) for min. 2 months. Benefit especially important for freelancers with cash flow needs.'
    }
  },
  {
    id: 'how-to-improve-setup',
    title: { pl: 'Jak poprawić Setup XP?', en: 'How to improve Setup XP?' },
    category: 'tips',
    icon: Target,
    keywords: ['improve', 'popraw', 'setup', 'profile', 'profil', 'tips', 'wskazówki', 'how to'],
    content: {
      pl: 'Aby osiągnąć 100% Setup XP: 1) Dodaj min. 3 linki portfolio (Vimeo, YouTube, własna strona), 2) Wypełnij wszystkie sekcje profilu (bio, doświadczenie, umiejętności), 3) Określ stawki (godzinowa i dzienna), 4) Ustaw dostępność (min. 3 dni w tygodniu), 5) Zweryfikuj tożsamość (ID), 6) Potwierdź min. 2 umiejętności referencjami.',
      en: 'To achieve 100% Setup XP: 1) Add min. 3 portfolio links (Vimeo, YouTube, own website), 2) Fill all profile sections (bio, experience, skills), 3) Set rates (hourly and daily), 4) Set availability (min. 3 days per week), 5) Verify identity (ID), 6) Confirm min. 2 skills with references.'
    }
  },
  {
    id: 'how-to-improve-reliability',
    title: { pl: 'Jak poprawić Reliability Score?', en: 'How to improve Reliability Score?' },
    category: 'tips',
    icon: TrendingUp,
    keywords: ['improve', 'popraw', 'reliability', 'niezawodność', 'tips', 'wskazówki', 'how to'],
    content: {
      pl: 'Jak zwiększyć Reliability: 1) Odpowiadaj na oferty w <60 min (włącz powiadomienia push), 2) Akceptuj tylko projekty, które na pewno zrealizujesz, 3) Oznaczaj zadania jako "Done" natychmiast po zakończeniu, 4) Jeśli przewidujesz opóźnienie - zgłoś to WCZEŚNIEJ (24h+), 5) Zero no-shows - jeśli musisz odwołać, zrób to min. 48h wcześniej, 6) Utrzymuj SLA Streak.',
      en: 'How to increase Reliability: 1) Respond to offers in <60 min (enable push notifications), 2) Accept only projects you can definitely deliver, 3) Mark tasks as "Done" immediately after completion, 4) If you foresee delay - report it EARLY (24h+), 5) Zero no-shows - if you must cancel, do it min. 48h in advance, 6) Maintain SLA Streak.'
    }
  },
  {
    id: 'how-to-improve-quality',
    title: { pl: 'Jak poprawić Quality Score?', en: 'How to improve Quality Score?' },
    category: 'tips',
    icon: Award,
    keywords: ['improve', 'popraw', 'quality', 'jakość', 'tips', 'wskazówki', 'how to'],
    content: {
      pl: 'Jak zwiększyć Quality: 1) Przeczytaj brief 2x przed rozpoczęciem pracy, 2) Sprawdź style guide klienta, 3) Użyj checklisty przed wysłaniem (Definition of Done), 4) Poproś o feedback w trakcie (nie czekaj do końca), 5) Testuj na różnych urządzeniach/przeglądarkach, 6) Zachowaj czas na QA (20% czasu projektu), 7) Ucz się z poprzednich rewizji.',
      en: 'How to increase Quality: 1) Read brief 2x before starting work, 2) Check client style guide, 3) Use checklist before submitting (Definition of Done), 4) Ask for feedback mid-way (don\'t wait until end), 5) Test on different devices/browsers, 6) Reserve time for QA (20% of project time), 7) Learn from previous revisions.'
    }
  },
  {
    id: 'what-breaks-streak',
    title: { pl: 'Co przerywa SLA Streak?', en: 'What breaks SLA Streak?' },
    category: 'sla',
    icon: AlertCircle,
    keywords: ['break', 'przerwanie', 'streak', 'seria', 'reset', 'lose', 'strata'],
    content: {
      pl: 'SLA Streak zostaje przerwana gdy: 1) Response time >90 minut na jakąkolwiek ofertę, 2) Spóźnienie z zadaniem >4 godziny bez wcześniejszego zgłoszenia, 3) No-show na zaplanowanym spotkaniu/call, 4) Zadanie wymaga >2 rewizji z powodu błędów, 5) Negatywna ocena od klienta (<3/5). Streak resetuje się do 0 i musisz budować od nowa.',
      en: 'SLA Streak is broken when: 1) Response time >90 minutes on any offer, 2) Task delay >4 hours without prior notice, 3) No-show on scheduled meeting/call, 4) Task requires >2 revisions due to errors, 5) Negative client rating (<3/5). Streak resets to 0 and you must build from scratch.'
    }
  },
  {
    id: 'scoring-calculation',
    title: { pl: 'Jak obliczany jest końcowy wynik?', en: 'How is final score calculated?' },
    category: 'scoring',
    icon: Calculator,
    keywords: ['calculation', 'obliczenie', 'formula', 'formuła', 'algorithm', 'algorytm', 'math'],
    content: {
      pl: 'Reliability Score formuła: (On-time delivery % × 0.5) + (Response SLA compliance % × 0.2) + (Client ratings avg/5 × 0.3) + (SLA Streak bonus). Level obliczany jako średnia z trzech scores: Starter <70, Pro 70-85, Elite >85. System używa ważonych średnich z ostatnich 20 projektów (nowsze mają większą wagę).',
      en: 'Reliability Score formula: (On-time delivery % × 0.5) + (Response SLA compliance % × 0.2) + (Client ratings avg/5 × 0.3) + (SLA Streak bonus). Level calculated as average of three scores: Starter <70, Pro 70-85, Elite >85. System uses weighted averages from last 20 projects (newer ones have higher weight).'
    }
  }
];

const CATEGORIES = [
  { id: 'all', label: { pl: 'Wszystkie', en: 'All' }, icon: Book },
  { id: 'overview', label: { pl: 'Przegląd', en: 'Overview' }, icon: Book },
  { id: 'scoring', label: { pl: 'Punktacja', en: 'Scoring' }, icon: TrendingUp },
  { id: 'sla', label: { pl: 'SLA & Streaks', en: 'SLA & Streaks' }, icon: Clock },
  { id: 'levels', label: { pl: 'Poziomy', en: 'Levels' }, icon: Award },
  { id: 'unlocks', label: { pl: 'Odblokowania', en: 'Unlocks' }, icon: Zap },
  { id: 'tips', label: { pl: 'Wskazówki', en: 'Tips' }, icon: Target }
] as const;

export function GamificationDocumentation() {
  const { language } = useI18n();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['what-is-gamification']));

  // Real-time search filtering (no reload)
  const filteredSections = useMemo(() => {
    let results = DOC_SECTIONS;

    // Filter by category
    if (selectedCategory !== 'all') {
      results = results.filter(section => section.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(section => {
        const titleMatch = section.title.pl.toLowerCase().includes(query) || 
                          section.title.en.toLowerCase().includes(query);
        const contentMatch = section.content.pl.toLowerCase().includes(query) || 
                            section.content.en.toLowerCase().includes(query);
        const keywordMatch = section.keywords.some(kw => kw.toLowerCase().includes(query));
        return titleMatch || contentMatch || keywordMatch;
      });
    }

    return results;
  }, [searchQuery, selectedCategory]);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {language === 'pl' ? 'System Punktacji & Gamifikacji' : 'Scoring & Gamification System'}
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                {language === 'pl' 
                  ? 'Kompletna dokumentacja systemu oceny talentów HITRO'
                  : 'Complete documentation of HITRO talent evaluation system'}
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={language === 'pl' ? 'Szukaj w dokumentacji...' : 'Search documentation...'}
              className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar - Categories */}
          <div className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-xl border border-gray-200 p-4 sticky top-32">
              <h3 className="font-semibold text-sm text-gray-900 mb-3">
                {language === 'pl' ? 'Kategorie' : 'Categories'}
              </h3>
              <div className="space-y-1">
                {CATEGORIES.map(category => {
                  const Icon = category.icon;
                  const isActive = selectedCategory === category.id;
                  const count = category.id === 'all' 
                    ? DOC_SECTIONS.length 
                    : DOC_SECTIONS.filter(s => s.category === category.id).length;

                  return (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                        isActive 
                          ? 'bg-purple-100 text-purple-700' 
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm flex-1 text-left">
                        {category.label[language]}
                      </span>
                      <span className={`text-xs ${isActive ? 'text-purple-600' : 'text-gray-400'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Results count */}
            <div className="mb-4 text-sm text-gray-600">
              {language === 'pl' 
                ? `Znaleziono ${filteredSections.length} ${filteredSections.length === 1 ? 'wynik' : 'wyników'}`
                : `Found ${filteredSections.length} ${filteredSections.length === 1 ? 'result' : 'results'}`}
            </div>

            {/* Sections */}
            <div className="space-y-4">
              {filteredSections.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                  <Search className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">
                    {language === 'pl' 
                      ? 'Nie znaleziono wyników. Spróbuj innych słów kluczowych.'
                      : 'No results found. Try different keywords.'}
                  </p>
                </div>
              ) : (
                filteredSections.map(section => {
                  const Icon = section.icon;
                  const isExpanded = expandedSections.has(section.id);

                  return (
                    <div
                      key={section.id}
                      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
                    >
                      <button
                        onClick={() => toggleSection(section.id)}
                        className="w-full px-6 py-4 flex items-center gap-4 text-left hover:bg-gray-50 transition-colors"
                      >
                        <div className={`p-2 rounded-lg ${
                          section.category === 'overview' ? 'bg-blue-100 text-blue-600' :
                          section.category === 'scoring' ? 'bg-purple-100 text-purple-600' :
                          section.category === 'sla' ? 'bg-orange-100 text-orange-600' :
                          section.category === 'levels' ? 'bg-green-100 text-green-600' :
                          section.category === 'unlocks' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-pink-100 text-pink-600'
                        }`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900">
                            {section.title[language]}
                          </h3>
                        </div>
                        <ChevronRight 
                          className={`w-5 h-5 text-gray-400 transition-transform ${
                            isExpanded ? 'rotate-90' : ''
                          }`} 
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-6 pb-6 border-t border-gray-100">
                          <div className="pt-4">
                            <p className="text-gray-700 leading-relaxed">
                              {section.content[language]}
                            </p>
                          </div>

                          {/* Keywords */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {section.keywords.slice(0, 5).map(keyword => (
                              <span
                                key={keyword}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                              >
                                {keyword}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer help */}
            {filteredSections.length > 0 && (
              <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-blue-900 mb-1">
                      {language === 'pl' ? 'Potrzebujesz pomocy?' : 'Need help?'}
                    </h4>
                    <p className="text-sm text-blue-800">
                      {language === 'pl' 
                        ? 'Jeśli nie znalazłeś odpowiedzi na swoje pytanie, skontaktuj się z zespołem wsparcia poprzez chat w prawym dolnym rogu.'
                        : 'If you didn\'t find the answer to your question, contact the support team via chat in the bottom right corner.'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}