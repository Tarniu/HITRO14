import { motion } from 'motion/react';

export function LoadingSkeleton() {
  return (
    <div className="max-w-2xl mx-auto space-y-6 p-6">
      {/* Header skeleton */}
      <div className="text-center space-y-3">
        <motion.div
          className="h-8 bg-gray-200 rounded-lg w-1/2 mx-auto"
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="h-4 bg-gray-200 rounded-lg w-2/3 mx-auto"
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.2,
          }}
        />
      </div>

      {/* Form fields skeleton */}
      <div className="space-y-5">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <motion.div
              className="h-4 bg-gray-200 rounded w-1/4"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.1,
              }}
            />
            <motion.div
              className="h-12 bg-gray-200 rounded-lg w-full"
              animate={{
                opacity: [0.5, 1, 0.5],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.1 + 0.1,
              }}
            />
          </div>
        ))}
      </div>

      {/* Button skeleton */}
      <div className="flex justify-center mt-8">
        <motion.div
          className="h-14 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-48"
          animate={{
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>
    </div>
  );
}
