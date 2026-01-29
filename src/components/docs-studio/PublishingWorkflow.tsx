/**
 * Publishing Workflow - Status management for articles
 * draft → review → published (with rollback options)
 */

import { useState } from 'react';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  Archive,
  ArrowRight,
  AlertCircle,
  User,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { Article, ArticleStatus } from '../../types/documentation';

interface PublishingWorkflowProps {
  article: Article;
  currentUser: string; // admin ID
  onStatusChange: (newStatus: ArticleStatus, comment?: string) => void;
}

export function PublishingWorkflow({ article, currentUser, onStatusChange }: PublishingWorkflowProps) {
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState<ArticleStatus | null>(null);
  const [comment, setComment] = useState('');

  const handleStatusChange = (newStatus: ArticleStatus, requiresComment: boolean = false) => {
    if (requiresComment) {
      setTargetStatus(newStatus);
      setShowCommentModal(true);
    } else {
      onStatusChange(newStatus);
    }
  };

  const confirmStatusChange = () => {
    if (targetStatus) {
      onStatusChange(targetStatus, comment);
      setShowCommentModal(false);
      setComment('');
      setTargetStatus(null);
    }
  };

  const getStatusConfig = (status: ArticleStatus) => {
    switch (status) {
      case 'draft':
        return {
          icon: FileText,
          color: 'gray',
          label: 'Draft',
          description: 'Work in progress, not visible to anyone'
        };
      case 'review':
        return {
          icon: Clock,
          color: 'yellow',
          label: 'In Review',
          description: 'Ready for review by senior admin'
        };
      case 'published':
        return {
          icon: CheckCircle,
          color: 'green',
          label: 'Published',
          description: 'Live and visible to users'
        };
      case 'archived':
        return {
          icon: Archive,
          color: 'gray',
          label: 'Archived',
          description: 'Removed from help center'
        };
    }
  };

  const currentConfig = getStatusConfig(article.status);
  const CurrentIcon = currentConfig.icon;

  // Determine available transitions
  const availableTransitions: Array<{
    status: ArticleStatus;
    label: string;
    requiresComment: boolean;
    color: string;
  }> = [];

  if (article.status === 'draft') {
    availableTransitions.push({
      status: 'review',
      label: 'Submit for Review',
      requiresComment: false,
      color: 'blue'
    });
    availableTransitions.push({
      status: 'published',
      label: 'Publish Directly',
      requiresComment: true,
      color: 'green'
    });
  }

  if (article.status === 'review') {
    availableTransitions.push({
      status: 'published',
      label: 'Approve & Publish',
      requiresComment: false,
      color: 'green'
    });
    availableTransitions.push({
      status: 'draft',
      label: 'Send Back to Draft',
      requiresComment: true,
      color: 'orange'
    });
  }

  if (article.status === 'published') {
    availableTransitions.push({
      status: 'draft',
      label: 'Unpublish to Draft',
      requiresComment: true,
      color: 'orange'
    });
    availableTransitions.push({
      status: 'archived',
      label: 'Archive',
      requiresComment: true,
      color: 'gray'
    });
  }

  if (article.status === 'archived') {
    availableTransitions.push({
      status: 'draft',
      label: 'Restore to Draft',
      requiresComment: false,
      color: 'blue'
    });
  }

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <div className={`bg-${currentConfig.color}-50 border-2 border-${currentConfig.color}-200 rounded-xl p-6`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 bg-${currentConfig.color}-600 rounded-full flex items-center justify-center flex-shrink-0`}>
            <CurrentIcon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h3 className={`text-xl text-${currentConfig.color}-900 font-bold`}>
                {currentConfig.label}
              </h3>
              {article.status === 'published' && article.publishedAt && (
                <span className="text-sm text-green-700">
                  Published {new Date(article.publishedAt).toLocaleDateString()}
                </span>
              )}
            </div>
            <p className={`text-sm text-${currentConfig.color}-700`}>
              {currentConfig.description}
            </p>

            {/* Metadata */}
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>Created: {new Date(article.createdAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <Calendar className="w-4 h-4 text-gray-500" />
                <span>Updated: {new Date(article.updatedAt).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <User className="w-4 h-4 text-gray-500" />
                <span>Author: {article.author}</span>
              </div>
              {article.reviewedBy && (
                <div className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Reviewed by: {article.reviewedBy}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Available Transitions */}
      {availableTransitions.length > 0 && (
        <div>
          <h4 className="text-sm text-gray-700 font-medium mb-3">Available Actions:</h4>
          <div className="grid md:grid-cols-2 gap-3">
            {availableTransitions.map((transition) => {
              const config = getStatusConfig(transition.status);
              const Icon = config.icon;
              
              return (
                <button
                  key={transition.status}
                  onClick={() => handleStatusChange(transition.status, transition.requiresComment)}
                  className={`flex items-center gap-4 p-4 border-2 border-${transition.color}-200 rounded-lg hover:bg-${transition.color}-50 transition-colors text-left`}
                >
                  <div className={`w-10 h-10 bg-${transition.color}-100 rounded-full flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 text-${transition.color}-600`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium text-${transition.color}-900 mb-0.5`}>
                      {transition.label}
                    </p>
                    {transition.requiresComment && (
                      <p className="text-xs text-gray-500 flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" />
                        Requires comment
                      </p>
                    )}
                  </div>
                  <ArrowRight className={`w-5 h-5 text-${transition.color}-600`} />
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Warnings */}
      {article.status === 'draft' && article.hasSensitiveContent && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-900 font-medium mb-1">
              Contains sensitive content
            </p>
            <p className="text-xs text-yellow-700">
              This article has {article.sensitiveTopics.length} sensitive topic{article.sensitiveTopics.length > 1 ? 's' : ''}.
              Make sure redaction is properly configured before publishing.
            </p>
          </div>
        </div>
      )}

      {article.status === 'published' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-blue-900 font-medium mb-2">
                Article is live
              </p>
              <div className="grid grid-cols-3 gap-4 text-xs text-blue-700">
                <div>
                  <p className="text-blue-500 mb-1">Views</p>
                  <p className="text-lg font-bold text-blue-900">{article.viewCount}</p>
                </div>
                <div>
                  <p className="text-blue-500 mb-1">Helpful votes</p>
                  <p className="text-lg font-bold text-green-900">{article.helpfulVotes}</p>
                </div>
                <div>
                  <p className="text-blue-500 mb-1">Unhelpful votes</p>
                  <p className="text-lg font-bold text-red-900">{article.unhelpfulVotes}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comment Modal */}
      {showCommentModal && targetStatus && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h3 className="text-lg text-gray-900 font-medium mb-4">
              Add Comment (Required)
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for changing status to <strong>{getStatusConfig(targetStatus).label}</strong>
            </p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
              rows={4}
              placeholder="Enter your comment..."
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowCommentModal(false);
                  setComment('');
                  setTargetStatus(null);
                }}
                className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmStatusChange}
                disabled={!comment.trim()}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
