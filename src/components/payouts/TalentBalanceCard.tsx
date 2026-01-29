import { DollarSign, Lock, Clock, TrendingUp, Calendar } from 'lucide-react';
import { TalentBalance } from '../../types/payouts';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface TalentBalanceCardProps {
  balance: TalentBalance;
}

export function TalentBalanceCard({ balance }: TalentBalanceCardProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('pl-PL', {
      style: 'currency',
      currency: balance.currency
    }).format(amount);
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h3 className="text-sm text-green-700 mb-1">Your Balance</h3>
          <p className="text-4xl font-medium text-gray-900">
            {formatCurrency(balance.availableBalance)}
          </p>
          <p className="text-xs text-green-700 mt-1">
            Available for payout
          </p>
        </div>
        <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
          <DollarSign className="w-7 h-7 text-green-600" />
        </div>
      </div>

      {/* Threshold status */}
      {balance.meetsThreshold ? (
        <div className="mb-6 p-3 bg-green-100 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-green-700" />
            <p className="text-sm text-green-900 font-medium">
              Ready for payout!
            </p>
          </div>
          <p className="text-xs text-green-800 mt-1">
            Your balance meets the minimum threshold of {formatCurrency(balance.minimumThreshold)}
          </p>
        </div>
      ) : (
        <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-700" />
            <p className="text-sm text-blue-900 font-medium">
              Building up your balance
            </p>
          </div>
          <p className="text-xs text-blue-800 mt-1">
            {formatCurrency(balance.minimumThreshold - balance.availableBalance)} more to reach payout threshold
          </p>
          <div className="mt-2 w-full h-2 bg-blue-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all"
              style={{
                width: `${Math.min((balance.availableBalance / balance.minimumThreshold) * 100, 100)}%`
              }}
            />
          </div>
        </div>
      )}

      {/* Breakdown */}
      <div className="space-y-3">
        {/* In Escrow */}
        {balance.inEscrow > 0 && (
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-orange-600" />
              <div>
                <p className="text-sm text-gray-900">In Escrow</p>
                <p className="text-xs text-gray-600">Tasks in progress</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-900">
              {formatCurrency(balance.inEscrow)}
            </p>
          </div>
        )}

        {/* Holdback */}
        {balance.holdbackAmount > 0 && (
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <div>
                <p className="text-sm text-gray-900">Quality Holdback</p>
                <p className="text-xs text-gray-600">Releasing soon</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-900">
              {formatCurrency(balance.holdbackAmount)}
            </p>
          </div>
        )}

        {/* Scheduled */}
        {balance.scheduledPayout > 0 && (
          <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-green-700" />
              <div>
                <p className="text-sm text-green-900 font-medium">Scheduled Payout</p>
                {balance.nextPayoutDate && (
                  <p className="text-xs text-green-800">
                    {new Date(balance.nextPayoutDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                )}
              </div>
            </div>
            <p className="text-sm font-medium text-green-900">
              {formatCurrency(balance.scheduledPayout)}
            </p>
          </div>
        )}
      </div>

      {/* Next payout info */}
      {balance.nextPayoutDate && balance.nextPayoutAmount && (
        <div className="mt-6 pt-6 border-t border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-green-700 mb-1">Next Payout</p>
              <p className="text-sm text-gray-900">
                {new Date(balance.nextPayoutDate).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
            <Badge className="bg-green-600 text-white">
              {formatCurrency(balance.nextPayoutAmount)}
            </Badge>
          </div>
        </div>
      )}

      {/* Total stats */}
      <div className="mt-6 pt-6 border-t border-green-200 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-green-700 mb-1">Total Earned</p>
          <p className="text-sm font-medium text-gray-900">
            {formatCurrency(balance.totalEarnings)}
          </p>
        </div>
        <div>
          <p className="text-xs text-green-700 mb-1">Total Paid Out</p>
          <p className="text-sm font-medium text-gray-900">
            {formatCurrency(balance.totalPaidOut)}
          </p>
        </div>
      </div>
    </Card>
  );
}
