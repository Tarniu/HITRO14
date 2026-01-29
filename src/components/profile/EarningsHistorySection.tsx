import { useMemo } from 'react';
import { User } from '../../App';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useOrders } from '../../contexts/OrderContext';
import { mockTalents } from '../../data/mockTalents';
import { DollarSign, TrendingUp, TrendingDown, Calendar, Check, Clock } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface EarningsHistorySectionProps {
  user: User;
}

export function EarningsHistorySection({ user }: EarningsHistorySectionProps) {
  const { language } = useI18n();
  const { formatCurrency } = useCurrency();
  const { getOrdersByTalent } = useOrders();

  // Get talent profile and their orders
  const talentProfile = mockTalents.find(t => t.userId === user.id);
  const myOrders = talentProfile ? getOrdersByTalent(talentProfile.id) : [];

  // Get all completed orders for this talent
  const completedOrders = useMemo(() => {
    return myOrders
      .filter(order => order.status === 'completed')
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [myOrders]);

  // Calculate monthly breakdown
  const monthlyData = useMemo(() => {
    const monthsMap = new Map<string, { month: string; earnings: number; count: number }>();
    
    completedOrders.forEach(order => {
      const date = new Date(order.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', { 
        month: 'short', 
        year: 'numeric' 
      });
      
      const existing = monthsMap.get(monthKey);
      if (existing) {
        existing.earnings += order.totalPrice || 0;
        existing.count += 1;
      } else {
        monthsMap.set(monthKey, {
          month: monthLabel,
          earnings: order.totalPrice || 0,
          count: 1
        });
      }
    });
    
    // Convert to array and sort by date
    return Array.from(monthsMap.values())
      .sort((a, b) => {
        const dateA = new Date(a.month);
        const dateB = new Date(b.month);
        return dateA.getTime() - dateB.getTime();
      })
      .slice(-6); // Last 6 months
  }, [completedOrders, language]);

  // Calculate totals
  const totalEarnings = completedOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthEarnings = completedOrders
    .filter(o => {
      const date = new Date(o.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  const lastMonthEarnings = completedOrders
    .filter(o => {
      const date = new Date(o.date);
      return date.getMonth() === lastMonth.getMonth() && date.getFullYear() === lastMonth.getFullYear();
    })
    .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  const monthOverMonth = lastMonthEarnings > 0 
    ? ((thisMonthEarnings - lastMonthEarnings) / lastMonthEarnings) * 100 
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {language === 'pl' ? 'Historia zarobków' : 'Earnings History'}
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            {language === 'pl' 
              ? 'Przegląd ukończonych projektów i zarobków' 
              : 'Overview of completed projects and earnings'}
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Earnings */}
        <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
          <div className="flex items-center gap-2 text-purple-600 mb-2">
            <DollarSign className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wide">
              {language === 'pl' ? 'Całkowite zarobki' : 'Total Earnings'}
            </span>
          </div>
          <div className="text-2xl font-bold text-purple-900">
            {formatCurrency(totalEarnings)}
          </div>
          <div className="text-xs text-purple-600 mt-1">
            {completedOrders.length} {language === 'pl' ? 'ukończonych projektów' : 'completed projects'}
          </div>
        </div>

        {/* This Month */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-600 mb-2">
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wide">
              {language === 'pl' ? 'Ten miesiąc' : 'This Month'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(thisMonthEarnings)}
          </div>
          <div className={`text-xs mt-1 flex items-center gap-1 ${
            monthOverMonth >= 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {monthOverMonth >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(monthOverMonth).toFixed(1)}% {language === 'pl' ? 'vs. poprzedni miesiąc' : 'vs. last month'}
          </div>
        </div>

        {/* Average per Project */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 text-gray-600 mb-2">
            <TrendingUp className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wide">
              {language === 'pl' ? 'Średnia za projekt' : 'Avg per Project'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">
            {formatCurrency(completedOrders.length > 0 ? totalEarnings / completedOrders.length : 0)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            {language === 'pl' ? 'Na podstawie wszystkich projektów' : 'Based on all projects'}
          </div>
        </div>
      </div>

      {/* Earnings Chart */}
      {monthlyData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="font-bold text-gray-900 mb-4">
            {language === 'pl' ? 'Trend zarobków (ostatnie 6 miesięcy)' : 'Earnings Trend (Last 6 Months)'}
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis 
                dataKey="month" 
                tick={{ fontSize: 12 }}
                stroke="#999"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                stroke="#999"
                tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value), language === 'pl' ? 'Zarobki' : 'Earnings']}
                labelStyle={{ color: '#666' }}
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
              />
              <Line 
                type="monotone" 
                dataKey="earnings" 
                stroke="#9333ea" 
                strokeWidth={2}
                dot={{ fill: '#9333ea', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Transactions */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h3 className="font-bold text-gray-900">
            {language === 'pl' ? 'Ostatnie transakcje' : 'Recent Transactions'}
          </h3>
        </div>
        
        <div className="divide-y divide-gray-100">
          {completedOrders.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <DollarSign className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                {language === 'pl' 
                  ? 'Brak ukończonych projektów' 
                  : 'No completed projects yet'}
              </p>
            </div>
          ) : (
            completedOrders.slice(0, 10).map((order) => {
              const orderDate = new Date(order.date);
              
              return (
                <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900 truncate">
                          {order.projectName}
                        </h4>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700 shrink-0">
                          <Check className="w-3 h-3" />
                          {language === 'pl' ? 'Ukończone' : 'Completed'}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {orderDate.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                        <span>#{order.orderId}</span>
                      </div>

                      {/* Task breakdown */}
                      <div className="mt-2 text-xs text-gray-600">
                        {order.tasks?.filter(t => t.ownerType === 'TALENT').map(t => t.name).join(', ')}
                      </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold text-gray-900">
                        {formatCurrency(order.totalPrice || 0)}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center gap-1 justify-end mt-1">
                        <Clock className="w-3 h-3" />
                        {language === 'pl' ? 'Wypłacono' : 'Paid out'}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          <strong>{language === 'pl' ? '💡 Wskazówka:' : '💡 Tip:'}</strong>{' '}
          {language === 'pl' 
            ? 'Wypłaty przetwarzane są automatycznie po zakończeniu projektu. Sprawdź zakładkę "Preferencje" aby zmienić metodę płatności.'
            : 'Payouts are processed automatically after project completion. Check "Preferences" tab to change payout method.'}
        </p>
      </div>
    </div>
  );
}