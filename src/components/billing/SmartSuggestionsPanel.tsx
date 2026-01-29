import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

type Gate = {
  id: string;
  name: string;
  status: 'completed' | 'in_progress' | 'pending' | 'not_started';
  type: 'hard' | 'soft';
};

type ProjectStatus = {
  paymentStatus: string;
  productionStatus: string;
  baseScopePaid: boolean;
  totalPaid: number;
  totalDue: number;
  currency: string;
};

type SmartSuggestionsPanelProps = {
  orderId: string;
  projectStatus: ProjectStatus;
  gates: Gate[];
  onActionClick: (action: string) => void;
};

type Suggestion = {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  action: string;
  actionLabel: string;
  icon: 'lightbulb' | 'trending' | 'alert' | 'check';
};

export function SmartSuggestionsPanel({
  orderId,
  projectStatus,
  gates,
  onActionClick
}: SmartSuggestionsPanelProps) {
  // Generate smart suggestions based on project state
  const generateSuggestions = (): Suggestion[] => {
    const suggestions: Suggestion[] = [];

    // Check if base scope not paid
    if (!projectStatus.baseScopePaid) {
      suggestions.push({
        id: 'pay_base',
        title: 'Base Scope Not Paid',
        description: 'Project cannot start without payment. Send payment request to client.',
        priority: 'high',
        action: 'request_payment',
        actionLabel: 'Send Payment Request',
        icon: 'alert'
      });
    }

    // Check if licensing gate is pending
    const licensingGate = gates.find(g => g.id === 'licensing_paid');
    if (licensingGate && licensingGate.status !== 'completed') {
      suggestions.push({
        id: 'licensing_needed',
        title: 'Licensing Required',
        description: 'Talent cannot appear without licensing agreement. Create licensing plan.',
        priority: 'high',
        action: 'add_licensing',
        actionLabel: 'Create Licensing Plan',
        icon: 'alert'
      });
    }

    // Check if outcome plan not approved
    const outcomeGate = gates.find(g => g.id === 'outcome_approved');
    if (outcomeGate && outcomeGate.status !== 'completed') {
      suggestions.push({
        id: 'outcome_upsell',
        title: 'Outcome Plan Missing',
        description: 'Boost project success with strategic planning. Offer Outcome Workshop.',
        priority: 'medium',
        action: 'create_change_order',
        actionLabel: 'Propose Outcome Workshop',
        icon: 'lightbulb'
      });
    }

    // Check if team not fully assigned
    const teamGate = gates.find(g => g.id === 'team_assigned');
    if (teamGate && teamGate.status !== 'completed') {
      suggestions.push({
        id: 'assign_team',
        title: 'Team Assignment Pending',
        description: 'Assign PM and key talents to unlock production planning.',
        priority: 'high',
        action: 'assign_team',
        actionLabel: 'Assign Team',
        icon: 'trending'
      });
    }

    // Rush project suggestion
    if (projectStatus.productionStatus === 'pre_production') {
      suggestions.push({
        id: 'rush_option',
        title: 'Client Needs Rush?',
        description: 'If client has tight deadline, propose rush service with adjusted timeline.',
        priority: 'low',
        action: 'create_change_order',
        actionLabel: 'Propose Rush Option',
        icon: 'lightbulb'
      });
    }

    return suggestions;
  };

  const suggestions = generateSuggestions();

  // Get next 1-3 best actions (top priority)
  const nextBestActions = suggestions
    .sort((a, b) => {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    })
    .slice(0, 3);

  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'lightbulb': return Lightbulb;
      case 'trending': return TrendingUp;
      case 'alert': return AlertTriangle;
      case 'check': return CheckCircle;
      default: return Lightbulb;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-amber-600 bg-amber-100 border-amber-200';
      case 'low': return 'text-blue-600 bg-blue-100 border-blue-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-4 h-4 text-purple-600" />
        <h3 className="text-sm font-medium text-gray-900">Next Best Actions</h3>
      </div>

      {nextBestActions.length === 0 ? (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
          <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
          <p className="text-sm text-green-900 font-medium">All set!</p>
          <p className="text-xs text-green-700 mt-1">No urgent actions needed right now.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {nextBestActions.map((suggestion, index) => {
            const Icon = getIconComponent(suggestion.icon);
            const priorityClass = getPriorityColor(suggestion.priority);

            return (
              <div
                key={suggestion.id}
                className={`p-3 border rounded-lg ${priorityClass}`}
              >
                <div className="flex items-start gap-2 mb-2">
                  <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium">{index + 1}.</span>
                      <h4 className="text-xs font-medium truncate">{suggestion.title}</h4>
                    </div>
                    <p className="text-xs opacity-90 leading-relaxed">
                      {suggestion.description}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={() => onActionClick(suggestion.action)}
                  className="w-full text-xs h-7 flex items-center justify-center gap-1"
                >
                  {suggestion.actionLabel}
                  <ArrowRight className="w-3 h-3" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      {/* Tip */}
      <div className="mt-3 pt-3 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          💡 <strong>Tip:</strong> These suggestions are auto-generated based on project state.
          Taking action helps keep production on track.
        </p>
      </div>
    </Card>
  );
}
