import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

export function FilmshopMiniFAQ() {
  const { language } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const faqs = language === 'pl' ? [
    {
      question: 'Czy naprawdę zrozumiecie mój produkt SaaS?',
      answer: 'Tak. Pracujemy wyłącznie z produktami SaaS/B2B, więc wiemy, jak tłumaczyć złożone rzeczy prosto. Zaczynamy od 1-2h briefu z Tobą lub Twoim product managerem – wystarczy, że opowiesz nam o produkcie normalnym językiem. Resztę przekładamy na scenariusz, który pokazujemy Ci do akceptacji. Nie ruszamy dalej, dopóki nie będziesz pewien, że trafiamy w sedno.'
    },
    {
      question: 'Co jeśli nie będę zadowolony z filmu?',
      answer: 'Masz 2 rundy poprawek wliczone w cenę pakietu. Jeśli po poprawkach film nadal nie spełnia uzgodnionego scenariusza i celu – możesz nie płacić całości. To proste: nie chcemy, żebyś płacił za coś, co nie pomaga Ci sprzedawać. Naszym celem jest dowieźć efekt, który działa.'
    },
    {
      question: 'Czy to zajmie mi dużo czasu?',
      answer: 'Nie. Z Twojej strony potrzebujemy: 1-2h na briefing, szybką akceptację scenariusza (1-2 dni) i akceptację montażu (1-2 dni). Resztę – scenariusz, organizację, montaż, prowadzenie projektu – bierzemy na siebie. Nie obciążamy Cię 50 mailami ani niekończącymi się roundami poprawek.'
    }
  ] : [
    {
      question: 'Will you really understand my SaaS product?',
      answer: 'Yes. We work exclusively with SaaS/B2B products, so we know how to explain complex things simply. We start with a 1-2h briefing with you or your product manager – just tell us about the product in plain language. We translate that into a script and show it to you for approval. We don\'t move forward until you\'re confident we\'ve nailed it.'
    },
    {
      question: 'What if I\'m not happy with the video?',
      answer: 'You get 2 revision rounds included in the package price. If after revisions the video still doesn\'t meet the agreed script and goal – you can choose not to pay in full. It\'s simple: we don\'t want you paying for something that doesn\'t help you sell. Our goal is to deliver an outcome that works.'
    },
    {
      question: 'Will this take a lot of my time?',
      answer: 'No. We need from you: 1-2h for briefing, quick script approval (1-2 days), and editing approval (1-2 days). Everything else – script, organization, editing, project management – we handle. We don\'t burden you with 50 emails or endless revision rounds.'
    }
  ];

  return (
    <section className="bg-white py-16">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 mb-4">
            <HelpCircle className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-2xl text-gray-900 mb-2">
            {language === 'pl' ? 'Najczęstsze pytania' : 'Common questions'}
          </h3>
          <p className="text-gray-600">
            {language === 'pl' 
              ? 'Odpowiadamy na wątpliwości zanim wejdziesz do konfiguratora'
              : 'We answer your concerns before you start configuring'}
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border-2 border-gray-200 rounded-xl overflow-hidden transition-all hover:border-blue-300"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full p-6 text-left flex justify-between items-center gap-4 hover:bg-gray-50 transition-colors"
              >
                <span className="text-lg text-gray-900">{faq.question}</span>
                {openIndex === index ? (
                  <ChevronUp className="w-5 h-5 text-blue-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                )}
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-6">
                  <p className="text-gray-700 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200">
          <p className="text-sm text-blue-900">
            {language === 'pl' 
              ? '💡 Masz więcej pytań? Nie musisz od razu zamawiać – możesz na końcu konfiguratora wybrać "Umów rozmowę" i najpierw porozmawiamy.'
              : '💡 Have more questions? You don\'t have to order right away – at the end of the configurator you can choose "Schedule a call" and we\'ll talk first.'}
          </p>
        </div>
      </div>
    </section>
  );
}
