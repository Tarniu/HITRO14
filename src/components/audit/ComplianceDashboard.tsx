/**
 * COMPLIANCE DASHBOARD
 * 
 * Overview of compliance status, violations, and audit metrics
 */

import React, { useState, useEffect } from 'react';
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  XCircle,
  TrendingUp,
  TrendingDown,
  FileText,
  Users,
  DollarSign,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { useI18n } from '../../contexts/I18nContext';
import { ComplianceAnalytics, ComplianceViolation } from '../../types/audit';
import { KPICard } from '../analytics/KPICard';

const COLORS = ['#ef4444', '#f59e0b', '#3b82f6', '#10b981'];

export function ComplianceDashboard() {
  const { locale } = useI18n();
  const [analytics, setAnalytics] = useState<ComplianceAnalytics | null>(null);
  const [activeViolations, setActiveViolations] = useState<ComplianceViolation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    try {
      // In production: Fetch from Supabase
      const mockAnalytics: ComplianceAnalytics = {
        period: 'LAST_30_DAYS',
        totalExpenses: 156,
        totalAmount: 45600,
        complianceRate: 85.3,
        totalViolations: 23,
        violationsByCategory: [
          { category: 'POLICY', count: 12, amount: 3200 },
          { category: 'TAX', count: 5, amount: 1800 },
          { category: 'FINANCIAL', count: 4, amount: 2100 },
          { category: 'LEGAL', count: 2, amount: 600 },
        ],
        violationsBySeverity: [
          { severity: 'CRITICAL', count: 2 },
          { severity: 'ERROR', count: 8 },
          { severity: 'WARNING', count: 10 },
          { severity: 'INFO', count: 3 },
        ],
        topViolatedRules: [
          { ruleId: 'rule-receipt', ruleName: 'Brak paragonu > 100 PLN', count: 8, avgAmount: 250 },
          { ruleId: 'rule-limit', ruleName: 'Przekroczenie limitu dzienny', count: 5, avgAmount: 145 },
          { ruleId: 'rule-late', ruleName: 'Zgłoszenie po terminie', count: 4, avgAmount: 180 },
          { ruleId: 'rule-vat', ruleName: 'Brak faktury VAT', count: 3, avgAmount: 650 },
        ],
        userCompliance: [
          { userId: 'T-001', userName: 'Jan Kowalski', totalExpenses: 34, violations: 2, complianceRate: 94.1 },
          { userId: 'T-002', userName: 'Anna Nowak', totalExpenses: 28, violations: 0, complianceRate: 100 },
          { userId: 'T-003', userName: 'Piotr Wiśniewski', totalExpenses: 25, violations: 5, complianceRate: 80 },
        ],
        violationTrend: [
          { date: '2026-01-01', count: 3 },
          { date: '2026-01-08', count: 5 },
          { date: '2026-01-15', count: 4 },
          { date: '2026-01-22', count: 2 },
          { date: '2026-01-29', count: 4 },
        ],
        avgReviewTime: 3.2,
        reviewBacklog: 8,
        blockedAmount: 2400,
        waivedAmount: 1500,
      };

      const mockViolations: ComplianceViolation[] = [
        {
          id: 'viol-1',
          ruleId: 'rule-duplicate',
          ruleName: 'Potencjalny duplikat',
          ruleCategory: 'FINANCIAL',
          severity: 'CRITICAL',
          entityType: 'EXPENSE',
          entityId: 'EXP-123',
          message: 'Wykryto potencjalny duplikat kosztu',
          messageEn: 'Potential duplicate expense detected',
          recommendation: 'Sprawdź czy koszt nie był już zgłoszony',
          recommendationEn: 'Check if expense was already submitted',
          actualValue: 540,
          status: 'ACTIVE',
          detectedAt: new Date(Date.now() - 3600000).toISOString(),
          detectedBy: 'SYSTEM',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          updatedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'viol-2',
          ruleId: 'rule-vat',
          ruleName: 'Brak faktury VAT',
          ruleCategory: 'TAX',
          severity: 'ERROR',
          entityType: 'EXPENSE',
          entityId: 'EXP-456',
          message: 'Brak faktury VAT dla kwoty > 500 PLN',
          messageEn: 'Missing VAT invoice for amount > 500 PLN',
          recommendation: 'Dodaj fakturę VAT',
          recommendationEn: 'Upload VAT invoice',
          actualValue: 680,
          status: 'ACTIVE',
          detectedAt: new Date(Date.now() - 7200000).toISOString(),
          detectedBy: 'SYSTEM',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
          updatedAt: new Date(Date.now() - 7200000).toISOString(),
        },
      ];

      setAnalytics(mockAnalytics);
      setActiveViolations(mockViolations);
    } catch (error) {
      console.error('Failed to load compliance analytics:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading || !analytics) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin h-12 w-12 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const violationsBySeverityData = analytics.violationsBySeverity.map(v => ({
    name: v.severity,
    value: v.count,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {locale === 'pl' ? 'Panel Zgodności' : 'Compliance Dashboard'}
        </h1>
        <p className="text-gray-600">
          {locale === 'pl'
            ? 'Monitoring zgodności z polityką i regulacjami'
            : 'Monitor compliance with policies and regulations'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title={locale === 'pl' ? 'Wskaźnik zgodności' : 'Compliance Rate'}
          value={`${analytics.complianceRate.toFixed(1)}%`}
          icon={Shield}
          color="green"
          highlight={analytics.complianceRate >= 90}
        />

        <KPICard
          title={locale === 'pl' ? 'Aktywne naruszenia' : 'Active Violations'}
          value={analytics.totalViolations.toString()}
          subtitle={`${analytics.violationsBySeverity.find(v => v.severity === 'CRITICAL')?.count || 0} ${locale === 'pl' ? 'krytyczne' : 'critical'}`}
          icon={AlertTriangle}
          color="red"
        />

        <KPICard
          title={locale === 'pl' ? 'Zablokowana kwota' : 'Blocked Amount'}
          value={`$${analytics.blockedAmount.toLocaleString()}`}
          subtitle={locale === 'pl' ? 'wymaga interwencji' : 'requires action'}
          icon={XCircle}
          color="orange"
        />

        <KPICard
          title={locale === 'pl' ? 'Średni czas weryfikacji' : 'Avg Review Time'}
          value={`${analytics.avgReviewTime.toFixed(1)}h`}
          subtitle={`${analytics.reviewBacklog} ${locale === 'pl' ? 'w kolejce' : 'in queue'}`}
          icon={FileText}
          color="blue"
        />
      </div>

      {/* Active Critical Violations */}
      {activeViolations.some(v => v.severity === 'CRITICAL' || v.severity === 'ERROR') && (
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-semibold text-red-900">
                {locale === 'pl' ? 'Krytyczne naruszenia wymagają uwagi' : 'Critical Violations Require Attention'}
              </h2>
              <p className="text-sm text-red-700">
                {locale === 'pl'
                  ? 'Te koszty są zablokowane i wymagają natychmiastowej interwencji'
                  : 'These expenses are blocked and require immediate action'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {activeViolations
              .filter(v => v.severity === 'CRITICAL' || v.severity === 'ERROR')
              .map((violation) => (
                <ViolationCard key={violation.id} violation={violation} locale={locale} />
              ))}
          </div>
        </Card>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Violations by Category */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Naruszenia wg kategorii' : 'Violations by Category'}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics.violationsByCategory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#4f46e5" name={locale === 'pl' ? 'Liczba' : 'Count'} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Violations by Severity */}
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            {locale === 'pl' ? 'Naruszenia wg ważności' : 'Violations by Severity'}
          </h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={violationsBySeverityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {violationsBySeverityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Violated Rules */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Najczęściej naruszane zasady' : 'Most Violated Rules'}
        </h2>
        <div className="space-y-3">
          {analytics.topViolatedRules.map((rule, idx) => (
            <div key={rule.ruleId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold">
                  {idx + 1}
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{rule.ruleName}</p>
                  <p className="text-sm text-gray-600">
                    {rule.count} {locale === 'pl' ? 'wystąpień' : 'occurrences'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">${rule.avgAmount.toLocaleString()}</p>
                <p className="text-sm text-gray-600">{locale === 'pl' ? 'śr. kwota' : 'avg amount'}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* User Compliance */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Zgodność użytkowników' : 'User Compliance'}
        </h2>
        <div className="space-y-4">
          {analytics.userCompliance.map((user) => (
            <div key={user.userId} className="p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="font-semibold text-gray-900">{user.userName}</p>
                  <p className="text-sm text-gray-600">
                    {user.totalExpenses} {locale === 'pl' ? 'kosztów' : 'expenses'} • {user.violations} {locale === 'pl' ? 'naruszeń' : 'violations'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-gray-900">{user.complianceRate.toFixed(0)}%</p>
                  {user.complianceRate >= 95 ? (
                    <Badge className="bg-green-100 text-green-800">
                      ⭐ {locale === 'pl' ? 'Wzorowy' : 'Excellent'}
                    </Badge>
                  ) : user.complianceRate >= 85 ? (
                    <Badge className="bg-blue-100 text-blue-800">
                      {locale === 'pl' ? 'Dobry' : 'Good'}
                    </Badge>
                  ) : (
                    <Badge className="bg-yellow-100 text-yellow-800">
                      {locale === 'pl' ? 'Wymaga poprawy' : 'Needs Improvement'}
                    </Badge>
                  )}
                </div>
              </div>
              <Progress value={user.complianceRate} className="h-2" />
            </div>
          ))}
        </div>
      </Card>

      {/* Financial Impact */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 bg-red-50 border-2 border-red-200">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="h-6 w-6 text-red-600" />
            <h3 className="font-semibold text-red-900">
              {locale === 'pl' ? 'Zablokowane' : 'Blocked'}
            </h3>
          </div>
          <p className="text-3xl font-bold text-red-900">
            ${analytics.blockedAmount.toLocaleString()}
          </p>
          <p className="text-sm text-red-700 mt-1">
            {locale === 'pl' ? 'Wymaga interwencji' : 'Requires action'}
          </p>
        </Card>

        <Card className="p-6 bg-yellow-50 border-2 border-yellow-200">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="h-6 w-6 text-yellow-600" />
            <h3 className="font-semibold text-yellow-900">
              {locale === 'pl' ? 'Zwolnione' : 'Waived'}
            </h3>
          </div>
          <p className="text-3xl font-bold text-yellow-900">
            ${analytics.waivedAmount.toLocaleString()}
          </p>
          <p className="text-sm text-yellow-700 mt-1">
            {locale === 'pl' ? 'Zaakceptowane wyjątki' : 'Approved exceptions'}
          </p>
        </Card>

        <Card className="p-6 bg-green-50 border-2 border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle className="h-6 w-6 text-green-600" />
            <h3 className="font-semibold text-green-900">
              {locale === 'pl' ? 'Zgodne' : 'Compliant'}
            </h3>
          </div>
          <p className="text-3xl font-bold text-green-900">
            ${(analytics.totalAmount - analytics.blockedAmount).toLocaleString()}
          </p>
          <p className="text-sm text-green-700 mt-1">
            {analytics.complianceRate.toFixed(1)}% {locale === 'pl' ? 'całości' : 'of total'}
          </p>
        </Card>
      </div>
    </div>
  );
}

// ============================================================================
// VIOLATION CARD
// ============================================================================

interface ViolationCardProps {
  violation: ComplianceViolation;
  locale: string;
}

function ViolationCard({ violation, locale }: ViolationCardProps) {
  const getSeverityColor = () => {
    switch (violation.severity) {
      case 'CRITICAL':
        return 'bg-red-100 border-red-400 text-red-900';
      case 'ERROR':
        return 'bg-orange-100 border-orange-400 text-orange-900';
      case 'WARNING':
        return 'bg-yellow-100 border-yellow-400 text-yellow-900';
      default:
        return 'bg-blue-100 border-blue-400 text-blue-900';
    }
  };

  return (
    <div className={`p-4 bg-white rounded-lg border-2 ${getSeverityColor()}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={getSeverityColor()}>
              {violation.severity}
            </Badge>
            <Badge variant="secondary">{violation.ruleCategory}</Badge>
          </div>
          <h4 className="font-semibold text-gray-900">{violation.ruleName}</h4>
          <p className="text-sm text-gray-700 mt-1">
            {locale === 'pl' ? violation.message : violation.messageEn}
          </p>
        </div>
      </div>

      {violation.recommendation && (
        <div className="bg-white bg-opacity-50 rounded p-2 mt-2">
          <p className="text-xs font-semibold text-gray-700 mb-1">
            {locale === 'pl' ? 'Rekomendacja:' : 'Recommendation:'}
          </p>
          <p className="text-sm text-gray-700">
            {locale === 'pl' ? violation.recommendation : violation.recommendationEn}
          </p>
        </div>
      )}

      <div className="flex items-center gap-2 mt-3">
        <Button size="sm" onClick={() => alert('View expense details')}>
          {locale === 'pl' ? 'Zobacz szczegóły' : 'View Details'}
        </Button>
        <Button size="sm" variant="outline" onClick={() => alert('Waive violation')}>
          {locale === 'pl' ? 'Zwolnij z naruszenia' : 'Waive'}
        </Button>
      </div>
    </div>
  );
}
