/**
 * KPI CARD
 * 
 * Display single KPI with trend indicator
 */

import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { TrendIndicator } from '../../types/analytics';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: TrendIndicator;
  icon: LucideIcon;
  color?: 'green' | 'blue' | 'purple' | 'orange' | 'red' | 'indigo' | 'yellow';
  highlight?: boolean;
}

export function KPICard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  color = 'blue',
  highlight = false,
}: KPICardProps) {
  const colorClasses = {
    green: 'bg-green-100 text-green-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
    indigo: 'bg-indigo-100 text-indigo-600',
    yellow: 'bg-yellow-100 text-yellow-600',
  };

  return (
    <Card className={`p-5 ${highlight ? 'ring-2 ring-green-400 shadow-lg' : ''}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
          <Icon className="h-6 w-6" />
        </div>

        {trend && (
          <div className="text-right">
            {trend.direction === 'UP' ? (
              <div className={`flex items-center gap-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <TrendingUp className="h-4 w-4" />
                <span className="text-sm font-semibold">
                  +{Math.abs(trend.changePercentage).toFixed(1)}%
                </span>
              </div>
            ) : trend.direction === 'DOWN' ? (
              <div className={`flex items-center gap-1 ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <TrendingDown className="h-4 w-4" />
                <span className="text-sm font-semibold">
                  {trend.changePercentage.toFixed(1)}%
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-gray-600">
                <Minus className="h-4 w-4" />
                <span className="text-sm font-semibold">0%</span>
              </div>
            )}
          </div>
        )}
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
        <p className="text-3xl font-bold text-gray-900">{value}</p>
        {subtitle && (
          <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
        )}
      </div>

      {trend && (
        <div className="mt-3 pt-3 border-t">
          <p className="text-xs text-gray-500">
            vs previous period: {trend.previousValue.toLocaleString()}
          </p>
        </div>
      )}

      {highlight && (
        <Badge className="mt-3 bg-green-100 text-green-800">
          ⭐ Excellent Performance
        </Badge>
      )}
    </Card>
  );
}
