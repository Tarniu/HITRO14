/**
 * PM EARNINGS DASHBOARD DEMO
 * 
 * Demo page showing the complete PM earnings system
 */

import { useState } from 'react';
import { PMEarningsDashboard } from './PMEarningsDashboard';
import { PMPerformanceTrends } from './PMPerformanceTrends';
import { PMEarningsQuickStats } from './PMEarningsQuickStats';
import { PMEarningGoals } from './PMEarningGoals';
import { Order } from '../../contexts/OrderContext';

// Mock data generator
function generateMockOrders(): Order[] {
  const now = new Date();
  const orders: Order[] = [];

  // Active projects (3)
  for (let i = 1; i <= 3; i++) {
    const shootDate = new Date(now);
    shootDate.setDate(now.getDate() + (i * 7)); // 1, 2, 3 weeks from now

    orders.push({
      id: `active-${i}`,
      orderNumber: `HITRO-2026-00${i}`,
      clientId: 'client1',
      clientName: `Client ${i}`,
      packageId: 'pkg1',
      packageName: i === 1 ? 'Commercial 60s' : i === 2 ? 'Product Video 30s' : 'Brand Campaign',
      status: 'in_progress',
      totalPrice: i === 1 ? 15000 : i === 2 ? 8000 : 25000,
      currency: 'PLN',
      location: 'Warsaw',
      shootDate: shootDate.toISOString(),
      productionManagerId: 'pm1',
      productionManagerName: 'Marek Kowalski',
      productionManagerStatus: 'ACCEPTED',
      rushDelivery: i === 1,
      customScope: i === 3,
      briefQuality: 'COMPLETE',
      scopeRisk: i === 3 ? 'HIGH' : 'LOW',
      maxRevisionRounds: 2,
      approversCount: i === 3 ? 3 : 1,
      selectedTalents: Array.from({ length: i === 3 ? 6 : 3 }, (_, idx) => ({
        talentId: `talent${idx}`,
        role: 'Operator'
      })),
      createdAt: new Date(now.getFullYear(), now.getMonth(), i).toISOString()
    } as Order);
  }

  // Completed projects (6)
  for (let i = 1; i <= 6; i++) {
    const completedDate = new Date(now);
    completedDate.setDate(now.getDate() - (i * 5));

    const performanceScore = i <= 2 ? 95 : i <= 4 ? 82 : 68;
    const onTime = i <= 4;
    const slaCompliance = i <= 3 ? 98 : i <= 5 ? 85 : 72;

    orders.push({
      id: `completed-${i}`,
      orderNumber: `HITRO-2025-${240 + i}`,
      clientId: 'client2',
      clientName: `Client ${i + 3}`,
      packageId: 'pkg2',
      packageName: i % 2 === 0 ? 'Testimonial 30s' : 'Commercial 60s',
      status: 'completed',
      totalPrice: i % 2 === 0 ? 6000 : 12000,
      currency: 'PLN',
      location: 'Krakow',
      shootDate: completedDate.toISOString(),
      completedAt: completedDate.toISOString(),
      productionManagerId: 'pm1',
      productionManagerName: 'Marek Kowalski',
      productionManagerStatus: 'ACCEPTED',
      rushDelivery: i === 1 || i === 2,
      customScope: false,
      briefQuality: 'COMPLETE',
      scopeRisk: 'LOW',
      maxRevisionRounds: 2,
      approversCount: 1,
      selectedTalents: [
        { talentId: 'talent1', role: 'Operator' },
        { talentId: 'talent2', role: 'Editor' }
      ],
      createdAt: new Date(now.getFullYear(), now.getMonth(), i).toISOString(),
      productionManagerPerformanceMetrics: {
        deliveryStatus: onTime ? 'ON_TIME' : 'DELAYED',
        plannedDeadline: completedDate.toISOString(),
        actualDelivery: completedDate.toISOString(),
        daysDelayed: onTime ? 0 : 2,
        atRiskWarningsCount: onTime ? 0 : 1,
        avgResponseTimeMinutes: slaCompliance >= 95 ? 80 : slaCompliance >= 80 ? 130 : 180,
        slaComplianceRate: slaCompliance,
        nextActionsCompleted: 10,
        nextActionsTotal: 10,
        missedSLACount: slaCompliance >= 95 ? 0 : 2,
        revisionRounds: i <= 3 ? 1 : 2,
        revisionThreshold: 2,
        criticalDefects: i <= 4 ? [] : ['Missing brand assets'],
        qualityScore: performanceScore,
        npsScore: i <= 2 ? 9 : i <= 4 ? 8 : 7,
        csatScore: i <= 2 ? 5 : i <= 4 ? 4 : 3,
        evaluatedAt: completedDate.toISOString(),
        evaluatedBy: 'admin1'
      }
    } as Order);
  }

  return orders;
}

// Mock performance trends
const mockTrends = [
  { date: '2026-01-05', performanceScore: 88, successFeeRate: 28, onTimeRate: 100 },
  { date: '2026-01-12', performanceScore: 92, successFeeRate: 32, onTimeRate: 100 },
  { date: '2026-01-18', performanceScore: 85, successFeeRate: 25, onTimeRate: 100 },
  { date: '2026-01-25', performanceScore: 95, successFeeRate: 35, onTimeRate: 100 },
  { date: '2026-02-01', performanceScore: 82, successFeeRate: 22, onTimeRate: 66 },
  { date: '2026-02-08', performanceScore: 78, successFeeRate: 18, onTimeRate: 66 }
];

export function PMEarningsDashboardDemo() {
  const [language, setLanguage] = useState<'pl' | 'en'>('pl');
  const [showDashboard, setShowDashboard] = useState(true);
  const [monthlyGoal, setMonthlyGoal] = useState(25000);
  const [quarterlyGoal, setQuarterlyGoal] = useState(75000);

  const mockOrders = generateMockOrders();

  // Calculate quick stats
  const completedOrders = mockOrders.filter(o => o.status === 'completed');
  const activeOrders = mockOrders.filter(o => o.status === 'in_progress');

  const totalEarned = completedOrders.reduce((sum, order) => {
    const comp = order.productionManagerCompensationComplete;
    if (comp) return sum + comp.totalCompensation;
    
    // Fallback calculation
    const baseFee = order.totalPrice ? order.totalPrice * 0.1 : 1000;
    const successFees = baseFee * 0.25; // avg 25% success fees
    return sum + baseFee + successFees;
  }, 0);

  const totalPending = activeOrders.reduce((sum, order) => {
    const baseFee = order.totalPrice ? order.totalPrice * 0.1 : 1000;
    return sum + baseFee;
  }, 0);

  const potentialBonuses = activeOrders.reduce((sum, order) => {
    const baseFee = order.totalPrice ? order.totalPrice * 0.1 : 1000;
    const maxBonuses = baseFee * 0.4; // max 40% in bonuses
    return sum + maxBonuses;
  }, 0);

  const avgPerformance = completedOrders.length > 0
    ? completedOrders.reduce((sum, order) => {
        const score = order.productionManagerPerformanceMetrics?.qualityScore || 75;
        return sum + score;
      }, 0) / completedOrders.length
    : undefined;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Top Bar */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            🎬 HITRO - PM Earnings Dashboard Demo
          </h1>
          <p className="text-gray-600 text-sm mt-1">
            Complete earnings tracking system with success fees
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <button
            onClick={() => setLanguage(language === 'pl' ? 'en' : 'pl')}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50"
          >
            {language === 'pl' ? '🇵🇱 Polski' : '🇬🇧 English'}
          </button>

          {/* View toggle */}
          <button
            onClick={() => setShowDashboard(!showDashboard)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50"
          >
            {showDashboard ? '📊 Show Widgets' : '📋 Show Dashboard'}
          </button>
        </div>
      </div>

      {showDashboard ? (
        /* Full Dashboard */
        <PMEarningsDashboard
          pmId="pm1"
          pmName="Marek Kowalski"
          orders={mockOrders}
          language={language}
        />
      ) : (
        /* Widgets Layout */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column - Quick Stats + Goals */}
          <div className="space-y-6">
            <PMEarningsQuickStats
              totalEarned={totalEarned}
              totalPending={totalPending}
              potentialBonuses={potentialBonuses}
              avgPerformance={avgPerformance}
              activeProjects={activeOrders.length}
              completedProjects={completedOrders.length}
              currency="PLN"
              language={language}
              onViewDetails={() => setShowDashboard(true)}
            />

            <PMEarningGoals
              currentEarnings={totalEarned}
              monthlyGoal={monthlyGoal}
              quarterlyGoal={quarterlyGoal}
              currency="PLN"
              language={language}
              onUpdateGoal={(period, amount) => {
                if (period === 'monthly') setMonthlyGoal(amount);
                else setQuarterlyGoal(amount);
              }}
            />
          </div>

          {/* Right column - Trends */}
          <div className="lg:col-span-2">
            <PMPerformanceTrends
              metrics={mockTrends}
              language={language}
            />
          </div>
        </div>
      )}

      {/* Info Footer */}
      <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-xl">
        <h3 className="font-semibold text-blue-900 mb-2">
          ℹ️ {language === 'pl' ? 'O tym dashboardzie' : 'About this dashboard'}
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>
            ✅ {language === 'pl' 
              ? 'Base fee calculator based on capacity units (1-5)'
              : 'Base fee calculator based on capacity units (1-5)'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? 'Rush multiplier (1.2x-1.6x) dla projektów express'
              : 'Rush multiplier (1.2x-1.6x) for express projects'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? '4 typy success fees: On-Time, SLA, Quality, Satisfaction'
              : '4 types of success fees: On-Time, SLA, Quality, Satisfaction'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? 'Real-time tracking aktywnych i ukończonych projektów'
              : 'Real-time tracking of active and completed projects'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? 'Performance metrics i trends'
              : 'Performance metrics and trends'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? 'Earning goals z progress tracking'
              : 'Earning goals with progress tracking'}
          </li>
          <li>
            ✅ {language === 'pl'
              ? 'Export CSV dla raportów'
              : 'CSV export for reports'}
          </li>
        </ul>
      </div>
    </div>
  );
}
