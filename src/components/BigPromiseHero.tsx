import { motion } from 'motion/react';
import { CheckCircle, Shield, Clock, ArrowRight } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';

export function BigPromiseHero() {
  const { language } = useI18n();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '32px 32px'
        }} />
      </div>

      {/* Gradient orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-6 py-24 md:py-32">
        <div className="max-w-4xl mx-auto text-center">
          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-5xl md:text-7xl mb-6 tracking-tight"
          >
            {language === 'pl' ? (
              <>
                Zamów film <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
                  jak produkt.
                </span>
              </>
            ) : (
              <>
                Order video <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">
                  like a product.
                </span>
              </>
            )}
          </motion.h1>

          {/* Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-xl md:text-2xl text-gray-300 mb-8 leading-relaxed"
          >
            {language === 'pl' ? (
              <>
                W <strong className="text-white">21–30 dni</strong> dostarczamy{' '}
                <strong className="text-white">sprzedażowy film 1:30</strong>, który jasno tłumaczy Twój produkt SaaS 
                i pomaga domykać leady. Masz z góry{' '}
                <strong className="text-white">ustaloną cenę, termin i etapy</strong>.
              </>
            ) : (
              <>
                In <strong className="text-white">21–30 days</strong>, we deliver a{' '}
                <strong className="text-white">sales video (1:30)</strong> that clearly explains your SaaS product 
                and helps close leads. You get{' '}
                <strong className="text-white">fixed price, timeline, and milestones</strong> upfront.
              </>
            )}
          </motion.p>

          {/* Trust Line */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="inline-flex items-start gap-3 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl backdrop-blur-sm mb-12"
          >
            <Shield className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="text-left">
              <p className="text-base text-gray-200">
                {language === 'pl' ? (
                  <>
                    <strong className="text-white">Jeśli nie dowieziemy uzgodnionego efektu</strong> – poprawiamy, albo nie płacisz całości.
                  </>
                ) : (
                  <>
                    <strong className="text-white">If we don't deliver the agreed outcome</strong> – we'll fix it, or you don't pay the full amount.
                  </>
                )}
              </p>
              <p className="text-xs text-gray-400 mt-1">
                {language === 'pl' ? '*Szczegóły w umowie' : '*Details in contract'}
              </p>
            </div>
          </motion.div>

          {/* 3 Pillars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12"
          >
            {/* PROSTO */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all hover:border-red-500/50">
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-4 mx-auto">
                <CheckCircle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-lg mb-2">
                {language === 'pl' ? 'Prosto' : 'Simple'}
              </h3>
              <p className="text-sm text-gray-400">
                {language === 'pl'
                  ? 'Bez niejasnych scope\'ów. Jasny zakres, cena i efekt.'
                  : 'No unclear scopes. Clear deliverables, price, and outcome.'}
              </p>
            </div>

            {/* PRZEWIDYWALNIE */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all hover:border-orange-500/50">
              <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mb-4 mx-auto">
                <Clock className="w-6 h-6 text-orange-400" />
              </div>
              <h3 className="text-lg mb-2">
                {language === 'pl' ? 'Przewidywalnie' : 'Predictable'}
              </h3>
              <p className="text-sm text-gray-400">
                {language === 'pl'
                  ? '21–30 dni realizacji. Konkretne etapy i terminy.'
                  : '21–30 days delivery. Clear milestones and deadlines.'}
              </p>
            </div>

            {/* BEZPIECZNIE */}
            <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-all hover:border-green-500/50">
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mb-4 mx-auto">
                <Shield className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-lg mb-2">
                {language === 'pl' ? 'Bezpiecznie' : 'Safe'}
              </h3>
              <p className="text-sm text-gray-400">
                {language === 'pl'
                  ? 'Gwarancja efektu. Poprawiamy lub nie płacisz całości.'
                  : 'Outcome guarantee. We fix it or you don\'t pay full.'}
              </p>
            </div>
          </motion.div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#packages"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-700 hover:to-orange-700 text-white rounded-xl transition-all hover:scale-105 shadow-lg hover:shadow-red-500/50"
            >
              <span className="text-lg">
                {language === 'pl' ? 'Zamów film' : 'Order Video'}
              </span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>

            <a
              href="#how-it-works"
              className="text-gray-300 hover:text-white transition-colors text-sm flex items-center gap-2"
            >
              {language === 'pl' ? 'Jak to działa?' : 'How it works?'}
              <ArrowRight className="w-4 h-4" />
            </a>
          </motion.div>

          {/* Social Proof / Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1 }}
            className="mt-16 pt-8 border-t border-white/10"
          >
            <div className="flex flex-col md:flex-row items-center justify-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>
                  {language === 'pl' ? '100+ sprzedażowych filmów dla SaaS' : '100+ sales videos for SaaS'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>
                  {language === 'pl' ? 'Średnio 23 dni realizacji' : 'Average 23 days delivery'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span>
                  {language === 'pl' ? '98% klientów zadowolonych' : '98% client satisfaction'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
