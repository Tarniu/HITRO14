import { User, CheckCircle, Clock, XCircle, AlertTriangle, Send, Bot } from 'lucide-react';
import { PersonLikeness } from '../../types/rights-vault';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface LikenessCardProps {
  likeness: PersonLikeness;
  viewMode: 'client' | 'admin';
  onRequestConsent?: () => void;
  onViewDetails?: () => void;
}

export function LikenessCard({
  likeness,
  viewMode,
  onRequestConsent,
  onViewDetails
}: LikenessCardProps) {
  const getStatusBadge = (status: PersonLikeness['releaseStatus']) => {
    switch (status) {
      case 'SIGNED':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Signed</Badge>;
      case 'PENDING_SIGNATURE':
        return <Badge className="bg-orange-100 text-orange-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'MISSING':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" />Missing</Badge>;
      case 'EXPIRED':
        return <Badge className="bg-gray-100 text-gray-800">Expired</Badge>;
      case 'RESTRICTED':
        return <Badge className="bg-yellow-100 text-yellow-800"><AlertTriangle className="w-3 h-3 mr-1" />Restricted</Badge>;
    }
  };

  const getRoleLabel = (role: PersonLikeness['roleInProject']) => {
    return role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getLikenessTypeLabels = (types: PersonLikeness['likenessTypes']) => {
    return types.map(t => 
      t.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
    ).join(', ');
  };

  const hasRestrictions = Object.values(likeness.restrictions).some(r => r === true);
  const needsAction = likeness.releaseStatus === 'MISSING' || likeness.releaseStatus === 'PENDING_SIGNATURE';

  return (
    <Card className={`p-5 ${needsAction ? 'border-2 border-orange-300 bg-orange-50' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
            likeness.aiGenerated ? 'bg-purple-100' : 'bg-blue-100'
          }`}>
            {likeness.aiGenerated ? (
              <Bot className={`w-5 h-5 ${likeness.aiGenerated ? 'text-purple-600' : 'text-blue-600'}`} />
            ) : (
              <User className={`w-5 h-5 text-blue-600`} />
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900 mb-1">
              {likeness.personName}
            </h4>
            <p className="text-xs text-gray-600">
              {getRoleLabel(likeness.roleInProject)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {getStatusBadge(likeness.releaseStatus)}
          {likeness.aiGenerated && (
            <Badge className="bg-purple-100 text-purple-800 text-xs">AI</Badge>
          )}
        </div>
      </div>

      {/* Likeness types */}
      <div className="mb-3 p-3 bg-white rounded-lg border border-gray-200">
        <p className="text-xs text-gray-600 mb-1">Usage:</p>
        <p className="text-sm text-gray-900">{getLikenessTypeLabels(likeness.likenessTypes)}</p>
      </div>

      {/* Usage scope (admin only) */}
      {viewMode === 'admin' && (
        <div className="mb-3 p-3 bg-gray-50 rounded-lg">
          <p className="text-xs font-medium text-gray-900 mb-2">Publishing Scope:</p>
          <div className="flex flex-wrap gap-1">
            {likeness.usageRights.usageType.organic && (
              <Badge className="bg-blue-100 text-blue-800 text-xs">Organic</Badge>
            )}
            {likeness.usageRights.usageType.paidAds && (
              <Badge className="bg-green-100 text-green-800 text-xs">Paid Ads</Badge>
            )}
            {likeness.usageRights.usageType.sponsorship && (
              <Badge className="bg-purple-100 text-purple-800 text-xs">Sponsorship</Badge>
            )}
            {likeness.usageRights.usageType.broadcast && (
              <Badge className="bg-orange-100 text-orange-800 text-xs">Broadcast</Badge>
            )}
          </div>
        </div>
      )}

      {/* Restrictions */}
      {hasRestrictions && viewMode === 'admin' && (
        <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-xs font-medium text-yellow-900 mb-2">Restrictions:</p>
          <div className="flex flex-wrap gap-1">
            {likeness.restrictions.noPolitical && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">No Political</Badge>
            )}
            {likeness.restrictions.noAlcohol && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">No Alcohol</Badge>
            )}
            {likeness.restrictions.noAIVoiceCloning && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">No AI Cloning</Badge>
            )}
            {likeness.restrictions.noPaidAds && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">No Paid Ads</Badge>
            )}
          </div>
        </div>
      )}

      {/* AI usage alert */}
      {likeness.aiGenerated && !likeness.explicitAIConsent && (
        <div className="mb-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-xs font-medium text-purple-900">AI-Generated Likeness</p>
              <p className="text-xs text-purple-800 mt-1">
                Explicit consent required for AI usage
                {likeness.aiModelUsed && ` (${likeness.aiModelUsed})`}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Licensing fee status (admin only) */}
      {viewMode === 'admin' && likeness.licensingFeeId && (
        <div className="mb-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between">
            <p className="text-xs text-blue-900">
              Licensing Fee:
            </p>
            <Badge className={likeness.licensingFeePaid ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}>
              {likeness.licensingFeePaid ? 'Paid' : 'Pending Payment'}
            </Badge>
          </div>
        </div>
      )}

      {/* Missing consent alert */}
      {needsAction && (
        <div className="mb-3 p-3 bg-orange-100 border border-orange-300 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-700 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-orange-900">
                {likeness.releaseStatus === 'MISSING' ? 'Consent Required' : 'Awaiting Signature'}
              </p>
              <p className="text-xs text-orange-800 mt-1">
                {viewMode === 'client' 
                  ? 'Legal consent needed to use this person in your content'
                  : `Release form ${likeness.releaseStatus === 'MISSING' ? 'not sent' : 'pending signature'}`
                }
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {viewMode === 'admin' && onRequestConsent && likeness.releaseStatus === 'MISSING' && (
          <Button
            onClick={onRequestConsent}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-sm"
          >
            <Send className="w-4 h-4 mr-2" />
            Send Release
          </Button>
        )}

        {onViewDetails && (
          <Button
            onClick={onViewDetails}
            variant="outline"
            className="flex-1 text-sm"
          >
            View Details
          </Button>
        )}
      </div>

      {/* Gating info (admin only) */}
      {viewMode === 'admin' && (likeness.blocksPublishingIfMissing || likeness.blocksShootIfMissing) && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-gray-600">
            {likeness.blocksShootIfMissing && '🔒 Blocks shoot'}
            {likeness.blocksShootIfMissing && likeness.blocksPublishingIfMissing && ' • '}
            {likeness.blocksPublishingIfMissing && '🔒 Blocks publishing'}
          </p>
        </div>
      )}
    </Card>
  );
}
