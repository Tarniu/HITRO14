/**
 * Template Approval Workflow
 * 
 * Multi-step approval UI dla custom templates:
 * - Visual stepper
 * - Comment & feedback system
 * - Approve/Reject/Request Changes actions
 * - Real-time status updates
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import {
  CheckCircle,
  Clock,
  XCircle,
  AlertCircle,
  MessageSquare,
  User,
  Calendar,
  FileText,
  Send,
  ThumbsUp,
  ThumbsDown,
  Edit,
} from 'lucide-react';
import {
  TemplateApprovalRequest,
  ApprovalStep,
  ApprovalAction,
  ApproverRole,
} from '../../types/template-approval';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';

type TemplateApprovalWorkflowProps = {
  request: TemplateApprovalRequest;
  currentUserId: string;
  onApprove?: (stepId: string, comment?: string) => void;
  onReject?: (stepId: string, comment: string) => void;
  onRequestChanges?: (stepId: string, changes: any[], comment: string) => void;
};

export function TemplateApprovalWorkflow({
  request,
  currentUserId,
  onApprove,
  onReject,
  onRequestChanges,
}: TemplateApprovalWorkflowProps) {
  const { language } = useI18n();
  const [expandedStep, setExpandedStep] = useState<number | null>(request.currentStep);
  const [comment, setComment] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | 'changes' | null>(null);

  const getRoleLabel = (role: ApproverRole) => {
    const labels = {
      ADMIN: language === 'pl' ? 'Administrator' : 'Administrator',
      FINANCE: language === 'pl' ? 'Finanse' : 'Finance',
      LEGAL: language === 'pl' ? 'Prawny' : 'Legal',
      PM_LEAD: language === 'pl' ? 'Kierownik PM' : 'PM Lead',
    };
    return labels[role];
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'REJECTED':
        return <XCircle className="w-6 h-6 text-red-600" />;
      case 'IN_PROGRESS':
        return <Clock className="w-6 h-6 text-blue-600 animate-pulse" />;
      case 'PENDING':
        return <Clock className="w-6 h-6 text-gray-400" />;
      default:
        return <AlertCircle className="w-6 h-6 text-gray-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 border-green-300 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 border-red-300 text-red-800';
      case 'IN_PROGRESS':
        return 'bg-blue-100 border-blue-300 text-blue-800';
      case 'PENDING':
        return 'bg-gray-100 border-gray-300 text-gray-600';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-600';
    }
  };

  const isCurrentUserApprover = (step: ApprovalStep) => {
    return step.approverIds.includes(currentUserId);
  };

  const hasUserApproved = (step: ApprovalStep) => {
    return step.approvals.some(a => a.approverId === currentUserId);
  };

  const canUserAct = (step: ApprovalStep) => {
    return (
      step.status === 'IN_PROGRESS' &&
      isCurrentUserApprover(step) &&
      !hasUserApproved(step)
    );
  };

  const handleAction = (stepId: string) => {
    if (!action) return;

    if (action === 'approve' && onApprove) {
      onApprove(stepId, comment || undefined);
    } else if (action === 'reject' && onReject) {
      if (!comment) {
        alert(language === 'pl' ? 'Podaj powód odrzucenia' : 'Please provide rejection reason');
        return;
      }
      onReject(stepId, comment);
    } else if (action === 'changes' && onRequestChanges) {
      if (!comment) {
        alert(language === 'pl' ? 'Podaj szczegóły zmian' : 'Please provide change details');
        return;
      }
      onRequestChanges(stepId, [], comment);
    }

    setComment('');
    setAction(null);
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return '-';
    return new Date(isoString).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">{request.templateName}</h2>
            <p className="text-purple-100">
              {language === 'pl' ? 'Wniosek o zatwierdzenie' : 'Approval Request'}
            </p>
          </div>
          <PolicyTemplateBadge template="custom" size="lg" />
        </div>

        {/* Progress */}
        <div className="bg-white bg-opacity-20 rounded-lg p-4">
          <div className="flex justify-between text-sm mb-2">
            <span>
              {language === 'pl' ? 'Postęp' : 'Progress'}: {request.currentStep}/{request.totalSteps}
            </span>
            <span>{((request.currentStep / request.totalSteps) * 100).toFixed(0)}%</span>
          </div>
          <div className="h-2 bg-white bg-opacity-30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-500"
              style={{ width: `${(request.currentStep / request.totalSteps) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Request Details */}
      <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
        <h3 className="font-semibold text-gray-900 mb-4">
          {language === 'pl' ? 'Szczegóły wniosku' : 'Request Details'}
        </h3>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Wnioskodawca' : 'Requested by'}
            </div>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{request.requestedByName}</span>
            </div>
          </div>

          <div>
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Data złożenia' : 'Submitted'}
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="font-medium">{formatDate(request.requestedAt)}</span>
            </div>
          </div>
        </div>

        {/* Justification */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="text-sm font-semibold text-gray-700 mb-2">
            {language === 'pl' ? 'Uzasadnienie' : 'Justification'}
          </div>
          <p className="text-sm text-gray-700">{request.justification}</p>
        </div>

        {/* Policy preview */}
        <div className="mt-4 grid grid-cols-4 gap-3">
          <div className="bg-purple-50 rounded p-3">
            <div className="text-xs text-purple-600 mb-1">
              {language === 'pl' ? 'Noc' : 'Night'}
            </div>
            <div className="font-semibold text-purple-900">
              +{request.proposedPolicy.nightRate.value}%
            </div>
          </div>
          <div className="bg-amber-50 rounded p-3">
            <div className="text-xs text-amber-600 mb-1">
              {language === 'pl' ? 'Weekend' : 'Weekend'}
            </div>
            <div className="font-semibold text-amber-900">
              +{request.proposedPolicy.weekendRate.value}%
            </div>
          </div>
          <div className="bg-red-50 rounded p-3">
            <div className="text-xs text-red-600 mb-1">
              {language === 'pl' ? 'Święta' : 'Holidays'}
            </div>
            <div className="font-semibold text-red-900">
              +{request.proposedPolicy.holidayRate.value}%
            </div>
          </div>
          <div className="bg-blue-50 rounded p-3">
            <div className="text-xs text-blue-600 mb-1">
              {language === 'pl' ? 'Wyjazdy' : 'Travel'}
            </div>
            <div className="font-semibold text-blue-900">
              +{request.proposedPolicy.travelRate.value}%
            </div>
          </div>
        </div>
      </div>

      {/* Approval Steps */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900 text-lg">
          {language === 'pl' ? 'Proces zatwierdzania' : 'Approval Process'}
        </h3>

        {request.approvalChain.map((step, index) => {
          const isExpanded = expandedStep === step.step;
          const canAct = canUserAct(step);

          return (
            <div
              key={step.id}
              className={`border-2 rounded-lg overflow-hidden transition-all ${
                step.status === 'IN_PROGRESS'
                  ? 'border-blue-300 shadow-lg'
                  : step.status === 'APPROVED'
                  ? 'border-green-300'
                  : step.status === 'REJECTED'
                  ? 'border-red-300'
                  : 'border-gray-200'
              }`}
            >
              {/* Step header */}
              <button
                onClick={() => setExpandedStep(isExpanded ? null : step.step)}
                className={`w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors ${
                  getStatusColor(step.status).split(' ')[0]
                }`}
              >
                <div className="flex items-center gap-4">
                  {getStatusIcon(step.status)}
                  <div>
                    <div className="font-semibold text-gray-900">
                      {language === 'pl' ? 'Krok' : 'Step'} {step.step}: {getRoleLabel(step.role)}
                    </div>
                    <div className="text-sm text-gray-600">
                      {step.approvals.length}/{step.requiredApprovals}{' '}
                      {language === 'pl' ? 'zatwierdzeń' : 'approvals'}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded text-xs font-medium ${getStatusColor(step.status)}`}
                >
                  {step.status}
                </span>
              </button>

              {/* Expanded content */}
              {isExpanded && (
                <div className="border-t border-gray-200 p-6 bg-white space-y-4">
                  {/* Approvers list */}
                  <div>
                    <div className="text-sm font-semibold text-gray-700 mb-2">
                      {language === 'pl' ? 'Zatwierdzający' : 'Approvers'} ({step.approverIds.length})
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {step.approverIds.map(id => {
                        const hasApproved = step.approvals.some(a => a.approverId === id);
                        return (
                          <span
                            key={id}
                            className={`px-3 py-1 rounded text-sm ${
                              hasApproved
                                ? 'bg-green-100 text-green-800'
                                : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {id === currentUserId ? (language === 'pl' ? 'Ty' : 'You') : `User ${id.slice(0, 8)}`}
                            {hasApproved && ' ✓'}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Existing approvals */}
                  {step.approvals.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-gray-700 mb-2">
                        {language === 'pl' ? 'Historia' : 'History'}
                      </div>
                      <div className="space-y-2">
                        {step.approvals.map(approval => (
                          <div
                            key={approval.id}
                            className={`border-l-4 pl-4 py-2 ${
                              approval.action === 'APPROVE'
                                ? 'border-green-500 bg-green-50'
                                : approval.action === 'REJECT'
                                ? 'border-red-500 bg-red-50'
                                : 'border-amber-500 bg-amber-50'
                            }`}
                          >
                            <div className="flex items-start justify-between mb-1">
                              <div className="flex items-center gap-2">
                                {approval.action === 'APPROVE' && <ThumbsUp className="w-4 h-4 text-green-600" />}
                                {approval.action === 'REJECT' && <ThumbsDown className="w-4 h-4 text-red-600" />}
                                {approval.action === 'REQUEST_CHANGES' && <Edit className="w-4 h-4 text-amber-600" />}
                                <span className="font-medium text-sm">{approval.approverName}</span>
                              </div>
                              <span className="text-xs text-gray-500">{formatDate(approval.timestamp)}</span>
                            </div>
                            {approval.comment && (
                              <p className="text-sm text-gray-700 ml-6">{approval.comment}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Action area (if user can act) */}
                  {canAct && (
                    <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                      <div className="text-sm font-semibold text-blue-900 mb-3">
                        {language === 'pl' ? 'Twoja akcja' : 'Your Action'}
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-3 mb-4">
                        <button
                          onClick={() => setAction('approve')}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                            action === 'approve'
                              ? 'bg-green-600 text-white'
                              : 'bg-white border-2 border-green-300 text-green-700 hover:bg-green-50'
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          {language === 'pl' ? 'Zatwierdź' : 'Approve'}
                        </button>

                        <button
                          onClick={() => setAction('changes')}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                            action === 'changes'
                              ? 'bg-amber-600 text-white'
                              : 'bg-white border-2 border-amber-300 text-amber-700 hover:bg-amber-50'
                          }`}
                        >
                          <Edit className="w-4 h-4" />
                          {language === 'pl' ? 'Zmiany' : 'Changes'}
                        </button>

                        <button
                          onClick={() => setAction('reject')}
                          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                            action === 'reject'
                              ? 'bg-red-600 text-white'
                              : 'bg-white border-2 border-red-300 text-red-700 hover:bg-red-50'
                          }`}
                        >
                          <ThumbsDown className="w-4 h-4" />
                          {language === 'pl' ? 'Odrzuć' : 'Reject'}
                        </button>
                      </div>

                      {/* Comment area */}
                      {action && (
                        <div>
                          <textarea
                            value={comment}
                            onChange={e => setComment(e.target.value)}
                            placeholder={
                              action === 'approve'
                                ? language === 'pl'
                                  ? 'Opcjonalny komentarz...'
                                  : 'Optional comment...'
                                : language === 'pl'
                                ? 'Wymagany komentarz...'
                                : 'Required comment...'
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-3 min-h-[80px]"
                          />
                          <button
                            onClick={() => handleAction(step.id)}
                            className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                          >
                            <Send className="w-4 h-4" />
                            {language === 'pl' ? 'Wyślij' : 'Submit'}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
