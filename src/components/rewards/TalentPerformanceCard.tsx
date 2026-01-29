import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { TierBadge } from './TierBadge';
import { User, TalentPerformanceStats, TalentRewardTier } from '../../App';
import { getTalentTierBenefits } from '../../utils/rewardSystem';
import { Award, TrendingUp, Clock, Star } from 'lucide-react';

type TalentPerformanceCardProps = {
  user: User;
};

export function TalentPerformanceCard({ user }: TalentPerformanceCardProps) {
  if (!user.performanceStats) return null;

  const stats = user.performanceStats;
  const tier = user.rewardTier || 'BRONZE';
  const tierInfo = getTalentTierBenefits(tier);
  
  const onTimePercent = stats.tasksTotal > 0 ? (stats.tasksDoneOnTime / stats.tasksTotal) * 100 : 0;
  const avgRating = (stats.avgClientRating + stats.avgAdminRating) / 2;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              Performance & Rewards
            </CardTitle>
            <CardDescription>Your achievement level and benefits</CardDescription>
          </div>
          <TierBadge tier={tier} size="lg" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.tasksTotal}</div>
            <div className="text-xs text-gray-600">Total Tasks</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{onTimePercent.toFixed(0)}%</div>
            <div className="text-xs text-gray-600">On-Time Delivery</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{avgRating.toFixed(1)}</div>
            <div className="text-xs text-gray-600">Avg Rating</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.reliabilityScore}</div>
            <div className="text-xs text-gray-600">Reliability Score</div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">On-Time Tasks</span>
            <span className="font-medium text-green-600">{stats.tasksDoneOnTime}/{stats.tasksTotal}</span>
          </div>
          <Progress value={onTimePercent} className="h-2" />
        </div>

        {/* Benefits */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Star className="w-4 h-4 text-yellow-500" />
            Your Benefits
          </h4>
          <ul className="space-y-2">
            {tierInfo.benefits.map((benefit, idx) => (
              <li key={idx} className="text-sm flex items-start gap-2">
                <span className="text-green-500 mt-0.5">✓</span>
                <span className="text-gray-700">{benefit}</span>
              </li>
            ))}
          </ul>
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
