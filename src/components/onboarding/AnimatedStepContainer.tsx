import { motion, AnimatePresence } from 'motion/react';
import { ReactNode } from 'react';

interface AnimatedStepContainerProps {
  children: ReactNode;
  stepKey: number;
}

export function AnimatedStepContainer({ children, stepKey }: AnimatedStepContainerProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={stepKey}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{
          duration: 0.3,
          ease: 'easeInOut',
        }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
