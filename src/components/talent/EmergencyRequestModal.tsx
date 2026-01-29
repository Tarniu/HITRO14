import { useState } from 'react';
import { X, AlertTriangle, Phone, Mail, User } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';

type EmergencyRequestModalProps = {
  consultation: ConsultationStatus & { brandId: string; brandName: string };
  onSubmit: (reason: string) => void;
  onCancel: () => void;
};

export function EmergencyRequestModal({
  consultation,
  onSubmit,
  onCancel
}: EmergencyRequestModalProps) {
  const [reason, setReason] = useState('');

  const canSubmit = reason.trim().length > 10;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full">
        {/* Header */}
        <div className="bg-red-50 border-b border-red-200 px-6 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-xl text-gray-900">Emergency Request</h2>
              <p className="text-sm text-red-700 mt-0.5">
                PM zostanie powiadomiony natychmiast
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-red-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Consultation Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 mb-2">{consultation.brandName}</h3>
            <p className="text-sm text-gray-600">
              {consultation.scheduledDate} • {consultation.scheduledTime}
            </p>
          </div>

          {/* Reason Input */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Opisz krótko sytuację (min. 10 znaków)
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="np. Wypadek samochodowy w drodze na konsultację"
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              {reason.length} / min. 10 znaków
            </p>
          </div>

          {/* Warning */}
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-gray-900 mb-1">Co się stanie?</p>
                <ul className="text-gray-700 space-y-1 list-disc list-inside">
                  <li>PM dostanie natychmiastowy alert (SMS + Email)</li>
                  <li>PM skontaktuje się z Tobą w ciągu 5 minut</li>
                  <li>PM zdecyduje o dalszych krokach (reschedule / backup)</li>
                  <li>Payout zależy od decyzji PM (zazwyczaj 50%)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* PM Contact */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            {consultation.productionManagerName ? (
              // Full PM card with details
              <div>
                <p className="text-xs font-medium text-gray-600 mb-3 uppercase tracking-wide">
                  Your Production Manager
                </p>
                <div className="flex items-start gap-4">
                  {/* Avatar */}
                  {consultation.productionManagerAvatar ? (
                    <img
                      src={consultation.productionManagerAvatar}
                      alt={consultation.productionManagerName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-blue-200"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-blue-600" />
                    </div>
                  )}
                  
                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-gray-900">{consultation.productionManagerName}</p>
                      {consultation.productionManagerRole && (
                        <span className="px-2 py-0.5 bg-blue-200 text-blue-800 rounded text-xs font-medium">
                          {consultation.productionManagerRole}
                        </span>
                      )}
                    </div>
                    
                    {/* Contact methods */}
                    <div className="space-y-1.5 mt-2">
                      {consultation.productionManagerPhone && (
                        <a
                          href={`tel:${consultation.productionManagerPhone}`}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <Phone className="w-4 h-4" />
                          <span>{consultation.productionManagerPhone}</span>
                        </a>
                      )}
                      {consultation.productionManagerEmail && (
                        <a
                          href={`mailto:${consultation.productionManagerEmail}`}
                          className="flex items-center gap-2 text-sm text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          <Mail className="w-4 h-4" />
                          <span className="truncate">{consultation.productionManagerEmail}</span>
                        </a>
                      )}
                    </div>
                    
                    <p className="text-xs text-gray-600 mt-2">
                      Will be notified immediately via SMS & Email
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              // Fallback - basic contact info
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-blue-600" />
                <div className="text-sm">
                  <p className="font-medium text-gray-900">PM Contact</p>
                  <p className="text-blue-600">+48 123 456 789</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 flex items-center justify-between gap-4 rounded-b-2xl">
          <button
            onClick={onCancel}
            className="px-6 py-3 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium"
          >
            Anuluj
          </button>
          <button
            onClick={() => onSubmit(reason)}
            disabled={!canSubmit}
            className={`
              px-8 py-3 rounded-lg font-medium transition-all flex items-center gap-2
              ${canSubmit
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-lg hover:shadow-xl'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
              }
            `}
          >
            <AlertTriangle className="w-5 h-5" />
            Wyślij Emergency Request
          </button>
        </div>
      </div>
    </div>
  );
}