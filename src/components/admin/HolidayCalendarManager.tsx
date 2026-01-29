/**
 * HOLIDAY CALENDAR MANAGER (ADMIN)
 * 
 * Admin panel for managing holidays
 * Features:
 * - Calendar view (month by month)
 * - Table view (sortable, filterable)
 * - Add/Edit/Delete holidays
 * - Import/Export CSV
 * - Statistics dashboard
 */

import { useState, useEffect } from 'react';
import { Calendar, List, Plus, Download, Upload, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '../ui/card';
import { Holiday, HolidayFilters, HolidayStats } from '../../types/holidays';
import {
  getHolidays,
  getHolidayStats,
  deleteHoliday,
  exportHolidays,
} from '../../services/holidayService';
import { HolidayFormModal } from './HolidayFormModal';
import { HolidayTableView } from './HolidayTableView';
import { HolidayCalendarView } from './HolidayCalendarView';
import { HolidayStatsPanel } from './HolidayStatsPanel';
import { HolidayImportModal } from './HolidayImportModal';

type ViewMode = 'calendar' | 'table';

export function HolidayCalendarManager() {
  // ============================================
  // STATE
  // ============================================
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [stats, setStats] = useState<HolidayStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filters, setFilters] = useState<HolidayFilters>({
    year: new Date().getFullYear(),
  });

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<Holiday | null>(null);

  // ============================================
  // DATA LOADING
  // ============================================
  
  useEffect(() => {
    loadHolidays();
    loadStats();
  }, [filters]);

  const loadHolidays = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getHolidays('PL', filters);
      setHolidays(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load holidays');
      console.error('[HolidayCalendarManager] Error loading holidays:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const data = await getHolidayStats('PL');
      setStats(data);
    } catch (err: any) {
      console.error('[HolidayCalendarManager] Error loading stats:', err);
    }
  };

  // ============================================
  // HANDLERS
  // ============================================

  const handleAdd = () => {
    setEditingHoliday(null);
    setShowAddModal(true);
  };

  const handleEdit = (holiday: Holiday) => {
    setEditingHoliday(holiday);
    setShowEditModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Czy na pewno chcesz usunąć to święto?')) return;

    try {
      await deleteHoliday(id);
      await loadHolidays();
      await loadStats();
    } catch (err: any) {
      alert(`Błąd: ${err.message}`);
    }
  };

  const handleSuccess = async () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setEditingHoliday(null);
    await loadHolidays();
    await loadStats();
  };

  const handleExport = async () => {
    try {
      const data = await exportHolidays('PL', filters);
      
      // Download as JSON
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `holidays_${filters.year || 'all'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert(`Błąd eksportu: ${err.message}`);
    }
  };

  const handleImportSuccess = async () => {
    setShowImportModal(false);
    await loadHolidays();
    await loadStats();
  };

  // ============================================
  // YEAR NAVIGATION
  // ============================================

  const handlePreviousYear = () => {
    setFilters(prev => ({ ...prev, year: (prev.year || new Date().getFullYear()) - 1 }));
  };

  const handleNextYear = () => {
    setFilters(prev => ({ ...prev, year: (prev.year || new Date().getFullYear()) + 1 }));
  };

  const handleCurrentYear = () => {
    setFilters(prev => ({ ...prev, year: new Date().getFullYear() }));
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            📅 Menedżer Kalendarza Świąt
          </h1>
          <p className="text-gray-600">
            Zarządzaj świętami państwowymi i ruchomymi dla systemu dopłat
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('calendar')}
              className={`px-4 py-2 rounded-md transition-all flex items-center gap-2 ${
                viewMode === 'calendar'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Kalendarz</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-4 py-2 rounded-md transition-all flex items-center gap-2 ${
                viewMode === 'table'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Tabela</span>
            </button>
          </div>

          {/* Actions */}
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Dodaj święto</span>
          </button>

          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Upload className="w-5 h-5" />
            <span>Import CSV</span>
          </button>

          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Stats Panel */}
      {stats && <HolidayStatsPanel stats={stats} />}

      {/* Year Navigation */}
      <Card className="p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePreviousYear}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span>{(filters.year || new Date().getFullYear()) - 1}</span>
          </button>

          <div className="flex items-center gap-4">
            <h2 className="text-2xl font-bold text-gray-900">
              Rok {filters.year || new Date().getFullYear()}
            </h2>
            <button
              onClick={handleCurrentYear}
              className="px-3 py-1 text-sm text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors"
            >
              Dzisiaj
            </button>
          </div>

          <button
            onClick={handleNextYear}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span>{(filters.year || new Date().getFullYear()) + 1}</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </Card>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-900">
          ❌ {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-600 mt-4">Ładowanie świąt...</p>
        </div>
      )}

      {/* Content Views */}
      {!loading && !error && (
        <>
          {viewMode === 'calendar' ? (
            <HolidayCalendarView
              holidays={holidays}
              year={filters.year || new Date().getFullYear()}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ) : (
            <HolidayTableView
              holidays={holidays}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </>
      )}

      {/* Modals */}
      {showAddModal && (
        <HolidayFormModal
          mode="create"
          onClose={() => setShowAddModal(false)}
          onSuccess={handleSuccess}
        />
      )}

      {showEditModal && editingHoliday && (
        <HolidayFormModal
          mode="edit"
          holiday={editingHoliday}
          onClose={() => {
            setShowEditModal(false);
            setEditingHoliday(null);
          }}
          onSuccess={handleSuccess}
        />
      )}

      {showImportModal && (
        <HolidayImportModal
          onClose={() => setShowImportModal(false)}
          onSuccess={handleImportSuccess}
        />
      )}
    </div>
  );
}
