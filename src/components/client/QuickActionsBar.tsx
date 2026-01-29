/**
 * QUICK ACTIONS BAR - Szybki dostęp do 5 głównych akcji klienta
 * 
 * 5 kafelków z ikonami: Opłać, Zatwierdź, Dodaj asset, Umów konsultację, Zaproś współpracownika
 * Każda akcja pokazuje stan: Enabled / Disabled + tooltip dlaczego zablokowane
 */

import { useState } from 'react';
import { 
  CreditCard, 
  CheckCircle, 
  Upload, 
  Calendar, 
  UserPlus,
  HelpCircle
} from 'lucide-react';
import { Order } from '../../types/core';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

type QuickAction = {
  id: 'pay' | 'approve' | 'upload' | 'consult' | 'invite';
  label: string;
  icon: React.ReactNode;
  enabled: boolean;
  disabledReason?: string;
  onClick: () => void;
};

type QuickActionsBarProps = {
  order?: Order;
  unpaidOrders?: Order[];
  pendingApprovals?: { type: string; orderId: string; label: string }[];
  missingAssets?: { type: string; orderId: string; label: string }[];
  onPayClick: () => void;
  onApproveClick: () => void;
  onUploadClick: () => void;
  onConsultClick: () => void;
  onInviteClick: () => void;
};

export function QuickActionsBar({
  order,
  unpaidOrders = [],
  pendingApprovals = [],
  missingAssets = [],
  onPayClick,
  onApproveClick,
  onUploadClick,
  onConsultClick,
  onInviteClick,
}: QuickActionsBarProps) {
  
  // Determine enabled states
  const hasUnpaidOrders = unpaidOrders.length > 0;
  const hasPendingApprovals = pendingApprovals.length > 0;
  const hasMissingAssets = missingAssets.length > 0;
  
  // Always allow consultation and invite
  const canConsult = true;
  const canInvite = true;

  const actions: QuickAction[] = [
    {
      id: 'pay',
      label: 'Opłać',
      icon: <CreditCard className="w-6 h-6" />,
      enabled: hasUnpaidOrders,
      disabledReason: hasUnpaidOrders 
        ? undefined 
        : 'Wszystkie projekty są opłacone',
      onClick: onPayClick,
    },
    {
      id: 'approve',
      label: 'Zatwierdź',
      icon: <CheckCircle className="w-6 h-6" />,
      enabled: hasPendingApprovals,
      disabledReason: hasPendingApprovals
        ? undefined
        : 'Brak materiałów czekających na akceptację',
      onClick: onApproveClick,
    },
    {
      id: 'upload',
      label: 'Dodaj asset',
      icon: <Upload className="w-6 h-6" />,
      enabled: hasMissingAssets || true, // Always enabled (client can add optional assets)
      disabledReason: undefined,
      onClick: onUploadClick,
    },
    {
      id: 'consult',
      label: 'Umów konsultację',
      icon: <Calendar className="w-6 h-6" />,
      enabled: canConsult,
      disabledReason: undefined,
      onClick: onConsultClick,
    },
    {
      id: 'invite',
      label: 'Zaproś współpracownika',
      icon: <UserPlus className="w-6 h-6" />,
      enabled: canInvite,
      disabledReason: undefined,
      onClick: onInviteClick,
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">Szybkie akcje</h3>
        <HelpCircle className="w-4 h-4 text-gray-400" />
      </div>
      
      <div className="grid grid-cols-5 gap-3">
        {actions.map((action) => (
          <QuickActionButton key={action.id} action={action} />
        ))}
      </div>
    </div>
  );
}

function QuickActionButton({ action }: { action: QuickAction }) {
  const buttonClasses = action.enabled
    ? 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 cursor-pointer'
    : 'bg-gray-50 text-gray-400 cursor-not-allowed opacity-60';

  const button = (
    <button
      onClick={action.enabled ? action.onClick : undefined}
      disabled={!action.enabled}
      className={`
        flex flex-col items-center justify-center gap-2 p-4 rounded-lg transition-all
        ${buttonClasses}
      `}
    >
      {action.icon}
      <span className="text-xs font-medium text-center leading-tight">
        {action.label}
      </span>
    </button>
  );

  if (!action.enabled && action.disabledReason) {
    return (
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            {button}
          </TooltipTrigger>
          <TooltipContent side="bottom" className="max-w-xs">
            <p className="text-xs">{action.disabledReason}</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return button;
}
