import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { HelpCircle, Sparkles, ArrowRight, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { QuickBrief } from '../types/briefing';

type AssistanceModeWizardProps = {
  language?: 'pl' | 'en';
  onComplete: (description: string) => void;
  onBack: () => void;
};

export function AssistanceModeWizard({
  language = 'pl',
  onComplete,
  onBack,
}: AssistanceModeWizardProps) {
  const [description, setDescription] = useState('');

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Pomożemy Ci wybrać', en: "We'll Help You Choose" },
      subtitle: {
        pl: 'Opisz 2-3 zdaniami, co chcesz osiągnąć. Nasi producenci skontaktują się z Tobą i zaproponują najlepsze rozwiązanie.',
        en: 'Describe in 2-3 sentences what you want to achieve. Our producers will contact you and suggest the best solution.',
      },
      placeholder: {
        pl: 'Np. "Potrzebuję filmu promocyjnego dla nowej linii produktów. Chcę pokazać jak działają i przekonać klientów do zakupu. Myślę o czymś nowoczesnym i dynamicznym..."',
        en: 'E.g. "I need a promotional video for a new product line. I want to show how they work and convince customers to buy. I\'m thinking something modern and dynamic..."',
      },
      examples: { pl: 'Przykłady opisów:', en: 'Example descriptions:' },
      example1: {
        pl: 'Film rekrutacyjny pokazujący naszą kulturę pracy i korzyści dla pracowników',
        en: 'Recruitment video showing our work culture and employee benefits',
      },
      example2: {
        pl: 'Seria krótkich filmów na Instagram o naszych produktach, coś chwytliwego',
        en: 'Series of short Instagram videos about our products, something catchy',
      },
      example3: {
        pl: 'Relacja z konferencji firmowej - wywiad z prelegentami i najlepsze momenty',
        en: 'Company conference coverage - speaker interviews and best moments',
      },
      whatHappens: { pl: 'Co się stanie dalej?', en: "What happens next?" },
      step1: {
        pl: 'Nasz producent przeanalizuje Twój opis i potrzeby',
        en: 'Our producer will analyze your description and needs',
      },
      step2: {
        pl: 'Skontaktujemy się z Tobą w ciągu 24h (tel/email)',
        en: "We'll contact you within 24h (phone/email)",
      },
      step3: {
        pl: 'Zaproponujemy 2-3 najlepsze opcje dopasowane do budżetu',
        en: "We'll suggest 2-3 best options fitted to your budget",
      },
      step4: {
        pl: 'Razem wybierzemy idealne rozwiązanie',
        en: "Together we'll choose the perfect solution",
      },
      send: { pl: 'Wyślij opis', en: 'Send Description' },
      back: { pl: 'Wróć do formularza', en: 'Back to Form' },
      minLength: {
        pl: 'Minimum 50 znaków (2-3 zdania)',
        en: 'Minimum 50 characters (2-3 sentences)',
      },
    };
    return translations[key]?.[language] || key;
  };

  const handleSubmit = () => {
    if (description.length >= 50) {
      onComplete(description);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full mb-4">
          <HelpCircle className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold mb-2">{t('title')}</h2>
        <p className="text-gray-600">{t('subtitle')}</p>
      </motion.div>

      {/* Description Input */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
        <Card className="p-6">
          <label className="block text-sm font-semibold mb-2">
            {language === 'pl' ? 'Opisz swoje potrzeby:' : 'Describe your needs:'}
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t('placeholder')}
            rows={6}
            className="w-full mb-2"
          />
          <div className="flex items-center justify-between text-sm">
            <span className={description.length >= 50 ? 'text-green-600' : 'text-gray-500'}>
              {description.length} / 50 {language === 'pl' ? 'znaków' : 'characters'}
            </span>
            {description.length < 50 && (
              <span className="text-gray-500">{t('minLength')}</span>
            )}
          </div>
        </Card>
      </motion.div>

      {/* Examples */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" />
            {t('examples')}
          </h3>
          <div className="space-y-3">
            {[t('example1'), t('example2'), t('example3')].map((example, index) => (
              <button
                key={index}
                onClick={() => setDescription(example)}
                className="w-full text-left p-3 bg-white rounded-lg border border-indigo-200 hover:border-indigo-400 transition-all"
              >
                <p className="text-sm text-gray-700">{example}</p>
              </button>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* What happens next */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
        <Card className="p-6">
          <h3 className="font-bold mb-4">{t('whatHappens')}</h3>
          <div className="space-y-3">
            {[t('step1'), t('step2'), t('step3'), t('step4')].map((step, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                  {index + 1}
                </div>
                <p className="text-gray-700">{step}</p>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button onClick={onBack} variant="outline">
          {t('back')}
        </Button>

        <Button
          onClick={handleSubmit}
          disabled={description.length < 50}
          className="bg-indigo-600 text-white"
        >
          {t('send')}
          <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
}
