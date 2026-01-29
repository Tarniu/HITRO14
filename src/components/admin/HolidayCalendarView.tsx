/**
 * HOLIDAY CALENDAR VIEW
 * 
 * Displays holidays in calendar format (12 months grid)
 */

import { Card } from '../ui/card';
import { Edit2, Trash2 } from 'lucide-react';
import { Holiday, HOLIDAY_TYPE_ICONS, HOLIDAY_TYPE_COLORS } from '../../types/holidays';

interface HolidayCalendarViewProps {
  holidays: Holiday[];
  year: number;
  onEdit: (holiday: Holiday) => void;
  onDelete: (id: string) => void;
}

export function HolidayCalendarView({ holidays, year, onEdit, onDelete }: HolidayCalendarViewProps) {
  // Group holidays by month
  const holidaysByMonth = holidays.reduce((acc, holiday) => {
    const month = new Date(holiday.date).getMonth();
    if (!acc[month]) acc[month] = [];
    acc[month].push(holiday);
    return acc;
  }, {} as Record<number, Holiday[]>);

  const months = [
    'Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec',
    'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {months.map((monthName, monthIndex) => {
        const monthHolidays = holidaysByMonth[monthIndex] || [];
        const hasHolidays = monthHolidays.length > 0;

        return (
          <Card
            key={monthIndex}
            className={`p-4 ${hasHolidays ? 'border-2 border-indigo-200 bg-indigo-50' : 'bg-white'}`}
          >
            {/* Month Header */}
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200">
              <h3 className="font-bold text-gray-900">{monthName}</h3>
              {hasHolidays && (
                <span className="px-2 py-0.5 bg-indigo-600 text-white text-xs rounded-full font-medium">
                  {monthHolidays.length}
                </span>
              )}
            </div>

            {/* Holidays List */}
            {hasHolidays ? (
              <div className="space-y-2">
                {monthHolidays.map((holiday) => {
                  const day = new Date(holiday.date).getDate();
                  const icon = HOLIDAY_TYPE_ICONS[holiday.type];
                  const color = HOLIDAY_TYPE_COLORS[holiday.type];

                  return (
                    <div
                      key={holiday.id}
                      className="group p-3 bg-white border border-gray-200 rounded-lg hover:border-indigo-300 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{icon}</span>
                          <span className="text-lg font-bold text-gray-900">{day}</span>
                        </div>
                        
                        {/* Actions (show on hover) */}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => onEdit(holiday)}
                            className="p-1 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                            title="Edytuj"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onDelete(holiday.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Usuń"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-sm text-gray-700 mb-2 leading-tight">{holiday.name}</p>
                      
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-medium`}
                          style={{
                            backgroundColor: getColorBg(color),
                            color: getColorText(color),
                          }}
                        >
                          {holiday.type === 'STATUTORY' && 'Ustawowe'}
                          {holiday.type === 'MOVABLE' && 'Ruchome'}
                          {holiday.type === 'CUSTOM' && 'Niestandardowe'}
                        </span>
                        <span className="text-xs text-gray-600 font-medium">
                          +{holiday.premiumPercentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-6">
                Brak świąt w tym miesiącu
              </p>
            )}
          </Card>
        );
      })}
    </div>
  );
}

// ============================================================================
// HELPERS
// ============================================================================

function getColorBg(color: string): string {
  const colors: Record<string, string> = {
    red: '#FEF2F2',
    orange: '#FFF7ED',
    blue: '#EFF6FF',
  };
  return colors[color] || colors.blue;
}

function getColorText(color: string): string {
  const colors: Record<string, string> = {
    red: '#991B1B',
    orange: '#9A3412',
    blue: '#1E40AF',
  };
  return colors[color] || colors.blue;
}
