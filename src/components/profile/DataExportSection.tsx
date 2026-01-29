import { useState } from 'react';
import { Download, FileText, Lock, Mail, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { User } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

type DataExportSectionProps = {
  user: User;
};

type ExportStatus = 'idle' | 'generating' | 'ready' | 'sent';

export function DataExportSection({ user }: DataExportSectionProps) {
  const { language } = useI18n();
  const [exportStatus, setExportStatus] = useState<ExportStatus>('idle');
  const [includeOrders, setIncludeOrders] = useState(true);
  const [includeTasks, setIncludeTasks] = useState(true);
  const [includeMessages, setIncludeMessages] = useState(true);
  const [includeAssets, setIncludeAssets] = useState(false);
  const [password, setPassword] = useState('');
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const handleExportRequest = () => {
    if (!password || password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setShowPasswordModal(false);
    setExportStatus('generating');

    // Simulate export generation
    setTimeout(() => {
      setExportStatus('ready');
      toast.success('Export ready! Download link sent to your email.');
    }, 3000);
  };

  const isClient = user.type === 'client';
  const isTalent = user.type === 'talent';
  const isAdmin = user.type === 'admin';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-gray-900 flex items-center gap-2">
          <Download className="w-5 h-5" />
          Export Your Data
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Download a copy of your personal data (GDPR Article 20 - Data Portability)
        </p>
      </div>

      {/* GDPR Info */}
      <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
        <div className="flex items-start gap-3">
          <FileText className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm text-blue-900 mb-1">
              🇪🇺 Your Right to Data Portability
            </h4>
            <p className="text-xs text-blue-800">
              You can request a machine-readable copy of all your personal data. 
              The export will be encrypted and sent to <strong>{user.email}</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Export Options */}
      <div className="border border-gray-200 rounded-lg p-5 bg-white">
        <h4 className="text-gray-900 mb-4">Select Data to Export</h4>

        <div className="space-y-3">
          {/* Profile Data - Always included */}
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-900">Profile & Personal Data</p>
                <p className="text-xs text-gray-600">Name, email, phone, preferences, locations</p>
              </div>
            </div>
            <CheckCircle className="w-5 h-5 text-green-600" />
          </div>

          {/* Orders (Client only) */}
          {isClient && (
            <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-900">Order History</p>
                  <p className="text-xs text-gray-600">All your orders, brands, deliverables</p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={includeOrders}
                onChange={(e) => setIncludeOrders(e.target.checked)}
                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Tasks (Talent only) */}
          {isTalent && (
            <>
              <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">Task History</p>
                    <p className="text-xs text-gray-600">Completed tasks, performance stats</p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={includeTasks}
                  onChange={(e) => setIncludeTasks(e.target.checked)}
                  className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-900">Gear & Portfolio</p>
                    <p className="text-xs text-gray-600">Equipment list, portfolio items</p>
                  </div>
                </div>
                <CheckCircle className="w-5 h-5 text-green-600" />
              </div>
            </>
          )}

          {/* Chat Messages - All users */}
          <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-900">Chat Messages</p>
                <p className="text-xs text-gray-600">All conversations you participated in</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={includeMessages}
              onChange={(e) => setIncludeMessages(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Assets (large files) */}
          <div className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                <Download className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-gray-900">Uploaded Assets</p>
                <p className="text-xs text-gray-600">Videos, images (may be large!)</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={includeAssets}
              onChange={(e) => setIncludeAssets(e.target.checked)}
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Export Details */}
      <div className="border border-gray-200 rounded-lg p-5 bg-gray-50">
        <h4 className="text-gray-900 mb-3 flex items-center gap-2">
          <Lock className="w-4 h-4" />
          Security & Format
        </h4>

        <div className="space-y-3 text-sm">
          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-900"><strong>Encrypted ZIP file</strong></p>
              <p className="text-xs text-gray-600">AES-256 encryption with your password</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-900"><strong>JSON + CSV format</strong></p>
              <p className="text-xs text-gray-600">Machine-readable, importable to other systems</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Clock className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-900"><strong>Download link valid for 7 days</strong></p>
              <p className="text-xs text-gray-600">Single-use token, auto-deleted after expiry</p>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <Mail className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-gray-900"><strong>Sent to: {user.email}</strong></p>
              <p className="text-xs text-gray-600">Check spam folder if not received</p>
            </div>
          </div>
        </div>
      </div>

      {/* What's NOT included */}
      <div className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-700 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm text-yellow-900 mb-1">What's NOT included in export:</h4>
            <ul className="text-xs text-yellow-800 space-y-1 ml-4">
              <li>• Internal pricing/margin data (business intelligence)</li>
              <li>• Other users' personal information (GDPR violation)</li>
              <li>• System audit logs (admin-only)</li>
              {isAdmin && <li>• Cross-tenant data (you can only export your tenant's data)</li>}
            </ul>
          </div>
        </div>
      </div>

      {/* Export Button */}
      <div className="flex items-center justify-between p-5 bg-white border-2 border-blue-200 rounded-lg">
        <div>
          <h4 className="text-gray-900 mb-1">Ready to export your data?</h4>
          <p className="text-sm text-gray-600">
            {exportStatus === 'idle' && 'Processing usually takes 2-5 minutes'}
            {exportStatus === 'generating' && '⏳ Generating your export...'}
            {exportStatus === 'ready' && '✅ Export ready! Check your email.'}
          </p>
        </div>

        <button
          onClick={() => setShowPasswordModal(true)}
          disabled={exportStatus === 'generating'}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {exportStatus === 'generating' ? (
            <>
              <Clock className="w-5 h-5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Download className="w-5 h-5" />
              Request Export
            </>
          )}
        </button>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Lock className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h3 className="text-gray-900">Encrypt Your Export</h3>
                <p className="text-sm text-gray-600">Set a password to protect your data</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
              <p className="text-xs text-blue-900">
                <strong>🔒 Important:</strong> Your export will be encrypted with AES-256. 
                You'll need this password to open the ZIP file. <strong>We cannot recover it if you forget!</strong>
              </p>
            </div>

            <div className="mb-4">
              <label className="block text-sm text-gray-700 mb-2">
                Encryption Password (min. 8 characters):
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter strong password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <p className="text-xs text-gray-500 mt-1">
                Tip: Use a password manager to generate a strong password
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPassword('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExportRequest}
                disabled={!password || password.length < 8}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Generate Export
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Legal Notice */}
      <div className="text-xs text-gray-500 text-center p-4 bg-gray-50 rounded-lg">
        <p>
          Data export complies with GDPR Article 20 (Right to Data Portability). 
          Questions? Contact: <a href="mailto:dpo@hitro.app" className="text-blue-600 hover:underline">dpo@hitro.app</a>
        </p>
      </div>
    </div>
  );
}
