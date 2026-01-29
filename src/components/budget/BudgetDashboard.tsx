/**
 * BUDGET DASHBOARD
 * 
 * Overview of all client budgets with status, alerts, and forecasts
 */

import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Calendar,
  Target,
  Flame,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { useI18n } from '../../contexts/I18nContext';
import { ClientBudget, BudgetStatus, BudgetAlert } from '../../types/budget';
import { getBudgetSummary } from '../../services/budgetService';
import { KPICard } from '../analytics/KPICard';

export function BudgetDashboard() {
  const { locale } = useI18n();
  const [summary, setSummary] = useState<any>(null);
  const [budgets, setBudgets] = useState<ClientBudget[]>([]);
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const summaryData = await getBudgetSummary();
      setSummary(summaryData);
      
      // Mock budgets
      const mockBudgets: ClientBudget[] = [
        {
          id: 'budget-1',
          clientId: 'client-1',
          clientName: 'Netflix Poland',
          orderId: 'ORD-001',
          orderName: 'Q1 Campaign',
          name: 'Budżet Q1 2026',
          nameEn: 'Q1 2026 Budget',
          period: 'QUARTERLY',
          startDate: '2026-01-01',
          endDate: '2026-03-31',
          totalBudget: 150000,
          currency: 'PLN',
          spent: 95000,
          committed: 12000,
          available: 43000,
          breakdown: [],
          alertThresholds: [50, 75, 90],
          alertRecipients: [],
          status: 'WARNING',
          burnRate: 1250,
          forecastedSpend: 168000,
          autoRenew: false,
          allowOverrun: false,
          createdBy: 'PM-001',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'budget-2',
          clientId: 'client-2',
          clientName: 'Nike Europe',
          name: 'Budżet styczeń 2026',
          nameEn: 'January 2026 Budget',
          period: 'MONTHLY',
          startDate: '2026-01-01',
          endDate: '2026-01-31',
          totalBudget: 85000,
          currency: 'PLN',
          spent: 32000,
          committed: 8000,
          available: 45000,
          breakdown: [],
          alertThresholds: [50, 75, 90],
          alertRecipients: [],
          status: 'ACTIVE',
          burnRate: 1600,
          autoRenew: true,
          allowOverrun: false,
          createdBy: 'PM-002',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'budget-3',
          clientId: 'client-3',
          clientName: 'Allegro',
          name: 'Budżet 2026',
          nameEn: '2026 Budget',
          period: 'YEARLY',
          startDate: '2026-01-01',
          endDate: '2026-12-31',
          totalBudget: 520000,
          currency: 'PLN',
          spent: 42000,
          committed: 15000,
          available: 463000,
          breakdown: [],
          alertThresholds: [50, 75, 90],
          alertRecipients: [],
          status: 'ACTIVE',
          burnRate: 2100,
          autoRenew: false,
          allowOverrun: true,
          createdBy: 'PM-003',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: new Date().toISOString(),
        },
      ];
      
      setBudgets(mockBudgets);
    } catch (error) {
      console.error('Failed to load budget data:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {locale === 'pl' ? 'Budżety Klientów' : 'Client Budgets'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'pl'
              ? 'Zarządzaj budżetami, monitoruj wydatki i prognozuj'
              : 'Manage budgets, monitor spending, and forecast'}
          </p>
        </div>

        <Button>
          <DollarSign className="h-4 w-4 mr-2" />
          {locale === 'pl' ? 'Nowy budżet' : 'New Budget'}
        </Button>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title={locale === 'pl' ? 'Całkowity budżet' : 'Total Budget'}
          value={`$${(summary.totalAllocated / 1000).toFixed(0)}K`}
          subtitle={`${summary.activeBudgets} ${locale === 'pl' ? 'aktywnych' : 'active'}`}
          icon={DollarSign}
          color="blue"
        />

        <KPICard
          title={locale === 'pl' ? 'Wydane' : 'Spent'}
          value={`$${(summary.totalSpent / 1000).toFixed(0)}K`}
          subtitle={`${summary.overallUtilization.toFixed(1)}% ${locale === 'pl' ? 'wykorzystania' : 'utilization'}`}
          icon={TrendingUp}
          color="green"
        />

        <KPICard
          title={locale === 'pl' ? 'Dostępne' : 'Available'}
          value={`$${(summary.totalAvailable / 1000).toFixed(0)}K`}
          subtitle={`${((summary.totalAvailable / summary.totalAllocated) * 100).toFixed(0)}% ${locale === 'pl' ? 'pozostało' : 'remaining'}`}
          icon={Target}
          color="purple"
        />

        <KPICard
          title={locale === 'pl' ? 'Zagrożone' : 'At Risk'}
          value={summary.budgetsAtRisk.toString()}
          subtitle={`${summary.budgetsExceeded} ${locale === 'pl' ? 'przekroczonych' : 'exceeded'}`}
          icon={AlertTriangle}
          color="red"
        />
      </div>

      {/* Critical Alerts */}
      {alerts.filter(a => a.severity === 'CRITICAL').length > 0 && (
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-red-900 mb-2">
                {locale === 'pl' ? 'Krytyczne alerty budżetowe' : 'Critical Budget Alerts'}
              </h2>
              <div className="space-y-2">
                {alerts.filter(a => a.severity === 'CRITICAL').map(alert => (
                  <div key={alert.id} className="p-3 bg-white rounded-lg">
                    <p className="font-medium text-red-900">{alert.budgetName}</p>
                    <p className="text-sm text-red-700">{locale === 'pl' ? alert.message : alert.messageEn}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Budget Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {budgets.map((budget) => (
          <BudgetCard key={budget.id} budget={budget} locale={locale} />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// BUDGET CARD
// ============================================================================

interface BudgetCardProps {
  budget: ClientBudget;
  locale: string;
}

function BudgetCard({ budget, locale }: BudgetCardProps) {
  const percentSpent = (budget.spent / budget.totalBudget) * 100;
  const percentCommitted = (budget.committed / budget.totalBudget) * 100;
  const percentAvailable = (budget.available / budget.totalBudget) * 100;
  
  const daysRemaining = Math.floor(
    (new Date(budget.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  const statusColor = getStatusColor(budget.status);
  const statusIcon = getStatusIcon(budget.status);

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{budget.clientName}</h3>
          <p className="text-sm text-gray-600">{budget.name}</p>
          {budget.orderName && (
            <p className="text-xs text-gray-500 mt-1">📦 {budget.orderName}</p>
          )}
        </div>
        
        <Badge className={statusColor}>
          {statusIcon} {budget.status}
        </Badge>
      </div>

      {/* Budget Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-medium text-gray-700">
            {locale === 'pl' ? 'Wykorzystanie' : 'Utilization'}
          </span>
          <span className="font-bold text-gray-900">{percentSpent.toFixed(1)}%</span>
        </div>
        
        <div className="relative h-6 bg-gray-100 rounded-full overflow-hidden">
          {/* Spent (solid) */}
          <div
            className="absolute h-full bg-indigo-600 transition-all"
            style={{ width: `${Math.min(percentSpent, 100)}%` }}
          />
          
          {/* Committed (striped) */}
          <div
            className="absolute h-full bg-indigo-400 opacity-50 transition-all"
            style={{
              left: `${Math.min(percentSpent, 100)}%`,
              width: `${Math.min(percentCommitted, 100 - percentSpent)}%`,
            }}
          />
          
          {/* Threshold markers */}
          {[50, 75, 90].map((threshold) => (
            <div
              key={threshold}
              className="absolute h-full w-px bg-gray-300"
              style={{ left: `${threshold}%` }}
            />
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-gray-600 mt-1">
          <span>
            {locale === 'pl' ? 'Wydane:' : 'Spent:'} ${budget.spent.toLocaleString()}
          </span>
          <span>
            {locale === 'pl' ? 'Budżet:' : 'Budget:'} ${budget.totalBudget.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="text-center p-2 bg-green-50 rounded">
          <p className="text-xs text-green-700 mb-1">
            {locale === 'pl' ? 'Dostępne' : 'Available'}
          </p>
          <p className="text-sm font-bold text-green-900">
            ${(budget.available / 1000).toFixed(0)}K
          </p>
        </div>

        <div className="text-center p-2 bg-blue-50 rounded">
          <p className="text-xs text-blue-700 mb-1">
            {locale === 'pl' ? 'Zarezerwowane' : 'Committed'}
          </p>
          <p className="text-sm font-bold text-blue-900">
            ${(budget.committed / 1000).toFixed(0)}K
          </p>
        </div>

        <div className="text-center p-2 bg-purple-50 rounded">
          <p className="text-xs text-purple-700 mb-1">
            {locale === 'pl' ? 'Burn rate' : 'Burn Rate'}
          </p>
          <p className="text-sm font-bold text-purple-900">
            ${budget.burnRate}/d
          </p>
        </div>
      </div>

      {/* Time Remaining */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
        <Calendar className="h-4 w-4" />
        <span>
          {daysRemaining} {locale === 'pl' ? 'dni pozostało' : 'days remaining'}
        </span>
        <span className="text-gray-400">•</span>
        <span className="text-xs">
          {new Date(budget.endDate).toLocaleDateString(locale === 'pl' ? 'pl-PL' : 'en-US')}
        </span>
      </div>

      {/* Forecast */}
      {budget.forecastedSpend && budget.forecastedSpend > budget.totalBudget && (
        <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg mb-4">
          <div className="flex items-center gap-2 mb-1">
            <Flame className="h-4 w-4 text-orange-600" />
            <p className="text-sm font-semibold text-orange-900">
              {locale === 'pl' ? 'Prognoza: przekroczenie' : 'Forecast: Overrun'}
            </p>
          </div>
          <p className="text-xs text-orange-700">
            {locale === 'pl' ? 'Prognozowane:' : 'Forecasted:'} ${budget.forecastedSpend.toLocaleString()}{' '}
            (+${(budget.forecastedSpend - budget.totalBudget).toLocaleString()})
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Button size="sm" className="flex-1" variant="outline">
          {locale === 'pl' ? 'Szczegóły' : 'Details'}
        </Button>
        <Button size="sm" className="flex-1">
          {locale === 'pl' ? 'Zarządzaj' : 'Manage'}
        </Button>
      </div>
    </Card>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getStatusColor(status: BudgetStatus): string {
  const colors: Record<BudgetStatus, string> = {
    ACTIVE: 'bg-green-100 text-green-800',
    WARNING: 'bg-yellow-100 text-yellow-800',
    EXCEEDED: 'bg-red-100 text-red-800',
    DEPLETED: 'bg-gray-100 text-gray-800',
    INACTIVE: 'bg-gray-100 text-gray-600',
  };
  return colors[status];
}

function getStatusIcon(status: BudgetStatus): string {
  const icons: Record<BudgetStatus, string> = {
    ACTIVE: '✓',
    WARNING: '⚠️',
    EXCEEDED: '❌',
    DEPLETED: '🚫',
    INACTIVE: '⏸️',
  };
  return icons[status];
}
