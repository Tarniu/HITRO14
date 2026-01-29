/**
 * Brief Verification Panel
 * 
 * Panel weryfikacji briefu dla Kierownika Produkcji i Admina.
 * Pokazuje dynamiczne akcje w zależności od stopnia wypełnienia briefu.
 */

import { useState } from 'react';
import { Order } from '../../types/core';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import {
  CheckCircle,
  AlertCircle,
  MessageCircle,
  Send,
  Edit,
  FileText,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'motion/react';

type BriefVerificationPanelProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent' | 'production_manager';
  onMarkAsVerified?: () => void;
  onSendMessageToClient?: (message: string, template?: string) => void;
  onOpenBriefEdit?: () => void;
  language?: 'pl' | 'en';
};

// Message templates
const MESSAGE_TEMPLATES = {
  MISSING_ELEMENTS: {
    id: 'missing_elements',
    label: 'Prośba o uzupełnienie brakujących elementów',
    template: `Dzień dobry!

Dziękuję za przekazanie wstępnych informacji o projekcie. Aby mogliśmy skutecznie rozpocząć pracę, potrzebujemy jeszcze kilku kluczowych informacji:

1. **Cel filmu** - Co chcesz osiągnąć tym filmem? (np. zwiększenie świadomości marki, generowanie leadów, edukacja)
2. **Grupa docelowa** - Kto będzie oglądał ten film? (demografia, zainteresowania, problemy)
3. **Główne komunikaty** - Co najważniejsze chcesz przekazać widzom?
4. **Call to action** - Co widzowie mają zrobić po obejrzeniu filmu?

Możemy też umówić się na krótką rozmowę, jeśli wolisz omówić to na żywo.

Pozdrawiam,
[Twoje imię]`,
  },
  ADDITIONAL_FORMATS: {
    id: 'additional_formats',
    label: 'Propozycja dodatkowych formatów / cutów',
    template: `Dzień dobry!

Brief wygląda bardzo dobrze! Zauważyłem(am), że planujemy główny film. Chciałem(am) zaproponować kilka dodatkowych opcji, które mogą zwiększyć zasięg Twojej kampanii:

**Dodatkowe formaty:**
- Social media cuty (15s, 30s, 60s) zoptymalizowane pod Instagram/TikTok/Facebook
- Wersje pionowe 9:16 idealne na Stories i Reels
- Wersje kwadratowe 1:1 na LinkedIn i feed Facebooka
- Krótkie teasery do reklam

**Dodatkowe języki:**
- Napisy w innych językach
- Lektor lub dubbing

Jeśli któraś z tych opcji Cię interesuje, daj znać - mogę przygotować wycenę i włączyć to do projektu.

Pozdrawiam,
[Twoje imię]`,
  },
  TARGET_AUDIENCE_CLARIFICATION: {
    id: 'target_audience',
    label: 'Dopytanie o grupę docelową i call to action',
    template: `Dzień dobry!

Dziękuję za informacje o projekcie. Mam jeszcze kilka pytań, które pomogą nam stworzyć najbardziej efektywny film:

**Grupa docelowa:**
- Jaki jest typowy wiek Twoich odbiorców?
- Jakie mają zainteresowania/problemy, które rozwiązuje Twój produkt/usługa?
- Gdzie najczęściej spędzają czas online? (YouTube, LinkedIn, Instagram, Facebook?)

**Call to action:**
- Co konkretnie chcesz, żeby widzowie zrobili po obejrzeniu filmu?
- Czy masz konkretny link/stronę, gdzie mają przejść?
- Czy film będzie częścią większej kampanii marketingowej?

Te informacje pomogą nam dobrać odpowiedni ton komunikacji, styl wizualny i zakończenie filmu.

Pozdrawiam,
[Twoje imię]`,
  },
  BRIEF_SUMMARY: {
    id: 'brief_summary',
    label: 'Podsumowanie briefu (gdy jest kompletny)',
    template: `Dzień dobry!

Świetnie! Brief został uzupełniony i wszystko wygląda dobrze 🎉

**Podsumowanie projektu:**
- Cel: [cel filmu]
- Grupa docelowa: [grupa docelowa]
- Główne komunikaty: [komunikaty]
- Styl: [styl wizualny]
- Format: [format]

Przechodzę teraz do planowania produkcji. W ciągu najbliższych 24h:
1. Przygotuję szczegółowy harmonogram
2. Dobrę odpowiednią ekipę i lokację
3. Stworzę wstępny shot list

Będę Cię informować na bieżąco o postępach. Jeśli masz jakieś dodatkowe pytania lub chcesz coś zmienić w briefie - daj znać!

Pozdrawiam,
[Twoje imię]`,
  },
};

export function BriefVerificationPanel({
  order,
  viewMode,
  onMarkAsVerified,
  onSendMessageToClient,
  onOpenBriefEdit,
  language = 'pl',
}: BriefVerificationPanelProps) {
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [customMessage, setCustomMessage] = useState('');

  // Calculate brief completeness
  const completeness = order.brief?.completenessScore || 0;
  const isVerified = order.brief?.verified || false;

  // Determine brief status
  const getStatusConfig = () => {
    if (isVerified) {
      return {
        status: 'verified',
        title: 'Brief zweryfikowany ✅',
        description:
          'Brief został sprawdzony i zaakceptowany. Możesz przejść do kolejnych kroków przygotowania produkcji.',
        color: 'green',
        bgColor: 'bg-green-50',
        borderColor: 'border-green-200',
      };
    }

    if (completeness < 30) {
      return {
        status: 'empty',
        title: 'Brief wymaga uzupełnienia',
        description:
          'Brief jest prawie pusty. Bez kilku kluczowych informacji (cel filmu, grupa docelowa, kluczowe komunikaty) nie ruszymy z projektem.',
        color: 'red',
        bgColor: 'bg-red-50',
        borderColor: 'border-red-200',
      };
    }

    if (completeness < 70) {
      return {
        status: 'partial',
        title: 'Brief częściowo uzupełniony',
        description:
          'Brief jest wstępnie uzupełniony. Możesz dopytać klienta o detale albo zaproponować dodatkowe opcje (np. social cuty, dodatkowe formaty).',
        color: 'orange',
        bgColor: 'bg-orange-50',
        borderColor: 'border-orange-200',
      };
    }

    return {
      status: 'complete',
      title: 'Brief wygląda dobrze 🙌',
      description:
        'Brief wygląda dobrze. Możesz oznaczyć go jako zweryfikowany i przejść do kolejnych kroków.',
      color: 'blue',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200',
    };
  };

  const statusConfig = getStatusConfig();

  // Handle template selection
  const handleTemplateSelect = (templateId: string) => {
    const template = Object.values(MESSAGE_TEMPLATES).find(
      (t) => t.id === templateId
    );
    if (template) {
      setSelectedTemplate(templateId);
      setCustomMessage(template.template);
      setShowMessageBox(true);
    }
  };

  // Handle send message
  const handleSendMessage = () => {
    if (!customMessage.trim()) {
      return;
    }

    onSendMessageToClient?.(customMessage, selectedTemplate || undefined);
    setCustomMessage('');
    setSelectedTemplate(null);
    setShowMessageBox(false);
  };

  // Only show for PM or Admin
  if (viewMode !== 'admin' && viewMode !== 'production_manager') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Main verification panel */}
      <Card
        className={`p-6 border-l-4 ${statusConfig.borderColor} ${statusConfig.bgColor}`}
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
              statusConfig.status === 'verified'
                ? 'bg-green-100'
                : statusConfig.status === 'empty'
                ? 'bg-red-100'
                : statusConfig.status === 'partial'
                ? 'bg-orange-100'
                : 'bg-blue-100'
            }`}
          >
            {statusConfig.status === 'verified' ? (
              <CheckCircle
                className={`w-6 h-6 text-${statusConfig.color}-600`}
              />
            ) : (
              <AlertCircle
                className={`w-6 h-6 text-${statusConfig.color}-600`}
              />
            )}
          </div>

          {/* Content */}
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <h3 className="text-lg text-gray-900 mb-1">
                  {statusConfig.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {statusConfig.description}
                </p>
              </div>
              <Badge
                variant="outline"
                className={
                  statusConfig.status === 'verified'
                    ? 'bg-green-100 text-green-700 border-green-300'
                    : statusConfig.status === 'empty'
                    ? 'bg-red-100 text-red-700 border-red-300'
                    : statusConfig.status === 'partial'
                    ? 'bg-orange-100 text-orange-700 border-orange-300'
                    : 'bg-blue-100 text-blue-700 border-blue-300'
                }
              >
                Kompletność: {completeness}%
              </Badge>
            </div>

            {/* Actions based on status */}
            <div className="flex flex-wrap gap-2 mt-4">
              {statusConfig.status === 'empty' && (
                <>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleTemplateSelect(MESSAGE_TEMPLATES.MISSING_ELEMENTS.id)
                    }
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Wyślij wiadomość do klienta
                  </Button>
                  {onOpenBriefEdit && (
                    <Button size="sm" variant="outline" onClick={onOpenBriefEdit}>
                      <Edit className="w-4 h-4 mr-2" />
                      Zobacz pola briefu
                    </Button>
                  )}
                </>
              )}

              {statusConfig.status === 'partial' && (
                <>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleTemplateSelect(
                        MESSAGE_TEMPLATES.ADDITIONAL_FORMATS.id
                      )
                    }
                  >
                    <Sparkles className="w-4 h-4 mr-2" />
                    Zaproponuj rozszerzenia
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleTemplateSelect(
                        MESSAGE_TEMPLATES.TARGET_AUDIENCE_CLARIFICATION.id
                      )
                    }
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Zadaj pytania klientowi
                  </Button>
                </>
              )}

              {statusConfig.status === 'complete' && !isVerified && (
                <>
                  {onMarkAsVerified && (
                    <Button
                      size="sm"
                      onClick={onMarkAsVerified}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Oznacz jako zweryfikowany
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleTemplateSelect(MESSAGE_TEMPLATES.BRIEF_SUMMARY.id)
                    }
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    Wyślij podsumowanie do klienta
                  </Button>
                </>
              )}

              {statusConfig.status === 'verified' && (
                <p className="text-sm text-green-700 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Możesz przejść do kolejnych kroków w Action Center
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Message box (shown when template selected) */}
      {showMessageBox && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
        >
          <Card className="p-6 bg-blue-50 border-blue-200">
            <h4 className="text-gray-900 mb-3 flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-blue-600" />
              Wiadomość do klienta
            </h4>

            {/* Template selector */}
            <div className="mb-3">
              <label className="text-sm text-gray-700 mb-2 block">
                Wybierz szablon (lub edytuj własną wiadomość):
              </label>
              <select
                className="w-full p-2 border border-gray-300 rounded-lg text-sm"
                value={selectedTemplate || ''}
                onChange={(e) =>
                  e.target.value && handleTemplateSelect(e.target.value)
                }
              >
                <option value="">-- Wybierz szablon --</option>
                {Object.values(MESSAGE_TEMPLATES).map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Message textarea */}
            <Textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Wpisz wiadomość do klienta..."
              rows={12}
              className="mb-3"
            />

            {/* Actions */}
            <div className="flex gap-2">
              <Button
                onClick={handleSendMessage}
                disabled={!customMessage.trim()}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="w-4 h-4 mr-2" />
                Wyślij do klienta
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowMessageBox(false);
                  setCustomMessage('');
                  setSelectedTemplate(null);
                }}
              >
                Anuluj
              </Button>
            </div>

            <p className="text-xs text-gray-600 mt-3">
              💡 Wiadomość zostanie wysłana do klienta i będzie widoczna w czacie
              projektu z tagiem "Pytanie dot. briefu".
            </p>
          </Card>
        </motion.div>
      )}
    </motion.div>
  );
}
