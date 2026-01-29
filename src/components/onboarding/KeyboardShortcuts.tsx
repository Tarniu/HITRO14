import { useEffect } from 'react';

interface KeyboardShortcutsProps {
  onNext?: () => void;
  onBack?: () => void;
  onExit?: () => void;
  canGoNext: boolean;
  canGoBack: boolean;
}

export function KeyboardShortcuts({ 
  onNext, 
  onBack, 
  onExit, 
  canGoNext,
  canGoBack 
}: KeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in input/textarea
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      switch (e.key) {
        case 'Enter':
          if (canGoNext && onNext) {
            e.preventDefault();
            onNext();
          }
          break;
        case 'ArrowLeft':
          if (canGoBack && onBack) {
            e.preventDefault();
            onBack();
          }
          break;
        case 'ArrowRight':
          if (canGoNext && onNext) {
            e.preventDefault();
            onNext();
          }
          break;
        case 'Escape':
          if (onExit) {
            e.preventDefault();
            onExit();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onBack, onExit, canGoNext, canGoBack]);

  return null; // This component doesn't render anything
}
