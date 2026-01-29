import { AlertTriangle, Eye, CheckCircle } from 'lucide-react';
import { PublishConfirmation } from '../../types/legal';
import { Card } from '../ui/card';
import { Button } from '../ui/button';

interface PublishConfirmModalProps {
  confirmation: PublishConfirmation;
  onConfirm: (markAsFinal: boolean, notifyRecipients: boolean, message?: string) => void;
  onCancel: () => void;
}

export function PublishConfirmModal({
  confirmation,
  onConfirm,
  onCancel
}: PublishConfirmModalProps) {
  const [markAsFinal, setMarkAsFinal] = React.useState(false);
  const [notifyRecipients, setNotifyRecipients] = React.useState(true);
  const [message, setMessage] = React.useState('');

  const getVisibilityLabel = (visibility: string) => {
    switch (visibility) {
      case 'CLIENT_VISIBLE':
        return 'Client';
      case 'TALENT_VISIBLE':
        return 'Talent';
      case 'PUBLIC':
        return 'All Parties';
      default:
        return 'Private';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-gray-900 mb-1">
                Publish Document to {getVisibilityLabel(confirmation.newVisibility)}?
              </h3>
              <p className="text-sm text-gray-600">
                {confirmation.docTitle}
              </p>
            </div>
          </div>

          {/* What will happen */}
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900 mb-3">
              <strong>What will happen:</strong>
            </p>
            <p className="text-sm text-blue-800 mb-3">
              The document will become visible in {getVisibilityLabel(confirmation.newVisibility)}'s panel and can be downloaded.
            </p>
          </div>

          {/* Consequences */}
          {confirmation.consequences.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-medium text-gray-900 mb-2">Please note:</p>
              <ul className="space-y-2">
                {confirmation.consequences.map((consequence, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                    <AlertTriangle className="w-4 h-4 text-orange-600 mt-0.5 flex-shrink-0" />
                    <span>{consequence}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Options */}
          <div className="mb-6 space-y-3">
            {/* Mark as final */}
            <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={markAsFinal}
                onChange={(e) => setMarkAsFinal(e.target.checked)}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Mark as Final Version</p>
                <p className="text-xs text-gray-600 mt-1">
                  Indicates this is the final, approved version (recommended before publishing)
                </p>
              </div>
            </label>

            {/* Notify recipients */}
            <label className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
              <input
                type="checkbox"
                checked={notifyRecipients}
                onChange={(e) => setNotifyRecipients(e.target.checked)}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Send Notification</p>
                <p className="text-xs text-gray-600 mt-1">
                  Notify recipients that a new document is available
                </p>
              </div>
            </label>
          </div>

          {/* Optional message */}
          {notifyRecipients && (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Message to Recipients (Optional)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Add a brief note about this document..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
              />
            </div>
          )}

          {/* Best practice tip */}
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-green-900 mb-1">Best Practice:</p>
                <p className="text-xs text-green-800">
                  Review the document one final time before publishing. Once published, 
                  it becomes part of the project's permanent record.
                </p>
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
              onClick={() => onConfirm(markAsFinal, notifyRecipients, message)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Eye className="w-4 h-4 mr-2" />
              Publish Document
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Add React import for useState
import React from 'react';
