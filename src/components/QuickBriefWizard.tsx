import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import {
  ChevronRight,
  ChevronLeft,
  Target,
  Globe,
  DollarSign,
  Calendar,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  QuickBrief,
  GOAL_LABELS,
  PLATFORM_LABELS,
  BUDGET_LABELS,
  DEADLINE_LABELS,
  generateSuggestedPackages,
  SuggestedPackage,
} from '../types/briefing';

type QuickBriefWizardProps = {
  language?: 'pl' | 'en';
  onComplete: (brief: QuickBrief, suggestedPackages: SuggestedPackage[]) => void;
  onAssistanceMode: () => void;
};

export function QuickBriefWizard({
  language = 'pl',
  onComplete,
  onAssistanceMode,
}: QuickBriefWizardProps) {
  const [step, setStep] = useState(0);
  const [brief, setBrief] = useState<Partial<QuickBrief>>({
    platforms: [],
    qualityVsBudget: 50,
  });

  const steps = [
    { id: 'goal', icon: Target, title: t('goalTitle') },
    { id: 'platforms', icon: Globe, title: t('platformsTitle') },
    { id: 'quality', icon: Sparkles, title: t('qualityTitle') },
    { id: 'budget', icon: DollarSign, title: t('budgetTitle') },
    { id: 'deadline', icon: Calendar, title: t('deadlineTitle') },
  ];

  const isStepValid = () => {
    switch (step) {
      case 0:
        return !!brief.mainGoal;
      case 1:
        return brief.platforms && brief.platforms.length > 0;
      case 2:
        return brief.qualityVsBudget !== undefined;
      case 3:
        return !!brief.budgetRange;
      case 4:
        return !!brief.deadline;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      // Zakończ wizard
      const completeBrief: QuickBrief = {
        mainGoal: brief.mainGoal!,
        platforms: brief.platforms!,
        qualityVsBudget: brief.qualityVsBudget!,
        budgetRange: brief.budgetRange!,
        deadline: brief.deadline!,
      };

      const suggested = generateSuggestedPackages(completeBrief, language);
      onComplete(completeBrief, suggested);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Szybki Brief', en: 'Quick Brief' },
      subtitle: {
        pl: 'Odpowiedz na kilka pytań, a my zaproponujemy idealne rozwiązanie',
        en: "Answer a few questions and we'll suggest the perfect solution",
      },
      assistanceMode: {
        pl: '🤝 Nie wiem, czego potrzebuję - pomóżcie mi wybrać',
        en: "🤝 I don't know what I need - help me choose",
      },
      goalTitle: { pl: 'Jaki jest główny cel filmu?', en: "What's the main goal?" },
      platformsTitle: { pl: 'Gdzie będzie używany?', en: 'Where will it be used?' },
      qualityTitle: { pl: 'Jakość vs Budżet', en: 'Quality vs Budget' },
      budgetTitle: { pl: 'Orientacyjny budżet', en: 'Approximate budget' },
      deadlineTitle: { pl: 'Kiedy potrzebujesz?', en: 'When do you need it?' },
      next: { pl: 'Dalej', en: 'Next' },
      back: { pl: 'Wstecz', en: 'Back' },
      finish: { pl: 'Zobacz propozycje', en: 'See suggestions' },
      selectMultiple: { pl: 'Możesz wybrać kilka', en: 'You can select multiple' },
      qualityFocused: { pl: 'Jakość najważniejsza', en: 'Quality focused' },
      budgetFocused: { pl: 'Budżet najważniejszy', en: 'Budget focused' },
      balanced: { pl: 'Balans', en: 'Balanced' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">{t('title')}</h2>
        <p className="text-gray-600">{t('subtitle')}</p>
      </div>

      {/* Assistance Mode Button */}
      {step === 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Button
            onClick={onAssistanceMode}
            variant="outline"
            className="w-full mb-6 border-2 border-dashed border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900"
          >
            <HelpCircle className="w-5 h-5 mr-2" />
            {t('assistanceMode')}
          </Button>
        </motion.div>
      )}

      {/* Progress */}
      <div className="flex items-center justify-between mb-8">
        {steps.map((s, index) => (
          <div key={s.id} className="flex items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                index <= step
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-400'
              }`}
            >
              <s.icon className="w-5 h-5" />
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-2 transition-all ${
                  index < step ? 'bg-indigo-600' : 'bg-gray-200'
                }`}
              />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          <Card className="p-8">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
              <steps[step].icon className="w-6 h-6 text-indigo-600" />
              {steps[step].title}
            </h3>

            {/* Step 0: Goal */}
            {step === 0 && (
              <div className="grid grid-cols-2 gap-4">
                {(
                  Object.keys(GOAL_LABELS) as Array<QuickBrief['mainGoal']>
                ).map((goal) => (
                  <button
                    key={goal}
                    onClick={() => setBrief({ ...brief, mainGoal: goal })}
                    className={`p-6 rounded-lg border-2 transition-all text-left ${
                      brief.mainGoal === goal
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <p className="font-bold text-lg mb-1">
                      {GOAL_LABELS[goal][language]}
                    </p>
                    <p className="text-sm text-gray-600">
                      {goal === 'sales' &&
                        (language === 'pl'
                          ? 'Zwiększ sprzedaż produktu/usługi'
                          : 'Increase product/service sales')}
                      {goal === 'education' &&
                        (language === 'pl'
                          ? 'Edukuj klientów o produkcie'
                          : 'Educate customers about product')}
                      {goal === 'recruitment' &&
                        (language === 'pl'
                          ? 'Przyciągnij nowych pracowników'
                          : 'Attract new employees')}
                      {goal === 'awareness' &&
                        (language === 'pl'
                          ? 'Zbuduj świadomość marki'
                          : 'Build brand awareness')}
                      {goal === 'event' &&
                        (language === 'pl'
                          ? 'Relacja z eventu/konferencji'
                          : 'Event/conference coverage')}
                      {goal === 'product_launch' &&
                        (language === 'pl'
                          ? 'Premiera nowego produktu'
                          : 'New product launch')}
                      {goal === 'other' &&
                        (language === 'pl' ? 'Inny cel' : 'Other goal')}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Step 1: Platforms */}
            {step === 1 && (
              <div>
                <p className="text-sm text-gray-600 mb-4">{t('selectMultiple')}</p>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(PLATFORM_LABELS).map(([key, value]) => {
                    const isSelected = brief.platforms?.includes(key);
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          const current = brief.platforms || [];
                          if (isSelected) {
                            setBrief({
                              ...brief,
                              platforms: current.filter((p) => p !== key),
                            });
                          } else {
                            setBrief({
                              ...brief,
                              platforms: [...current, key],
                            });
                          }
                        }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="text-2xl mb-2">{value.icon}</div>
                        <p className="text-sm font-semibold">{value[language]}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2: Quality vs Budget */}
            {step === 2 && (
              <div>
                <div className="mb-6">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={brief.qualityVsBudget}
                    onChange={(e) =>
                      setBrief({
                        ...brief,
                        qualityVsBudget: parseInt(e.target.value),
                      })
                    }
                    className="w-full h-3 bg-gradient-to-r from-green-500 via-yellow-500 to-purple-500 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-sm text-gray-600 mt-2">
                    <span>{t('budgetFocused')}</span>
                    <span>{t('balanced')}</span>
                    <span>{t('qualityFocused')}</span>
                  </div>
                </div>

                <div className="p-6 bg-gray-50 rounded-lg">
                  <p className="text-sm font-semibold mb-2">
                    {language === 'pl' ? 'Twój wybór:' : 'Your choice:'}
                  </p>
                  <p className="text-gray-700">
                    {brief.qualityVsBudget! < 33 &&
                      (language === 'pl'
                        ? '💰 Priorytet: Optymalizacja kosztów. Proponujemy rozwiązania z materiałami stock i prostszą produkcją.'
                        : '💰 Priority: Cost optimization. We suggest solutions with stock materials and simpler production.')}
                    {brief.qualityVsBudget! >= 33 &&
                      brief.qualityVsBudget! < 66 &&
                      (language === 'pl'
                        ? '⚖️ Balans: Dobre rozwiązanie w rozsądnej cenie. Połączenie jakości i efektywności kosztowej.'
                        : '⚖️ Balance: Good solution at reasonable price. Combination of quality and cost efficiency.')}
                    {brief.qualityVsBudget! >= 66 &&
                      (language === 'pl'
                        ? '✨ Priorytet: Najwyższa jakość. Proponujemy high-end produkcję z profesjonalną ekipą.'
                        : '✨ Priority: Highest quality. We suggest high-end production with professional crew.')}
                  </p>
                </div>
              </div>
            )}

            {/* Step 3: Budget */}
            {step === 3 && (
              <div className="grid grid-cols-2 gap-4">
                {(
                  Object.keys(BUDGET_LABELS) as Array<QuickBrief['budgetRange']>
                ).map((range) => (
                  <button
                    key={range}
                    onClick={() => setBrief({ ...brief, budgetRange: range })}
                    className={`p-6 rounded-lg border-2 transition-all text-left ${
                      brief.budgetRange === range
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <p className="font-bold text-lg">
                      {BUDGET_LABELS[range][language]}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {/* Step 4: Deadline */}
            {step === 4 && (
              <div className="grid grid-cols-2 gap-4">
                {(
                  Object.keys(DEADLINE_LABELS) as Array<QuickBrief['deadline']>
                ).map((deadline) => (
                  <button
                    key={deadline}
                    onClick={() => setBrief({ ...brief, deadline })}
                    className={`p-6 rounded-lg border-2 transition-all text-left ${
                      brief.deadline === deadline
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <p className="font-bold text-lg mb-1">
                      {DEADLINE_LABELS[deadline][language]}
                    </p>
                    <p className="text-sm text-gray-600">
                      {deadline === 'asap' &&
                        (language === 'pl'
                          ? 'Express - krótki czas realizacji'
                          : 'Express - short turnaround')}
                      {deadline === 'one_month' &&
                        (language === 'pl'
                          ? 'Standard - normalny proces'
                          : 'Standard - normal process')}
                      {deadline === 'two_months' &&
                        (language === 'pl'
                          ? 'Komfortowy - bez pośpiechu'
                          : 'Comfortable - no rush')}
                      {deadline === 'three_months_plus' &&
                        (language === 'pl'
                          ? 'Długoterminowy - duży projekt'
                          : 'Long-term - big project')}
                      {deadline === 'flexible' &&
                        (language === 'pl'
                          ? 'Elastyczny - dopasujemy się'
                          : 'Flexible - we adapt')}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button onClick={handleBack} variant="outline" disabled={step === 0}>
          <ChevronLeft className="w-4 h-4 mr-2" />
          {t('back')}
        </Button>

        <div className="text-sm text-gray-600">
          {language === 'pl' ? 'Krok' : 'Step'} {step + 1} / {steps.length}
        </div>

        <Button onClick={handleNext} disabled={!isStepValid()}>
          {step === steps.length - 1 ? t('finish') : t('next')}
          <ChevronRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
