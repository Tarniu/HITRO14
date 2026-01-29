/**
 * ApprovalModal
 * Modal for handling approval/rejection with notes
 */

import { useState } from 'react';
import { 
  Shield, 
  Check, 
  X, 
  AlertTriangle,
  Camera,
  FileText,
  Loader2
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import type { ApprovalRequest } from '../../types/sop-brain';

interface ApprovalModalProps {
  approval: ApprovalRequest;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (notes?: string) => void;
  onReject: (reason: string) => void;
  isLoading?: boolean;
}

export function ApprovalModal({
  approval,
  isOpen,
  onClose,
  onApprove,
  onReject,
  isLoading = false,
}: ApprovalModalProps) {
  const [mode, setMode] = useState<'view' | 'approve' | 'reject'>('view');
  const [notes, setNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  if (!isOpen) return null;

  const handleApprove = () => {
    onApprove(notes || undefined);
    setNotes('');
    setMode('view');
  };

  const handleReject = () => {
    if (rejectReason) {
      onReject(rejectReason);
      setRejectReason('');
      setMode('view');
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('pl-PL', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const priorityConfig = {
    low: { color: 'text-gray-600', bgColor: 'bg-gray-100', label: 'Niski' },
    medium: { color: 'text-yellow-600', bgColor: 'bg-yellow-100', label: 'Średni' },
    high: { color: 'text-orange-600', bgColor: 'bg-orange-100', label: 'Wysoki' },
    urgent: { color: 'text-red-600', bgColor: 'bg-red-100', label: 'Pilny' },
  };

  const priority = priorityConfig[approval.priority];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-lg w-full mx-4 max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
              <Shield className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Prośba o akceptację</h2>
              <span className={cn(
                'text-xs font-medium px-2 py-0.5 rounded-full',
                priority.bgColor,
                priority.color
              )}>
                Priorytet: {priority.label}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Title & description */}
          <h3 className="text-lg font-medium text-gray-900 mb-2">{approval.title}</h3>
          <p className="text-gray-600 mb-4">{approval.description}</p>

          {/* Meta */}
          <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-6">
            {approval.projectName && (
              <span>Projekt: <strong>{approval.projectName}</strong></span>
            )}
            <span>Zgłoszone: {formatDate(approval.requestedAt)}</span>
            {approval.dueBy && (
              <span className="text-red-600">
                <AlertTriangle className="h-4 w-4 inline mr-1" />
                Termin: {formatDate(approval.dueBy)}
              </span>
            )}
          </div>

          {/* Requester */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg mb-6">
            <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">
                {approval.requestedByName.charAt(0)}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{approval.requestedByName}</p>
              <p className="text-xs text-gray-500">Zgłosił prośbę</p>
            </div>
          </div>

          {/* Evidence */}
          {approval.evidence && approval.evidence.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Załączniki</h4>
              <div className="grid grid-cols-2 gap-3">
                {approval.evidence.map((item, index) => (
                  <a
                    key={index}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    {item.type === 'image' ? (
                      <Camera className="h-4 w-4 text-gray-500" />
                    ) : (
                      <FileText className="h-4 w-4 text-gray-500" />
                    )}
                    <span className="text-sm text-gray-700 truncate">
                      {item.type === 'image' ? 'Zdjęcie' : 
                       item.type === 'video' ? 'Wideo' :
                       item.type === 'audio' ? 'Audio' : 'Dokument'} {index + 1}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Approve form */}
          {mode === 'approve' && (
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-900 mb-3">Zatwierdź prośbę</h4>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Opcjonalne uwagi..."
                className="w-full px-3 py-2 border border-green-200 rounded-lg text-sm resize-none bg-white"
                rows={3}
              />
            </div>
          )}

          {/* Reject form */}
          {mode === 'reject' && (
            <div className="p-4 bg-red-50 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-900 mb-3">Odrzuć prośbę</h4>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Podaj powód odrzucenia (wymagane)..."
                className="w-full px-3 py-2 border border-red-200 rounded-lg text-sm resize-none bg-white"
                rows={3}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 p-6">
          {mode === 'view' && (
            <div className="flex gap-3">
              <Button
                className="flex-1"
                onClick={() => setMode('approve')}
                disabled={isLoading}
              >
                <Check className="h-4 w-4 mr-2" />
                Zatwierdź
              </Button>
              <Button
                variant="outline"
                className="flex-1 text-red-600 border-red-200 hover:bg-red-50"
                onClick={() => setMode('reject')}
                disabled={isLoading}
              >
                <X className="h-4 w-4 mr-2" />
                Odrzuć
              </Button>
            </div>
          )}

          {mode === 'approve' && (
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-green-600 hover:bg-green-700"
                onClick={handleApprove}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Check className="h-4 w-4 mr-2" />
                )}
                Potwierdź zatwierdzenie
              </Button>
              <Button
                variant="outline"
                onClick={() => setMode('view')}
                disabled={isLoading}
              >
                Anuluj
              </Button>
            </div>
          )}

          {mode === 'reject' && (
            <div className="flex gap-3">
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700"
                onClick={handleReject}
                disabled={!rejectReason || isLoading}
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <X className="h-4 w-4 mr-2" />
                )}
                Potwierdź odrzucenie
              </Button>
              <Button
                variant="outline"
                onClick={() => setMode('view')}
                disabled={isLoading}
              >
                Anuluj
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ApprovalModal;
