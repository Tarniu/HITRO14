import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { ScrollArea } from '../ui/scroll-area';
import { RewardHistoryEntry, RewardEventType } from '../../App';
import { Award, TrendingUp, TrendingDown, Gift, Trophy } from 'lucide-react';

type RewardHistoryPanelProps = {
  history: RewardHistoryEntry[] | undefined;
  maxHeight?: string;
};

const eventIcons: Record<RewardEventType, React.ReactNode> = {
  BONUS_UNLOCKED: <Gift className="w-4 h-4 text-purple-500" />,
  TIER_UP: <TrendingUp className="w-4 h-4 text-green-500" />,
  TIER_DOWN: <TrendingDown className="w-4 h-4 text-orange-500" />,
  BADGE_GAINED: <Trophy className="w-4 h-4 text-yellow-500" />,
  DISCOUNT_EARNED: <Award className="w-4 h-4 text-blue-500" />,
};

const eventColors: Record<RewardEventType, string> = {
  BONUS_UNLOCKED: 'bg-purple-50 border-purple-200',
  TIER_UP: 'bg-green-50 border-green-200',
  TIER_DOWN: 'bg-orange-50 border-orange-200',
  BADGE_GAINED: 'bg-yellow-50 border-yellow-200',
  DISCOUNT_EARNED: 'bg-blue-50 border-blue-200',
};

export function RewardHistoryPanel({ history, maxHeight = '400px' }: RewardHistoryPanelProps) {
  if (!history || history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Reward History
          </CardTitle>
          <CardDescription>Your achievements and milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <Trophy className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">No rewards yet. Keep up the great work!</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort by date descending (newest first)
  const sortedHistory = [...history].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5" />
          Reward History
        </CardTitle>
        <CardDescription>Your achievements and milestones</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea style={{ maxHeight }}>
          <div className="space-y-3">
            {sortedHistory.map((entry) => (
              <div
                key={entry.id}
                className={`p-3 rounded-lg border ${eventColors[entry.type]}`}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-0.5">{eventIcons[entry.type]}</div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{entry.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(entry.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    {entry.details?.badge && (
                      <div className="mt-2 inline-flex items-center gap-1 px-2 py-1 bg-white rounded text-xs font-medium">
                        <Trophy className="w-3 h-3" />
                        {entry.details.badge.replace(/_/g, ' ')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
