/**
 * Template Import/Export UI
 * 
 * Interface do importu i exportu policy templates:
 * - Drag & drop file upload
 * - Export single or batch
 * - Validation preview
 * - Import options (skip/overwrite duplicates)
 */

import { useState, useRef } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import {
  Download,
  Upload,
  FileJson,
  CheckCircle,
  XCircle,
  AlertTriangle,
  FileText,
  Package,
} from 'lucide-react';
import {
  exportTemplate,
  downloadTemplateJSON,
  downloadTemplatesJSON,
  validateImportJSON,
  importTemplates,
  readFileAsText,
  ExportedTemplate,
  ImportValidationResult,
  ImportResult,
} from '../../utils/template-import-export';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';

type TemplateImportExportProps = {
  templates: ExportedTemplate[];
  onImportComplete?: (imported: ExportedTemplate[]) => void;
};

export function TemplateImportExport({
  templates,
  onImportComplete,
}: TemplateImportExportProps) {
  const { language } = useI18n();
  const [dragActive, setDragActive] = useState(false);
  const [validation, setValidation] = useState<ImportValidationResult | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [importOptions, setImportOptions] = useState({
    skipDuplicates: false,
    overwriteExisting: false,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      await handleFile(files[0]);
    }
  };

  const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      await handleFile(files[0]);
    }
  };

  const handleFile = async (file: File) => {
    if (!file.name.endsWith('.json')) {
      alert(language === 'pl' ? 'Tylko pliki JSON są akceptowane' : 'Only JSON files are accepted');
      return;
    }

    try {
      const content = await readFileAsText(file);
      setFileContent(content);
      
      const validationResult = validateImportJSON(content);
      setValidation(validationResult);
      setImportResult(null);
    } catch (e) {
      alert(language === 'pl' ? 'Błąd odczytu pliku' : 'Error reading file');
    }
  };

  const handleImport = async () => {
    if (!fileContent || !validation?.isValid) return;

    const result = await importTemplates(fileContent, templates, importOptions);
    setImportResult(result);

    if (result.success && onImportComplete) {
      onImportComplete(result.imported);
    }
  };

  const handleExportAll = () => {
    downloadTemplatesJSON(templates, 'ADMIN', 'hitro-templates-backup');
  };

  const handleExportSingle = (template: ExportedTemplate) => {
    downloadTemplateJSON(template, 'ADMIN');
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <Package className="w-8 h-8 text-blue-600" />
            <h2 className="text-3xl font-bold text-gray-900">
              {language === 'pl' ? 'Import / Export Templates' : 'Import / Export Templates'}
            </h2>
          </div>
          <p className="text-gray-600">
            {language === 'pl'
              ? 'Backup i import policy templates w formacie JSON'
              : 'Backup and import policy templates in JSON format'}
          </p>
        </div>

        {/* Export all button */}
        <button
          onClick={handleExportAll}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
        >
          <Download className="w-5 h-5" />
          {language === 'pl' ? 'Export wszystkich' : 'Export all'} ({templates.length})
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* IMPORT Section */}
        <div className="space-y-6">
          <h3 className="font-semibold text-gray-900 text-xl flex items-center gap-2">
            <Upload className="w-6 h-6 text-green-600" />
            {language === 'pl' ? 'Import' : 'Import'}
          </h3>

          {/* Drop zone */}
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            className={`border-3 border-dashed rounded-lg p-8 text-center transition-all ${
              dragActive
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
            }`}
          >
            <FileJson className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-700 font-medium mb-2">
              {language === 'pl'
                ? 'Przeciągnij plik JSON tutaj'
                : 'Drag & drop JSON file here'}
            </p>
            <p className="text-sm text-gray-500 mb-4">
              {language === 'pl' ? 'lub' : 'or'}
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              {language === 'pl' ? 'Wybierz plik' : 'Choose file'}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileInput}
              className="hidden"
            />
          </div>

          {/* Validation result */}
          {validation && (
            <div
              className={`border-2 rounded-lg p-4 ${
                validation.isValid
                  ? 'border-green-300 bg-green-50'
                  : 'border-red-300 bg-red-50'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                {validation.isValid ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className={`font-semibold mb-1 ${validation.isValid ? 'text-green-900' : 'text-red-900'}`}>
                    {validation.isValid
                      ? language === 'pl'
                        ? 'Plik jest prawidłowy'
                        : 'File is valid'
                      : language === 'pl'
                      ? 'Plik zawiera błędy'
                      : 'File contains errors'}
                  </p>
                  <div className="text-sm space-y-1">
                    <div>
                      {language === 'pl' ? 'Wersja formatu:' : 'Format version:'} {validation.formatVersion}
                    </div>
                    <div>
                      {language === 'pl' ? 'Templates:' : 'Templates:'} {validation.templatesCount}
                    </div>
                    <div>
                      {language === 'pl' ? 'Kompatybilność:' : 'Compatibility:'} {validation.compatibility}
                    </div>
                  </div>
                </div>
              </div>

              {/* Errors */}
              {validation.errors.length > 0 && (
                <div className="bg-red-100 border border-red-300 rounded p-3 mb-3">
                  <div className="font-semibold text-red-900 text-sm mb-2">
                    {language === 'pl' ? 'Błędy:' : 'Errors:'}
                  </div>
                  <ul className="text-sm text-red-800 space-y-1">
                    {validation.errors.map((err, i) => (
                      <li key={i}>• {err}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Warnings */}
              {validation.warnings.length > 0 && (
                <div className="bg-amber-100 border border-amber-300 rounded p-3 mb-3">
                  <div className="font-semibold text-amber-900 text-sm mb-2">
                    {language === 'pl' ? 'Ostrzeżenia:' : 'Warnings:'}
                  </div>
                  <ul className="text-sm text-amber-800 space-y-1">
                    {validation.warnings.map((warn, i) => (
                      <li key={i}>• {warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Duplicates */}
              {validation.duplicates.length > 0 && (
                <div className="bg-blue-100 border border-blue-300 rounded p-3 mb-3">
                  <div className="font-semibold text-blue-900 text-sm mb-2">
                    {language === 'pl' ? 'Duplikaty:' : 'Duplicates:'}
                  </div>
                  <ul className="text-sm text-blue-800 space-y-1">
                    {validation.duplicates.map((dup, i) => (
                      <li key={i}>• {dup}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Import options */}
              {validation.isValid && (
                <div className="space-y-3">
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="skipDuplicates"
                      checked={importOptions.skipDuplicates}
                      onChange={e =>
                        setImportOptions({ ...importOptions, skipDuplicates: e.target.checked, overwriteExisting: false })
                      }
                      className="mt-1"
                    />
                    <label htmlFor="skipDuplicates" className="text-sm text-gray-700">
                      {language === 'pl'
                        ? 'Pomiń duplikaty (nie importuj jeśli template już istnieje)'
                        : 'Skip duplicates (do not import if template already exists)'}
                    </label>
                  </div>

                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="overwriteExisting"
                      checked={importOptions.overwriteExisting}
                      onChange={e =>
                        setImportOptions({ ...importOptions, overwriteExisting: e.target.checked, skipDuplicates: false })
                      }
                      className="mt-1"
                    />
                    <label htmlFor="overwriteExisting" className="text-sm text-gray-700">
                      {language === 'pl'
                        ? 'Nadpisz istniejące (zastąp duplikaty importowanymi wersjami)'
                        : 'Overwrite existing (replace duplicates with imported versions)'}
                    </label>
                  </div>

                  <button
                    onClick={handleImport}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
                  >
                    <Upload className="w-5 h-5" />
                    {language === 'pl' ? 'Importuj templates' : 'Import templates'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Import result */}
          {importResult && (
            <div
              className={`border-2 rounded-lg p-4 ${
                importResult.success ? 'border-green-300 bg-green-50' : 'border-orange-300 bg-orange-50'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                {importResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                )}
                <div>
                  <p className={`font-semibold mb-2 ${importResult.success ? 'text-green-900' : 'text-orange-900'}`}>
                    {importResult.success
                      ? language === 'pl'
                        ? `Import zakończony sukcesem!`
                        : `Import successful!`
                      : language === 'pl'
                      ? 'Import zakończony z błędami'
                      : 'Import completed with errors'}
                  </p>
                  <div className="text-sm space-y-1">
                    <div>
                      {language === 'pl' ? 'Zaimportowano:' : 'Imported:'} {importResult.templatesImported}
                    </div>
                    <div>
                      {language === 'pl' ? 'Pominięto:' : 'Skipped:'} {importResult.templatesSkipped}
                    </div>
                    {importResult.errors.length > 0 && (
                      <div className="text-red-700">
                        {language === 'pl' ? 'Błędy:' : 'Errors:'} {importResult.errors.length}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {importResult.warnings.length > 0 && (
                <div className="bg-amber-100 border border-amber-300 rounded p-3 mt-3">
                  <div className="font-semibold text-amber-900 text-sm mb-2">
                    {language === 'pl' ? 'Ostrzeżenia:' : 'Warnings:'}
                  </div>
                  <ul className="text-sm text-amber-800 space-y-1">
                    {importResult.warnings.slice(0, 5).map((warn, i) => (
                      <li key={i}>• {warn}</li>
                    ))}
                    {importResult.warnings.length > 5 && (
                      <li className="font-medium">
                        ... {language === 'pl' ? 'i' : 'and'} {importResult.warnings.length - 5}{' '}
                        {language === 'pl' ? 'więcej' : 'more'}
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* EXPORT Section */}
        <div className="space-y-6">
          <h3 className="font-semibold text-gray-900 text-xl flex items-center gap-2">
            <Download className="w-6 h-6 text-blue-600" />
            {language === 'pl' ? 'Export pojedynczych templates' : 'Export individual templates'}
          </h3>

          {/* Templates list */}
          <div className="border-2 border-gray-200 rounded-lg overflow-hidden max-h-[600px] overflow-y-auto">
            {templates.map(template => (
              <div
                key={template.id}
                className="p-4 border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <PolicyTemplateBadge template={template.type} size="sm" />
                    <div>
                      <div className="font-medium text-gray-900">{template.name}</div>
                      {template.metadata.usageCount !== undefined && (
                        <div className="text-xs text-gray-500">
                          {template.metadata.usageCount}{' '}
                          {language === 'pl' ? 'projektów' : 'projects'}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleExportSingle(template)}
                    className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Export
                  </button>
                </div>
              </div>
            ))}

            {templates.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                {language === 'pl' ? 'Brak templates do eksportu' : 'No templates to export'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
