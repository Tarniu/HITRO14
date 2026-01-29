import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { DollarSign, Info } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';

interface RatesMultipliersStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

const MIN_WAGE_HOURLY = 32;
const RECOMMENDED_MIN_RATE = 50;

export function RatesMultipliersStep({ data, onUpdate }: RatesMultipliersStepProps) {
  const { language } = useI18n();
  
  const [isLoading, setIsLoading] = useState(true);
  const [expectedHourlyRate, setExpectedHourlyRate] = useState<string>(
    data.expectedHourlyRate?.toString() || ''
  );

  useEffect(() => {
    setIsLoading(true);
    setTimeout(() => {
      if (data.expectedHourlyRate) {
        setExpectedHourlyRate(data.expectedHourlyRate.toString());
      }
      setIsLoading(false);
    }, 200);
  }, []);

  useEffect(() => {
    const rate = expectedHourlyRate ? parseFloat(expectedHourlyRate) : undefined;
    onUpdate({ expectedHourlyRate: rate });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expectedHourlyRate]);

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="text-center mb-6">
          <div className="h-8 bg-gray-200 rounded w-3/4 mx-auto mb-2 animate-pulse"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto animate-pulse"></div>
        </div>
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
    );
  }

  const rateValue = expectedHourlyRate ? parseFloat(expectedHourlyRate) : 0;
  const isBelowMinWage = rateValue > 0 && rateValue < MIN_WAGE_HOURLY;
  const isBelowRecommended = rateValue > 0 && rateValue < RECOMMENDED_MIN_RATE;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Stawka godzinowa' : 'Hourly Rate'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Podaj swoją oczekiwaną stawkę godzinową (opcjonalnie)'
            : 'Enter your expected hourly rate (optional)'}
        </p>
      </div>

      {/* Expected Hourly Rate */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-start gap-3 mb-4">
          <DollarSign className="w-5 h-5 text-green-600 mt-1 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {language === 'pl' ? 'Oczekiwana stawka godzinowa' : 'Expected Hourly Rate'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {language === 'pl'
                ? 'To pole jest opcjonalne. Pomaga systemowi dopasowywać odpowiednie projekty.'
                : 'This field is optional. It helps the system match suitable projects.'}
            </p>

            <div className="flex items-center gap-3">
              <input
                type="number"
                min="0"
                step="10"
                value={expectedHourlyRate}
                onChange={(e) => setExpectedHourlyRate(e.target.value)}
                placeholder={language === 'pl' ? 'np. 150' : 'e.g. 150'}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg font-medium"
              />
              <span className="text-lg font-medium text-gray-700">
                {language === 'pl' ? 'PLN/godz.' : 'PLN/hour'}
              </span>
            </div>

            {/* Validation Messages */}
            {isBelowMinWage && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <Info className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-red-800">
                  {language === 'pl'
                    ? `Minimalna stawka wymagana przez prawo to ${MIN_WAGE_HOURLY} PLN/godz.`
                    : `Minimum legal rate is ${MIN_WAGE_HOURLY} PLN/hour.`}
                </p>
              </div>
            )}

            {!isBelowMinWage && isBelowRecommended && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <Info className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-amber-800">
                  {language === 'pl'
                    ? `Zalecana minimalna stawka to ${RECOMMENDED_MIN_RATE} PLN/godz. dla jakości projektów HITRO.`
                    : `Recommended minimum rate is ${RECOMMENDED_MIN_RATE} PLN/hour for HITRO quality projects.`}
                </p>
              </div>
            )}

            {rateValue >= RECOMMENDED_MIN_RATE && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <Info className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-sm text-green-800">
                  {language === 'pl'
                    ? 'Stawka jest odpowiednia dla projektów premium.'
                    : 'Rate is suitable for premium projects.'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            💡 {language === 'pl'
              ? 'Możesz pominąć to pole. Stawki dla konkretnych projektów są ustalane indywidualnie w zależności od zakresu i budżetu.'
              : 'You can skip this field. Rates for specific projects are negotiated individually based on scope and budget.'}
          </p>
        </div>
      </div>

      {/* Help text */}
      <div className="text-center text-sm text-gray-600">
        {language === 'pl'
          ? 'To pole jest całkowicie opcjonalne. Wszystkie szczegóły finansowe będą ustalane przed rozpoczęciem każdego projektu.'
          : 'This field is completely optional. All financial details will be agreed upon before starting each project.'}
      </div>
    </div>
  );
}
