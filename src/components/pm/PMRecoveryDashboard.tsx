import { useState } from 'react';
import { AlertTriangle, User, Calendar, Clock, Phone, Mail, CheckCircle, Ban } from 'lucide-react';
import { ConsultationStatus } from '../../types/userProfile';

type RecoveryConsultation = ConsultationStatus & {
  brandId: string;
  brandName: string;
  talentId: string;
  talentName: string;
};

type BackupTalent = {
  talentId: string;
  name: string;
  role: string;
  etaMinutes: number;
  reliabilityBadge: string;
  avatar?: string;
};

type PMRecoveryDashboardProps = {
  consultationsAtRisk: RecoveryConsultation[];
  onAssignBackup: (consultationId: string, backupTalentId: string) => void;
  onReschedule: (consultationId: string) => void;
  onCallClient: (phone: string) => void;
  onSendApology: (consultationId: string) => void;
  onGrantCredit: (consultationId: string, minutes: number) => void;
};

export function PMRecoveryDashboard({
  consultationsAtRisk,
  onAssignBackup,
  onReschedule,
  onCallClient,
  onSendApology,
  onGrantCredit
}: PMRecoveryDashboardProps) {
  const [selectedConsultation, setSelectedConsultation] = useState<RecoveryConsultation | null>(null);
  const [showBackups, setShowBackups] = useState<string | null>(null);

  // Mock backup talents - in real app, this would come from API
  const mockBackupTalents: BackupTalent[] = [
    {
      talentId: 'talent-backup-1',
      name: 'Marta Kowalska',
      role: 'Brand Specialist',
      etaMinutes: 3,
      reliabilityBadge: 'Wysoka',
      avatar: 'https://i.pravatar.cc/150?img=1'
    },
    {
      talentId: 'talent-backup-2',
      name: 'Paweł Nowak',
      role: 'Producer',
      etaMinutes: 5,
      reliabilityBadge: 'Wysoka',
      avatar: 'https://i.pravatar.cc/150?img=2'
    },
    {
      talentId: 'talent-backup-3',
      name: 'Anna Lewandowska',
      role: 'Brand Specialist',
      etaMinutes: 10,
      reliabilityBadge: 'Średnia',
      avatar: 'https://i.pravatar.cc/150?img=3'
    }
  ];

  if (consultationsAtRisk.length === 0) {
    return (
      <div className="bg-green-50 border-2 border-green-200 rounded-xl p-6">
        <div className="flex items-center gap-3">
          <CheckCircle className="w-8 h-8 text-green-600" />
          <div>
            <h3 className="font-semibold text-green-900">All Clear!</h3>
            <p className="text-sm text-green-700">No consultations at risk at the moment.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl text-gray-900">PM Recovery Dashboard</h2>
          <p className="text-sm text-gray-600 mt-1">
            Consultations requiring immediate attention
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-900 rounded-lg">
          <AlertTriangle className="w-4 h-4" />
          <span className="font-medium">{consultationsAtRisk.length} at risk</span>
        </div>
      </div>

      {/* At-Risk Consultations */}
      <div className="space-y-4">
        {consultationsAtRisk.map((consultation) => (
          <div
            key={`${consultation.brandId}-${consultation.scheduledDate}`}
            className="bg-white rounded-xl border-2 border-red-300 p-6"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">TALENT NO-SHOW (T+10 min)</h3>
                    <p className="text-sm text-gray-600">
                      {consultation.sessionStatus || 'TalentNoShow'}
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium">
                RECOVERY NEEDED
              </div>
            </div>

            {/* Consultation Info */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Brand</p>
                <p className="font-semibold text-gray-900">{consultation.brandName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Talent (No-show)</p>
                <p className="font-semibold text-gray-900">{consultation.talentName || consultation.specialistName}</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Scheduled</p>
                <p className="font-medium text-gray-900">
                  {consultation.scheduledDate} • {consultation.scheduledTime}
                </p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-600 mb-1">Minutes Late</p>
                <p className="font-bold text-red-600 text-lg">{consultation.lateBy || 10}+ min</p>
              </div>
            </div>

            {/* Client Contact */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                Client Information
              </h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-gray-600 mb-1">Name</p>
                  <p className="font-medium text-gray-900">{consultation.clientName}</p>
                </div>
                <div>
                  <p className="text-gray-600 mb-1">Email</p>
                  <p className="text-blue-600">{consultation.clientEmail}</p>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-blue-200">
                <p className="text-gray-600 mb-1 text-sm">Phone</p>
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">{consultation.clientPhone}</p>
                  <button
                    onClick={() => onCallClient(consultation.clientPhone || '')}
                    className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    Call now
                  </button>
                </div>
              </div>
            </div>

            {/* Available Backups */}
            <div className="mb-4">
              <button
                onClick={() => setShowBackups(showBackups === consultation.brandId ? null : consultation.brandId)}
                className="w-full flex items-center justify-between px-4 py-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
              >
                <span className="font-medium text-green-900">
                  📋 Available Backups ({mockBackupTalents.length})
                </span>
                <span className="text-green-600">{showBackups === consultation.brandId ? '▲' : '▼'}</span>
              </button>

              {showBackups === consultation.brandId && (
                <div className="mt-3 space-y-2">
                  {mockBackupTalents.map((backup) => (
                    <div
                      key={backup.talentId}
                      className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg hover:border-green-300 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center overflow-hidden">
                          {backup.avatar ? (
                            <img src={backup.avatar} alt={backup.name} className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-5 h-5 text-purple-600" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{backup.name}</p>
                          <p className="text-xs text-gray-600">{backup.role} • {backup.reliabilityBadge}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs text-gray-600">ETA</p>
                          <p className="font-medium text-green-600">{backup.etaMinutes} min</p>
                        </div>
                        <button
                          onClick={() => {
                            if (confirm(`Assign ${backup.name} as backup for ${consultation.brandName}?`)) {
                              onAssignBackup(consultation.brandId, backup.talentId);
                            }
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 1-Click Actions */}
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => {
                  if (confirm('Reschedule consultation with client?')) {
                    onReschedule(consultation.brandId);
                  }
                }}
                className="px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Reschedule with client
              </button>
              <button
                onClick={() => {
                  if (confirm('Send apology note to client?')) {
                    onSendApology(consultation.brandId);
                  }
                }}
                className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
              >
                <Mail className="w-4 h-4" />
                Send apology note
              </button>
            </div>

            {/* Goodwill Credit */}
            <div className="mt-3 flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <div>
                <p className="text-sm font-medium text-purple-900">Grant goodwill credit</p>
                <p className="text-xs text-purple-700">Compensation for client inconvenience</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onGrantCredit(consultation.brandId, 15)}
                  className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors"
                >
                  +15 min
                </button>
                <button
                  onClick={() => onGrantCredit(consultation.brandId, 30)}
                  className="px-3 py-1.5 bg-purple-600 text-white rounded-lg text-sm hover:bg-purple-700 transition-colors"
                >
                  +30 min
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
