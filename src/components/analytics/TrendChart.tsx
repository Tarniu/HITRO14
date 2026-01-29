/**
 * TREND CHART
 * 
 * Line chart showing revenue trends over time
 */

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TimePeriod } from '../../types/analytics';
import { useI18n } from '../../contexts/I18nContext';

interface TrendChartProps {
  period: TimePeriod;
}

export function TrendChart({ period }: TrendChartProps) {
  const { locale } = useI18n();

  // Mock data (in production, this would come from analytics service)
  const data = [
    { date: 'Jan 1', revenue: 125000, surcharges: 28750, expenses: 15200 },
    { date: 'Jan 5', revenue: 132000, surcharges: 30360, expenses: 16100 },
    { date: 'Jan 10', revenue: 145000, surcharges: 33350, expenses: 17800 },
    { date: 'Jan 15', revenue: 138000, surcharges: 31740, expenses: 16900 },
    { date: 'Jan 20', revenue: 152000, surcharges: 34960, expenses: 18600 },
    { date: 'Jan 25', revenue: 165000, surcharges: 37950, expenses: 20200 },
    { date: 'Jan 30', revenue: 178000, surcharges: 40940, expenses: 21800 },
  ];

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="date" 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#6b7280"
            style={{ fontSize: '12px' }}
            tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
          />
          <Tooltip 
            formatter={(value: number) => `$${value.toLocaleString()}`}
            contentStyle={{
              backgroundColor: '#fff',
              border: '1px solid #e5e7eb',
              borderRadius: '8px',
              padding: '12px',
            }}
          />
          <Legend 
            wrapperStyle={{ paddingTop: '20px' }}
            iconType="line"
          />
          <Line 
            type="monotone" 
            dataKey="revenue" 
            stroke="#4f46e5" 
            strokeWidth={3}
            name={locale === 'pl' ? 'Przychód' : 'Revenue'}
            dot={{ fill: '#4f46e5', r: 4 }}
            activeDot={{ r: 6 }}
          />
          <Line 
            type="monotone" 
            dataKey="surcharges" 
            stroke="#10b981" 
            strokeWidth={2}
            name={locale === 'pl' ? 'Dopłaty' : 'Surcharges'}
            dot={{ fill: '#10b981', r: 3 }}
          />
          <Line 
            type="monotone" 
            dataKey="expenses" 
            stroke="#ef4444" 
            strokeWidth={2}
            name={locale === 'pl' ? 'Koszty' : 'Expenses'}
            dot={{ fill: '#ef4444', r: 3 }}
            strokeDasharray="5 5"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
