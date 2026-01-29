/**
 * CLIENT MISSION CONTROL DASHBOARD
 * 
 * Nowy dashboard projektu dla klienta z maksymalną klarownością:
 * - Klient zawsze wie jedną rzecz, którą ma zrobić teraz
 * - Dlaczego, do kiedy, co się stanie jeśli tego nie zrobi
 * - Zero ogólnych belek typu "potrzebna odpowiedź" bez wskazania akcji
 * 
 * Struktura:
 * 1. Header projektu
 * 2. Next Action Hero (najważniejsza sekcja)
 * 3. Quick Actions Bar
 * 4. SLA & Update Timer
 * 5. At Risk / Risk Banner (tylko gdy występuje)
 * 6. Activity Feed
 * 7. Project Snapshot
 */

import { useState } from 'react';
import { Order, User } from '../../types/core';
import { ArrowLeft, ExternalLink, User as UserIcon } from 'lucide-react';
import { NextActionHero } from './NextActionHero';
import { QuickActionsBar } from './QuickActionsBar';
import { SLAWidget } from './SLAWidget';
import { RiskBanner } from './RiskBanner';
import { ActivityFeed } from './ActivityFeed';
import { ProjectSnapshot } from './ProjectSnapshot';
import { ActivityFeedEnhanced } from './ActivityFeedEnhanced';
import { generateEventsForOrder } from '../../services/activityEventGenerator';
import { CostSummaryCard } from './CostSummaryCard';

type ClientMissionControlProps = {
  order: Order;
  user: User;
  onBack: () => void;
  onPayClick: () => void;
  onApproveClick: () => void;
  onFeedbackClick: () => void;
  onUploadClick: () => void;
  onConsultClick: () => void;
  onInviteClick: () => void;
  onScheduleClick: () => void;
  onBriefClick: () => void;
  onAskQuestion: () => void;
  onViewFullHistory?: () => void;
};

export function ClientMissionControl({
  order,
  user,
  onBack,
  onPayClick,
  onApproveClick,
  onFeedbackClick,
  onUploadClick,
  onConsultClick,
  onInviteClick,
  onScheduleClick,
  onBriefClick,
  onAskQuestion,
  onViewFullHistory,
}: ClientMissionControlProps) {
  // Determine risk level
  const riskLevel = determineRiskLevel(order);
  
  // Get unpaid orders and pending items
  const unpaidOrders = order.paymentStatus !== 'PAID' ? [order] : [];
  const pendingApprovals = getPendingApprovals(order);
  const missingAssets = getMissingAssets(order);

  // Calculate next update time (example: 2 hours from now)
  const nextUpdateAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
  
  // Get activities - use generateEventsForOrder instead of manual creation
  const activities = generateEventsForOrder(order);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Wróć do projektów</span>
          </button>

          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold text-gray-900">{order.packageName}</h1>
                <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
                  #{order.id}
                </span>
                <StatusBadge status={order.status} />
              </div>
              
              {order.productionManagerName && (
                <p className="text-sm text-gray-600">
                  Opiekun produkcji: <span className="font-semibold">{order.productionManagerName}</span> — 
                  odpowiadamy w <span className="font-semibold">&lt;2h w dni robocze</span>
                </p>
              )}
            </div>

            <button
              onClick={onViewFullHistory}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Zobacz szczegóły projektu
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* 1. Next Action Hero */}
          <NextActionHero
            order={order}
            onPayClick={onPayClick}
            onApproveClick={onApproveClick}
            onFeedbackClick={onFeedbackClick}
            onUploadClick={onUploadClick}
            onScheduleClick={onScheduleClick}
            onBriefClick={onBriefClick}
            onAskQuestion={onAskQuestion}
          />

          {/* 2. Quick Actions Bar & SLA Widget */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <QuickActionsBar
                order={order}
                unpaidOrders={unpaidOrders}
                pendingApprovals={pendingApprovals}
                missingAssets={missingAssets}
                onPayClick={onPayClick}
                onApproveClick={onApproveClick}
                onUploadClick={onUploadClick}
                onConsultClick={onConsultClick}
                onInviteClick={onInviteClick}
              />
            </div>
            <div>
              <SLAWidget
                nextUpdateAt={nextUpdateAt}
                waitingForDecision={pendingApprovals.length > 0 ? pendingApprovals[0].label : undefined}
                slaStatus="normal"
              />
            </div>
          </div>

          {/* 2.5 Cost Summary Card (NEW) */}
          <CostSummaryCard 
            order={order}
            onViewDetails={() => {
              // TODO: Navigate to Payments & Costs tab
              console.log('Navigate to Payments tab');
            }}
          />

          {/* 3. Risk Banner (tylko gdy występuje) */}
          {riskLevel !== 'hidden' && (
            <RiskBanner
              order={order}
              riskLevel={riskLevel}
              riskTitle="Projekt wymaga decyzji, żeby dowieźć termin"
              riskDescription="Zespół czeka na Twoją odpowiedź. Jeśli nie możesz teraz odpowiedzieć, zaproponujemy alternatywy."
              solutions={[
                {
                  id: 'reschedule',
                  label: 'Przesuń termin',
                  description: 'Ustal nową datę dostawy',
                  icon: <span>📅</span>,
                  variant: 'primary',
                  onClick: onScheduleClick,
                },
                {
                  id: 'consult',
                  label: 'Porozmawiaj z opiekunem',
                  description: 'Ustal plan działania',
                  icon: <span>💬</span>,
                  variant: 'secondary',
                  onClick: onAskQuestion,
                },
                {
                  id: 'continue',
                  label: 'Działajcie dalej',
                  description: 'Kontynuuj bez mojego feedbacku',
                  icon: <span>▶️</span>,
                  variant: 'ghost',
                  onClick: () => console.log('Continue without feedback'),
                },
              ]}
            />
          )}

          {/* 4. Activity Feed & Project Snapshot */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ActivityFeedEnhanced
              events={activities}
              userRole="CLIENT"
              language="pl"
              projectName={order.packageName}
              currentMilestone={order.currentStage || 'Pre-production'}
              nextMilestone="Production"
              nextUpdateAt={nextUpdateAt}
              onActionClick={(event) => {
                // Handle action clicks based on event type
                if (event.eventType === 'PAYMENT_REQUIRED') onPayClick();
                else if (event.eventType.includes('APPROVAL')) onApproveClick();
                else if (event.eventType.includes('BRIEF')) onBriefClick();
                else if (event.eventType.includes('ASSET')) onUploadClick();
              }}
              onViewFullHistory={onViewFullHistory}
            />
            <ProjectSnapshot order={order} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// Helper Components
// ============================================================================

function StatusBadge({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; color: string }> = {
    draft: { label: 'Szkic', color: 'bg-gray-100 text-gray-700' },
    pending_payment: { label: 'Oczekuje na opłacenie', color: 'bg-yellow-100 text-yellow-700' },
    confirmed: { label: 'Potwierdzony', color: 'bg-blue-100 text-blue-700' },
    in_progress: { label: 'W trakcie', color: 'bg-green-100 text-green-700' },
    paused: { label: 'Wstrzymany', color: 'bg-orange-100 text-orange-700' },
    delayed: { label: 'Opóźniony', color: 'bg-red-100 text-red-700' },
    completed: { label: 'Ukończony', color: 'bg-emerald-100 text-emerald-700' },
    cancelled: { label: 'Anulowany', color: 'bg-gray-100 text-gray-700' },
  };

  const config = statusConfig[status] || statusConfig.draft;

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}

// ============================================================================
// Helper Functions
// ============================================================================

function determineRiskLevel(order: Order): 'hidden' | 'warning' | 'at-risk' {
  // Check if payment is overdue
  if (order.paymentStatus !== 'PAID' && order.status === 'pending_payment') {
    const daysSinceCreated = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceCreated > 2) {
      return 'at-risk';
    } else if (daysSinceCreated > 1) {
      return 'warning';
    }
  }

  // Check if feedback is overdue
  const overdueClientTasks = (order.tasks || []).filter((task) => {
    if (task.ownerType !== 'CLIENT' && task.taskOwnerType !== 'CLIENT') return false;
    if (task.status === 'DONE' || task.status === 'CANCELLED') return false;
    
    if (task.expectedEndDate) {
      const daysOverdue = Math.floor((Date.now() - new Date(task.expectedEndDate).getTime()) / (1000 * 60 * 60 * 24));
      return daysOverdue > 0;
    }
    
    return false;
  });

  if (overdueClientTasks.length > 0) {
    return 'at-risk';
  }

  return 'hidden';
}

function getPendingApprovals(order: Order): { type: string; orderId: string; label: string }[] {
  const approvals: { type: string; orderId: string; label: string }[] = [];
  
  (order.tasks || []).forEach((task) => {
    if (
      (task.ownerType === 'CLIENT' || task.taskOwnerType === 'CLIENT') &&
      task.status === 'IN_PROGRESS' &&
      task.name.toLowerCase().includes('akceptacja')
    ) {
      approvals.push({
        type: 'approval',
        orderId: order.id,
        label: task.name,
      });
    }
  });

  return approvals;
}

function getMissingAssets(order: Order): { type: string; orderId: string; label: string }[] {
  const missing: { type: string; orderId: string; label: string }[] = [];
  
  if (!order.brandId && !(order as any).brandAssets) {
    missing.push({
      type: 'brand',
      orderId: order.id,
      label: 'Brand directory',
    });
  }

  if (!(order as any).logo) {
    missing.push({
      type: 'logo',
      orderId: order.id,
      label: 'Logo',
    });
  }

  return missing;
}