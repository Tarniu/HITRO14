/**
 * WORKSHOP UPSELL BANNER
 * 
 * Inteligentna belka pokazująca propozycję Outcome Workshop
 * Pokazuje się tylko gdy ma sens (nie spam)
 */

import { useState } from 'react';
import { Sparkles, Clock, X, ArrowRight } from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { Order } from '../../App';
import { workshopService } from '../../services/workshopService';

type WorkshopUpsellBannerProps = {
  order: Order;
  location: 'outcome_plan_tab' | 'brand_modal' | 'brief_tab' | 'client_dashboard' | 'mission_control';
  onBookClick: () => void;
  onDismiss?: () => void;
};

export function WorkshopUpsellBanner({ 
  order, 
  location, 
  onBookClick,
  onDismiss 
}: WorkshopUpsellBannerProps) {
  const { language } = useI18n();
  const [dismissed, setDismissed] = useState(false);
  
  // Get top upsell suggestion for this location
  const upsell = workshopService.getTopWorkshopUpsell(order, location, language);
  
  // Don't show if no upsell or dismissed
  if (!upsell || dismissed) {
    return null;
  }
  
  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };
  
  return (
    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200 rounded-xl p-5 mb-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-100 rounded-full blur-3xl opacity-30 -mr-16 -mt-16" />
      
      <div className="relative flex items-start gap-4">
        {/* Icon */}
        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center flex-shrink-0">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <h3 className="text-lg text-gray-900">
              {upsell.title[language]}
            </h3>
            
            {onDismiss && (
              <button
                onClick={handleDismiss}
                className="p-1 hover:bg-white/50 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            )}
          </div>
          
          <p className="text-sm text-gray-700 mb-4">
            {upsell.subtitle[language]}
          </p>
          
          {/* CTAs */}
          <div className="flex items-center gap-3 flex-wrap">
            <button
              onClick={onBookClick}
              className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-medium flex items-center gap-2"
            >
              {language === 'pl' ? 'Umów rozmowę' : 'Book a call'}
              <ArrowRight className="w-4 h-4" />
            </button>
            
            <button
              onClick={handleDismiss}
              className="px-4 py-2.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
            >
              {language === 'pl' ? 'Później' : 'Later'}
            </button>
          </div>
          
          {/* Duration hint */}
          <div className="mt-3 flex items-center gap-2 text-xs text-gray-600">
            <Clock className="w-3.5 h-3.5" />
            <span>
              {language === 'pl' 
                ? 'Zwykle 30–90 min. Opcja warsztat 9h dla większych projektów.' 
                : 'Usually 30-90 min. 9h workshop option for larger projects.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
