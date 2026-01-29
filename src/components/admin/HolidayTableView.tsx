/**
 * HOLIDAY TABLE VIEW
 * 
 * Displays holidays in sortable table format
 */

import { useState } from 'react';
import { Edit2, Trash2, ArrowUp, ArrowDown } from 'lucide-react';
import { Card } from '../ui/card';
import { Holiday, HolidaySortBy, HOLIDAY_TYPE_ICONS, HOLIDAY_TYPE_LABELS } from '../../types/holidays';

interface HolidayTableViewProps {
  holidays: Holiday[];
  onEdit: (holiday: Holiday) => void;
  onDelete: (id: string) => void;
}

export function HolidayTableView({ holidays, onEdit, onDelete }: HolidayTableViewProps) {
  const [sortBy, setSortBy] = useState<HolidaySortBy>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Sort holidays
  const sortedHolidays = [...holidays].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'date':
        comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
        break;
      case 'name':
        comparison = a.name.localeCompare(b.name);
        break;
      case 'type':
        comparison = a.type.localeCompare(b.type);
        break;
      case 'createdAt':
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
    }

    return sortOrder === 'asc' ? comparison : -comparison;
  });

  const handleSort = (column: HolidaySortBy) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ column }: { column: HolidaySortBy }) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-4 h-4" />
    ) : (
      <ArrowDown className="w-4 h-4" />
    );
  };

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('date')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Data
                  <SortIcon column="date" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('name')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Nazwa
                  <SortIcon column="name" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">Nazwa EN</th>
              <th className="px-4 py-3 text-left">
                <button
                  onClick={() => handleSort('type')}
                  className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Typ
                  <SortIcon column="type" />
                </button>
              </th>
              <th className="px-4 py-3 text-left">Premia</th>
              <th className="px-4 py-3 text-left">Dzień tygodnia</th>
              <th className="px-4 py-3 text-right">Akcje</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedHolidays.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-gray-500">
                  Brak świąt do wyświetlenia
                </td>
              </tr>
            ) : (
              sortedHolidays.map((holiday) => {
                const date = new Date(holiday.date);
                const dayName = date.toLocaleDateString('pl-PL', { weekday: 'long' });
                const isWeekend = date.getDay() === 0 || date.getDay() === 6;
                const icon = HOLIDAY_TYPE_ICONS[holiday.type];

                return (
                  <tr key={holiday.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{icon}</span>
                        <span className="font-medium text-gray-900">
                          {date.toLocaleDateString('pl-PL', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm font-medium text-gray-900">{holiday.name}</p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-gray-600">{holiday.nameEn || '—'}</p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getTypeBadgeClass(
                          holiday.type
                        )}`}
                      >
                        {HOLIDAY_TYPE_LABELS[holiday.type].pl}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span className="text-sm font-bold text-indigo-600">
                        +{holiday.premiumPercentage}%
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`text-sm ${
                          isWeekend ? 'text-orange-600 font-medium' : 'text-gray-600'
                        }`}
                      >
                        {dayName}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(holiday)}
                          className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="Edytuj"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDelete(holiday.id)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Usuń"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer with count */}
      {sortedHolidays.length > 0 && (
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Wyświetlono <span className="font-medium text-gray-900">{sortedHolidays.length}</span>{' '}
            {sortedHolidays.length === 1
              ? 'święto'
              : sortedHolidays.length < 5
              ? 'święta'
              : 'świąt'}
          </p>
        </div>
      )}
    </Card>
  );
}

// ============================================================================
// HELPERS
// ============================================================================

function getTypeBadgeClass(type: 'STATUTORY' | 'MOVABLE' | 'CUSTOM'): string {
  const classes = {
    STATUTORY: 'bg-red-100 text-red-700',
    MOVABLE: 'bg-orange-100 text-orange-700',
    CUSTOM: 'bg-blue-100 text-blue-700',
  };
  return classes[type];
}
