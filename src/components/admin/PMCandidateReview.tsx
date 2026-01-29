import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { TalentApplication } from '../../types/talentApplication';
import { 
  approveApplication,
  rejectApplication,
  loadAllApplications
} from '../../services/talentApplicationService';
import { 
  ArrowLeft, 
  Briefcase,
  Award,
  MessageSquare,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Users,
  Shield,
  FileText,
  AlertTriangle,
  Phone
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { toast } from 'sonner';

interface PMCandidateReviewProps {
  application: TalentApplication;
  onClose: () => void;
}

export function PMCandidateReview({ application, onClose }: PMCandidateReviewProps) {
  const { language } = useI18n();
  const { currentUser } = useUser();
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showMentorModal, setShowMentorModal] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [mentorNotes, setMentorNotes] = useState('');
  const [trialPeriodDays, setTrialPeriodDays] = useState(30);

  const handleApprovePM = () => {
    if (!currentUser) return;

    try {
      // Update main application to approved
      approveApplication({
        applicationId: application.id,
        approvedBy: currentUser.id,
        approvedByName: currentUser.name,
        approvedAt: new Date().toISOString(),
        approvalLevel: 2, // PM gets at least Level 2
        reviewedPortfolio: true,
        reviewedAvailability: true,
        internalNotes: `PM APPROVED: ${approvalNotes}`,
      });

      // Update PM status (this would normally update the application object)
      const apps = loadAllApplications();
      const app = apps.find(a => a.id === application.id);
      if (app) {
        app.pmApplicationStatus = 'approved';
      }

      toast.success(
        language === 'pl' 
          ? `✓ ${application.firstName} ${application.lastName} zatwierdzony jako PM!`
          : `✓ ${application.firstName} ${application.lastName} approved as PM!`
      );

      setShowApproveModal(false);
      onClose();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas zatwierdzania PM'
          : 'Error approving PM'
      );
    }
  };

  const handleRejectPM = () => {
    if (!currentUser) return;

    try {
      rejectApplication({
        applicationId: application.id,
        rejectedBy: currentUser.id,
        rejectedByName: currentUser.name,
        rejectedAt: new Date().toISOString(),
        reason: 'not_matching_standards',
        reasonOther: `PM REJECTED: ${rejectionReason}`,
        allowReapplyAfterDays: 90,
        internalNotes: rejectionReason,
      });

      toast.success(
        language === 'pl' 
          ? `Aplikacja PM odrzucona`
          : `PM application rejected`
      );

      setShowRejectModal(false);
      onClose();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas odrzucania PM'
          : 'Error rejecting PM'
      );
    }
  };

  const handleApproveWithMentor = () => {
    if (!currentUser) return;

    try {
      approveApplication({
        applicationId: application.id,
        approvedBy: currentUser.id,
        approvedByName: currentUser.name,
        approvedAt: new Date().toISOString(),
        approvalLevel: 1, // Trial PM gets Level 1
        reviewedPortfolio: true,
        reviewedAvailability: true,
        internalNotes: `PM TRIAL (${trialPeriodDays} days): ${mentorNotes}`,
      });

      toast.success(
        language === 'pl' 
          ? `✓ ${application.firstName} zatwierdzony jako PM z mentorem (trial ${trialPeriodDays} dni)`
          : `✓ ${application.firstName} approved as PM with mentor (${trialPeriodDays} day trial)`
      );

      setShowMentorModal(false);
      onClose();
    } catch (error) {
      toast.error(
        language === 'pl' 
          ? 'Błąd podczas zatwierdzania trial PM'
          : 'Error approving trial PM'
      );
    }
  };

  // Competency scoring
  const getCompetencyScore = () => {
    let score = 0;
    const maxScore = 100;

    // Experience (40 points)
    const years = application.pmYearsExperience || 0;
    if (years >= 5) score += 40;
    else if (years >= 3) score += 30;
    else if (years >= 2) score += 20;
    else score += 10;

    // Communication agreement (20 points)
    if (application.pmCommunicationAgreed) score += 20;

    // Availability agreement (20 points)
    if (application.pmAvailabilityAgreed) score += 20;

    // Description quality (20 points)
    if (application.pmProjectDescription) {
      const length = application.pmProjectDescription.length;
      if (length > 200) score += 20;
      else if (length > 100) score += 15;
      else if (length > 50) score += 10;
      else score += 5;
    }

    return Math.min(score, maxScore);
  };

  const competencyScore = getCompetencyScore();
  const isQualified = competencyScore >= 60;

  return (
    <>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Button onClick={onClose} variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {language === 'pl' ? 'Powrót' : 'Back'}
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                    <Users className="w-6 h-6 text-blue-600" />
                    {application.firstName} {application.lastName}
                  </h1>
                  <p className="text-sm text-gray-500">
                    {language === 'pl' ? 'Kandydat na Production Manager' : 'Production Manager Candidate'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* LEFT - PM Profile */}
            <div className="lg:col-span-2 space-y-6">
              {/* Competency Score Card */}
              <div className={`rounded-lg border-2 p-6 ${
                competencyScore >= 80 ? 'bg-green-50 border-green-500' :
                competencyScore >= 60 ? 'bg-blue-50 border-blue-500' :
                competencyScore >= 40 ? 'bg-yellow-50 border-yellow-500' :
                'bg-red-50 border-red-500'
              }`}>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    {language === 'pl' ? 'Ocena kompetencji PM' : 'PM Competency Score'}
                  </h2>
                  <div className="text-4xl font-bold text-gray-900">
                    {competencyScore}
                    <span className="text-lg text-gray-600">/100</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-4 mb-2">
                  <div 
                    className={`h-4 rounded-full transition-all ${
                      competencyScore >= 80 ? 'bg-green-600' :
                      competencyScore >= 60 ? 'bg-blue-600' :
                      competencyScore >= 40 ? 'bg-yellow-600' :
                      'bg-red-600'
                    }`}
                    style={{ width: `${competencyScore}%` }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  {isQualified ? (
                    <>
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-900">
                        {language === 'pl' ? 'Spełnia wymagania PM' : 'Meets PM requirements'}
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-5 h-5 text-red-600" />
                      <span className="text-sm font-medium text-red-900">
                        {language === 'pl' ? 'Nie spełnia wymagań PM' : 'Does not meet PM requirements'}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Experience */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-purple-600" />
                  {language === 'pl' ? 'Doświadczenie' : 'Experience'}
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <div className="text-sm text-gray-600 mb-1">
                        {language === 'pl' ? 'Lata doświadczenia PM' : 'Years as PM'}
                      </div>
                      <div className="text-3xl font-bold text-gray-900">
                        {application.pmYearsExperience || 0}
                        <span className="text-lg text-gray-600 ml-1">
                          {language === 'pl' ? 'lat' : 'years'}
                        </span>
                      </div>
                    </div>
                    <div>
                      {(application.pmYearsExperience || 0) >= 5 ? (
                        <Badge className="bg-green-100 text-green-700">
                          {language === 'pl' ? 'Senior' : 'Senior'}
                        </Badge>
                      ) : (application.pmYearsExperience || 0) >= 3 ? (
                        <Badge className="bg-blue-100 text-blue-700">
                          {language === 'pl' ? 'Mid' : 'Mid'}
                        </Badge>
                      ) : (application.pmYearsExperience || 0) >= 2 ? (
                        <Badge className="bg-yellow-100 text-yellow-700">
                          {language === 'pl' ? 'Junior' : 'Junior'}
                        </Badge>
                      ) : (
                        <Badge className="bg-red-100 text-red-700">
                          {language === 'pl' ? 'Brak doświadczenia' : 'No experience'}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {(application.pmYearsExperience || 0) < 2 && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="text-sm font-semibold text-red-900 mb-1">
                          {language === 'pl' ? 'Poniżej minimum' : 'Below minimum'}
                        </div>
                        <div className="text-sm text-red-700">
                          {language === 'pl' 
                            ? 'Wymagane minimum 2 lata doświadczenia jako PM'
                            : 'Minimum 2 years of PM experience required'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* PM Competencies */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  {language === 'pl' ? 'Kompetencje PM' : 'PM Competencies'}
                </h2>
                <div className="space-y-4">
                  {/* Communication */}
                  <div className={`p-4 rounded-lg border-2 ${
                    application.pmCommunicationAgreed 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-red-200 bg-red-50'
                  }`}>
                    <div className="flex items-start gap-3">
                      {application.pmCommunicationAgreed ? (
                        <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 mb-1">
                          {language === 'pl' ? 'Komunikacja i koordynacja' : 'Communication & Coordination'}
                        </div>
                        <div className="text-sm text-gray-700">
                          {language === 'pl' 
                            ? 'Potwierdzenie umiejętności komunikacji z klientem i zespołem, zarządzania konfliktami i koordynacji'
                            : 'Confirmed ability to communicate with clients and team, manage conflicts and coordinate'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Availability */}
                  <div className={`p-4 rounded-lg border-2 ${
                    application.pmAvailabilityAgreed 
                      ? 'border-green-200 bg-green-50' 
                      : 'border-red-200 bg-red-50'
                  }`}>
                    <div className="flex items-start gap-3">
                      {application.pmAvailabilityAgreed ? (
                        <CheckCircle className="w-6 h-6 text-green-600 mt-0.5" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="font-semibold text-gray-900 mb-1">
                          {language === 'pl' ? 'Rozszerzona dostępność' : 'Extended Availability'}
                        </div>
                        <div className="text-sm text-gray-700">
                          {language === 'pl' 
                            ? 'Potwierdzenie gotowości do pracy weekendowej, po godzinach i w trybie awaryjnym'
                            : 'Confirmed readiness for weekend work, after hours and emergency mode'}
                        </div>
                        <div className="mt-2 text-sm font-medium text-gray-900">
                          {application.hoursPerWeek}h/{language === 'pl' ? 'tydzień' : 'week'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Approach */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-green-600" />
                  {language === 'pl' ? 'Podejście do projektów' : 'Project Approach'}
                </h2>
                {application.pmProjectDescription ? (
                  <div>
                    <div className="p-4 bg-gray-50 rounded-lg text-gray-900 whitespace-pre-wrap">
                      {application.pmProjectDescription}
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" />
                      {application.pmProjectDescription.length} {language === 'pl' ? 'znaków' : 'characters'}
                      {application.pmProjectDescription.length < 100 && (
                        <Badge className="bg-yellow-100 text-yellow-700 text-xs ml-2">
                          {language === 'pl' ? 'Zbyt krótki opis' : 'Description too short'}
                        </Badge>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                    <XCircle className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      {language === 'pl' ? 'Brak opisu podejścia do projektów' : 'No project approach description'}
                    </span>
                  </div>
                )}
              </div>

              {/* Talent Roles (context) */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-orange-600" />
                  {language === 'pl' ? 'Role jako Talent' : 'Roles as Talent'}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {application.selectedRoles.map(role => (
                    <Badge key={role} className="bg-purple-100 text-purple-700">
                      {role}
                    </Badge>
                  ))}
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {language === 'pl' 
                    ? 'PM może również działać jako talent w tych rolach'
                    : 'PM can also work as talent in these roles'}
                </p>
              </div>
            </div>

            {/* RIGHT - Decision Panel */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Quick Info */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">
                    {language === 'pl' ? 'Szybkie info' : 'Quick Info'}
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{language === 'pl' ? 'Status' : 'Status'}:</span>
                      <Badge className={
                        application.pmApplicationStatus === 'approved' ? 'bg-green-100 text-green-700' :
                        application.pmApplicationStatus === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }>
                        {application.pmApplicationStatus === 'approved' ? (language === 'pl' ? 'Zatwierdzony' : 'Approved') :
                         application.pmApplicationStatus === 'rejected' ? (language === 'pl' ? 'Odrzucony' : 'Rejected') :
                         (language === 'pl' ? 'Oczekujący' : 'Pending')}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{language === 'pl' ? 'Wysłano' : 'Submitted'}:</span>
                      <span className="font-medium text-gray-900">
                        {new Date(application.submittedAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Decision Actions */}
                <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
                  <h3 className="text-sm font-semibold text-gray-900 mb-4">
                    {language === 'pl' ? 'Podejmij decyzję' : 'Make Decision'}
                  </h3>

                  {/* Approve PM */}
                  <Button
                    onClick={() => setShowApproveModal(true)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center gap-2"
                    disabled={!isQualified}
                  >
                    <CheckCircle className="w-5 h-5" />
                    {language === 'pl' ? 'Zatwierdź PM' : 'Approve PM'}
                  </Button>

                  {/* Approve with Mentor (Trial) */}
                  <Button
                    onClick={() => setShowMentorModal(true)}
                    variant="outline"
                    className="w-full border-blue-300 text-blue-700 hover:bg-blue-50 flex items-center justify-center gap-2"
                  >
                    <Users className="w-5 h-5" />
                    {language === 'pl' ? 'Zatwierdź z mentorem (trial)' : 'Approve with Mentor (trial)'}
                  </Button>

                  {/* Reject */}
                  <Button
                    onClick={() => setShowRejectModal(true)}
                    variant="outline"
                    className="w-full border-red-300 text-red-700 hover:bg-red-50 flex items-center justify-center gap-2"
                  >
                    <XCircle className="w-5 h-5" />
                    {language === 'pl' ? 'Odrzuć' : 'Reject'}
                  </Button>
                </div>

                {/* Recommendation */}
                {isQualified && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <div className="text-sm font-semibold text-green-900 mb-1">
                          {language === 'pl' ? 'Rekomendacja' : 'Recommendation'}
                        </div>
                        <div className="text-sm text-green-700">
                          {language === 'pl' 
                            ? 'Kandydat spełnia wymagania i może być zatwierdzony jako PM'
                            : 'Candidate meets requirements and can be approved as PM'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {!isQualified && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                      <div>
                        <div className="text-sm font-semibold text-yellow-900 mb-1">
                          {language === 'pl' ? 'Uwaga' : 'Warning'}
                        </div>
                        <div className="text-sm text-yellow-700">
                          {language === 'pl' 
                            ? 'Kandydat nie spełnia wszystkich wymagań. Rozważ trial z mentorem.'
                            : 'Candidate does not meet all requirements. Consider trial with mentor.'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* APPROVE MODAL */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              {language === 'pl' ? 'Zatwierdź PM' : 'Approve PM'}
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-sm text-green-900">
                  <strong>{application.firstName} {application.lastName}</strong> {language === 'pl' ? 'zostanie zatwierdzony jako Production Manager i będzie mógł przyjmować projekty.' : 'will be approved as Production Manager and can accept projects.'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki (opcjonalne)' : 'Notes (optional)'}
                </label>
                <textarea
                  value={approvalNotes}
                  onChange={(e) => setApprovalNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl' ? 'Dodaj swoje uwagi...' : 'Add your notes...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleApprovePM}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                >
                  {language === 'pl' ? 'Potwierdź' : 'Confirm'}
                </Button>
                <Button
                  onClick={() => setShowApproveModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REJECT MODAL */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-red-600" />
              {language === 'pl' ? 'Odrzuć aplikację PM' : 'Reject PM Application'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Powód odrzucenia' : 'Rejection Reason'}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  rows={4}
                  placeholder={language === 'pl' ? 'Opisz powód odrzucenia...' : 'Describe rejection reason...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleRejectPM}
                  disabled={!rejectionReason}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                >
                  {language === 'pl' ? 'Potwierdź odrzucenie' : 'Confirm Rejection'}
                </Button>
                <Button
                  onClick={() => setShowRejectModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MENTOR MODAL (Trial) */}
      {showMentorModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-blue-600" />
              {language === 'pl' ? 'Zatwierdź z mentorem' : 'Approve with Mentor'}
            </h2>

            <div className="space-y-4">
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="text-sm text-blue-900">
                  <strong>{application.firstName}</strong> {language === 'pl' ? 'będzie pracował jako PM w okresie próbnym z przypisanym mentorem.' : 'will work as PM in trial period with assigned mentor.'}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Okres próbny' : 'Trial Period'}
                </label>
                <select
                  value={trialPeriodDays}
                  onChange={(e) => setTrialPeriodDays(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="30">30 {language === 'pl' ? 'dni' : 'days'}</option>
                  <option value="60">60 {language === 'pl' ? 'dni' : 'days'}</option>
                  <option value="90">90 {language === 'pl' ? 'dni' : 'days'}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Notatki dla mentora' : 'Notes for Mentor'}
                </label>
                <textarea
                  value={mentorNotes}
                  onChange={(e) => setMentorNotes(e.target.value)}
                  rows={3}
                  placeholder={language === 'pl' ? 'Dodaj uwagi dla mentora...' : 'Add notes for mentor...'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  onClick={handleApproveWithMentor}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {language === 'pl' ? 'Zatwierdź trial' : 'Approve Trial'}
                </Button>
                <Button
                  onClick={() => setShowMentorModal(false)}
                  variant="outline"
                >
                  {language === 'pl' ? 'Anuluj' : 'Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
