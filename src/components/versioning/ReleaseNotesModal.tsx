import React from 'react';
import { FileText, Sparkles, CheckCircle, AlertTriangle, X } from 'lucide-react';
import { ReleaseNoteEntry } from '../../types/versioning';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface ReleaseNotesModalProps {
  releaseNote: ReleaseNoteEntry;
  onClose: () => void;
  onApprove?: () => void;
  onRequestChanges?: () => void;
  viewMode: 'client' | 'admin';
}

export function ReleaseNotesModal({
  releaseNote,
  onClose,
  onApprove,
  onRequestChanges,
  viewMode
}: ReleaseNotesModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  {releaseNote.versionLabel} — Release Notes
                </h3>
                <div className="flex items-center gap-2">
                  {releaseNote.aiGenerated && (
                    <Badge className="bg-purple-100 text-purple-800 text-xs">
                      <Sparkles className="w-3 h-3 mr-1" />
                      AI-Generated
                    </Badge>
                  )}
                  {releaseNote.manuallyEdited && (
                    <Badge className="bg-blue-100 text-blue-800 text-xs">
                      Manually Edited
                    </Badge>
                  )}
                  {viewMode === 'admin' && (
                    <Badge className={`text-xs ${
                      releaseNote.clientFacing 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {releaseNote.clientFacing ? 'Client-Facing' : 'Internal'}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Highlights */}
          {releaseNote.highlights && releaseNote.highlights.length > 0 && (
            <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-start gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
                <h4 className="text-sm font-medium text-green-900">
                  Key Improvements
                </h4>
              </div>
              <ul className="space-y-2">
                {releaseNote.highlights.map((highlight, index) => (
                  <li key={index} className="text-sm text-green-800 flex items-start gap-2">
                    <span className="text-green-600 mt-0.5">✓</span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Changes */}
          {releaseNote.summaryBullets.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                What's Changed
              </h4>
              <ul className="space-y-3">
                {releaseNote.summaryBullets.map((bullet, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-medium text-blue-700">
                        {index + 1}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 flex-1">
                      {bullet}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Breaking Changes */}
          {releaseNote.breakingChanges && releaseNote.breakingChanges.length > 0 && (
            <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-start gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
                <h4 className="text-sm font-medium text-orange-900">
                  Notable Changes
                </h4>
              </div>
              <ul className="space-y-2">
                {releaseNote.breakingChanges.map((change, index) => (
                  <li key={index} className="text-sm text-orange-800 flex items-start gap-2">
                    <span className="text-orange-600 mt-0.5">•</span>
                    <span>{change}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Open Items */}
          {releaseNote.openItems && releaseNote.openItems.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Not Included in This Version
              </h4>
              <ul className="space-y-2">
                {releaseNote.openItems.map((item, index) => (
                  <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                    <span className="text-gray-500 mt-0.5">○</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Client Action */}
          {releaseNote.clientAction && (
            <div className={`mb-6 p-4 rounded-lg border-2 ${
              releaseNote.clientAction.urgent 
                ? 'bg-orange-50 border-orange-300' 
                : 'bg-blue-50 border-blue-300'
            }`}>
              <h4 className={`text-sm font-medium mb-2 ${
                releaseNote.clientAction.urgent ? 'text-orange-900' : 'text-blue-900'
              }`}>
                {releaseNote.clientAction.urgent ? '🔥 ' : '👉 '}
                {releaseNote.clientAction.title}
              </h4>
              <p className={`text-sm mb-3 ${
                releaseNote.clientAction.urgent ? 'text-orange-800' : 'text-blue-800'
              }`}>
                {releaseNote.clientAction.description}
              </p>
            </div>
          )}

          {/* Attachments */}
          {releaseNote.attachments && releaseNote.attachments.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-900 mb-3">
                Attachments ({releaseNote.attachments.length})
              </h4>
              <div className="space-y-2">
                {releaseNote.attachments.map((attachment, index) => (
                  <a
                    key={index}
                    href={attachment.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <FileText className="w-5 h-5 text-gray-500" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {attachment.filename}
                      </p>
                      <p className="text-xs text-gray-600">
                        {attachment.type} • {(attachment.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            {onRequestChanges && (
              <Button
                onClick={onRequestChanges}
                variant="outline"
                className="flex-1"
              >
                Request Changes
              </Button>
            )}
            
            {onApprove && releaseNote.clientAction && (
              <Button
                onClick={onApprove}
                className={`flex-1 text-white ${
                  releaseNote.clientAction.urgent 
                    ? 'bg-orange-600 hover:bg-orange-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {releaseNote.clientAction.ctaLabel}
              </Button>
            )}
            
            {!onApprove && !onRequestChanges && (
              <Button
                onClick={onClose}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Close
              </Button>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-xs text-gray-600">
              Created {new Date(releaseNote.createdAt).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
              {viewMode === 'admin' && (
                <span> by {releaseNote.createdBy === 'AI' ? 'AI' : releaseNote.createdBy}</span>
              )}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
