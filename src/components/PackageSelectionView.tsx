import { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Check, ChevronRight, Settings, Sparkles, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';
import { SuggestedPackage } from '../types/briefing';

type PackageSelectionViewProps = {
  packages: SuggestedPackage[];
  language?: 'pl' | 'en';
  onSelect: (packageId: string) => void;
  onAdvancedBrief: () => void;
};

export function PackageSelectionView({
  packages,
  language = 'pl',
  onSelect,
  onAdvancedBrief,
}: PackageSelectionViewProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Nasze propozycje dla Ciebie', en: 'Our Suggestions for You' },
      subtitle: {
        pl: 'Na podstawie Twojego briefu rekomendujemy następujące pakiety:',
        en: 'Based on your brief, we recommend the following packages:',
      },
      matchScore: { pl: 'Dopasowanie', en: 'Match' },
      reasoning: { pl: 'Dlaczego?', en: 'Why?' },
      includes: { pl: 'Zawiera', en: 'Includes' },
      select: { pl: 'Wybierz ten pakiet', en: 'Select This Package' },
      selected: { pl: 'Wybrany', en: 'Selected' },
      continue: { pl: 'Przejdź dalej', en: 'Continue' },
      customize: {
        pl: '⚙️ Chcę doprecyzować szczegóły',
        en: '⚙️ I want to customize details',
      },
      customizeDesc: {
        pl: 'Przejdź do zaawansowanego briefu, aby dostosować pakiet do Twoich potrzeb',
        en: 'Go to advanced brief to customize the package to your needs',
      },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2">{t('title')}</h2>
        <p className="text-gray-600">{t('subtitle')}</p>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {packages.map((pkg, index) => (
          <motion.div
            key={pkg.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              className={`p-6 cursor-pointer transition-all hover:shadow-xl ${
                selectedPackage === pkg.id
                  ? 'border-2 border-indigo-600 bg-indigo-50'
                  : 'border-2 border-gray-200'
              }`}
              onClick={() => setSelectedPackage(pkg.id)}
            >
              {/* Best Match Badge */}
              {index === 0 && (
                <Badge className="mb-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <Sparkles className="w-3 h-3 mr-1" />
                  {language === 'pl' ? 'Najlepsze dopasowanie' : 'Best Match'}
                </Badge>
              )}

              {/* Match Score */}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-gray-600">
                  {t('matchScore')}
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-500 to-indigo-600"
                      style={{ width: `${pkg.matchScore}%` }}
                    />
                  </div>
                  <span className="text-sm font-bold text-indigo-600">
                    {pkg.matchScore}%
                  </span>
                </div>
              </div>

              {/* Package Name */}
              <h3 className="text-xl font-bold mb-2">{pkg.name}</h3>

              {/* Duration & Price */}
              <div className="flex items-center justify-between mb-4 pb-4 border-b">
                <div>
                  <p className="text-sm text-gray-600">
                    {language === 'pl' ? 'Długość' : 'Duration'}
                  </p>
                  <p className="font-bold">{pkg.duration}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">
                    {language === 'pl' ? 'Cena' : 'Price'}
                  </p>
                  <p className="text-2xl font-bold text-indigo-600">
                    {pkg.price.toLocaleString()} {pkg.currency}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-gray-700 mb-4">{pkg.description}</p>

              {/* Reasoning */}
              <div className="p-3 bg-green-50 rounded-lg mb-4">
                <p className="text-xs font-semibold text-green-900 mb-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {t('reasoning')}
                </p>
                <p className="text-xs text-green-800">{pkg.reasoning}</p>
              </div>

              {/* Includes */}
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-600 mb-2">
                  {t('includes')}:
                </p>
                <div className="flex flex-wrap gap-1">
                  {pkg.includedTasks.slice(0, 4).map((task) => (
                    <Badge key={task} variant="outline" className="text-xs">
                      {task}
                    </Badge>
                  ))}
                  {pkg.includedTasks.length > 4 && (
                    <Badge variant="outline" className="text-xs">
                      +{pkg.includedTasks.length - 4}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Select Button */}
              <Button
                onClick={() => setSelectedPackage(pkg.id)}
                className={`w-full ${
                  selectedPackage === pkg.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {selectedPackage === pkg.id ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    {t('selected')}
                  </>
                ) : (
                  t('select')
                )}
              </Button>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Advanced Brief Option */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>
        <Card
          className="p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border-2 border-dashed border-indigo-300 cursor-pointer hover:border-indigo-500 transition-all"
          onClick={onAdvancedBrief}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
                <Settings className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">{t('customize')}</h3>
                <p className="text-sm text-gray-600">{t('customizeDesc')}</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-indigo-600" />
          </div>
        </Card>
      </motion.div>

      {/* Continue Button */}
      <div className="flex justify-end">
        <Button
          onClick={() => selectedPackage && onSelect(selectedPackage)}
          disabled={!selectedPackage}
          size="lg"
          className="bg-indigo-600 text-white"
        >
          {t('continue')}
          <ChevronRight className="w-5 h-5 ml-2" />
        </Button>
      </div>
    </div>
  );
}
