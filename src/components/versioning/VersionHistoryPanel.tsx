import { History, Lock, CheckCircle, AlertCircle, FileText, GitCompare, Eye } from 'lucide-react';
import { VersionHistoryItem, VersionState } from '../../types/versioning';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface VersionHistoryPanelProps {
  versions: VersionHistoryItem[];
  currentVersionId: string;
  onViewVersion: (versionId: string) => void;
  onViewReleaseNotes: (versionId: string) => void;
  onCompareVersions?: (fromId: string, toId: string) => void;
}

export function VersionHistoryPanel({
  versions,
  currentVersionId,
  onViewVersion,
  onViewReleaseNotes,
  onCompareVersions
}: VersionHistoryPanelProps) {
  const getStateBadge = (state: VersionState) => {
    switch (state) {
      case 'APPROVED':
        return <Badge className="bg-green-600 text-white text-xs"><CheckCircle className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'LOCKED':
        return <Badge className="bg-gray-600 text-white text-xs"><Lock className="w-3 h-3 mr-1" />Locked</Badge>;
      case 'IN_REVIEW':
        return <Badge className="bg-blue-600 text-white text-xs">In Review</Badge>;
      case 'CHANGES_REQUESTED':
        return <Badge className="bg-orange-600 text-white text-xs">Changes Requested</Badge>;
      case 'SUPERSEDED':
        return <Badge className="bg-gray-400 text-white text-xs">Superseded</Badge>;
      case 'SUBMITTED':
        return <Badge className="bg-purple-600 text-white text-xs">Submitted</Badge>;
      default:
        return <Badge className="bg-gray-200 text-gray-800 text-xs">Draft</Badge>;
    }
  };

  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  return (
    <Card className="p-5">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <History className="w-5 h-5 text-gray-700" />
        <h3 className="text-sm font-medium text-gray-900">
          Version History ({versions.length})
        </h3>
      </div>

      {/* Versions list */}
      <div className="space-y-3">
        {sortedVersions.map((version, index) => {
          const isCurrent = version.versionId === currentVersionId;
          const isLatest = index === 0;
          const commentsProgress = version.commentsTotal > 0
            ? Math.round((version.commentsResolved / version.commentsTotal) * 100)
            : 0;

          return (
            <div
              key={version.versionId}
              className={`p-4 rounded-lg border-2 transition-all ${
                isCurrent 
                  ? 'border-blue-500 bg-blue-50' 
                  : version.isLocked
                  ? 'border-gray-300 bg-gray-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              {/* Header row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2 flex-1">
                  <h4 className="text-sm font-medium text-gray-900">
                    {version.versionLabel}
                  </h4>
                  {getStateBadge(version.state)}
                  {version.isCurrent && (
                    <Badge className="bg-blue-600 text-white text-xs">
                      Current
                    </Badge>
                  )}
                  {isLatest && !version.isCurrent && (
                    <Badge className="bg-purple-600 text-white text-xs">
                      Latest
                    </Badge>
                  )}
                  {version.isLocked && (
                    <Lock className="w-4 h-4 text-gray-500" />
                  )}
                </div>
                
                <div className="flex gap-1 flex-shrink-0">
                  {version.hasReleaseNotes && (
                    <Button
                      onClick={() => onViewReleaseNotes(version.versionId)}
                      variant="outline"
                      className="text-xs px-2 py-1"
                      title="View release notes"
                    >
                      <FileText className="w-3 h-3" />
                    </Button>
                  )}
                  
                  <Button
                    onClick={() => onViewVersion(version.versionId)}
                    variant="outline"
                    className="text-xs px-2 py-1"
                  >
                    <Eye className="w-3 h-3 mr-1" />
                    View
                  </Button>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3 mb-3">
                <div className="p-2 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Comments</p>
                  <p className="text-sm font-medium text-gray-900">
                    {version.commentsTotal}
                  </p>
                </div>
                
                <div className="p-2 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Resolved</p>
                  <p className="text-sm font-medium text-green-700">
                    {version.commentsResolved}
                  </p>
                </div>
                
                <div className="p-2 bg-white rounded border border-gray-200">
                  <p className="text-xs text-gray-600 mb-1">Rejected</p>
                  <p className="text-sm font-medium text-red-700">
                    {version.commentsRejected}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              {version.commentsTotal > 0 && (
                <div className="mb-3">
                  <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                    <span>Resolution Progress</span>
                    <span>{commentsProgress}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-green-500 rounded-full transition-all"
                      style={{ width: `${commentsProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Dates */}
              <div className="text-xs text-gray-600 space-y-1">
                <p>Created: {new Date(version.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}</p>
                
                {version.submittedAt && (
                  <p>Submitted: {new Date(version.submittedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                )}
                
                {version.approvedAt && (
                  <p className="text-green-700">
                    ✓ Approved: {new Date(version.approvedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                )}
                
                {version.lockedAt && (
                  <p className="text-gray-700">
                    🔒 Locked: {new Date(version.lockedAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                )}
              </div>

              {/* Compare action */}
              {onCompareVersions && index < sortedVersions.length - 1 && version.canCompare && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <Button
                    onClick={() => onCompareVersions(sortedVersions[index + 1].versionId, version.versionId)}
                    variant="outline"
                    className="w-full text-xs"
                  >
                    <GitCompare className="w-3 h-3 mr-1" />
                    Compare to V{sortedVersions[index + 1].versionNumber}
                  </Button>
                </div>
              )}

              {/* Locked notice */}
              {version.isLocked && !version.canComment && (
                <div className="mt-3 p-2 bg-gray-100 border border-gray-300 rounded">
                  <p className="text-xs text-gray-700">
                    🔒 This version is locked and cannot be edited or commented on
                  </p>
                </div>
              )}

              {/* Superseded notice */}
              {version.state === 'SUPERSEDED' && (
                <div className="mt-3 p-2 bg-yellow-50 border border-yellow-200 rounded">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-yellow-800">
                      This version has been replaced by a newer version
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {versions.length === 0 && (
        <div className="text-center py-8">
          <History className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-sm text-gray-600">
            No versions yet
          </p>
        </div>
      )}
    </Card>
  );
}
