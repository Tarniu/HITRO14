import { useState } from 'react';
import { Calendar, Clock, Plus, Trash2, AlertCircle, CheckCircle, X } from 'lucide-react';
import { TimeBlock, DayAvailability } from '../App';
import { 
  calculateTotalHours, 
  isValidTimeBlock, 
  isValidDayAvailability,
  validateWeeklyRestDays 
} from '../utils/availabilityUtils';

type Props = {
  availability: DayAvailability[];
  onUpdate: (availability: DayAvailability[]) => void;
  defaultWorkingHours?: number;
};

export function AvailabilityManager({ availability, onUpdate, defaultWorkingHours = 8 }: Props) {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [editingDay, setEditingDay] = useState<DayAvailability | null>(null);
  
  // Get current month view
  const today = new Date();
  const [viewDate, setViewDate] = useState(new Date());
  
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: Date[] = [];
    
    // Add empty cells for days before month starts
    const startDayOfWeek = firstDay.getDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      days.push(new Date(0)); // Placeholder
    }
    
    // Add all days in month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }
    
    return days;
  };
  
  const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
  };
  
  const getDayAvailability = (date: string): DayAvailability | undefined => {
    return availability.find(a => a.date === date);
  };
  
  const handleAddBlock = (dayAvail: DayAvailability) => {
    const newBlock: TimeBlock = {
      start: '09:00',
      end: '17:00'
    };
    
    const updatedBlocks = [...dayAvail.blocks, newBlock];
    const validation = isValidDayAvailability(updatedBlocks);
    
    if (!validation.valid) {
      alert(validation.error);
      return;
    }
    
    const updatedDay: DayAvailability = {
      ...dayAvail,
      blocks: updatedBlocks,
      totalHours: calculateTotalHours(updatedBlocks)
    };
    
    updateDayAvailability(updatedDay);
  };
  
  const handleRemoveBlock = (dayAvail: DayAvailability, blockIndex: number) => {
    const updatedBlocks = dayAvail.blocks.filter((_, i) => i !== blockIndex);
    
    const updatedDay: DayAvailability = {
      ...dayAvail,
      blocks: updatedBlocks,
      totalHours: calculateTotalHours(updatedBlocks),
      isDayOff: updatedBlocks.length === 0
    };
    
    updateDayAvailability(updatedDay);
  };
  
  const handleUpdateBlock = (
    dayAvail: DayAvailability, 
    blockIndex: number, 
    field: 'start' | 'end', 
    value: string
  ) => {
    const updatedBlocks = dayAvail.blocks.map((block, i) => {
      if (i === blockIndex) {
        return { ...block, [field]: value };
      }
      return block;
    });
    
    // Validate the updated block
    const validation = isValidDayAvailability(updatedBlocks);
    
    if (!validation.valid) {
      alert(validation.error);
      return;
    }
    
    const updatedDay: DayAvailability = {
      ...dayAvail,
      blocks: updatedBlocks,
      totalHours: calculateTotalHours(updatedBlocks)
    };
    
    updateDayAvailability(updatedDay);
  };
  
  const handleToggleDayOff = (date: string) => {
    const dayAvail = getDayAvailability(date);
    
    if (!dayAvail) {
      // Create new day off
      const newDay: DayAvailability = {
        date,
        blocks: [],
        isDayOff: true,
        totalHours: 0,
        notes: 'Dzień wolny'
      };
      
      const updatedAvailability = [...availability, newDay].sort((a, b) => 
        a.date.localeCompare(b.date)
      );
      
      onUpdate(updatedAvailability);
    } else {
      // Toggle day off
      const updatedDay: DayAvailability = {
        ...dayAvail,
        isDayOff: !dayAvail.isDayOff,
        blocks: dayAvail.isDayOff ? [{ start: '09:00', end: '17:00' }] : [],
        totalHours: dayAvail.isDayOff ? defaultWorkingHours : 0,
        notes: dayAvail.isDayOff ? '' : 'Dzień wolny'
      };
      
      updateDayAvailability(updatedDay);
    }
  };
  
  const updateDayAvailability = (updatedDay: DayAvailability) => {
    const updatedAvailability = availability.map(a => 
      a.date === updatedDay.date ? updatedDay : a
    );
    
    // If day doesn't exist, add it
    if (!availability.find(a => a.date === updatedDay.date)) {
      updatedAvailability.push(updatedDay);
      updatedAvailability.sort((a, b) => a.date.localeCompare(b.date));
    }
    
    onUpdate(updatedAvailability);
    setEditingDay(updatedDay);
  };
  
  const getDayClass = (date: Date): string => {
    if (date.getTime() === 0) return 'invisible'; // Placeholder
    
    const dateStr = formatDate(date);
    const dayAvail = getDayAvailability(dateStr);
    const isToday = formatDate(new Date()) === dateStr;
    const isPast = date < new Date(new Date().setHours(0, 0, 0, 0));
    
    let className = 'relative p-2 text-center cursor-pointer rounded-lg transition-colors ';
    
    if (isToday) {
      className += 'ring-2 ring-blue-500 ';
    }
    
    if (isPast) {
      className += 'opacity-50 ';
    }
    
    if (dayAvail?.isDayOff) {
      className += 'bg-red-100 text-red-900 hover:bg-red-200 ';
    } else if (dayAvail && dayAvail.blocks.length > 0) {
      className += 'bg-green-100 text-green-900 hover:bg-green-200 ';
    } else {
      className += 'bg-gray-50 text-gray-700 hover:bg-gray-100 ';
    }
    
    return className;
  };
  
  const getDayLabel = (date: Date): string => {
    if (date.getTime() === 0) return '';
    
    const dateStr = formatDate(date);
    const dayAvail = getDayAvailability(dateStr);
    
    if (dayAvail?.isDayOff) {
      return '🚫';
    } else if (dayAvail && dayAvail.totalHours) {
      return `${dayAvail.totalHours}h`;
    }
    
    return '';
  };
  
  const previousMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };
  
  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };
  
  // Validate weekly rest
  const restValidation = validateWeeklyRestDays(availability);
  
  const days = getDaysInMonth(viewDate);
  const monthName = viewDate.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  
  return (
    <div className="space-y-6">
      {/* Header with validation warnings */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl text-gray-900">Zarządzanie dostępnością</h2>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <div className="w-4 h-4 bg-green-100 rounded"></div>
              Dostępny
            </span>
            <span className="flex items-center gap-1">
              <div className="w-4 h-4 bg-red-100 rounded"></div>
              Dzień wolny
            </span>
            <span className="flex items-center gap-1">
              <div className="w-4 h-4 bg-gray-50 rounded"></div>
              Brak ustawień
            </span>
          </div>
        </div>
        
        {/* Warnings */}
        {!restValidation.valid && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-900 mb-1">Naruszenie kodeksu pracy</p>
                <ul className="text-sm text-red-700 space-y-1">
                  {restValidation.warnings.map((warning, i) => (
                    <li key={i}>• {warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
        
        {restValidation.valid && restValidation.warnings.length > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-yellow-900 mb-1">Ostrzeżenia</p>
                <ul className="text-sm text-yellow-700 space-y-1">
                  {restValidation.warnings.map((warning, i) => (
                    <li key={i}>• {warning}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar View */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <button onClick={previousMonth} className="p-2 hover:bg-gray-100 rounded">
              ←
            </button>
            <h3 className="text-lg text-gray-900 capitalize">{monthName}</h3>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded">
              →
            </button>
          </div>
          
          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Nd', 'Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb'].map(day => (
              <div key={day} className="text-center text-sm text-gray-600 p-2">
                {day}
              </div>
            ))}
          </div>
          
          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {days.map((date, i) => (
              <div
                key={i}
                className={getDayClass(date)}
                onClick={() => {
                  if (date.getTime() === 0) return;
                  const dateStr = formatDate(date);
                  setSelectedDate(dateStr);
                  const dayAvail = getDayAvailability(dateStr);
                  setEditingDay(dayAvail || {
                    date: dateStr,
                    blocks: [{ start: '09:00', end: '17:00' }],
                    isDayOff: false,
                    totalHours: defaultWorkingHours
                  });
                }}
              >
                {date.getTime() !== 0 && (
                  <>
                    <div className="text-sm">{date.getDate()}</div>
                    <div className="text-xs mt-1">{getDayLabel(date)}</div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Day Editor */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {editingDay ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg text-gray-900">
                  {new Date(editingDay.date).toLocaleDateString('pl-PL', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </h3>
                <button
                  onClick={() => setEditingDay(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              {/* Day Off Toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">Oznacz jako dzień wolny</span>
                <button
                  onClick={() => handleToggleDayOff(editingDay.date)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    editingDay.isDayOff ? 'bg-red-600' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      editingDay.isDayOff ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
              
              {!editingDay.isDayOff && (
                <>
                  {/* Time Blocks */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-sm text-gray-700">
                        Bloki czasowe ({editingDay.totalHours || 0}h / max 16h)
                      </label>
                      <button
                        onClick={() => handleAddBlock(editingDay)}
                        className="flex items-center gap-1 px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Dodaj blok
                      </button>
                    </div>
                    
                    {editingDay.blocks.map((block, i) => (
                      <div key={i} className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                        <Clock className="w-4 h-4 text-gray-400" />
                        <input
                          type="time"
                          value={block.start}
                          onChange={(e) => handleUpdateBlock(editingDay, i, 'start', e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <span className="text-gray-500">—</span>
                        <input
                          type="time"
                          value={block.end}
                          onChange={(e) => handleUpdateBlock(editingDay, i, 'end', e.target.value)}
                          className="px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <button
                          onClick={() => handleRemoveBlock(editingDay, i)}
                          className="p-1 hover:bg-red-100 rounded text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    
                    {editingDay.blocks.length === 0 && (
                      <p className="text-sm text-gray-500 text-center py-4">
                        Brak bloków czasowych. Dodaj przynajmniej jeden blok.
                      </p>
                    )}
                  </div>
                  
                  {/* Notes */}
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Notatki</label>
                    <textarea
                      value={editingDay.notes || ''}
                      onChange={(e) => {
                        const updatedDay = { ...editingDay, notes: e.target.value };
                        updateDayAvailability(updatedDay);
                      }}
                      placeholder="Opcjonalne notatki..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      rows={3}
                    />
                  </div>
                </>
              )}
              
              {editingDay.isDayOff && (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  </div>
                  <p className="text-gray-600">Dzień oznaczony jako wolny</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Nie będziesz dostępny w tym dniu
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Calendar className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>Wybierz dzień z kalendarza, aby edytować dostępność</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Actions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm text-blue-900 mb-2">Szybkie akcje</h4>
        <div className="flex flex-wrap gap-2">
          <button className="px-3 py-1 bg-white border border-blue-300 rounded text-sm text-blue-700 hover:bg-blue-100 transition-colors">
            Skopiuj tydzień
          </button>
          <button className="px-3 py-1 bg-white border border-blue-300 rounded text-sm text-blue-700 hover:bg-blue-100 transition-colors">
            Skopiuj miesiąc
          </button>
          <button className="px-3 py-1 bg-white border border-blue-300 rounded text-sm text-blue-700 hover:bg-blue-100 transition-colors">
            Ustaw standardowy tydzień (Pn-Pt 9-17)
          </button>
        </div>
      </div>
    </div>
  );
}
