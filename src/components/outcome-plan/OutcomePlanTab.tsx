/**
 * OUTCOME PLAN TAB
 * 
 * Główna zakładka Outcome Plan w projekcie
 * Obsługuje wszystkie stany: Missing, Draft, Approved, Override, etc.
 */

import React, { useState } from 'react';
import { Order, OutcomePlan, OutcomePlanStatus, ViewMode } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { useUser } from '../../contexts/UserContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { OutcomeHeaderStatus } from './OutcomePlanComponents';
import { OutcomePlanWizard } from './OutcomePlanWizard';
import { AIDraftModal } from './AIDraftModal';
import { ApprovedPlanView } from './ApprovedPlanView';
import { OutcomeSnapshot } from './OutcomeSnapshot';
import { 
  determinePlanStatus, 
  generateTrackingChecklist, 
  assessPlanStrength 
} from '../../services/outcomePlanService';
import { 
  FileText, 
  Sparkles, 
  AlertCircle, 
  CheckCircle2, 
  Lock, 
  Edit,
  Eye
} from 'lucide-react';

interface OutcomePlanTabProps {
  order: Order;
  viewMode: ViewMode;
  onUpdateOrder: (updates: Partial<Order>) => void;
}

export function OutcomePlanTab({ order, viewMode, onUpdateOrder }: OutcomePlanTabProps) {
  const { lang } = useI18n();
  const { user } = useUser();

  const outcomePlan = order.outcomePlan;
  const [isEditing, setIsEditing] = useState(false);
  const [showAIDraft, setShowAIDraft] = useState(false);

  // Determine current user role for this project
  const currentUserRole: 'CLIENT' | 'PM' | 'ADMIN' = 
    viewMode === 'client' ? 'CLIENT' :
    (viewMode === 'admin' || viewMode === 'production_manager') ? 'ADMIN' : 'CLIENT';

  // Handle save from wizard
  const handleSavePlan = (planData: Partial<OutcomePlan>) => {
    const status = determinePlanStatus(planData);
    const { strength, score, reasons, missingFields } = assessPlanStrength(planData, lang);

    const newPlan: OutcomePlan = {
      id: outcomePlan?.id || `outcome-${order.id}-${Date.now()}`,
      projectId: order.id,
      orderId: order.id,
      status,
      version: outcomePlan?.version || 1,
      isLocked: false,
      aiDraftUsed: false,
      signatures: outcomePlan?.signatures || [],
      changeLog: outcomePlan?.changeLog || [],
      strength,
      strengthReasons: reasons,
      missingFields,
      createdByUserId: outcomePlan?.createdByUserId || user?.id || '',
      createdByName: outcomePlan?.createdByName || user?.name || '',
      createdAt: outcomePlan?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...planData,
      businessGoal: planData.businessGoal!,
      primaryKPI: planData.primaryKPI!,
      secondaryKPIs: planData.secondaryKPIs || [],
      channels: planData.channels || [],
      primaryCTA: planData.primaryCTA!,
      trackingItems: planData.trackingItems || []
    };

    onUpdateOrder({ outcomePlan: newPlan });
    setIsEditing(false);
  };

  // Handle AI Draft acceptance
  const handleAcceptAIDraft = (draft: any) => {
    // Auto-populate form with AI Draft data
    const trackingItems = generateTrackingChecklist(
      draft.businessGoal,
      draft.channels,
      lang
    );

    const planData: Partial<OutcomePlan> = {
      businessGoal: draft.businessGoal,
      businessGoalDescription: draft.businessGoalReason,
      primaryKPI: draft.primaryKPI,
      secondaryKPIs: draft.secondaryKPIs,
      channels: draft.channels,
      primaryCTA: draft.primaryCTA,
      trackingItems,
      aiDraft: draft,
      aiDraftUsed: true
    };

    handleSavePlan(planData);
    setShowAIDraft(false);
  };

  // Handle approval
  const handleApprovePlan = () => {
    if (!outcomePlan) return;

    const newSignature = {
      userId: user?.id || '',
      userName: user?.name || '',
      userRole: currentUserRole,
      signedAt: new Date().toISOString()
    };

    const signatures = [...(outcomePlan.signatures || []), newSignature];
    const hasClientSig = signatures.some(s => s.userRole === 'CLIENT');
    const hasPMSig = signatures.some(s => s.userRole === 'PM' || s.userRole === 'ADMIN');

    const updatedPlan: OutcomePlan = {
      ...outcomePlan,
      signatures,
      status: (hasClientSig && hasPMSig) ? 'APPROVED' : 'NEEDS_REVIEW',
      approvedAt: (hasClientSig && hasPMSig) ? new Date().toISOString() : undefined,
      isLocked: (hasClientSig && hasPMSig),
      updatedAt: new Date().toISOString()
    };

    onUpdateOrder({ outcomePlan: updatedPlan });
  };

  // Check if current user can approve
  const canApprove = () => {
    if (!outcomePlan || outcomePlan.status !== 'NEEDS_REVIEW') return false;
    
    const hasUserSigned = outcomePlan.signatures.some(s => s.userId === user?.id);
    if (hasUserSigned) return false;

    return true;
  };

  // ============================================================================
  // RENDER BASED ON STATUS
  // ============================================================================

  // TALENT VIEW - Show simplified Outcome Snapshot
  if (viewMode === 'talent') {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Eye className="w-5 h-5 text-gray-500" />
              {lang === 'pl' ? 'Outcome Snapshot' : 'Outcome Snapshot'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              {lang === 'pl'
                ? 'Uproszczony widok celu i strategii projektu'
                : 'Simplified view of project goal and strategy'}
            </p>
          </div>
        </div>

        {outcomePlan && outcomePlan.status !== 'MISSING' ? (
          <OutcomeSnapshot plan={outcomePlan} />
        ) : (
          <Card className="p-8 text-center">
            <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-600">
              {lang === 'pl'
                ? 'Outcome Plan nie został jeszcze utworzony przez klienta.'
                : 'Outcome Plan has not been created by client yet.'}
            </p>
          </Card>
        )}
      </div>
    );
  }

  // ============================================================================
  // CLIENT / PM / ADMIN VIEW
  // ============================================================================

  // If editing - show wizard
  if (isEditing) {
    return (
      <div className="space-y-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">
            {outcomePlan 
              ? (lang === 'pl' ? 'Edytuj Outcome Plan' : 'Edit Outcome Plan')
              : (lang === 'pl' ? 'Utwórz Outcome Plan' : 'Create Outcome Plan')
            }
          </h2>
        </div>

        <OutcomePlanWizard
          existingPlan={outcomePlan}
          projectId={order.id}
          orderId={order.id}
          onSave={handleSavePlan}
          onCancel={() => setIsEditing(false)}
          onAIDraft={() => setShowAIDraft(true)}
        />

        {/* AI Draft Modal */}
        <AIDraftModal
          open={showAIDraft}
          onClose={() => setShowAIDraft(false)}
          onAccept={handleAcceptAIDraft}
        />
      </div>
    );
  }

  // Status-based rendering
  const status = outcomePlan?.status || 'MISSING';

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <FileText className="w-5 h-5 text-gray-500" />
            {lang === 'pl' ? 'Outcome Plan' : 'Outcome Plan'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {lang === 'pl'
              ? 'Strategiczny kręgosłup projektu: cel, KPI, dystrybucja, tracking'
              : 'Strategic spine of project: goal, KPIs, distribution, tracking'}
          </p>
        </div>

        {outcomePlan && (
          <OutcomeHeaderStatus status={status} version={outcomePlan.version} />
        )}
      </div>

      {/* STATUS: MISSING */}
      {status === 'MISSING' && (
        <Card className="p-8 text-center">
          <div className="max-w-lg mx-auto space-y-4">
            <AlertCircle className="w-16 h-16 text-orange-500 mx-auto" />
            
            <div>
              <h3 className="text-lg font-medium mb-2">
                {lang === 'pl' ? 'Nie masz jeszcze Outcome Plan' : 'You don\'t have Outcome Plan yet'}
              </h3>
              <p className="text-gray-600">
                {lang === 'pl'
                  ? 'Zdefiniujmy wynik filmu w 2 min — wtedy produkcja idzie szybciej i bez nieporozumień.'
                  : 'Let\'s define video outcome in 2 min — production will be faster and smoother.'}
              </p>
            </div>

            <div className="flex items-center gap-3 justify-center pt-4">
              <Button onClick={() => setShowAIDraft(true)} variant="outline" className="border-purple-300 text-purple-700">
                <Sparkles className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'AI Draft (60 sec)' : 'AI Draft (60 sec)'}
              </Button>
              
              <Button onClick={() => setIsEditing(true)}>
                <FileText className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'Wypełnij ręcznie' : 'Fill manually'}
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* STATUS: DRAFT / PARTIAL */}
      {(status === 'DRAFT' || status === 'PARTIAL') && outcomePlan && (
        <div className="space-y-4">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {status === 'DRAFT' && (
                lang === 'pl'
                  ? 'Plan w trybie szkicu. Uzupełnij wymagane pola żeby przejść dalej.'
                  : 'Plan in draft mode. Complete required fields to proceed.'
              )}
              {status === 'PARTIAL' && (
                <>
                  {lang === 'pl' ? 'Brakuje: ' : 'Missing: '}
                  <strong>{outcomePlan.missingFields?.join(', ')}</strong>
                </>
              )}
            </AlertDescription>
          </Alert>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium mb-1">
                  {lang === 'pl' ? 'Plan niekompletny' : 'Plan incomplete'}
                </h3>
                <p className="text-sm text-gray-600">
                  {lang === 'pl'
                    ? 'Uzupełnij brakujące pola żeby plan mógł zostać zatwierdzony.'
                    : 'Complete missing fields so plan can be approved.'}
                </p>
              </div>

              <Button onClick={() => setIsEditing(true)}>
                <Edit className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'Uzupełnij teraz' : 'Complete now'}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* STATUS: NEEDS_REVIEW */}
      {status === 'NEEDS_REVIEW' && outcomePlan && (
        <div className="space-y-4">
          <Alert className="bg-purple-50 border-purple-200">
            <CheckCircle2 className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-purple-900">
              {lang === 'pl'
                ? 'Plan gotowy do zatwierdzenia! Sprawdź czy wszystko się zgadza i zatwierdź.'
                : 'Plan ready for approval! Check if everything looks good and approve.'}
            </AlertDescription>
          </Alert>

          <ApprovedPlanView
            plan={outcomePlan}
            onEdit={() => setIsEditing(true)}
            onApprove={canApprove() ? handleApprovePlan : undefined}
            canApprove={canApprove()}
            currentUserRole={currentUserRole}
          />
        </div>
      )}

      {/* STATUS: APPROVED */}
      {status === 'APPROVED' && outcomePlan && (
        <div className="space-y-4">
          <Alert className="bg-green-50 border-green-200">
            <Lock className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-900">
              {lang === 'pl'
                ? 'Plan zatwierdzony i zablokowany. Zmiany wymagają utworzenia nowej wersji.'
                : 'Plan approved and locked. Changes require creating new version.'}
            </AlertDescription>
          </Alert>

          <ApprovedPlanView
            plan={outcomePlan}
            onEdit={viewMode === 'admin' || viewMode === 'production_manager' ? () => setIsEditing(true) : undefined}
            currentUserRole={currentUserRole}
          />
        </div>
      )}

      {/* STATUS: OVERRIDDEN */}
      {status === 'OVERRIDDEN' && outcomePlan && (
        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {lang === 'pl'
                ? `Produkcja wystartowała bez zatwierdzonego planu. Powód: ${outcomePlan.override?.reason || 'Nie podano'}`
                : `Production started without approved plan. Reason: ${outcomePlan.override?.reason || 'Not specified'}`}
            </AlertDescription>
          </Alert>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium mb-1">
                  {lang === 'pl' ? 'Uzupełnij plan teraz' : 'Complete plan now'}
                </h3>
                <p className="text-sm text-gray-600">
                  {lang === 'pl'
                    ? 'Produkcja idzie, ale lepiej uzupełnić plan żeby uniknąć niezgodności.'
                    : 'Production is running, but better complete plan to avoid misalignment.'}
                </p>
              </div>

              <Button onClick={() => setIsEditing(true)}>
                <Edit className="w-4 h-4 mr-2" />
                {lang === 'pl' ? 'Uzupełnij teraz' : 'Complete now'}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* AI Draft Modal */}
      <AIDraftModal
        open={showAIDraft}
        onClose={() => setShowAIDraft(false)}
        onAccept={handleAcceptAIDraft}
      />
    </div>
  );
}

export default OutcomePlanTab;
