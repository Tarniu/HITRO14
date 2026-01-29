import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Sparkles, CheckCircle, Trophy, Star } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';

interface SuccessCelebrationProps {
  visible: boolean;
  onComplete?: () => void;
}

export function SuccessCelebration({ visible, onComplete }: SuccessCelebrationProps) {
  const { language } = useI18n();
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (visible) {
      setShowConfetti(true);
      const timer = setTimeout(() => {
        setShowConfetti(false);
        onComplete?.();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onComplete]);

  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
    >
      {/* Confetti particles */}
      {showConfetti && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{
                background: ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'][i % 5],
                left: `${Math.random() * 100}%`,
                top: '-5%',
              }}
              animate={{
                y: ['0vh', '110vh'],
                x: [0, (Math.random() - 0.5) * 200],
                rotate: [0, Math.random() * 360],
                opacity: [1, 0],
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                delay: Math.random() * 0.5,
                ease: 'easeOut',
              }}
            />
          ))}
        </div>
      )}

      {/* Success card */}
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{
          type: 'spring',
          stiffness: 200,
          damping: 20,
        }}
        className="relative bg-white rounded-2xl shadow-2xl p-8 max-w-md mx-4 text-center"
      >
        {/* Success icon with glow */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{
            delay: 0.2,
            type: 'spring',
            stiffness: 200,
          }}
          className="relative mx-auto mb-6"
        >
          <div className="absolute inset-0 bg-green-400 rounded-full blur-xl opacity-50 animate-pulse" />
          <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
            <CheckCircle className="w-16 h-16 text-white" strokeWidth={3} />
          </div>
        </motion.div>

        {/* Floating icons */}
        <motion.div
          animate={{
            y: [0, -10, 0],
            rotate: [0, 5, 0],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute top-4 right-4"
        >
          <Trophy className="w-8 h-8 text-amber-500" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, -8, 0],
            rotate: [0, -5, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.3,
          }}
          className="absolute top-4 left-4"
        >
          <Star className="w-7 h-7 text-purple-500" />
        </motion.div>

        <motion.div
          animate={{
            y: [0, -12, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.6,
          }}
          className="absolute bottom-4 right-8"
        >
          <Sparkles className="w-6 h-6 text-blue-500" />
        </motion.div>

        {/* Text content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            {language === 'pl' ? 'Rejestracja zakończona' : 'Registration complete'}
          </h2>
          <p className="text-lg text-gray-600 mb-2">
            {language === 'pl'
              ? 'Twój profil został utworzony!'
              : 'Your profile has been created!'}
          </p>
          <p className="text-sm text-gray-500">
            {language === 'pl'
              ? 'Zaraz przekierujemy Cię do platformy...'
              : 'Redirecting you to the platform...'}
          </p>
        </motion.div>

        {/* Progress dots */}
        <div className="flex justify-center gap-2 mt-6">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-green-600 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
