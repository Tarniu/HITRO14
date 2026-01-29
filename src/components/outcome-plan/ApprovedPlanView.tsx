/**
 * APPROVED PLAN VIEW
 * 
 * Widok zatwierdzonego/locked Outcome Plan z podpisami, datami, exportem
 */

import React from 'react';
import { OutcomePlan } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import {
  BUSINESS_GOAL_LABELS,
  KPI_LABELS,
  CHANNEL_LABELS,
  CTA_LABELS,
  TRACKING_ITEM_LABELS
} from '../../services/outcomePlanService';
import { ApprovalBar } from './OutcomePlanComponents';
import { OutcomeStrengthMeter } from './OutcomeStrengthMeter';
import { 
  Download, 
  Share2, 
  Copy, 
  CheckCircle2,
  Edit,
  Lock
} from 'lucide-react';
import { toast } from 'sonner';

interface ApprovedPlanViewProps {
  plan: OutcomePlan;
  onEdit?: () => void;
  onApprove?: () => void;
  canApprove?: boolean;
  currentUserRole: 'CLIENT' | 'PM' | 'ADMIN';
}

export function ApprovedPlanView({
  plan,
  onEdit,
  onApprove,
  canApprove = false,
  currentUserRole
}: ApprovedPlanViewProps) {
  const { lang } = useI18n();

  const isLocked = plan.isLocked || plan.status === 'APPROVED';

  // Export handlers
  const handleExportPDF = () => {
    // TODO: Implement PDF export
    toast.success(lang === 'pl' ? 'Export PDF w przygotowaniu...' : 'PDF export in progress...');
  };

  const handleCopyToClipboard = () => {
    const text = generatePlanText(plan, lang);
    navigator.clipboard.writeText(text);
    toast.success(lang === 'pl' ? 'Plan skopiowany do schowka' : 'Plan copied to clipboard');
  };

  const handleShareLink = () => {
    const url = `${window.location.origin}/projects/${plan.projectId}?tab=outcome-plan`;
    navigator.clipboard.writeText(url);
    toast.success(lang === 'pl' ? 'Link skopiowany' : 'Link copied');
  };

  return (
    <div className="space-y-6">
      {/* Actions bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {isLocked && (
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Lock className="w-3 h-3 mr-1" />
              {lang === 'pl' ? 'Zablokowany' : 'Locked'}
            </Badge>
          )}
          <Badge variant="outline">
            v{plan.version}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleCopyToClipboard}>
            <Copy className="w-4 h-4 mr-2" />
            {lang === 'pl' ? 'Kopiuj' : 'Copy'}
          </Button>
          
          <Button variant="outline" size="sm" onClick={handleShareLink}>
            <Share2 className="w-4 h-4 mr-2" />
            {lang === 'pl' ? 'Udostępnij' : 'Share'}
          </Button>
          
          <Button variant="outline" size="sm" onClick={handleExportPDF}>
            <Download className="w-4 h-4 mr-2" />
            PDF
          </Button>

          {onEdit && !isLocked && (
            <Button size="sm" onClick={onEdit}>
              <Edit className="w-4 h-4 mr-2" />
              {lang === 'pl' ? 'Edytuj' : 'Edit'}
            </Button>
          )}
        </div>
      </div>

      {/* Strength meter */}
      <OutcomeStrengthMeter
        strength={plan.strength}
        score={100} // Approved plan is always 100
        reasons={plan.strengthReasons || []}
        missingFields={[]}
      />

      {/* Main content */}
      <Card className="p-6 space-y-6">
        {/* 1. Business Goal */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {lang === 'pl' ? 'Cel biznesowy' : 'Business goal'}
          </h3>
          <div className="space-y-1">
            <p className="font-medium">
              {BUSINESS_GOAL_LABELS[plan.businessGoal][lang]}
            </p>
            {plan.businessGoalDescription && (
              <p className="text-sm text-gray-600">
                {plan.businessGoalDescription}
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* 2. KPIs */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {lang === 'pl' ? 'KPIs' : 'KPIs'}
          </h3>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-600">
                {lang === 'pl' ? 'Główny' : 'Primary'}
              </Badge>
              <span>{KPI_LABELS[plan.primaryKPI][lang]}</span>
            </div>
            
            {plan.secondaryKPIs && plan.secondaryKPIs.length > 0 && (
              <div className="pl-4 space-y-1">
                <p className="text-xs text-gray-500">
                  {lang === 'pl' ? 'Dodatkowe:' : 'Secondary:'}
                </p>
                {plan.secondaryKPIs.map((kpi, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <span className="text-gray-400">•</span>
                    <span>{KPI_LABELS[kpi][lang]}</span>
                  </div>
                ))}
              </div>
            )}

            {plan.kpiNotes && (
              <p className="text-sm text-gray-600 mt-2">
                {plan.kpiNotes}
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* 3. Channels */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {lang === 'pl' ? 'Kanały dystrybucji' : 'Distribution channels'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {plan.channels.map((channel, idx) => (
              <Badge key={idx} variant="outline" className="flex items-center gap-1">
                <span>{CHANNEL_LABELS[channel].icon}</span>
                <span>{CHANNEL_LABELS[channel][lang]}</span>
              </Badge>
            ))}
          </div>
          {plan.channelNotes && (
            <p className="text-sm text-gray-600 mt-2">
              {plan.channelNotes}
            </p>
          )}
        </div>

        <Separator />

        {/* 4. Primary CTA */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {lang === 'pl' ? 'Główne CTA' : 'Primary CTA'}
          </h3>
          <div className="space-y-1">
            <p className="font-medium">
              {plan.primaryCTA === 'CUSTOM' && plan.primaryCTACustom
                ? plan.primaryCTACustom
                : CTA_LABELS[plan.primaryCTA][lang]
              }
            </p>
            {plan.ctaNotes && (
              <p className="text-sm text-gray-600">
                {plan.ctaNotes}
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* 5. Tracking */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">
            {lang === 'pl' ? 'Tracking setup' : 'Tracking setup'}
          </h3>
          <div className="space-y-2">
            {plan.trackingItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <CheckCircle2 className={`w-4 h-4 mt-0.5 ${item.completed ? 'text-green-600' : 'text-gray-300'}`} />
                <div className="flex-1">
                  <p className={`text-sm ${item.completed ? 'text-gray-900' : 'text-gray-500'}`}>
                    {TRACKING_ITEM_LABELS[item.type][lang]}
                  </p>
                  {item.notes && (
                    <p className="text-xs text-gray-500 mt-0.5">
                      {item.notes}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Advanced fields (if present) */}
        {(plan.audience || plan.targetGeo || plan.offerAngle || plan.constraints) && (
          <>
            <Separator />
            
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-gray-500">
                {lang === 'pl' ? 'Szczegóły zaawansowane' : 'Advanced details'}
              </h3>

              {plan.audience && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {lang === 'pl' ? 'Audience / ICP' : 'Audience / ICP'}
                  </p>
                  <p className="text-sm">{plan.audience}</p>
                </div>
              )}

              {plan.targetGeo && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {lang === 'pl' ? 'Geografia' : 'Geography'}
                  </p>
                  <p className="text-sm">{plan.targetGeo}</p>
                </div>
              )}

              {plan.offerAngle && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {lang === 'pl' ? 'Offer angle' : 'Offer angle'}
                  </p>
                  <p className="text-sm">{plan.offerAngle}</p>
                </div>
              )}

              {plan.constraints && (
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {lang === 'pl' ? 'Ograniczenia' : 'Constraints'}
                  </p>
                  <p className="text-sm">{plan.constraints}</p>
                </div>
              )}
            </div>
          </>
        )}
      </Card>

      {/* Approval signatures */}
      <ApprovalBar
        signatures={plan.signatures}
        approvedAt={plan.approvedAt}
        onApprove={onApprove}
        canApprove={canApprove}
        currentUserRole={currentUserRole}
      />

      {/* AI Draft info (if used) */}
      {plan.aiDraftUsed && plan.aiDraft && (
        <Card className="p-4 bg-purple-50 border-purple-200">
          <div className="flex items-start gap-3">
            <div className="text-purple-600 mt-0.5">✨</div>
            <div className="flex-1">
              <p className="text-sm text-purple-900">
                {lang === 'pl'
                  ? `Plan wygenerowany z pomocą AI (Confidence: ${plan.aiDraft.confidence})`
                  : `Plan generated with AI assistance (Confidence: ${plan.aiDraft.confidence})`}
              </p>
              {plan.aiDraft.assumptions && plan.aiDraft.assumptions.length > 0 && (
                <ul className="text-xs text-purple-800 mt-2 space-y-0.5">
                  {plan.aiDraft.assumptions.map((assumption, idx) => (
                    <li key={idx}>• {assumption}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Metadata */}
      <Card className="p-4 bg-gray-50">
        <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
          <div>
            <p className="font-medium text-gray-700 mb-1">
              {lang === 'pl' ? 'Utworzony przez' : 'Created by'}
            </p>
            <p>{plan.createdByName}</p>
            <p className="text-gray-500">
              {new Date(plan.createdAt).toLocaleString(lang)}
            </p>
          </div>

          {plan.updatedAt && plan.updatedAt !== plan.createdAt && (
            <div>
              <p className="font-medium text-gray-700 mb-1">
                {lang === 'pl' ? 'Ostatnia aktualizacja' : 'Last updated'}
              </p>
              <p>{plan.updatedByName || plan.createdByName}</p>
              <p className="text-gray-500">
                {new Date(plan.updatedAt).toLocaleString(lang)}
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

// Helper function to generate plain text version
function generatePlanText(plan: OutcomePlan, lang: 'pl' | 'en'): string {
  const lines: string[] = [];

  lines.push(`=== OUTCOME PLAN v${plan.version} ===`);
  lines.push('');
  
  lines.push(`${lang === 'pl' ? 'Cel biznesowy' : 'Business goal'}: ${BUSINESS_GOAL_LABELS[plan.businessGoal][lang]}`);
  if (plan.businessGoalDescription) {
    lines.push(plan.businessGoalDescription);
  }
  lines.push('');

  lines.push(`${lang === 'pl' ? 'Główny KPI' : 'Primary KPI'}: ${KPI_LABELS[plan.primaryKPI][lang]}`);
  if (plan.secondaryKPIs && plan.secondaryKPIs.length > 0) {
    lines.push(`${lang === 'pl' ? 'Dodatkowe KPI' : 'Secondary KPIs'}: ${plan.secondaryKPIs.map(k => KPI_LABELS[k][lang]).join(', ')}`);
  }
  lines.push('');

  lines.push(`${lang === 'pl' ? 'Kanały' : 'Channels'}: ${plan.channels.map(c => CHANNEL_LABELS[c][lang]).join(', ')}`);
  lines.push('');

  const cta = plan.primaryCTA === 'CUSTOM' && plan.primaryCTACustom
    ? plan.primaryCTACustom
    : CTA_LABELS[plan.primaryCTA][lang];
  lines.push(`${lang === 'pl' ? 'Główne CTA' : 'Primary CTA'}: ${cta}`);
  lines.push('');

  lines.push(`${lang === 'pl' ? 'Tracking' : 'Tracking'}:`);
  plan.trackingItems.forEach(item => {
    lines.push(`  ${item.completed ? '✓' : '☐'} ${TRACKING_ITEM_LABELS[item.type][lang]}`);
  });
  lines.push('');

  if (plan.approvedAt) {
    lines.push(`${lang === 'pl' ? 'Zatwierdzony' : 'Approved'}: ${new Date(plan.approvedAt).toLocaleDateString(lang)}`);
  }

  return lines.join('\n');
}

export default ApprovedPlanView;
