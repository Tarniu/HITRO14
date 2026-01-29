/**
 * HOLIDAY STATS PANEL
 * 
 * Displays statistics about holidays
 */

import { TrendingUp, Calendar, Star } from 'lucide-react';
import { Card } from '../ui/card';
import { HolidayStats } from '../../types/holidays';

interface HolidayStatsPanelProps {
  stats: HolidayStats;
}

export function HolidayStatsPanel({ stats }: HolidayStatsPanelProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* Total Count */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-indigo-600" />
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            <p className="text-sm text-gray-600">Wszystkich świąt</p>
          </div>
        </div>
      </Card>

      {/* Statutory */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center">
            <span className="text-2xl">🔴</span>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{stats.byType.statutory}</p>
            <p className="text-sm text-gray-600">Ustawowych</p>
          </div>
        </div>
      </Card>

      {/* Movable */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-lg bg-orange-100 flex items-center justify-center">
            <span className="text-2xl">📅</span>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{stats.byType.movable}</p>
            <p className="text-sm text-gray-600">Ruchomych</p>
          </div>
        </div>
      </Card>

      {/* Custom */}
      <Card className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center">
            <Star className="w-6 h-6 text-blue-600" />
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-gray-900">{stats.byType.custom}</p>
            <p className="text-sm text-gray-600">Niestandardowych</p>
          </div>
        </div>
      </Card>

      {/* Upcoming Holidays */}
      {stats.upcoming.length > 0 && (
        <Card className="p-5 md:col-span-4">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            Najbliższe święta
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {stats.upcoming.map((holiday) => (
              <div
                key={holiday.id}
                className="p-3 bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg"
              >
                <p className="text-sm font-bold text-indigo-900 mb-1">
                  {new Date(holiday.date).toLocaleDateString('pl-PL', {
                    day: 'numeric',
                    month: 'long',
                  })}
                </p>
                <p className="text-xs text-gray-700">{holiday.name}</p>
                <div className="mt-2 flex items-center gap-1">
                  <span className="text-xs px-2 py-0.5 bg-white rounded-full text-indigo-700 font-medium">
                    +{holiday.premiumPercentage}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
