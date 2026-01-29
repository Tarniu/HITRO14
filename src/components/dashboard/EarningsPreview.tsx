import { useI18n } from '../../contexts/I18nContext';
import { DollarSign, ChevronRight, AlertCircle, TrendingUp } from 'lucide-react';

interface EarningsPreviewProps {
  currentMonthEarnings: number;
  breakdown: {
    base: number;
    rush: number;
    bonuses: number;
    successFees: number;
  };
  payoutReady: boolean;
  nextPayoutDate?: string;
  onSetupPayout: () => void;
  onViewDetails: () => void;
}

export function EarningsPreview({ 
  currentMonthEarnings, 
  breakdown, 
  payoutReady, 
  nextPayoutDate,
  onSetupPayout,
  onViewDetails 
}: EarningsPreviewProps) {
  const { language } = useI18n();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">
            {language === 'pl' ? 'Szacowane zarobki' : 'Est. Earnings'}
          </h3>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {currentMonthEarnings.toLocaleString()} PLN
          </div>
          <p className="text-xs text-gray-400">
            {language === 'pl' ? 'W tym miesiącu' : 'This month'}
          </p>
        </div>
        <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600">
          <DollarSign className="w-5 h-5" />
        </div>
      </div>

      {/* Breakdown */}
      <div className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between text-gray-600">
          <span>Base pay</span>
          <span className="font-medium">{breakdown.base} PLN</span>
        </div>
        {(breakdown.rush > 0 || breakdown.bonuses > 0) && (
          <>
             {breakdown.rush > 0 && (
              <div className="flex justify-between text-amber-600">
                <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> Rush</span>
                <span className="font-medium">+{breakdown.rush} PLN</span>
              </div>
             )}
             {breakdown.bonuses > 0 && (
              <div className="flex justify-between text-purple-600">
                <span className="flex items-center gap-1">✨ Bonus</span>
                <span className="font-medium">+{breakdown.bonuses} PLN</span>
              </div>
             )}
          </>
        )}
      </div>

      {!payoutReady ? (
        <div 
          onClick={onSetupPayout}
          className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg cursor-pointer hover:bg-red-100 transition-colors"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-red-800">
                {language === 'pl' ? 'Konfiguracja wypłat' : 'Setup Payout'}
              </p>
              <p className="text-[10px] text-red-600 leading-tight mt-0.5">
                {language === 'pl' ? 'Uzupełnij dane, aby otrzymać przelew.' : 'Complete setup to receive funds.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <button 
            onClick={onViewDetails}
            className="w-full text-xs font-bold text-gray-900 flex items-center justify-between hover:text-purple-600 transition-colors"
          >
            {language === 'pl' ? 'Zobacz szczegóły' : 'View details'}
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      )}
      
      <p className="text-[10px] text-gray-400 mt-3 text-center">
         {language === 'pl' ? 'Bonusy naliczamy automatycznie, gdy dowozisz.' : 'Bonuses applied automatically upon delivery.'}
      </p>
    </div>
  );
}