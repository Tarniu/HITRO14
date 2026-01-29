import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { TalentApplication, VerificationLevel } from '../../types/talentApplication';
import { loadAllApplications, approveApplication } from '../../services/talentApplicationService';
import { 
  Shield, 
  Mail, 
  Phone,
  CheckCircle,
  XCircle,
  Eye,
  Award,
  Users,
  Image,
  AlertCircle
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'sonner';

type VerificationTab = 'identity' | 'skills' | 'pm';

export function VerificationConsole() {
  const { language } = useI18n();
  const { currentUser } = useUser();
  const [activeTab, setActiveTab] = useState<VerificationTab>('identity');
  const [applications, setApplications] = useState<TalentApplication[]>([]);
  const [selectedApp, setSelectedApp] = useState<TalentApplication | null>(null);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [verificationNotes, setVerificationNotes] = useState('');

  useEffect(() => {
    loadApps();
  }, []);

  const loadApps = () => {
    const apps = loadAllApplications();
    setApplications(apps);
  };

  // Filter by tab
  const filteredApps = useMemo(() => {
    switch (activeTab) {
      case 'identity':
        // Show apps needing identity verification (email or phone not verified)
        return applications.filter(app => 
          !app.emailVerified || !app.phoneVerified
        );
      case 'skills':
        // Show apps with portfolio but not yet verified at skill level
        return applications.filter(app => 
          app.portfolioLinks.length > 0 && app.verificationLevel < 2
        );
      case 'pm':
        // Show PM applications pending
        return applications.filter(app => 
          app.applyingForPM && app.pmApplicationStatus === 'pending'
        );
      default:
        return applications;
    }
  }, [applications, activeTab]);

  const handleVerifyIdentity = (app: TalentApplication) => {
    if (!currentUser) return;

    try {
      approveApplication({
        applicationId: app.id,
        approvedBy: currentUser.id,
        approvedByName: currentUser.name,
        approvedAt: new Date().toISOString(),
        approvalLevel: 1, // Identity verified = Level 1
        reviewedPortfolio: false,
        reviewedAvailability: true,
        internalNotes: `Identity verified: ${verificationNotes}`,
      });

      toast.success(
        language === 'pl' 
          ? `✓ Tożsamość ${app.firstName} ${app.lastName} zweryfikowana (Level 1)`
          : `✓ Identity verified for ${app.firstName} ${app.lastName} (Level 1)`
      );

      setShowVerifyModal(false);
      setSelectedApp(null);
      loadApps();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas weryfikacji'
          : 'Error verifying'
      );
    }
  };

  const handleVerifySkills = (app: TalentApplication) => {
    if (!currentUser) return;

    try {
      approveApplication({
        applicationId: app.id,
        approvedBy: currentUser.id,
        approvedByName: currentUser.name,
        approvedAt: new Date().toISOString(),
        approvalLevel: 2, // Skills verified = Level 2
        reviewedPortfolio: true,
        reviewedAvailability: true,
        internalNotes: `Skills verified: ${verificationNotes}`,
      });

      toast.success(
        language === 'pl' 
          ? `✓ Umiejętności ${app.firstName} ${app.lastName} zweryfikowane (Level 2)`
          : `✓ Skills verified for ${app.firstName} ${app.lastName} (Level 2)`
      );

      setShowVerifyModal(false);
      setSelectedApp(null);
      loadApps();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas weryfikacji'
          : 'Error verifying'
      );
    }
  };

  const stats = useMemo(() => {
    const identityPending = applications.filter(a => !a.emailVerified || !a.phoneVerified).length;
    const skillsPending = applications.filter(a => a.portfolioLinks.length > 0 && a.verificationLevel < 2).length;
    const pmPending = applications.filter(a => a.applyingForPM && a.pmApplicationStatus === 'pending').length;
    
    return { identityPending, skillsPending, pmPending };
  }, [applications]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Shield className="w-8 h-8 text-purple-600" />
          {language === 'pl' ? 'Konsola Weryfikacji' : 'Verification Console'}
        </h1>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Weryfikuj tożsamość, umiejętności i aplikacje PM'
            : 'Verify identity, skills and PM applications'}
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab('identity')}
              className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'identity'
                  ? 'border-purple-600 text-purple-600 bg-purple-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Shield className="w-5 h-5" />
                {language === 'pl' ? 'Weryfikacja tożsamości' : 'Identity Verification'}
                {stats.identityPending > 0 && (
                  <Badge className="bg-red-600 text-white">{stats.identityPending}</Badge>
                )}
              </div>
            </button>

            <button
              onClick={() => setActiveTab('skills')}
              className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'skills'
                  ? 'border-purple-600 text-purple-600 bg-purple-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Award className="w-5 h-5" />
                {language === 'pl' ? 'Weryfikacja umiejętności' : 'Skills Verification'}
                {stats.skillsPending > 0 && (
                  <Badge className="bg-red-600 text-white">{stats.skillsPending}</Badge>
                )}
              </div>
            </button>

            <button
              onClick={() => setActiveTab('pm')}
              className={`flex-1 px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'pm'
                  ? 'border-purple-600 text-purple-600 bg-purple-50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                <Users className="w-5 h-5" />
                {language === 'pl' ? 'Aplikacje PM' : 'PM Applications'}
                {stats.pmPending > 0 && (
                  <Badge className="bg-red-600 text-white">{stats.pmPending}</Badge>
                )}
              </div>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Identity Tab */}
          {activeTab === 'identity' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'pl' ? 'Oczekujące weryfikacje tożsamości' : 'Pending Identity Verifications'}
              </h3>

              {filteredApps.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>{language === 'pl' ? 'Brak oczekujących weryfikacji' : 'No pending verifications'}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredApps.map(app => (
                    <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                            {app.firstName[0]}{app.lastName[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {app.firstName} {app.lastName}
                            </div>
                            <div className="text-sm text-gray-500">{app.email}</div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          {/* Email status */}
                          <div className="flex items-center gap-2">
                            <Mail className="w-4 h-4 text-gray-400" />
                            {app.emailVerified ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                          </div>

                          {/* Phone status */}
                          <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            {app.phoneVerified ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                          </div>

                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedApp(app);
                              setShowVerifyModal(true);
                            }}
                            disabled={app.verificationLevel >= 1}
                          >
                            {app.verificationLevel >= 1 ? (
                              <>{language === 'pl' ? 'Zweryfikowany' : 'Verified'}</>
                            ) : (
                              <>{language === 'pl' ? 'Zweryfikuj' : 'Verify'}</>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Skills Tab */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'pl' ? 'Oczekujące weryfikacje umiejętności' : 'Pending Skills Verifications'}
              </h3>

              {filteredApps.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Award className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>{language === 'pl' ? 'Brak oczekujących weryfikacji' : 'No pending verifications'}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredApps.map(app => (
                    <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                            {app.firstName[0]}{app.lastName[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">
                              {app.firstName} {app.lastName}
                            </div>
                            <div className="text-sm text-gray-500">
                              {app.selectedRoles.join(', ')}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          {/* Portfolio count */}
                          <div className="flex items-center gap-2">
                            <Image className="w-4 h-4 text-gray-400" />
                            <span className="text-sm font-medium text-gray-900">
                              {app.portfolioLinks.length} {language === 'pl' ? 'prac' : 'works'}
                            </span>
                          </div>

                          {/* Verification level */}
                          <Badge className={
                            app.verificationLevel >= 2 ? 'bg-green-100 text-green-700' :
                            app.verificationLevel === 1 ? 'bg-blue-100 text-blue-700' :
                            'bg-gray-100 text-gray-700'
                          }>
                            Level {app.verificationLevel}
                          </Badge>

                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedApp(app);
                              setShowVerifyModal(true);
                            }}
                            disabled={app.verificationLevel >= 2}
                          >
                            {app.verificationLevel >= 2 ? (
                              <>{language === 'pl' ? 'Zweryfikowany' : 'Verified'}</>
                            ) : (
                              <>{language === 'pl' ? 'Zweryfikuj' : 'Verify'}</>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PM Tab */}
          {activeTab === 'pm' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {language === 'pl' ? 'Oczekujące aplikacje PM' : 'Pending PM Applications'}
              </h3>

              {filteredApps.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <p>{language === 'pl' ? 'Brak oczekujących aplikacji PM' : 'No pending PM applications'}</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredApps.map(app => (
                    <div key={app.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                            {app.firstName[0]}{app.lastName[0]}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900 flex items-center gap-2">
                              {app.firstName} {app.lastName}
                              <Badge className="bg-blue-100 text-blue-700 text-xs">PM</Badge>
                            </div>
                            <div className="text-sm text-gray-500">
                              {app.pmYearsExperience || 0} {language === 'pl' ? 'lat doświadczenia' : 'years experience'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          {/* Competencies */}
                          <div className="flex gap-1">
                            {app.pmCommunicationAgreed ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                            {app.pmAvailabilityAgreed ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <XCircle className="w-5 h-5 text-red-600" />
                            )}
                          </div>

                          <Button
                            size="sm"
                            onClick={() => {
                              // This would redirect to PM review screen
                              toast.info(language === 'pl' ? 'Otwórz w PM Applications' : 'Open in PM Applications');
                            }}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            {language === 'pl' ? 'Przejrzyj' : 'Review'}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Verify Modal */}
      {showVerifyModal && selectedApp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              {activeTab === 'identity' ? (
                <>
                  <Shield className="w-6 h-6 text-purple-600" />
                  {language === 'pl' ? 'Weryfikuj tożsamość' : 'Verify Identity'}
                </>
              ) : (
                <>
                  <Award className="w-6 h-6 text-green-600" />
                  {language === 'pl' ? 'Weryfikuj umiejętności' : 'Verify Skills'}
                </>
              )}
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="font-medium text-gray-900 mb-2">
                  {selectedApp.firstName} {selectedApp.lastName}
                </div>
                <div className="text-sm text-gray-600">
                  {selectedApp.email}
                </div>
              </div>

              {activeTab === 'identity' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Email</span>
                    {selectedApp.emailVerified ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="text-sm text-gray-700">Phone</span>
                    {selectedApp.phoneVerified ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-2">
                  <div className="text-sm font-medium text-gray-700 mb-2">
                    Portfolio ({selectedApp.portfolioLinks.length})
                  </div>
                  {selectedApp.portfolioLinks.map(link => (
                    <div key={link.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm font-medium text-gray-900">{link.title}</div>
                      <div className="text-xs text-gray-500">{link.type}</div>
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki weryfikacji' : 'Verification Notes'}
                </label>
                <textarea
                  value={verificationNotes}
                  onChange={(e) => setVerificationNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl' ? 'Dodaj notatki...' : 'Add notes...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={() => {
                    if (activeTab === 'identity') {
                      handleVerifyIdentity(selectedApp);
                    } else if (activeTab === 'skills') {
                      handleVerifySkills(selectedApp);
                    }
                  }}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {language === 'pl' ? 'Potwierdź weryfikację' : 'Confirm Verification'}
                </Button>
                <Button
                  onClick={() => {
                    setShowVerifyModal(false);
                    setSelectedApp(null);
                    setVerificationNotes('');
                  }}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
