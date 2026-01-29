import React from 'react';
import { OrderDetailView } from '../OrderDetailView';
import { useUser } from '../../contexts/UserContext';
import { generateNextActions } from '../../services/nextActionEngine';

function createScenario(role: string, scenario: string) {
  const now = new Date().toISOString();
  const baseOrder: any = {
    id: `e2e-${role}-${scenario}`,
    orderNumber: `E2E-${Math.floor(Math.random()*10000)}`,
    packageName: 'Explainer Video 90s',
    clientName: 'ACME Corp',
    createdAt: now,
    status: 'pending_payment',
    brief: { completenessScore: 100 },
    tasks: [],
    productionManagerId: null,
    productionManagerAssignmentStatus: 'UNASSIGNED',
    isRushProject: false,
    requiresAdminReview: false,
    members: [],
    financials: {
      baseCompensation: { amount: 1000, currency: 'PLN', paid: false },
      additionalFees: []
    }
  };

  if (scenario === 'payment_unpaid') {
    // keep default: unpaid
  }
  if (scenario === 'talent_ready_task') {
    // create a talent task ready to start
    baseOrder.tasks.push({ id: 't1', name: 'Edit video', ownerUserId: 'talent-1', ownerType: 'TALENT', status: 'pending', expectedEndDate: null });
    baseOrder.status = 'in-progress';
  }
  if (scenario === 'admin_no_pm') {
    baseOrder.productionManagerId = null;
    baseOrder.productionManagerAssignmentStatus = 'UNASSIGNED';
    baseOrder.status = 'accepted';
  }

  return baseOrder;
}

export default function NextActionE2EPage() {
  // Support both query string and hash-based queries for test runner
  let q = new URLSearchParams(window.location.search);
  if (!q.toString() && window.location.hash) {
    const hash = window.location.hash.replace('#', '');
    const idx = hash.indexOf('?');
    if (idx >= 0) {
      q = new URLSearchParams(hash.substring(idx + 1));
    }
  }
  const role = q.get('role') || 'client';
  const scenario = q.get('scenario') || 'payment_unpaid';

  const { setCurrentUser } = useUser();

  // Set a dev user in context
  const [ready, setReady] = React.useState(false);
  // UI toggles for simplified view
  const [showPrimaryDetails, setShowPrimaryDetails] = React.useState(false);
  const [blockersExpanded, setBlockersExpanded] = React.useState(false);
  const [showDebugJson, setShowDebugJson] = React.useState(false);
  // Tooltip for the primary action "more" button
  const [showPrimaryTooltip, setShowPrimaryTooltip] = React.useState(false);

  React.useEffect(() => {
    const user: any = {
      id: role === 'talent' ? 'talent-1' : role === 'admin' ? 'admin-1' : 'client-1',
      type: role === 'talent' ? 'talent' : role === 'admin' ? 'admin' : 'client',
      name: `${role} (E2E)`
    };
    setCurrentUser(user);
    // Wait one tick to ensure contexts update
    setTimeout(() => setReady(true), 0);
  }, [role, setCurrentUser]);


  const order = createScenario(role, scenario);
  // Compute next actions synchronously for debugging in E2E
  const computed = generateNextActions(order, role as any, role === 'talent' ? 'talent-1' : role === 'admin' ? 'admin-1' : 'client-1');

  const roleLabel = role === 'client' ? 'Klient' : role === 'talent' ? 'Talent' : 'Admin / PM';

  // Helpers to map priority/severity to simple color classes and better CTA copy
  const getPriorityClass = (p?: string) => {
    switch (p) {
      case 'CRITICAL': return 'bg-red-600 text-white';
      case 'HIGH': return 'bg-orange-500 text-white';
      case 'MEDIUM': return 'bg-yellow-500 text-black';
      default: return 'bg-green-500 text-white';
    }
  };

  const getSeverityClass = (s?: string) => {
    switch (s) {
      case 'CRITICAL': return 'bg-red-600 text-white';
      case 'HIGH': return 'bg-orange-500 text-white';
      case 'MEDIUM': return 'bg-yellow-500 text-black';
      default: return 'bg-gray-200 text-gray-700';
    }
  };

  const getCtaLabel = (action: any) => {
    if (!action) return '';
    if (action.category === 'PAYMENT' && action.priority === 'CRITICAL') return 'Opłać projekt teraz';
    if (action.priority === 'CRITICAL') return action.ctaLabel ? `${action.ctaLabel} teraz` : 'Zrób to teraz';
    return action.ctaLabel || 'Zobacz';
  };

  return (
    <div style={{ padding: 24 }}>
      <style>{`
        @keyframes tooltipIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-tooltip { animation: tooltipIn 180ms ease forwards; }
        .tooltip-fade { transition: opacity 150ms ease, transform 150ms ease; }
      `}</style>
      <h1 className="text-2xl mb-3">E2E NextAction Page</h1>
      <p className="text-sm text-gray-600 mb-4">Rola: <strong>{roleLabel}</strong> — scenariusz: <em>{scenario}</em></p>

      {/* Primary action summary — simplified */}
      <section className="mb-4" aria-labelledby="next-action-heading">
        <h2 id="next-action-heading" className="text-lg font-semibold mb-2">Następna akcja</h2>

        {computed.primaryAction ? (
          <div data-testid="primary-action-card" className="p-3 border rounded bg-white shadow-sm flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-gray-500">Kto: <strong>{roleLabel}</strong></div>
                <div data-testid="primary-action-priority" className={`text-xs px-2 py-1 rounded ${getPriorityClass(computed.primaryAction.priority)}`}>{computed.primaryAction.priority}</div>
              </div>

              <div data-testid="primary-action-title" className="text-lg font-bold mt-1">{computed.primaryAction.title}</div>
              <div data-testid="primary-action-short" className="text-sm text-gray-600 mt-1">{(computed.primaryAction.benefit || computed.primaryAction.description || '').split('.')[0]}</div>
            </div>

            <div className="flex items-center gap-3">
              <button
                data-testid="primary-action-cta"
                className={`px-4 py-2 rounded ${computed.primaryAction.priority === 'CRITICAL' ? 'bg-red-600 text-white' : 'bg-green-600 text-white'}`}
                onClick={() => { window.location.hash = JSON.stringify(computed.primaryAction.ctaTarget || { screen: 'order-details' }); }}
              >
                {getCtaLabel(computed.primaryAction)}
              </button>

              <div className="relative">
                <button
                  aria-label="Szczegóły"
                  data-testid="primary-action-more-toggle"
                  className="text-gray-500 p-2 rounded hover:bg-gray-100"
                  onClick={() => setShowPrimaryDetails(s => !s)}
                  onMouseEnter={() => setShowPrimaryTooltip(true)}
                  onMouseLeave={() => setShowPrimaryTooltip(false)}
                  onFocus={() => setShowPrimaryTooltip(true)}
                  onBlur={() => setShowPrimaryTooltip(false)}
                >
                  ⋯
                </button>

                {showPrimaryTooltip && (
                  <div data-testid="primary-action-tooltip" role="tooltip" className="absolute right-0 mt-2 w-44 p-2 text-xs text-white bg-gray-800 rounded shadow animate-tooltip tooltip-fade">
                    Po kliknięciu zobacz więcej szczegółów
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div data-testid="no-primary-action" className="p-3 rounded border bg-gray-50 text-gray-700">Brak pilnych akcji dla tej roli.</div>
        )}  

        {computed.primaryAction && showPrimaryDetails && (
          <div data-testid="primary-action-details" className="mt-2 p-3 bg-gray-50 border rounded text-sm text-gray-700">
            <div>{computed.primaryAction.description}</div>
            {computed.primaryAction.benefit && <div className="text-green-700 mt-2">Korzyść: {computed.primaryAction.benefit}</div>}
            <div className="text-xs text-gray-500 mt-2">Priorytet: {computed.primaryAction.priority}</div>
          </div>
        )}
      </section>

      {/* Project health & progress (kept concise) */}
      <section className="mb-4">
        <div className="mb-1">Zdrowie: <strong data-testid="project-health">{computed.projectHealth}%</strong> — <span data-testid="project-health-label">{computed.projectHealthLabel}</span></div>
        <div className="w-full bg-gray-200 rounded h-3 mb-1 overflow-hidden" aria-hidden>
          <div
            data-testid="project-health-bar"
            style={{
              width: `${computed.projectHealth}%`,
              background: 'linear-gradient(90deg, #ef4444 0%, #f59e0b 50%, #10b981 100%)',
              transition: 'width 500ms ease'
            }}
            className="h-3 rounded"
          />
        </div>
        <div className="text-sm text-gray-600">Postęp: <strong data-testid="project-progress">{computed.projectProgress}%</strong></div>
      </section>

      {/* Blocking issues — show summary, expand to see details */}
      <section className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-medium">Blokery</h3>
          <button data-testid="blockers-toggle" className="text-sm text-gray-500" onClick={() => setBlockersExpanded(v => !v)}>{blockersExpanded ? 'Ukryj' : `Pokaż (${computed.blockingIssues.length})`}</button>
        </div>

        {!computed.blockingIssues || computed.blockingIssues.length === 0 ? (
          <div data-testid="no-blockers" className="text-sm text-gray-600">Brak blokad.</div>
        ) : (
          <div data-testid="blockers-summary" className="text-sm text-gray-700 p-3 border rounded bg-gray-50">
            <div className="font-semibold">{computed.blockingIssues[0].titleForClient || computed.blockingIssues[0].titleForAdmin || computed.blockingIssues[0].titleForTalent} <span className="text-xs text-gray-500">({computed.blockingIssues[0].severity})</span></div>
            <div className="text-xs text-gray-600 mt-1">{(computed.blockingIssues[0].descriptionForClient || computed.blockingIssues[0].descriptionForAdmin || computed.blockingIssues[0].descriptionForTalent)}</div>

            {blockersExpanded && (
              <ul data-testid="blocking-issues" className="mt-3 space-y-2">
                {computed.blockingIssues.map((b: any, idx: number) => (
                  <li key={b.type + idx} className="p-2 border rounded bg-white">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div data-testid={`blocker-severity-${idx}`} className={`text-xs px-2 py-1 rounded ${getSeverityClass(b.severity)}`}>{b.severity}</div>
                        <div className="text-sm font-semibold">{b.titleForClient || b.titleForAdmin || b.titleForTalent}</div>
                      </div>
                    </div>

                    <div className="text-xs text-gray-600 mt-1">{b.descriptionForClient || b.descriptionForAdmin || b.descriptionForTalent}</div>
                    {b.actionLabel && (
                      <div className="mt-2">
                        <button data-testid={`blocker-cta-${idx}`} className="px-2 py-1 text-sm bg-blue-600 text-white rounded" onClick={() => { window.location.hash = JSON.stringify(b.actionTarget || {}); }}>{b.actionLabel}</button>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Debug JSON toggle */}
      <div className="mb-4">
        <button data-testid="debug-toggle" className="text-sm text-gray-500" onClick={() => setShowDebugJson(s => !s)}>{showDebugJson ? 'Ukryj debug' : 'Pokaż debug'}</button>
        {showDebugJson && (
          <pre data-testid="next-action-json" className="text-xs bg-gray-50 p-3 rounded border max-h-64 overflow-auto mt-2">{JSON.stringify(computed, null, 2)}</pre>
        )}
      </div>

      {ready ? (
        <OrderDetailView order={order} user={{ id: role === 'talent' ? 'talent-1' : role === 'admin' ? 'admin-1' : 'client-1', type: role as any }} onClose={() => {}} />
      ) : (
        <div>Loading user...</div>
      )}
    </div>
  );
}
