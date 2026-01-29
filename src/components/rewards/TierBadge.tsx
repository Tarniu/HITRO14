import { Badge } from '../ui/badge';
import { TalentRewardTier, ClientLoyaltyTier, ProducerTier } from '../../App';
import { getTierColor, getTierIcon } from '../../utils/rewardSystem';

type TierBadgeProps = {
  tier: TalentRewardTier | ClientLoyaltyTier | ProducerTier | undefined;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
};

export function TierBadge({ tier, size = 'md', showIcon = true }: TierBadgeProps) {
  if (!tier) return null;

  const color = getTierColor(tier);
  const icon = getTierIcon(tier);

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-2',
  };

  const colorVariants: Record<string, string> = {
    purple: 'bg-purple-100 text-purple-800 border-purple-300',
    yellow: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    blue: 'bg-blue-100 text-blue-800 border-blue-300',
    gray: 'bg-gray-100 text-gray-800 border-gray-300',
  };

  return (
    <Badge className={`${sizeClasses[size]} ${colorVariants[color]} border font-medium`}>
      {showIcon && <span className="mr-1">{icon}</span>}
      {tier}
    </Badge>
  );
}
