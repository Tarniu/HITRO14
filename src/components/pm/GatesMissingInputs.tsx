/**
 * GATES & MISSING INPUTS
 * 
 * Checklist of what's ready vs missing to start production
 */

import { CheckCircle, AlertTriangle, HelpCircle, ChevronRight } from 'lucide-react';
import { Order } from '../../types/core';

type GatesMissingInputsProps = {
  order: Order;
  language: 'pl' | 'en';
  onActionClick?: (gateType: string, action: string) => void;
};

type GateStatus = 'COMPLETE' | 'MISSING' | 'TBD';

type Gate = {
  type: string;
  label: string;
  status: GateStatus;
  owner: 'CLIENT' | 'PM' | 'SYSTEM' | 'ADMIN';
  action?: string;
  details?: string;
};

export function GatesMissingInputs({ order, language, onActionClick }: GatesMissingInputsProps) {
  // Generate gates based on order data
  const generateGates = (): Gate[] => {
    const gates: Gate[] = [];

    // 1. Brief
    gates.push({
      type: 'BRIEF',
      label: language === 'pl' ? 'Brief' : 'Brief',
      status: order.brief && order.briefQuality !== 'INCOMPLETE' ? 'COMPLETE' : 'MISSING',
      owner: 'CLIENT',
      action: order.brief ? 'view' : 'request',
      details: order.brief 
        ? (language === 'pl' ? 'Brief kompletny' : 'Brief complete')
        : (language === 'pl' ? 'Wymagane uzupełnienie briefu' : 'Brief completion required')
    });

    // 2. Brand Assets
    gates.push({
      type: 'BRAND_ASSETS',
      label: language === 'pl' ? 'Brand assets' : 'Brand assets',
      status: order.brandAssets && order.brandAssets.length > 0 ? 'COMPLETE' : 'MISSING',
      owner: 'CLIENT',
      action: order.brandAssets?.length ? 'view' : 'request',
      details: order.brandAssets?.length 
        ? `${order.brandAssets.length} ${language === 'pl' ? 'plików' : 'files'}`
        : (language === 'pl' ? 'Brak plików marki' : 'No brand files')
    });

    // 3. Location
    gates.push({
      type: 'LOCATION',
      label: language === 'pl' ? 'Lokalizacja' : 'Location',
      status: order.locationStatus === 'CONFIRMED' 
        ? 'COMPLETE' 
        : order.locationStatus === 'TBD' 
        ? 'TBD' 
        : 'MISSING',
      owner: 'CLIENT',
      action: order.locationStatus === 'CONFIRMED' ? 'view' : 'confirm',
      details: order.location || (language === 'pl' ? 'Do ustalenia' : 'To be determined')
    });

    // 4. Approver
    gates.push({
      type: 'APPROVER',
      label: language === 'pl' ? 'Decydent' : 'Approver',
      status: order.approvers && order.approvers.length > 0 ? 'COMPLETE' : 'MISSING',
      owner: 'CLIENT',
      action: order.approvers?.length ? 'view' : 'request',
      details: order.approvers?.length 
        ? `${order.approvers.length} ${language === 'pl' ? 'osób' : 'people'}`
        : (language === 'pl' ? 'Nie wskazano decydenta' : 'No approver set')
    });

    // 5. Payment Method
    gates.push({
      type: 'PAYMENT',
      label: language === 'pl' ? 'Płatność' : 'Payment',
      status: order.paymentMethod ? 'COMPLETE' : 'MISSING',
      owner: order.paymentStatus === 'PAID' ? 'SYSTEM' : 'ADMIN',
      action: order.paymentMethod ? 'view' : 'escalate',
      details: order.paymentMethod 
        ? (language === 'pl' ? 'Metoda ustawiona' : 'Method set')
        : (language === 'pl' ? 'Wymaga konfiguracji' : 'Requires setup')
    });

    return gates;
  };

  const gates = generateGates();
  const completeCount = gates.filter(g => g.status === 'COMPLETE').length;
  const totalCount = gates.length;
  const progress = (completeCount / totalCount) * 100;

  // Status icon
  const getStatusIcon = (status: GateStatus) => {
    switch (status) {
      case 'COMPLETE':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'MISSING':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'TBD':
        return <HelpCircle className="w-5 h-5 text-orange-600" />;
    }
  };

  // Owner badge
  const getOwnerBadge = (owner: Gate['owner']) => {
    const colors = {
      CLIENT: 'bg-blue-100 text-blue-700',
      PM: 'bg-purple-100 text-purple-700',
      SYSTEM: 'bg-gray-100 text-gray-700',
      ADMIN: 'bg-orange-100 text-orange-700'
    };

    const labels = {
      CLIENT: language === 'pl' ? 'Klient' : 'Client',
      PM: 'PM',
      SYSTEM: language === 'pl' ? 'System' : 'System',
      ADMIN: 'Admin'
    };

    return (
      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[owner]}`}>
        {labels[owner]}
      </span>
    );
  };

  // Action button
  const getActionButton = (gate: Gate) => {
    const actionLabels: Record<string, { pl: string; en: string }> = {
      view: { pl: 'Zobacz', en: 'View' },
      request: { pl: 'Poproś', en: 'Request' },
      confirm: { pl: 'Potwierdź', en: 'Confirm' },
      escalate: { pl: 'Eskaluj', en: 'Escalate' }
    };

    const label = gate.action ? actionLabels[gate.action][language] : '';

    return (
      <button
        onClick={() => onActionClick?.(gate.type, gate.action || '')}
        className="inline-flex items-center gap-1 px-3 py-1 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded transition-colors"
      >
        {label}
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    );
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900">
          {language === 'pl' ? 'Co brakuje do startu' : 'What\'s Missing to Start'}
        </h3>
        
        {/* Progress Summary */}
        <div className="flex items-center gap-2">
          <span className={`text-sm font-medium ${
            completeCount === totalCount ? 'text-green-600' :
            completeCount >= totalCount / 2 ? 'text-orange-600' :
            'text-red-600'
          }`}>
            {completeCount}/{totalCount} {language === 'pl' ? 'gotowe' : 'ready'}
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`absolute top-0 left-0 h-full transition-all duration-500 ${
            progress === 100 ? 'bg-green-500' :
            progress >= 60 ? 'bg-orange-500' :
            'bg-red-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Gates Checklist */}
      <div className="space-y-3">
        {gates.map((gate) => (
          <div 
            key={gate.type}
            className={`
              flex items-center gap-3 p-3 rounded-lg border
              ${gate.status === 'COMPLETE' ? 'bg-green-50 border-green-200' :
                gate.status === 'TBD' ? 'bg-orange-50 border-orange-200' :
                'bg-red-50 border-red-200'}
            `}
          >
            {/* Status Icon */}
            <div className="flex-shrink-0">
              {getStatusIcon(gate.status)}
            </div>

            {/* Gate Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-gray-900">{gate.label}</span>
                {getOwnerBadge(gate.owner)}
              </div>
              <div className="text-sm text-gray-600">
                {gate.details}
              </div>
            </div>

            {/* Action Button */}
            {gate.action && (
              <div className="flex-shrink-0">
                {getActionButton(gate)}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Summary Message */}
      <div className={`
        p-3 rounded-lg text-sm
        ${completeCount === totalCount 
          ? 'bg-green-100 text-green-800'
          : 'bg-orange-100 text-orange-800'}
      `}>
        {completeCount === totalCount ? (
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            <span>
              {language === 'pl' 
                ? '✓ Wszystkie gate\'y gotowe - można startować!'
                : '✓ All gates ready - good to start!'}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>
              {language === 'pl' 
                ? `Brakuje ${totalCount - completeCount} elementów - możesz je uzupełnić po akceptacji`
                : `${totalCount - completeCount} items missing - you can complete after acceptance`}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
