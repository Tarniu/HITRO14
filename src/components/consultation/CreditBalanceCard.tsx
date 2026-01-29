import { Gift, Clock, TrendingUp, History } from 'lucide-react';
import { ClientProfile } from '../../types/userProfile';

interface CreditBalanceCardProps {
  clientProfile: ClientProfile;
  language: 'pl' | 'en';
  variant?: 'compact' | 'detailed';
}

export function CreditBalanceCard({ 
  clientProfile, 
  language,
  variant = 'compact' 
}: CreditBalanceCardProps) {
  const creditBalance = clientProfile.creditBalance;

  // Don't show if no credit
  if (!creditBalance || creditBalance.totalMinutes === 0) {
    return null;
  }

  const recentTransactions = creditBalance.transactions
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  if (variant === 'compact') {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-lg">
        <Gift className="w-5 h-5 text-purple-600" />
        <div>
          <p className="text-xs text-purple-600 font-medium">
            {language === 'pl' ? 'Kredyt' : 'Credit'}
          </p>
          <p className="text-lg font-bold text-purple-900">
            {creditBalance.totalMinutes} {language === 'pl' ? 'min' : 'min'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center">
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-purple-900">
              {language === 'pl' ? 'Saldo kredytu' : 'Credit Balance'}
            </h3>
            <p className="text-sm text-purple-600">
              {language === 'pl' ? 'Darmowe minuty konsultacji' : 'Free consultation minutes'}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-purple-900">
            {creditBalance.totalMinutes}
          </p>
          <p className="text-sm text-purple-600">
            {language === 'pl' ? 'minut' : 'minutes'}
          </p>
        </div>
      </div>

      {/* Info */}
      <div className="p-3 bg-white/60 rounded-lg mb-4">
        <p className="text-sm text-purple-800">
          {language === 'pl'
            ? 'Kredyt możesz wykorzystać przy rezerwacji dowolnej konsultacji. Automatycznie odliczany przy płatności.'
            : 'Use your credit when booking any consultation. Automatically deducted at checkout.'}
        </p>
      </div>

      {/* Recent transactions */}
      {recentTransactions.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <History className="w-4 h-4 text-purple-600" />
            <h4 className="text-sm font-medium text-purple-900">
              {language === 'pl' ? 'Ostatnie transakcje' : 'Recent transactions'}
            </h4>
          </div>
          <div className="space-y-2">
            {recentTransactions.map((transaction) => (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-2 bg-white/70 rounded-lg"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {transaction.reason}
                  </p>
                  <p className="text-xs text-gray-600">
                    {new Date(transaction.createdAt).toLocaleDateString(
                      language === 'pl' ? 'pl-PL' : 'en-US',
                      { day: 'numeric', month: 'short', year: 'numeric' }
                    )}
                  </p>
                </div>
                <div className="text-right">
                  <p
                    className={`text-sm font-semibold ${
                      transaction.type === 'EARNED'
                        ? 'text-green-700'
                        : transaction.type === 'USED'
                        ? 'text-gray-700'
                        : 'text-red-700'
                    }`}
                  >
                    {transaction.type === 'EARNED' && '+'}
                    {transaction.type === 'USED' && '-'}
                    {transaction.type === 'EXPIRED' && '-'}
                    {transaction.minutes} min
                  </p>
                  <p className="text-xs text-gray-500">
                    {transaction.type === 'EARNED' && (language === 'pl' ? 'Otrzymano' : 'Earned')}
                    {transaction.type === 'USED' && (language === 'pl' ? 'Wykorzystano' : 'Used')}
                    {transaction.type === 'EXPIRED' && (language === 'pl' ? 'Wygasło' : 'Expired')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="mt-4 pt-4 border-t border-purple-200 grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-600" />
          <div>
            <p className="text-xs text-purple-600">
              {language === 'pl' ? 'Otrzymane' : 'Earned'}
            </p>
            <p className="text-sm font-semibold text-purple-900">
              {creditBalance.transactions
                .filter((t) => t.type === 'EARNED')
                .reduce((sum, t) => sum + t.minutes, 0)}{' '}
              min
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600" />
          <div>
            <p className="text-xs text-purple-600">
              {language === 'pl' ? 'Wykorzystane' : 'Used'}
            </p>
            <p className="text-sm font-semibold text-purple-900">
              {creditBalance.transactions
                .filter((t) => t.type === 'USED')
                .reduce((sum, t) => sum + t.minutes, 0)}{' '}
              min
            </p>
          </div>
        </div>
      </div>

      {/* Last updated */}
      <div className="mt-3 text-center">
        <p className="text-xs text-purple-600">
          {language === 'pl' ? 'Ostatnia aktualizacja:' : 'Last updated:'}{' '}
          {new Date(creditBalance.lastUpdated).toLocaleDateString(
            language === 'pl' ? 'pl-PL' : 'en-US',
            { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
          )}
        </p>
      </div>
    </div>
  );
}
