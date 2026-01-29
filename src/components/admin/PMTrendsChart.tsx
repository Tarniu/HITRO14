/**
 * PM TRENDS CHART
 * 
 * Line chart showing historical trends of PM acceptance/decline rates
 */

import { useMemo } from 'react';
import { LineChart, Line, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { PMTrendDataPoint } from '../../services/pmAnalyticsService';

type PMTrendsChartProps = {
  data: PMTrendDataPoint[];
  language: 'pl' | 'en';
};

export function PMTrendsChart({ data, language }: PMTrendsChartProps) {
  // Format data for chart
  const chartData = useMemo(() => {
    return data.map(d => ({
      date: new Date(d.date).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
        month: 'short',
        day: 'numeric'
      }),
      offersSent: d.offersSent,
      accepted: d.accepted,
      declined: d.declined,
      expired: d.expired,
      acceptanceRate: d.acceptanceRate
    }));
  }, [data, language]);

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <div className="text-gray-400 mb-2">
          {language === 'pl' ? 'Brak danych historycznych' : 'No historical data'}
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl' 
            ? 'Trendy pojawią się po zebraniu danych z kilku dni'
            : 'Trends will appear after collecting data from several days'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Offers Sent vs Decisions */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {language === 'pl' ? 'Oferty i Decyzje (ostatnie 30 dni)' : 'Offers & Decisions (last 30 days)'}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorOffers" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorAccepted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorDeclined" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '12px'
              }}
            />
            <Legend 
              wrapperStyle={{ fontSize: '14px' }}
              iconType="circle"
            />
            <Area 
              type="monotone" 
              dataKey="offersSent" 
              stroke="#3b82f6" 
              fillOpacity={1}
              fill="url(#colorOffers)"
              strokeWidth={2}
              name={language === 'pl' ? 'Oferty wysłane' : 'Offers sent'}
            />
            <Area 
              type="monotone" 
              dataKey="accepted" 
              stroke="#10b981" 
              fillOpacity={1}
              fill="url(#colorAccepted)"
              strokeWidth={2}
              name={language === 'pl' ? 'Zaakceptowane' : 'Accepted'}
            />
            <Area 
              type="monotone" 
              dataKey="declined" 
              stroke="#ef4444" 
              fillOpacity={1}
              fill="url(#colorDeclined)"
              strokeWidth={2}
              name={language === 'pl' ? 'Odrzucone' : 'Declined'}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Acceptance Rate Trend */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          {language === 'pl' ? 'Acceptance Rate Trend' : 'Acceptance Rate Trend'}
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="date" 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
            />
            <YAxis 
              stroke="#9ca3af"
              style={{ fontSize: '12px' }}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                padding: '12px'
              }}
              formatter={(value: any) => [`${value.toFixed(1)}%`, language === 'pl' ? 'Acceptance Rate' : 'Acceptance Rate']}
            />
            <Line 
              type="monotone" 
              dataKey="acceptanceRate" 
              stroke="#8b5cf6" 
              strokeWidth={3}
              dot={{ fill: '#8b5cf6', r: 4 }}
              activeDot={{ r: 6 }}
            />
            {/* Reference line at 80% (target) */}
            <Line 
              type="monotone" 
              y={80}
              stroke="#d1d5db" 
              strokeDasharray="5 5"
              strokeWidth={1}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-purple-600"></div>
            <span>{language === 'pl' ? 'Aktualny rate' : 'Current rate'}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 border-t border-dashed border-gray-400"></div>
            <span>{language === 'pl' ? 'Cel: 80%' : 'Target: 80%'}</span>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard
          label={language === 'pl' ? 'Łącznie ofert' : 'Total Offers'}
          value={chartData.reduce((sum, d) => sum + d.offersSent, 0)}
          color="text-blue-600"
        />
        <StatCard
          label={language === 'pl' ? 'Zaakceptowanych' : 'Accepted'}
          value={chartData.reduce((sum, d) => sum + d.accepted, 0)}
          color="text-green-600"
        />
        <StatCard
          label={language === 'pl' ? 'Odrzuconych' : 'Declined'}
          value={chartData.reduce((sum, d) => sum + d.declined, 0)}
          color="text-red-600"
        />
      </div>
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <div className="text-sm text-gray-500 mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${color}`}>{value}</div>
    </div>
  );
}
