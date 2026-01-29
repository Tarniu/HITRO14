import { useState } from 'react';
import { HelpCircle, CheckCircle } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

type QuizAnswer = {
  q1: 'yes' | 'no' | null;
  q2: 'demo' | 'story' | null;
  q3: 'quality' | 'speed' | null;
};

type PackageQuizProps = {
  onResult: (suggestedCategory: 'core' | 'growth' | 'enterprise') => void;
};

export function PackageQuiz({ onResult }: PackageQuizProps) {
  const { language } = useI18n();
  const [answers, setAnswers] = useState<QuizAnswer>({
    q1: null,
    q2: null,
    q3: null
  });

  const questions = language === 'pl' ? [
    {
      id: 'q1' as const,
      question: 'Czy masz już materiały video?',
      options: [
        { value: 'yes' as const, label: 'Tak, mam screen recordings / footage' },
        { value: 'no' as const, label: 'Nie, zaczynamy od zera' }
      ]
    },
    {
      id: 'q2' as const,
      question: 'Czym ma być film?',
      options: [
        { value: 'demo' as const, label: 'Demo produktu / Explainer' },
        { value: 'story' as const, label: 'Historia klienta / Case study' }
      ]
    },
    {
      id: 'q3' as const,
      question: 'Co jest ważniejsze?',
      options: [
        { value: 'quality' as const, label: 'Jakość kinowa, premium look' },
        { value: 'speed' as const, label: 'Szybki time-to-market, prostota' }
      ]
    }
  ] : [
    {
      id: 'q1' as const,
      question: 'Do you already have video materials?',
      options: [
        { value: 'yes' as const, label: 'Yes, I have screen recordings / footage' },
        { value: 'no' as const, label: 'No, starting from scratch' }
      ]
    },
    {
      id: 'q2' as const,
      question: 'What should the video be?',
      options: [
        { value: 'demo' as const, label: 'Product demo / Explainer' },
        { value: 'story' as const, label: 'Customer story / Case study' }
      ]
    },
    {
      id: 'q3' as const,
      question: 'What\'s more important?',
      options: [
        { value: 'quality' as const, label: 'Cinema quality, premium look' },
        { value: 'speed' as const, label: 'Fast time-to-market, simplicity' }
      ]
    }
  ];

  const setAnswer = (questionId: keyof QuizAnswer, value: any) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);

    // Auto-calculate result when all answered
    if (newAnswers.q1 && newAnswers.q2 && newAnswers.q3) {
      calculateResult(newAnswers);
    }
  };

  const calculateResult = (finalAnswers: QuizAnswer) => {
    // Simple logic:
    // - If story → enterprise
    // - If demo + quality → core
    // - If demo + speed → growth
    
    if (finalAnswers.q2 === 'story') {
      onResult('enterprise');
    } else if (finalAnswers.q3 === 'quality') {
      onResult('core');
    } else {
      onResult('growth');
    }
  };

  const allAnswered = answers.q1 && answers.q2 && answers.q3;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <HelpCircle className="w-6 h-6 text-indigo-600" />
        <h3 className="text-xl text-gray-900">
          {language === 'pl' ? 'Pomóż mi wybrać pakiet' : 'Help me choose a package'}
        </h3>
      </div>

      <div className="space-y-6">
        {questions.map((q, index) => (
          <div key={q.id} className="p-5 bg-white border-2 border-gray-200 rounded-xl">
            <p className="text-gray-900 mb-4">
              <span className="text-indigo-600 mr-2">{index + 1}.</span>
              {q.question}
            </p>
            <div className="space-y-2">
              {q.options.map((option) => {
                const isSelected = answers[q.id] === option.value;
                return (
                  <button
                    key={option.value}
                    onClick={() => setAnswer(q.id, option.value)}
                    className={`w-full p-3 border-2 rounded-lg transition-all text-left flex items-center justify-between ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <span className="text-sm text-gray-900">{option.label}</span>
                    {isSelected && <CheckCircle className="w-5 h-5 text-indigo-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {allAnswered && (
        <div className="mt-6 p-4 bg-green-50 border-2 border-green-200 rounded-xl">
          <p className="text-sm text-green-800">
            {language === 'pl'
              ? '✓ Quiz ukończony! Zobacz sugestię poniżej - ale pamiętaj, możesz wybrać dowolny pakiet.'
              : '✓ Quiz completed! See suggestion below - but remember, you can choose any package.'}
          </p>
        </div>
      )}
    </div>
  );
}
