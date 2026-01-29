import { useI18n } from '../../../contexts/I18nContext';
import { Sparkles, Clock, Target, TrendingUp, Zap, Award, DollarSign, Users, Briefcase } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { motion } from 'motion/react';

interface WelcomeStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

export function WelcomeStep({ data, onUpdate, onNext }: WelcomeStepProps) {
  const { language } = useI18n();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 rounded-full mb-6 shadow-2xl"
        >
          <Sparkles className="w-12 h-12 text-white" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
        >
          {language === 'pl' ? 'Witaj w HITRO' : 'Welcome to HITRO'}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-xl text-gray-600 mb-8"
        >
          {language === 'pl'
            ? 'Platformie, która zmienia zasady gry w produkcji filmowej'
            : 'The platform that changes the game in film production'}
        </motion.p>

        {/* Value Proposition - Bold Stats */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-10"
        >
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-4 text-white shadow-lg">
            <div className="text-3xl font-bold mb-1">2,000+</div>
            <div className="text-sm opacity-90">
              {language === 'pl' ? 'Projektów rocznie' : 'Projects yearly'}
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl p-4 text-white shadow-lg">
            <div className="text-3xl font-bold mb-1">+40%</div>
            <div className="text-sm opacity-90">
              {language === 'pl' ? 'Wyższe stawki' : 'Higher rates'}
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl p-4 text-white shadow-lg">
            <div className="text-3xl font-bold mb-1">24h</div>
            <div className="text-sm opacity-90">
              {language === 'pl' ? 'Do pierwszej oferty' : 'To first offer'}
            </div>
          </div>
        </motion.div>
      </div>

      {/* What You Get - Gamified Benefits */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="mb-8"
      >
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          {language === 'pl' ? '🎯 Co dostajesz?' : '🎯 What do you get?'}
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {/* Benefit 1 */}
          <div className="bg-white border-2 border-blue-200 rounded-xl p-6 hover:shadow-lg transition-all hover:border-blue-400">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Briefcase className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">
                  {language === 'pl' ? 'Więcej projektów' : 'More projects'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Auto-matching z klientami, którzy szukają dokładnie Twoich umiejętności. Koniec z pustymi kalendarzami.'
                    : 'Auto-matching with clients looking for exactly your skills. No more empty calendars.'}
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 2 */}
          <div className="bg-white border-2 border-green-200 rounded-xl p-6 hover:shadow-lg transition-all hover:border-green-400">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">
                  {language === 'pl' ? 'Lepsze wynagrodzenie' : 'Better compensation'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Bonusy za terminowość, jakość i dostępność. Plus automatyczne premie za weekendy i nocki (+100%).'
                    : 'Bonuses for on-time delivery, quality, and availability. Plus automatic premiums for weekends and nights (+100%).'}
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 3 */}
          <div className="bg-white border-2 border-purple-200 rounded-xl p-6 hover:shadow-lg transition-all hover:border-purple-400">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">
                  {language === 'pl' ? 'Zero martwień' : 'Zero worries'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'Gwarancja płatności, jasne warunki, profesjonalny support. Wszystko transparentne od pierwszego dnia.'
                    : 'Payment guarantee, clear terms, professional support. Everything transparent from day one.'}
                </p>
              </div>
            </div>
          </div>

          {/* Benefit 4 */}
          <div className="bg-white border-2 border-orange-200 rounded-xl p-6 hover:shadow-lg transition-all hover:border-orange-400">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 mb-2 text-lg">
                  {language === 'pl' ? 'Rozwój kariery' : 'Career growth'}
                </h3>
                <p className="text-sm text-gray-600">
                  {language === 'pl'
                    ? 'System weryfikacji i rekomendacji. Im lepsza jakość, tym lepsze projekty i wyższe stawki.'
                    : 'Verification and recommendation system. Better quality = better projects and higher rates.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Quick Setup Preview */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-gray-50 to-blue-50 border border-gray-200 rounded-xl p-6 mb-8"
      >
        <div className="flex items-center gap-3 mb-5">
          <Clock className="w-6 h-6 text-blue-600" />
          <h3 className="font-bold text-gray-900 text-lg">
            {language === 'pl' ? 'Setup w 8-12 minut' : 'Setup in 8-12 minutes'}
          </h3>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <div className="flex items-center gap-3 bg-white rounded-lg p-3 shadow-sm">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">1</span>
            </div>
            <div className="text-sm">
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? 'Role i umiejętności' : 'Roles & skills'}
              </div>
              <div className="text-xs text-gray-500">2 min</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg p-3 shadow-sm">
            <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">2</span>
            </div>
            <div className="text-sm">
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? 'Dostępność i stawki' : 'Availability & rates'}
              </div>
              <div className="text-xs text-gray-500">3 min</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-lg p-3 shadow-sm">
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-sm font-bold text-white">3</span>
            </div>
            <div className="text-sm">
              <div className="font-semibold text-gray-900">
                {language === 'pl' ? 'Portfolio i weryfikacja' : 'Portfolio & verification'}
              </div>
              <div className="text-xs text-gray-500">5 min</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Social Proof */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="bg-amber-50 border border-amber-200 rounded-xl p-5 mb-8"
      >
        <div className="flex items-start gap-3">
          <Award className="w-6 h-6 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-gray-900 mb-1">
              {language === 'pl'
                ? '⭐ Zaufało nam już 500+ talentów filmowych z Polski'
                : '⭐ Trusted by 500+ film talents from Poland'}
            </p>
            <p className="text-xs text-gray-600">
              {language === 'pl'
                ? 'Średnia ocena: 4.8/5.0 • "Najlepsza platforma dla filmowców" - Ania K., Montażystka'
                : 'Average rating: 4.8/5.0 • "Best platform for filmmakers" - Anna K., Editor'}
            </p>
          </div>
        </div>
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="text-center"
      >
        <button
          onClick={onNext}
          className="inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-2xl hover:scale-105 transition-all shadow-xl"
        >
          <Sparkles className="w-6 h-6" />
          {language === 'pl' ? 'Zacznij zarabiać więcej' : 'Start earning more'}
          <Sparkles className="w-6 h-6" />
        </button>
        <p className="text-sm text-gray-500 mt-5">
          {language === 'pl'
            ? '✓ Możesz przerwać w każdej chwili — zapisujemy postęp automatycznie'
            : '✓ You can pause anytime — we save your progress automatically'}
        </p>
        <p className="text-xs text-gray-400 mt-2">
          {language === 'pl'
            ? '100% darmowe • Bez zobowiązań • Dane chronione RODO'
            : '100% free • No commitments • GDPR protected'}
        </p>
      </motion.div>
    </div>
  );
}
