import { useState } from 'react';
import { Sparkles, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type AIAssistantButtonProps = {
  onClick: () => void;
  variant?: 'floating' | 'inline';
  label?: string;
  showPulse?: boolean;
};

export function AIAssistantButton({ 
  onClick, 
  variant = 'floating',
  label,
  showPulse = false,
}: AIAssistantButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  if (variant === 'inline') {
    return (
      <button
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl"
      >
        <Sparkles className="w-4 h-4" />
        <span>{label || 'AI Assistant'}</span>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-40">
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="absolute bottom-0 right-full mr-3 px-4 py-2 bg-gray-900 text-white text-sm rounded-lg whitespace-nowrap shadow-lg"
          >
            Ask AI Producer
            <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-gray-900 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="relative w-14 h-14 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center group"
      >
        {/* Pulse animation */}
        {showPulse && (
          <span className="absolute inset-0 rounded-full bg-purple-400 animate-ping opacity-75" />
        )}

        {/* Icon */}
        <div className="relative">
          <Sparkles className="w-6 h-6 text-white" />
        </div>

        {/* Glow effect on hover */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-purple-400 to-indigo-400 opacity-0 group-hover:opacity-20 transition-opacity" />
      </motion.button>
    </div>
  );
}
