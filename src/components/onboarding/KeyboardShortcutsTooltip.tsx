import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useI18n } from '../../contexts/I18nContext';
import { Keyboard, X } from 'lucide-react';

export function KeyboardShortcutsTooltip() {
  const { language } = useI18n();
  const [isVisible, setIsVisible] = useState(false);
  const [hasSeenTooltip, setHasSeenTooltip] = useState(false);

  useEffect(() => {
    // Check if user has seen tooltip before
    const seen = localStorage.getItem('onboarding_shortcuts_seen');
    if (!seen) {
      // Show tooltip after 2 seconds
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 2000);
      return () => clearTimeout(timer);
    } else {
      setHasSeenTooltip(true);
    }
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('onboarding_shortcuts_seen', 'true');
    setHasSeenTooltip(true);
  };

  const shortcuts = [
    { key: '→', label: language === 'pl' ? 'Następny krok' : 'Next step' },
    { key: '←', label: language === 'pl' ? 'Poprzedni krok' : 'Previous step' },
    { key: 'Enter', label: language === 'pl' ? 'Potwierdź' : 'Confirm' },
    { key: 'Esc', label: language === 'pl' ? 'Wyjdź' : 'Exit' },
  ];

  return (
    <>
      {/* Floating button to show shortcuts */}
      {hasSeenTooltip && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => setIsVisible(true)}
          className="fixed bottom-24 right-6 w-12 h-12 bg-gray-800 text-white rounded-full shadow-lg hover:bg-gray-700 transition-colors flex items-center justify-center z-40"
          title={language === 'pl' ? 'Skróty klawiszowe' : 'Keyboard shortcuts'}
        >
          <Keyboard className="w-5 h-5" />
        </motion.button>
      )}

      {/* Tooltip */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 bg-gray-900 text-white rounded-lg shadow-2xl p-4 z-50 w-72"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-blue-400" />
                <h3 className="font-semibold">
                  {language === 'pl' ? 'Skróty klawiszowe' : 'Keyboard Shortcuts'}
                </h3>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b border-gray-700 last:border-0"
                >
                  <span className="text-sm text-gray-300">{shortcut.label}</span>
                  <kbd className="px-2 py-1 bg-gray-800 border border-gray-700 rounded text-xs font-mono">
                    {shortcut.key}
                  </kbd>
                </div>
              ))}
            </div>

            <div className="mt-3 pt-3 border-t border-gray-700">
              <p className="text-xs text-gray-400">
                💡 {language === 'pl'
                  ? 'Używaj skrótów, aby szybciej poruszać się po kreatorze'
                  : 'Use shortcuts to navigate the wizard faster'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
