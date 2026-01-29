import { useState } from 'react';
import { ChevronDown, ChevronUp, HelpCircle } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

type FAQItem = {
  question: string;
  answer: string;
};

export function FilmshopFAQ() {
  const { language } = useI18n();
  const [openIndex, setOpenIndex] = useState<number | null>(0); // First item open by default

  const faqItems: FAQItem[] = language === 'pl' ? [
    {
      question: "Co jeśli nie będę zadowolony z filmu?",
      answer: "Przechodzimy przez rundę poprawek według uwag z Twojej strony. Jeśli po poprawkach film nadal nie spełnia założeń z briefu i zaakceptowanego scenariusza, możesz zgłosić konkretne punkty do poprawy (zgodne z briefem). W skrajnym przypadku: jeśli nie dowieziemy założeń, nie płacisz pełnej kwoty. Szczegóły w umowie – chodzi o to, że jesteśmy odpowiedzialni za efekt."
    },
    {
      question: "Czy zdążycie na nasz launch za X tygodni?",
      answer: "Realizacja zajmuje 21-30 dni. Kluczowe czynniki to: (1) Szybkie akcepty briefu i scenariusza (24-48h), (2) Brak dodatkowych zmian scope'u, (3) Dostępność Twojego zespołu na brief call. Jeśli wszystko pójdzie sprawnie → możemy zmieścić się w 21 dniach. Podczas pierwszego kontaktu omówimy dokładny harmonogram."
    },
    {
      question: "Czym różnicie się od agencji video?",
      answer: "Nie jesteśmy agencją kreatywną. Jesteśmy produktem: (1) Zamów jak produkt – jasny scope, cena, timeline, (2) Jeden cel: sprzedażowy film 1:30 do użycia w marketingu i sprzedaży, (3) Gwarancja efektu – poprawiamy lub nie płacisz całości. Agencja = projekt (niejasny scope, \"zależy\", \"zobaczymy\"). HITRO = produkt (wiesz co dostajesz, kiedy i za ile)."
    },
    {
      question: "Mam złożony produkt B2B – czy 90 sekund wystarczy?",
      answer: "Tak. 90 sekund to idealny czas na: (1) Problem + Rozwiązanie + CTA, (2) Highlight 2-3 kluczowych value props, (3) Pokazanie UI/UX w akcji. Nie próbujemy wytłumaczyć wszystkiego – skupiamy się na tym, co pomaga zamknąć leada. Jeśli potrzebujesz dłuższego filmu (np. product demo 3-5 min), mamy też pakiet \"Product Deep Dive\"."
    },
    {
      question: "Czy mogę użyć video w paid ads (Facebook / LinkedIn)?",
      answer: "Zdecydowanie! Dostarczamy wersje w różnych formatach: (1) 16:9 – dla strony głównej i YouTube, (2) 1:1 (kwadrat) – idealny na Facebook i Instagram, (3) 9:16 (vertical) – dla Stories i Reels (opcjonalnie). Każdy format jest zoptymalizowany pod kanał, więc możesz użyć filmu w całej ścieżce marketingowej."
    },
    {
      question: "Co jeśli nie mam jeszcze customer case studies?",
      answer: "Nie problem. Możemy zrobić film oparty o: (1) Product demo (pokazujemy Twój SaaS w akcji), (2) Problem → Solution story (bez konkretnego klienta), (3) Founder story (jeśli chcesz dodać personal touch). Case study to super dodatek, ale nie jest wymagany do stworzenia skutecznego sprzedażowego filmu."
    },
    {
      question: "Czy mogę dostać source files (projekt Adobe Premiere)?",
      answer: "Standardowo dostarczamy gotowe eksporty w uzgodnionych formatach. Source files (projekty montażowe) są dostępne jako dodatek za 20% wartości pakietu. W większości przypadków klienci ich nie potrzebują – jeśli chcesz zmiany, po prostu zgłoś je nam w ramach poprawek."
    },
    {
      question: "Kto pisze scenariusz? Czy mogę mieć kontrolę?",
      answer: "Proces wygląda tak: (1) Brief call (30-45 min) – rozmawiamy o Twoim produkcie, value props i target audience, (2) Nasz scenarzysta pisze draft (1-2 dni), (3) Wysyłamy Ci do akceptacji – możesz zgłosić uwagi, (4) Poprawki i finalna wersja. Masz pełną kontrolę i musisz zaakceptować scenariusz przed produkcją. Nie robimy nic bez Twojej zgody."
    }
  ] : [
    {
      question: "What if I'm not satisfied with the video?",
      answer: "We go through a round of revisions based on your feedback. If after revisions the video still doesn't meet the requirements from the brief and approved script, you can submit specific points for improvement (aligned with the brief). In extreme cases: if we don't deliver on the agreed outcome, you don't pay the full amount. Details in the contract – the point is we're responsible for the result."
    },
    {
      question: "Can you deliver before our launch in X weeks?",
      answer: "Delivery takes 21-30 days. Key factors: (1) Quick approvals of brief and script (24-48h), (2) No additional scope changes, (3) Your team's availability for brief call. If everything goes smoothly → we can deliver in 21 days. We'll discuss the exact timeline during first contact."
    },
    {
      question: "How are you different from video agencies?",
      answer: "We're not a creative agency. We're a product: (1) Order like a product – clear scope, price, timeline, (2) One goal: sales video 1:30 for marketing and sales use, (3) Outcome guarantee – we fix it or you don't pay full. Agency = project (unclear scope, \"depends\", \"we'll see\"). HITRO = product (you know what you get, when, and for how much)."
    },
    {
      question: "I have a complex B2B product – is 90 seconds enough?",
      answer: "Yes. 90 seconds is perfect for: (1) Problem + Solution + CTA, (2) Highlighting 2-3 key value props, (3) Showing UI/UX in action. We don't try to explain everything – we focus on what helps close the lead. If you need a longer video (e.g., 3-5 min product demo), we also have a \"Product Deep Dive\" package."
    },
    {
      question: "Can I use the video in paid ads (Facebook / LinkedIn)?",
      answer: "Absolutely! We deliver versions in different formats: (1) 16:9 – for homepage and YouTube, (2) 1:1 (square) – perfect for Facebook and Instagram, (3) 9:16 (vertical) – for Stories and Reels (optional). Each format is optimized for the channel, so you can use the video across your entire marketing funnel."
    },
    {
      question: "What if I don't have customer case studies yet?",
      answer: "No problem. We can create a video based on: (1) Product demo (showing your SaaS in action), (2) Problem → Solution story (without a specific customer), (3) Founder story (if you want to add a personal touch). Case studies are a great addition, but not required to create an effective sales video."
    },
    {
      question: "Can I get source files (Adobe Premiere project)?",
      answer: "By default, we deliver final exports in agreed formats. Source files (editing projects) are available as an add-on for 20% of the package value. In most cases, clients don't need them – if you want changes, just submit them to us as part of revisions."
    },
    {
      question: "Who writes the script? Can I have control?",
      answer: "The process looks like this: (1) Brief call (30-45 min) – we discuss your product, value props, and target audience, (2) Our scriptwriter creates a draft (1-2 days), (3) We send it to you for approval – you can submit feedback, (4) Revisions and final version. You have full control and must approve the script before production. We don't do anything without your consent."
    }
  ];

  return (
    <section id="faq" className="py-24 bg-gray-50">
      <div className="max-w-4xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-red-500 to-orange-500 mb-4">
            <HelpCircle className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-4xl mb-4">
            {language === 'pl' ? 'Najczęściej zadawane pytania' : 'Frequently Asked Questions'}
          </h2>
          <p className="text-xl text-gray-600">
            {language === 'pl' 
              ? 'Odpowiedzi na pytania, które dostajemy od firm SaaS/B2B' 
              : 'Answers to questions we get from SaaS/B2B companies'}
          </p>
        </div>

        {/* FAQ Items */}
        <div className="space-y-4">
          {faqItems.map((item, index) => (
            <div 
              key={index}
              className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden hover:border-red-300 transition-colors"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
              >
                <h3 className="text-lg text-gray-900 pr-4">
                  {item.question}
                </h3>
                {openIndex === index ? (
                  <ChevronUp className="w-6 h-6 text-red-600 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-6 h-6 text-gray-400 flex-shrink-0" />
                )}
              </button>
              
              {openIndex === index && (
                <div className="px-6 pb-5 pt-2">
                  <div className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {item.answer}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="mt-12 text-center p-8 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border-2 border-indigo-200">
          <h3 className="text-2xl mb-3">
            {language === 'pl' ? 'Masz inne pytanie?' : 'Have another question?'}
          </h3>
          <p className="text-gray-600 mb-5">
            {language === 'pl'
              ? 'Skontaktuj się z nami – odpowiadamy w ciągu kilku godzin.'
              : 'Contact us – we respond within a few hours.'}
          </p>
          <a
            href="mailto:hello@hitro.video"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg hover:from-red-700 hover:to-orange-700 transition-all"
          >
            {language === 'pl' ? 'Napisz do nas' : 'Contact us'}
          </a>
        </div>
      </div>
    </section>
  );
}
