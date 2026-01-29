import { Shield, Clock, FileCheck } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

export function WhyIsSafe() {
  const { language } = useI18n();

  const points = [
    {
      icon: FileCheck,
      title: language === 'pl' ? 'Jasny proces' : 'Clear process',
      description: language === 'pl' 
        ? 'Pokazujemy Ci etapy od briefu do finalnego pliku.' 
        : 'We show you the stages from brief to final file.',
      color: 'text-green-600 bg-green-50'
    },
    {
      icon: Clock,
      title: language === 'pl' ? 'Jasny termin' : 'Clear timeline',
      description: language === 'pl'
        ? 'Od razu widzisz zakres 21–30 dni.'
        : 'You immediately see the 21-30 day timeframe.',
      color: 'text-blue-600 bg-blue-50'
    },
    {
      icon: Shield,
      title: language === 'pl' ? 'Jasne warunki' : 'Clear terms',
      description: language === 'pl'
        ? 'Jeśli nie dowieziemy umówionego efektu, poprawiamy lub nie płacisz całości.'
        : 'If we don\'t deliver the agreed result, we fix it or you don\'t pay in full.',
      color: 'text-indigo-600 bg-indigo-50'
    }
  ];

  return (
    <section className="bg-gradient-to-b from-white to-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-8">
          <h3 className="text-2xl text-gray-900 mb-2">
            {language === 'pl' ? 'Dlaczego to jest bezpieczne?' : 'Why is this safe?'}
          </h3>
          <p className="text-gray-600 max-w-2xl mx-auto">
            {language === 'pl' 
              ? 'Zamawiasz film jak produkt, z pełną przejrzystością i bez ryzyka.'
              : 'You order a video like a product, with full transparency and no risk.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {points.map((point, index) => {
            const Icon = point.icon;
            return (
              <div
                key={index}
                className="p-6 bg-white rounded-xl border-2 border-gray-200 hover:border-indigo-300 transition-all"
              >
                <div className={`w-14 h-14 rounded-lg flex items-center justify-center mb-4 ${point.color}`}>
                  <Icon className="w-7 h-7" />
                </div>
                <h4 className="text-lg text-gray-900 mb-2">{point.title}</h4>
                <p className="text-sm text-gray-600">{point.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
