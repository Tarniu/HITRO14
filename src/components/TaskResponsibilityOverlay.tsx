import { Card } from './ui/card';
import { Button } from './ui/button';
import { AlertTriangle, X, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TaskRemovalWarning } from '../types/briefing';

type TaskResponsibilityOverlayProps = {
  warning: TaskRemovalWarning | null;
  language?: 'pl' | 'en';
  onAccept: () => void;
  onCancel: () => void;
};

export function TaskResponsibilityOverlay({
  warning,
  language = 'pl',
  onAccept,
  onCancel,
}: TaskResponsibilityOverlayProps) {
  if (!warning) return null;

  const t = (key: string) => {
    const translations: Record<string, { pl: string; en: string }> = {
      title: { pl: 'Przejmujesz odpowiedzialność', en: 'You Take Responsibility' },
      understand: { pl: 'Rozumiem i akceptuję', en: 'I Understand and Accept' },
      cancel: { pl: 'Anuluj', en: 'Cancel' },
      implications: { pl: 'To oznacza że:', en: 'This means:' },
      important: { pl: 'WAŻNE', en: 'IMPORTANT' },
    };
    return translations[key]?.[language] || key;
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onCancel}
      >
        <motion.div
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 20 }}
          onClick={(e) => e.stopPropagation()}
          className="max-w-2xl w-full"
        >
          <Card className="p-8 relative">
            {/* Close Button */}
            <button
              onClick={onCancel}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>

            {/* Warning Icon */}
            <div className="flex items-center justify-center mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-center mb-2">{t('title')}</h2>
            <h3 className="text-xl text-center text-gray-700 mb-6">
              {warning.taskName}
            </h3>

            {/* Warning Message */}
            <div className="p-6 bg-red-50 border-2 border-red-200 rounded-lg mb-6">
              <p className="font-semibold text-red-900 mb-1 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                {warning.warningTitle}
              </p>
              <p className="text-red-800 text-sm">{warning.warningMessage}</p>
            </div>

            {/* Implications */}
            <div className="mb-6">
              <p className="font-bold mb-3 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                {t('implications')}
              </p>
              <ul className="space-y-3">
                {warning.implications.map((implication, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg"
                  >
                    <div className="w-6 h-6 bg-yellow-200 rounded-full flex items-center justify-center text-xs font-bold text-yellow-900 flex-shrink-0 mt-0.5">
                      {index + 1}
                    </div>
                    <p className="text-sm text-gray-700">{implication}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Important Notice */}
            <div className="p-4 bg-gray-100 border-l-4 border-gray-400 rounded mb-6">
              <p className="text-xs font-bold text-gray-900 mb-1">{t('important')}</p>
              <p className="text-xs text-gray-700">
                {language === 'pl'
                  ? 'Nasza gwarancja jakości dotyczy wykonania produkcji na bazie dostarczonych przez Ciebie materiałów, nie ich treści. Jeśli element będzie wadliwy lub niewystarczający, produkcja może wymagać dodatkowego czasu i kosztów.'
                  : 'Our quality guarantee covers production execution based on materials you provide, not their content. If the element is defective or insufficient, production may require additional time and costs.'}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <Button onClick={onCancel} variant="outline" className="flex-1">
                {t('cancel')}
              </Button>
              <Button
                onClick={onAccept}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                {t('understand')}
              </Button>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Helper function to generate warning for task removal
export function generateTaskRemovalWarning(
  taskId: string,
  taskName: string,
  language: 'pl' | 'en' = 'pl'
): TaskRemovalWarning {
  const warnings: Record<string, TaskRemovalWarning> = {
    script_writing: {
      taskId,
      taskName,
      warningTitle:
        language === 'pl'
          ? 'Rezygnujesz z profesjonalnego scenariusza'
          : 'You decline professional script writing',
      warningMessage:
        language === 'pl'
          ? 'Jeśli rezygnujesz z pisania scenariusza przez HITRO, zakładamy że dostarczysz gotowy, zatwierdzony scenariusz i bierzesz za niego pełną odpowiedzialność.'
          : 'If you decline HITRO script writing, we assume you will provide a ready, approved script and take full responsibility for it.',
      implications: [
        language === 'pl'
          ? 'Musisz dostarczyć gotowy scenariusz przed rozpoczęciem produkcji'
          : 'You must provide ready script before production starts',
        language === 'pl'
          ? 'Jakość scenariusza wpływa bezpośrednio na jakość filmu'
          : 'Script quality directly affects video quality',
        language === 'pl'
          ? 'HITRO nie odpowiada za treść, strukturę ani przekaz scenariusza'
          : 'HITRO is not responsible for content, structure or message of the script',
        language === 'pl'
          ? 'Zmiany w scenariuszu mogą generować dodatkowe koszty'
          : 'Script changes may generate additional costs',
      ],
      acceptanceRequired: true,
    },
    storyboard: {
      taskId,
      taskName,
      warningTitle:
        language === 'pl'
          ? 'Rezygnujesz ze storyboardu'
          : 'You decline storyboard creation',
      warningMessage:
        language === 'pl'
          ? 'Storyboard jest kluczowy dla planowania zdjęć i wizualizacji filmu. Bez niego ryzyko niedopasowania finalnego efektu do Twoich oczekiwań jest większe.'
          : 'Storyboard is crucial for shot planning and video visualization. Without it, the risk of final result not matching your expectations is higher.',
      implications: [
        language === 'pl'
          ? 'Brak wizualizacji przed rozpoczęciem produkcji'
          : 'No visualization before production starts',
        language === 'pl'
          ? 'Większe ryzyko nieporozumień co do wizji filmu'
          : 'Higher risk of misunderstandings about video vision',
        language === 'pl'
          ? 'Trudniejsze oszacowanie czasu i kosztów zdjęć'
          : 'Harder to estimate shooting time and costs',
      ],
      acceptanceRequired: true,
    },
    location_scouting: {
      taskId,
      taskName,
      warningTitle:
        language === 'pl'
          ? 'Rezygnujesz ze scouting lokacji'
          : 'You decline location scouting',
      warningMessage:
        language === 'pl'
          ? 'Przejmujesz odpowiedzialność za wybór i zapewnienie odpowiednich lokacji zdjęciowych.'
          : 'You take responsibility for selecting and securing appropriate shooting locations.',
      implications: [
        language === 'pl'
          ? 'Musisz zapewnić lokacje spełniające wymagania produkcji'
          : 'You must secure locations meeting production requirements',
        language === 'pl'
          ? 'Problemy z lokacją mogą opóźnić lub uniemożliwić zdjęcia'
          : 'Location issues may delay or prevent shooting',
        language === 'pl'
          ? 'HITRO nie odpowiada za jakość wizualną/akustyczną lokacji'
          : 'HITRO is not responsible for location visual/acoustic quality',
      ],
      acceptanceRequired: true,
    },
    casting: {
      taskId,
      taskName,
      warningTitle:
        language === 'pl' ? 'Rezygnujesz z castingu' : 'You decline casting',
      warningMessage:
        language === 'pl'
          ? 'Przejmujesz odpowiedzialność za dobór aktorów/talentów do projektu.'
          : 'You take responsibility for selecting actors/talents for the project.',
      implications: [
        language === 'pl'
          ? 'Musisz dostarczyć odpowiednich aktorów/talentów'
          : 'You must provide appropriate actors/talents',
        language === 'pl'
          ? 'HITRO nie odpowiada za ich profesjonalizm i jakość występu'
          : 'HITRO is not responsible for their professionalism and performance quality',
        language === 'pl'
          ? 'Problemy z talentami mogą opóźnić produkcję'
          : 'Talent issues may delay production',
      ],
      acceptanceRequired: true,
    },
    // Add more task types as needed
  };

  // Default warning for unknown task types
  return (
    warnings[taskId] || {
      taskId,
      taskName,
      warningTitle:
        language === 'pl'
          ? `Rezygnujesz z: ${taskName}`
          : `You decline: ${taskName}`,
      warningMessage:
        language === 'pl'
          ? `Przejmujesz pełną odpowiedzialność za ten element projektu.`
          : `You take full responsibility for this project element.`,
      implications: [
        language === 'pl'
          ? 'Musisz dostarczyć ten element samodzielnie'
          : 'You must provide this element yourself',
        language === 'pl'
          ? 'HITRO nie odpowiada za jakość tego elementu'
          : 'HITRO is not responsible for this element quality',
        language === 'pl'
          ? 'Problemy z tym elementem mogą wpłynąć na całą produkcję'
          : 'Issues with this element may affect entire production',
      ],
      acceptanceRequired: true,
    }
  );
}
