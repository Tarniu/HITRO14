import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { TierBadge } from './TierBadge';
import { User, ProducerStats, ProducerTier } from '../../App';
import { getProducerTierDescription } from '../../utils/rewardSystem';
import { Briefcase, TrendingUp, Target, Users } from 'lucide-react';

type ProducerStatsCardProps = {
  user: User;
};

export function ProducerStatsCard({ user }: ProducerStatsCardProps) {
  if (!user.producerStats) return null;

  const stats = user.producerStats;
  const tier = user.producerTier || 'JUNIOR';
  const tierInfo = getProducerTierDescription(tier);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-blue-500" />
              Producer Performance
            </CardTitle>
            <CardDescription>Your production management metrics</CardDescription>
          </div>
          <TierBadge tier={tier} size="lg" />
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Status Description */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg">
          <h4 className="font-medium text-sm mb-1">{tierInfo.title}</h4>
          <p className="text-sm text-gray-600">{tierInfo.description}</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">{stats.projectsManagedTotal}</div>
            <div className="text-xs text-gray-600">Projects Managed</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">{stats.projectsOnTimePercent.toFixed(0)}%</div>
            <div className="text-xs text-gray-600">On-Time Delivery</div>
          </div>
          <div className="text-center p-3 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">{stats.avgProjectMargin.toFixed(0)}%</div>
            <div className="text-xs text-gray-600">Avg Margin</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">{stats.avgClientSatisfaction.toFixed(1)}</div>
            <div className="text-xs text-gray-600">Client Rating</div>
          </div>
        </div>

        {/* Performance Breakdown */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600 flex items-center gap-2">
                <Target className="w-4 h-4" />
                On-Time Projects
              </span>
              <span className="font-medium text-green-600">
                {stats.projectsOnTimeCount}/{stats.projectsManagedTotal}
              </span>
            </div>
            <Progress value={stats.projectsOnTimePercent} className="h-2" />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Average Margin
              </span>
              <span className="font-medium text-yellow-600">{stats.avgProjectMargin.toFixed(1)}%</span>
            </div>
            <Progress value={Math.min(stats.avgProjectMargin, 50) * 2} className="h-2" />
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="text-gray-600 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Client Satisfaction
              </span>
              <span className="font-medium text-purple-600">{stats.avgClientSatisfaction.toFixed(1)}/5.0</span>
            </div>
            <Progress value={(stats.avgClientSatisfaction / 5) * 100} className="h-2" />
          </div>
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
      </CardContent>
    </Card>
  );
}
