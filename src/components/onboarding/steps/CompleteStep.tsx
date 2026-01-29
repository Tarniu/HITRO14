import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { OnboardingData } from '../TalentOnboardingWizard';
import { calculateSetupScore, getNextBestActions, getActivationStatus } from '../../../utils/setupScoreHelpers';
import { Check, ArrowRight, Play, Zap, WifiOff, CloudUpload } from 'lucide-react';
import { OfferSimulationModal } from "../components/OfferSimulationModal";
import { motion, AnimatePresence } from 'motion/react';

interface CompleteStepProps {
  data: OnboardingData;
  onGoToStep?: (step: number, sectionId?: string) => void;
}

export function CompleteStep({ data, onGoToStep }: CompleteStepProps) {
  const { language } = useI18n();
  const [showDemo, setShowDemo] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const { score } = calculateSetupScore(data);
  const nextActions = getNextBestActions(data);
  const hasCritical = nextActions.some(a => a.priority === 'critical');
  const status = getActivationStatus(score, hasCritical);

  // Network status listeners
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Simulated Backend Sync
  useEffect(() => {
    const syncToBackend = async () => {
      if (isOffline) return;
      
      setIsSyncing(true);
      try {
        // Simulation of API call
        // await fetch('/api/update-score', { method: 'POST', body: JSON.stringify({ score, status }) });
        await new Promise(resolve => setTimeout(resolve, 1500));
        console.log('✅ [Sync] Score synced to backend:', score);
      } catch (error) {
        console.error('❌ [Sync] Failed to sync score');
      } finally {
        setIsSyncing(false);
      }
    };

    syncToBackend();
  }, [score, isOffline]);
  
  // Circular Progress Component
  const CircularProgress = ({ value }: { value: number }) => {
    const size = 96; // Base size (24 * 4 = 96px)
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    
    return (
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke="#E5E7EB"
            strokeWidth="8"
          />
          <motion.circle
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="transparent"
            stroke={value >= 90 ? "#10B981" : value >= 50 ? "#3B82F6" : "#EF4444"}
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <motion.span 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg sm:text-xl font-bold text-gray-900"
          >
            {value}
          </motion.span>
          <span className="text-[9px] sm:text-[10px] text-gray-500 uppercase font-medium">Score</span>
        </div>
      </div>
    );
  };

  const handleFix = (step: number, sectionId?: string) => {
    if (onGoToStep) {
      onGoToStep(step, sectionId);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4 }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-6 bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-center gap-3 text-amber-800"
          >
            <WifiOff className="w-5 h-5" />
            <span className="text-sm font-medium">
              {language === 'pl' 
                ? 'Jesteś offline. Wynik zostanie zsynchronizowany po przywróceniu połączenia.' 
                : 'You are offline. Score will sync once connection is restored.'}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        {/* Left Column: Status & Score */}
        <motion.div variants={itemVariants} className="md:col-span-1 space-y-6">
          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 shadow-sm relative overflow-hidden">
            {/* Sync Indicator */}
            <div className="absolute top-3 right-3">
              {isSyncing ? (
                <div className="animate-spin w-4 h-4 border-2 border-gray-300 border-t-blue-600 rounded-full" />
              ) : (
                <div className="text-green-500 tooltip" title="Synced">
                  <CloudUpload className="w-4 h-4" />
                </div>
              )}
            </div>

            <div className="flex flex-col items-center text-center">
              <CircularProgress value={score} />
              
              <div className="mt-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'pl' ? 'Status Konta' : 'Account Status'}
                </h3>
                <div className={`mt-2 inline-flex items-center px-3 py-1 rounded-full text-sm font-bold border ${
                  status.color === 'green' ? 'bg-green-100 text-green-700 border-green-200' :
                  status.color === 'blue' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                  status.color === 'amber' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                  'bg-red-100 text-red-700 border-red-200'
                }`}>
                  {language === 'pl' ? status.label.pl : status.label.en}
                </div>
              </div>

              <div className="mt-6 w-full pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center text-sm mb-2">
                  <span className="text-gray-500">XP Level</span>
                  <span className="font-bold text-gray-900">1</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '35%' }}
                    transition={{ delay: 1, duration: 1 }}
                    className="bg-purple-600 h-2 rounded-full" 
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2 text-right">350 / 1000 XP</p>
              </div>
            </div>
          </div>

          {/* Gamification Badge */}
          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center text-xl">
              🔥
            </div>
            <div>
              <div className="text-sm font-bold text-gray-900">
                {language === 'pl' ? 'Onboarding Streak' : 'Onboarding Streak'}
              </div>
              <div className="text-xs text-gray-600">
                {language === 'pl' ? 'Ukończono w 1 dzień!' : 'Completed in 1 day!'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Column: Actions */}
        <motion.div variants={itemVariants} className="md:col-span-2 space-y-6">
          
          {/* Header */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {language === 'pl' ? 'Wszystko gotowe?' : 'You’re ready?'}
            </h2>
            <p className="text-gray-600">
              {language === 'pl' 
                ? 'Sprawdź sugerowane akcje, aby zmaksymalizować szanse na zlecenia.'
                : 'Check suggested actions to maximize your job chances.'}
            </p>
          </div>

          {/* Next Best Actions */}
          <div className="space-y-3">
            {nextActions.map((action) => (
              <motion.div 
                key={action.id}
                variants={itemVariants}
                className={`p-4 rounded-xl border-2 transition-all hover:shadow-md flex items-center gap-4 ${
                  action.isComplete 
                    ? 'bg-gray-50 border-gray-200 opacity-75' 
                    : action.priority === 'critical'
                      ? 'bg-white border-red-200 ring-1 ring-red-100'
                      : 'bg-white border-blue-100'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                  action.isComplete 
                    ? 'bg-green-100 text-green-600'
                    : action.priority === 'critical'
                      ? 'bg-red-100 text-red-600'
                      : 'bg-blue-100 text-blue-600'
                }`}>
                  {action.isComplete ? <Check className="w-5 h-5" /> : <Zap className="w-5 h-5" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-gray-900">
                      {language === 'pl' ? action.title.pl : action.title.en}
                    </h4>
                    {action.priority === 'critical' && !action.isComplete && (
                      <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full uppercase">
                        {language === 'pl' ? 'Wymagane' : 'Required'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {language === 'pl' ? action.description.pl : action.description.en}
                  </p>
                </div>

                {!action.isComplete && (
                  <button 
                    onClick={() => handleFix(action.actionStep, action.actionSection)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                      action.priority === 'critical'
                        ? 'bg-red-600 text-white hover:bg-red-700 shadow-md shadow-red-600/20'
                        : 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-600/20'
                    }`}
                  >
                    {language === 'pl' ? action.actionLabel.pl : action.actionLabel.en}
                  </button>
                )}
              </motion.div>
            ))}
          </div>

          {/* Demo Simulation Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-xl p-6 text-white relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full transform translate-x-10 -translate-y-10 group-hover:scale-110 transition-transform duration-700" />
            
            <div className="relative z-10 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <Play className="w-5 h-5 text-green-400" />
                  {language === 'pl' ? 'Symulator Ofert' : 'Offer Simulator'}
                </h3>
                <p className="text-gray-300 text-sm max-w-md">
                  {language === 'pl'
                    ? 'Zobacz jak wygląda proces przyjmowania zlecenia w HITRO. Przetestuj demo bez ryzyka.'
                    : 'See how the job acceptance process works in HITRO. Test the demo risk-free.'}
                </p>
              </div>
              <button
                onClick={() => setShowDemo(true)}
                disabled={isOffline}
                className="px-5 py-3 bg-white text-gray-900 rounded-lg font-bold hover:bg-gray-100 transition-colors flex items-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isOffline ? (
                  <>
                    <WifiOff className="w-4 h-4" />
                    Offline
                  </>
                ) : (
                  <>
                    Demo
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </motion.div>

        </motion.div>
      </motion.div>

      {/* Offer Simulation Modal */}
      {showDemo && (
        <OfferSimulationModal 
          isOpen={showDemo} 
          onClose={() => setShowDemo(false)}
        />
      )}
    </div>
  );
}