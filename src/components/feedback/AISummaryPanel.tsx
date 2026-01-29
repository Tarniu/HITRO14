import React from 'react';
import { Sparkles, AlertTriangle, CheckCircle, TrendingUp, MessageSquare } from 'lucide-react';
import { AIFeedbackSummary } from '../../types/feedback';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface AISummaryPanelProps {
  summary: AIFeedbackSummary;
  onViewComment?: (commentId: string) => void;
  onCreateChangeOrder?: () => void;
}

export function AISummaryPanel({
  summary,
  onViewComment,
  onCreateChangeOrder
}: AISummaryPanelProps) {
  const [isExpanded, setIsExpanded] = React.useState(false);

  const getSentimentIcon = (sentiment: AIFeedbackSummary['overallSentiment']) => {
    switch (sentiment) {
      case 'POSITIVE':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'NEGATIVE':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default:
        return <MessageSquare className="w-5 h-5 text-blue-600" />;
    }
  };

  const getSentimentLabel = (sentiment: AIFeedbackSummary['overallSentiment']) => {
    switch (sentiment) {
      case 'POSITIVE':
        return 'Positive Feedback';
      case 'NEGATIVE':
        return 'Concerns Raised';
      default:
        return 'Mixed Feedback';
    }
  };

  const hasScopeChanges = summary.scopeChanges.length > 0;
  const hasConflicts = summary.conflicts.length > 0;

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-purple-600" />
          </div>
          <h3 className="text-sm font-medium text-gray-900">AI Summary</h3>
          <Badge className="bg-purple-100 text-purple-800 text-xs">
            Auto-Generated
          </Badge>
        </div>
        
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          variant="outline"
          className="text-xs px-3 py-1"
        >
          {isExpanded ? 'Collapse' : 'Expand'}
        </Button>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700 mb-1">Must Change</p>
          <p className="text-2xl font-medium text-red-900">{summary.mustChanges.length}</p>
        </div>
        <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
          <p className="text-xs text-orange-700 mb-1">Should Change</p>
          <p className="text-2xl font-medium text-orange-900">{summary.shouldChanges.length}</p>
        </div>
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs text-blue-700 mb-1">Nice-to-Have</p>
          <p className="text-2xl font-medium text-blue-900">{summary.niceToHave.length}</p>
        </div>
      </div>

      {/* Sentiment */}
      <div className={`mb-4 p-3 rounded-lg border ${
        summary.overallSentiment === 'POSITIVE' ? 'bg-green-50 border-green-200' :
        summary.overallSentiment === 'NEGATIVE' ? 'bg-red-50 border-red-200' :
        'bg-blue-50 border-blue-200'
      }`}>
        <div className="flex items-center gap-2">
          {getSentimentIcon(summary.overallSentiment)}
          <div className="flex-1">
            <p className={`text-sm font-medium ${
              summary.overallSentiment === 'POSITIVE' ? 'text-green-900' :
              summary.overallSentiment === 'NEGATIVE' ? 'text-red-900' :
              'text-blue-900'
            }`}>
              {getSentimentLabel(summary.overallSentiment)}
            </p>
            {summary.readyToApprove ? (
              <p className="text-xs text-green-800 mt-1">
                ✓ No critical blockers — ready to approve
              </p>
            ) : (
              <p className="text-xs text-orange-800 mt-1">
                Some changes recommended before approval
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className="space-y-4">
          {/* Must changes */}
          {summary.mustChanges.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-red-900 mb-2">
                🚨 Critical Changes ({summary.mustChanges.length})
              </h4>
              <div className="space-y-2">
                {summary.mustChanges.map((change, index) => (
                  <div key={index} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm text-red-900 flex-1">
                        {change.description}
                      </p>
                      {change.timecode !== undefined && (
                        <Badge className="bg-red-100 text-red-800 text-xs flex-shrink-0">
                          {Math.floor(change.timecode / 60)}:{String(change.timecode % 60).padStart(2, '0')}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-gray-100 text-gray-800 text-xs">
                        {change.category}
                      </Badge>
                      {change.mentionedBy > 1 && (
                        <span className="text-xs text-red-700">
                          {change.mentionedBy} reviewers mentioned this
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Should changes */}
          {summary.shouldChanges.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-orange-900 mb-2">
                ⚠️ Recommended Changes ({summary.shouldChanges.length})
              </h4>
              <div className="space-y-2">
                {summary.shouldChanges.slice(0, 3).map((change, index) => (
                  <div key={index} className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <p className="text-sm text-orange-900 mb-1">
                      {change.description}
                    </p>
                    <Badge className="bg-gray-100 text-gray-800 text-xs">
                      {change.category}
                    </Badge>
                  </div>
                ))}
                {summary.shouldChanges.length > 3 && (
                  <p className="text-xs text-gray-600">
                    +{summary.shouldChanges.length - 3} more
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Conflicts */}
          {hasConflicts && (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-yellow-700 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-yellow-900 mb-1">
                    Conflicting Feedback Detected
                  </h4>
                  <p className="text-xs text-yellow-800">
                    {summary.conflicts.length} {summary.conflicts.length > 1 ? 'conflicts' : 'conflict'} found — PM decision needed
                  </p>
                </div>
              </div>
              <div className="space-y-2">
                {summary.conflicts.map((conflict, index) => (
                  <div key={index} className="p-3 bg-white border border-yellow-200 rounded-lg">
                    <p className="text-sm text-gray-900 mb-2">
                      {conflict.conflict}
                    </p>
                    <p className="text-xs text-gray-700 mb-2">
                      <strong>Recommendation:</strong> {conflict.recommendation}
                    </p>
                    <p className="text-xs text-gray-600">
                      Between: {conflict.stakeholders.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Scope changes */}
          {hasScopeChanges && (
            <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
              <div className="flex items-start gap-2 mb-3">
                <TrendingUp className="w-5 h-5 text-purple-700 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h4 className="text-sm font-medium text-purple-900 mb-1">
                    Scope Changes Detected
                  </h4>
                  <p className="text-xs text-purple-800 mb-3">
                    Feedback suggests changes beyond original scope
                  </p>
                  
                  <div className="space-y-2 mb-3">
                    {summary.scopeChanges.map((change, index) => (
                      <div key={index} className="p-3 bg-white border border-purple-200 rounded-lg">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <p className="text-sm text-gray-900 flex-1">
                            {change.description}
                          </p>
                          <Badge className={`text-xs flex-shrink-0 ${
                            change.estimatedImpact.complexity === 'HIGH' ? 'bg-red-100 text-red-800' :
                            change.estimatedImpact.complexity === 'MEDIUM' ? 'bg-orange-100 text-orange-800' :
                            'bg-green-100 text-green-800'
                          }`}>
                            {change.estimatedImpact.complexity}
                          </Badge>
                        </div>
                        {change.estimatedImpact.days && (
                          <p className="text-xs text-gray-600">
                            +{change.estimatedImpact.days} days
                            {change.estimatedImpact.cost && ` • +${change.estimatedImpact.cost} PLN`}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  {onCreateChangeOrder && (
                    <Button
                      onClick={onCreateChangeOrder}
                      className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm"
                    >
                      <TrendingUp className="w-4 h-4 mr-2" />
                      Create Change Order
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {summary.recommendations.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-900 mb-2">
                Recommended Actions
              </h4>
              <div className="space-y-2">
                {summary.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${
                      rec.priority === 'CRITICAL' ? 'bg-red-50 border-red-200' :
                      rec.priority === 'HIGH' ? 'bg-orange-50 border-orange-200' :
                      'bg-blue-50 border-blue-200'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <Badge className={`text-xs ${
                        rec.priority === 'CRITICAL' ? 'bg-red-600 text-white' :
                        rec.priority === 'HIGH' ? 'bg-orange-600 text-white' :
                        'bg-blue-600 text-white'
                      }`}>
                        {rec.priority}
                      </Badge>
                      <p className="text-sm text-gray-900 flex-1">
                        {rec.action}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <p className="text-xs text-gray-600">
          Generated {new Date(summary.generatedAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>
    </Card>
  );
}
