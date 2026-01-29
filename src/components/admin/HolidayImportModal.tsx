/**
 * HOLIDAY IMPORT MODAL
 * 
 * Modal for importing holidays from CSV
 */

import { useState } from 'react';
import { X, Upload, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { HolidayCSVRow } from '../../types/holidays';
import { bulkImportHolidays } from '../../services/holidayService';

interface HolidayImportModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export function HolidayImportModal({ onClose, onSuccess }: HolidayImportModalProps) {
  const [csvText, setCsvText] = useState('');
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{
    success: number;
    failed: number;
    errors: Array<{ date: string; error: string }>;
  } | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      setCsvText(text);
    };
    reader.readAsText(file);
  };

  const parseCsv = (text: string): HolidayCSVRow[] => {
    const lines = text.trim().split('\n');
    const rows: HolidayCSVRow[] = [];

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      // Split by comma (simple CSV parser)
      const parts = line.split(',').map((p) => p.trim());

      if (parts.length < 3) continue;

      rows.push({
        date: parts[0],
        name: parts[1],
        nameEn: parts[2] || undefined,
        type: (parts[3] || 'STATUTORY') as 'STATUTORY' | 'MOVABLE' | 'CUSTOM',
        premium: parts[4] || undefined,
      });
    }

    return rows;
  };

  const handleImport = async () => {
    if (!csvText.trim()) {
      alert('Proszę wpisać lub wczytać dane CSV');
      return;
    }

    setImporting(true);
    setResult(null);

    try {
      const rows = parseCsv(csvText);
      
      if (rows.length === 0) {
        alert('Nie znaleziono żadnych wierszy do zaimportowania');
        setImporting(false);
        return;
      }

      const importResult = await bulkImportHolidays(rows);
      setResult(importResult);

      if (importResult.failed === 0) {
        // All successful - close modal after 2s
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }
    } catch (err: any) {
      alert(`Błąd importu: ${err.message}`);
    } finally {
      setImporting(false);
    }
  };

  const exampleCsv = `date,name,nameEn,type,premium
2025-01-01,Nowy Rok,New Year's Day,STATUTORY,100
2025-01-06,Święto Trzech Króli,Epiphany,STATUTORY,100
2025-05-01,Święto Pracy,Labour Day,STATUTORY,100`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">📤 Import świąt z CSV</h2>
            <p className="text-sm text-gray-600">Zaimportuj wiele świąt naraz z pliku CSV</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Instructions */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-sm font-bold text-blue-900 mb-2">📋 Format CSV:</h3>
            <p className="text-xs text-blue-800 mb-3">
              Pierwsza linia to nagłówki (zostaną pominięte). Każda kolejna linia to jedno święto.
            </p>
            <div className="bg-white p-3 rounded border border-blue-200 font-mono text-xs">
              <pre className="text-gray-700">{exampleCsv}</pre>
            </div>
            <div className="mt-3 space-y-1 text-xs text-blue-800">
              <p><strong>date</strong>: YYYY-MM-DD (wymagane)</p>
              <p><strong>name</strong>: Nazwa po polsku (wymagane)</p>
              <p><strong>nameEn</strong>: Nazwa po angielsku (opcjonalne)</p>
              <p><strong>type</strong>: STATUTORY, MOVABLE lub CUSTOM (domyślnie: STATUTORY)</p>
              <p><strong>premium</strong>: Procent premii 0-200 (domyślnie: 100)</p>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Wczytaj plik CSV
            </label>
            <div className="flex items-center gap-3">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="flex-1 text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />
            </div>
          </div>

          {/* Manual Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ...lub wklej dane CSV
            </label>
            <textarea
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              placeholder="Wklej tutaj zawartość pliku CSV..."
              rows={10}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-indigo-600 focus:outline-none transition-colors resize-none font-mono text-sm"
            />
          </div>

          {/* Result */}
          {result && (
            <div className="space-y-3">
              {/* Success */}
              {result.success > 0 && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-green-900">
                      ✓ Zaimportowano {result.success} {result.success === 1 ? 'święto' : 'świąt'}
                    </p>
                  </div>
                </div>
              )}

              {/* Errors */}
              {result.failed > 0 && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-start gap-3 mb-3">
                    <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-red-900">
                        ✗ Błędów: {result.failed}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {result.errors.map((err, idx) => (
                      <div key={idx} className="p-2 bg-white rounded border border-red-200">
                        <p className="text-xs text-red-800">
                          <strong>{err.date}</strong>: {err.error}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700">
                  <strong>Podsumowanie:</strong> {result.success} udanych, {result.failed} błędów
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {result && result.failed === 0 ? 'Zamknij' : 'Anuluj'}
            </button>
            {(!result || result.failed > 0) && (
              <button
                type="button"
                onClick={handleImport}
                disabled={importing || !csvText.trim()}
                className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
              >
                {importing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Importowanie...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Importuj</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
