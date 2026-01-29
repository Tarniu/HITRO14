import { useState } from 'react';
import { AlertTriangle, Trash2, Info, Shield, FileText, Database } from 'lucide-react';
import { User } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

type DangerZoneSectionProps = {
  user: User;
  onDeleteAccount: () => void;
};

export function DangerZoneSection({ user, onDeleteAccount }: DangerZoneSectionProps) {
  const { language } = useI18n();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showGDPRInfo, setShowGDPRInfo] = useState(false);
  const [confirmText, setConfirmText] = useState('');

  const handleDeleteClick = () => {
    if (confirmText.toUpperCase() === 'DELETE') {
      onDeleteAccount();
      setShowConfirmModal(false);
      toast.success(language === 'pl' ? 'Konto usunięte pomyślnie' : 'Account deleted successfully');
    } else {
      toast.error(language === 'pl' ? 'Wpisz DELETE aby potwierdzić' : 'Please type DELETE to confirm');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-red-600 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5" />
          Danger Zone
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Irreversible and destructive actions
        </p>
      </div>

      {/* GDPR Info Panel */}
      <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm text-blue-900 mb-1">
              🇪🇺 Your Privacy Rights (GDPR Article 17)
            </h4>
            <p className="text-xs text-blue-800 mb-2">
              You have the right to request deletion of your personal data ("Right to be Forgotten").
            </p>
            <button
              onClick={() => setShowGDPRInfo(!showGDPRInfo)}
              className="text-xs text-blue-700 hover:text-blue-900 underline"
            >
              {showGDPRInfo ? '− Hide details' : '+ Learn what happens to your data'}
            </button>
          </div>
        </div>

        {showGDPRInfo && (
          <div className="mt-4 pt-4 border-t border-blue-200 space-y-4">
            {/* What will be DELETED */}
            <div>
              <h5 className="text-xs text-blue-900 mb-2 flex items-center gap-2">
                <Trash2 className="w-3.5 h-3.5" />
                ✅ Personal Data - WILL BE DELETED/ANONYMIZED:
              </h5>
              <ul className="text-xs text-blue-800 space-y-1 ml-5">
                <li>• Your name, email, phone number, date of birth</li>
                <li>• Avatar/profile photo</li>
                <li>• Address, company details, tax ID, bank account</li>
                <li>• Social media links, bio, portfolio</li>
                {user.type === 'client' && (
                  <>
                    <li>• Your brands (if no active orders)</li>
                    <li>• Your locations</li>
                    <li>• Payment methods</li>
                  </>
                )}
                {user.type === 'talent' && (
                  <>
                    <li>• Your gear inventory</li>
                    <li>• Portfolio items</li>
                    <li>• Availability schedule</li>
                    <li>• Reward points (will be forfeited)</li>
                  </>
                )}
              </ul>
            </div>

            {/* What will be PRESERVED */}
            <div>
              <h5 className="text-xs text-blue-900 mb-2 flex items-center gap-2">
                <Database className="w-3.5 h-3.5" />
                ⚠️ Business Data - WILL BE PRESERVED (Anonymized):
              </h5>
              <ul className="text-xs text-blue-800 space-y-1 ml-5">
                <li>• <strong>Orders & Projects:</strong> Preserved for business continuity, but your name will be replaced with "Deleted User #{'{'}ID{'}'}"</li>
                <li>• <strong>Tasks & Assignments:</strong> Remain visible as "Deleted User" (needed for project tracking)</li>
                <li>• <strong>Chat Messages:</strong> Preserved, but author shown as "Deleted User"</li>
                <li>• <strong>Activity Logs:</strong> Actions recorded as "Deleted User #{'{'}ID{'}'}" (audit trail)</li>
                <li>• <strong>Financial Records:</strong> Invoices & payments kept for 7 years (legal requirement)</li>
              </ul>
            </div>

            {/* Retention Period */}
            <div className="bg-blue-100 rounded p-3">
              <h5 className="text-xs text-blue-900 mb-1 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5" />
                📅 Retention After Deletion:
              </h5>
              <ul className="text-xs text-blue-800 space-y-1 ml-5">
                <li>• <strong>Financial records:</strong> 7 years (legal requirement)</li>
                <li>• <strong>Project records:</strong> 3 years (business continuity)</li>
                <li>• <strong>Audit logs:</strong> 5 years (security compliance)</li>
                <li>• After retention period: Complete purge from all systems</li>
              </ul>
            </div>

            <p className="text-xs text-blue-700 italic mt-3">
              ℹ️ This process complies with GDPR Article 17 and Polish data protection laws.
            </p>
          </div>
        )}
      </div>

      {/* Delete account card */}
      <div className="border-2 border-red-200 rounded-lg p-6 bg-red-50">
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h4 className="text-gray-900 mb-2 flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-600" />
              Delete Your Account
            </h4>
            <p className="text-sm text-gray-700 mb-3">
              <strong>⚠️ Important:</strong> Account deletion does NOT delete project history.
            </p>
            
            <div className="bg-white border border-red-200 rounded-lg p-3 mb-3">
              <p className="text-sm text-gray-900 mb-2">
                <strong>What happens when you delete your account:</strong>
              </p>
              <ul className="text-sm text-gray-700 space-y-1 ml-4">
                <li>1. Your <strong>personal data</strong> (name, email, phone) will be permanently removed</li>
                <li>2. Your account will be marked as "Deleted User #{user.id?.substring(0, 6)}"</li>
                <li>3. You will <strong>lose access immediately</strong> and cannot log in again</li>
                <li>4. Projects you worked on will remain, but show "Deleted User" instead of your name</li>
                {user.type === 'client' && (
                  <li>5. Your orders remain accessible to HITRO admins for legal/financial compliance</li>
                )}
                {user.type === 'talent' && (
                  <li>5. Task history remains but you won't be able to claim future tasks</li>
                )}
              </ul>
            </div>

            <p className="text-xs text-gray-600 mb-2">
              <strong>Note:</strong> HITRO is NOT intended for storing highly sensitive personal data (medical, biometric, etc.).
              If you've uploaded such data, please contact support@hitro.app immediately.
            </p>

            <p className="text-xs text-gray-500 italic">
              Need to export your data first? Go to Profile → Settings → Export My Data (GDPR Article 20)
            </p>
          </div>
          
          <button
            onClick={() => setShowConfirmModal(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2 flex-shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            Delete Account
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-gray-900">Delete Account Permanently?</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>

            {/* Final Warning */}
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-900 mb-2">
                <strong>⚠️ Final Warning:</strong>
              </p>
              <ul className="text-sm text-red-800 space-y-1 ml-4">
                <li>• You will be <strong>logged out immediately</strong></li>
                <li>• You <strong>cannot undo</strong> this action</li>
                <li>• You <strong>cannot create a new account</strong> with the same email for 30 days</li>
                <li>• All personal data will be <strong>irreversibly deleted</strong></li>
              </ul>
            </div>

            {/* GDPR Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-blue-900 mb-1">
                <strong>🇪🇺 GDPR Compliance:</strong>
              </p>
              <p className="text-xs text-blue-800">
                Your personal data will be pseudonymized per GDPR Article 17. Business records (orders, invoices) 
                will be retained for legal compliance (7 years) but your identity will be anonymized as "Deleted User #{user.id?.substring(0, 6)}".
              </p>
            </div>

            {/* Confirmation Input */}
            <div className="mb-4">
              <label className="block text-sm text-gray-700 mb-2">
                To confirm deletion, type <strong className="text-red-600">DELETE</strong> below:
              </label>
              <input
                type="text"
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
                autoFocus
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setShowConfirmModal(false);
                  setConfirmText('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteClick}
                disabled={confirmText.toUpperCase() !== 'DELETE'}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Delete Permanently
              </button>
            </div>

            <p className="text-xs text-gray-500 text-center mt-3">
              Questions? Contact: <a href="mailto:dpo@hitro.app" className="text-blue-600 hover:underline">dpo@hitro.app</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
