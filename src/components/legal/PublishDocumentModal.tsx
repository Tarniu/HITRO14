import React from 'react';
<parameter name="file_text">import React from 'react';
import { AlertTriangle, Eye, FileText, Lock, X } from 'lucide-react';
import { PublishingConfirmation } from '../../types/contracts-legal-extended';
import { DocVisibility } from '../../types/legal';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PublishDocumentModalProps {
  publishData: PublishingConfirmation;
  onPublish: (settings: {
    visibility: DocVisibility;
    permissions: 'VIEW' | 'COMMENT' | 'SIGN_REQUIRED';
    checkedConfirmations: string[];
  }) => void;
  onCancel: () => void;
}

export function PublishDocumentModal({
  publishData,
  onPublish,
  onCancel
}: PublishDocumentModalProps) {
  const [selectedVisibility, setSelectedVisibility] = React.useState<DocVisibility>(
    publishData.visibilityOptions.find(v => v.recommended)?.value || 'CLIENT_VISIBLE'
  );
  const [selectedPermissions, setSelectedPermissions] = React.useState<'VIEW' | 'COMMENT' | 'SIGN_REQUIRED'>('VIEW');
  const [checkedConfirmations, setCheckedConfirmations] = React.useState<Set<string>>(new Set());

  const hasWarnings = publishData.warnings.length > 0;
  const allRequiredChecked = publishData.confirmationChecks
    .filter(c => c.required)
    .every(c => checkedConfirmations.has(c.id));
  
  const canPublish = allRequiredChecked;

  const handleCheckToggle = (checkId: string) => {
    const newChecked = new Set(checkedConfirmations);
    if (newChecked.has(checkId)) {
      newChecked.delete(checkId);
    } else {
      newChecked.add(checkId);
    }
    setCheckedConfirmations(newChecked);
  };

  const handlePublish = () => {
    onPublish({
      visibility: selectedVisibility,
      permissions: selectedPermissions,
      checkedConfirmations: Array.from(checkedConfirmations)
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <Card className="max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  Publish Document to Client?
                </h3>
                <p className="text-sm text-gray-600">
                  {publishData.documentTitle}
                </p>
                <Badge className="bg-gray-100 text-gray-700 text-xs mt-1">
                  {publishData.documentType.replace(/_/g, ' ')}
                </Badge>
              </div>
            </div>
            
            <button
              onClick={onCancel}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Warnings */}
          {hasWarnings && (
            <div className="mb-6 space-y-2">
              {publishData.warnings.map((warning, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-2 ${
                    warning.severity === 'WARNING'
                      ? 'bg-orange-50 border-orange-300'
                      : 'bg-blue-50 border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <AlertTriangle className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                      warning.severity === 'WARNING'
                        ? 'text-orange-600'
                        : 'text-blue-600'
                    }`} />
                    <div className="flex-1">
                      <p className={`text-sm font-medium mb-1 ${
                        warning.severity === 'WARNING'
                          ? 'text-orange-900'
                          : 'text-blue-900'
                      }`}>
                        {warning.type.replace(/_/g, ' ')}
                      </p>
                      <p className={`text-sm ${
                        warning.severity === 'WARNING'
                          ? 'text-orange-800'
                          : 'text-blue-800'
                      }`}>
                        {warning.message}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Consequences */}
          <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              What will happen:
            </h4>
            <ul className="space-y-2">
              {publishData.consequences.map((consequence, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>{consequence}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Visibility Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              Who can see this document?
            </label>
            <div className="space-y-2">
              {publishData.visibilityOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedVisibility(option.value)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    selectedVisibility === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedVisibility === option.value}
                      onChange={() => setSelectedVisibility(option.value)}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-gray-900">
                          {option.label}
                        </p>
                        {option.recommended && (
                          <Badge className="bg-green-600 text-white text-xs">
                            Recommended
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600">
                        {option.description}
                      </p>
                    </div>
                    {selectedVisibility === option.value && (
                      <Eye className="w-5 h-5 text-blue-600 flex-shrink-0" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Permissions Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-900 mb-3">
              What can they do?
            </label>
            <div className="space-y-2">
              {publishData.permissionsOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setSelectedPermissions(option.value)}
                  className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
                    selectedPermissions === option.value
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      checked={selectedPermissions === option.value}
                      onChange={() => setSelectedPermissions(option.value)}
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1">
                        {option.label}
                      </p>
                      <p className="text-xs text-gray-600">
                        {option.description}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Confirmation Checks */}
          {publishData.confirmationChecks.length > 0 && (
            <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="text-sm font-medium text-blue-900 mb-3">
                Please confirm:
              </h4>
              <div className="space-y-3">
                {publishData.confirmationChecks.map((check) => (
                  <div key={check.id} className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id={`check-${check.id}`}
                      checked={checkedConfirmations.has(check.id)}
                      onChange={() => handleCheckToggle(check.id)}
                      className="mt-0.5"
                    />
                    <label
                      htmlFor={`check-${check.id}`}
                      className="text-sm text-blue-900 cursor-pointer flex-1"
                    >
                      {check.label}
                      {check.required && (
                        <span className="text-red-600 ml-1">*</span>
                      )}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Important Note */}
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-900 mb-1">
                  Important:
                </p>
                <ul className="space-y-1 text-sm text-yellow-800">
                  <li>• Once published, clients can download and share this document</li>
                  <li>• Document version will be locked (edits create new version)</li>
                  <li>• Changes will be tracked and visible to all parties</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onCancel}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
            
            <Button
              onClick={handlePublish}
              disabled={!canPublish}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {canPublish ? 'Publish Now' : 'Complete Required Checks'}
            </Button>
          </div>

          {/* Help */}
          {!canPublish && (
            <p className="mt-3 text-xs text-gray-600 text-center">
              Please confirm all required items before publishing
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}
