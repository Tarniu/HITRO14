import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { TierBadge } from './TierBadge';
import { User, ClientCollaborationStats, ClientLoyaltyTier } from '../../App';
import { getClientTierBenefits } from '../../utils/rewardSystem';
import { Crown, Gift, Clock, TrendingUp, DollarSign } from 'lucide-react';
import { useCurrency } from '../../contexts/CurrencyContext';

type ClientLoyaltyCardProps = {
  user: User;
};

export function ClientLoyaltyCard({ user }: ClientLoyaltyCardProps) {
  const { formatCurrency } = useCurrency();

  if (!user.collaborationStats || !user.clientBenefits) return null;

  const stats = user.collaborationStats;
  const tier = user.clientTier || 'STANDARD';
  const benefits = user.clientBenefits;
  const tierInfo = getClientTierBenefits(tier, benefits);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-yellow-500" />
              Loyalty Status
            </CardTitle>
            <CardDescription>Your partnership level and benefits</CardDescription>
          </div>
          <TierBadge tier={tier} size="lg" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6 px-6 pb-6">
        {/* Status Description */}
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-lg">
          <h4 className="font-medium text-sm mb-1">{tierInfo.title}</h4>
          <p className="text-sm text-gray-600">{tierInfo.description}</p>
        </div>

        {/* Key Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-5 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.projectsCompleted}</div>
            <div className="text-xs text-gray-600">Projects Completed</div>
          </div>
          <div className="text-center p-5 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.clientReliabilityScore}</div>
            <div className="text-xs text-gray-600">Reliability Score</div>
          </div>
          <div className="text-center p-5 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{formatCurrency(stats.totalSpent)}</div>
            <div className="text-xs text-gray-600">Total Investment</div>
          </div>
          <div className="text-center p-5 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.avgOnTimeReviewsPercent.toFixed(0)}%</div>
            <div className="text-xs text-gray-600">On-Time Reviews</div>
          </div>
        </div>

        {/* Active Benefits */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Gift className="w-4 h-4 text-purple-500" />
            Your Benefits
          </h4>
          <ul className="space-y-2">
            {tierInfo.benefitsList.map((benefit, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2">
                <span className="text-purple-500 mt-0.5">✓</span>
                <span className="text-gray-700">{benefit}</span>
              </li>
            ))}
          </ul>

          {/* Discount Highlight */}
          {benefits.discountPercentNextProject > 0 && (
            <div className="mt-4 p-3 bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg border border-purple-200">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="font-medium text-purple-900">
                    {benefits.discountPercentNextProject}% Discount Active
                  </div>
                  <div className="text-xs text-purple-700">
                    Automatically applied on your next project
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Next Tier Progress */}
        {tierInfo.nextTier && (
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-500" />
                Next Tier: {tierInfo.nextTier}
              </h4>
              <TierBadge tier={tierInfo.nextTier} size="sm" />
            </div>
            <p className="text-xs text-gray-600 bg-blue-50 p-2 rounded">
              {tierInfo.nextTierRequirements}
            </p>
          </div>
        )}

        {/* Last Updated */}
        <div className="flex items-center gap-1 text-xs text-gray-500">
          <Clock className="w-3 h-3" />
          Updated: {new Date(stats.lastUpdated).toLocaleDateString()}
        </div>
      </CardContent>
    </Card>
  );
}