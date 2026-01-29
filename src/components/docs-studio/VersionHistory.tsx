/**
 * Version History Viewer - Shows version timeline, diff view, and rollback capability
 */

import { useState } from 'react';
import { 
  Clock, 
  ArrowLeft, 
  GitBranch, 
  RotateCcw, 
  Eye,
  Check,
  X,
  AlertCircle,
  FileEdit,
  Upload,
  Archive,
  User
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { Article } from '../../types/documentation';
import { ArticleVersion } from '../../types/version-history';
import { getVersionsForArticle } from '../../data/mockVersionHistory';
import { compareVersions, formatDiffValue } from '../../utils/versionDiff';
import { toast } from 'sonner';

interface VersionHistoryProps {
  article: Article;
  onBack: () => void;
  onRollback?: (versionId: string) => void;
}

export function VersionHistory({ article, onBack, onRollback }: VersionHistoryProps) {
  const { language } = useI18n();
  const [selectedVersion, setSelectedVersion] = useState<ArticleVersion | null>(null);
  const [compareVersion, setCompareVersion] = useState<ArticleVersion | null>(null);
  const [showRollbackConfirm, setShowRollbackConfirm] = useState(false);
  const [rollbackReason, setRollbackReason] = useState('');

  const versions = getVersionsForArticle(article.id);
  const latestVersion = versions[0];

  // Get change type icon and color
  const getChangeTypeDisplay = (type: ArticleVersion['changeType']) => {
    switch (type) {
      case 'created':
        return { 
          icon: Upload, 
          color: 'text-blue-600', 
          bg: 'bg-blue-100',
          label: { pl: 'Utworzono', en: 'Created' }
        };
      case 'content-update':
        return { 
          icon: FileEdit, 
          color: 'text-green-600', 
          bg: 'bg-green-100',
          label: { pl: 'Aktualizacja treści', en: 'Content Update' }
        };
      case 'status-change':
        return { 
          icon: Check, 
          color: 'text-purple-600', 
          bg: 'bg-purple-100',
          label: { pl: 'Zmiana statusu', en: 'Status Change' }
        };
      case 'metadata-update':
        return { 
          icon: Archive, 
          color: 'text-yellow-600', 
          bg: 'bg-yellow-100',
          label: { pl: 'Aktualizacja metadanych', en: 'Metadata Update' }
        };
      case 'rollback':
        return { 
          icon: RotateCcw, 
          color: 'text-red-600', 
          bg: 'bg-red-100',
          label: { pl: 'Rollback', en: 'Rollback' }
        };
    }
  };

  const handleRollback = () => {
    if (!selectedVersion || !rollbackReason.trim()) {
      toast.error(language === 'pl' ? 'Podaj powód rollback' : 'Please provide a reason for rollback');
      return;
    }

    onRollback?.(selectedVersion.id);
    toast.success(language === 'pl' 
      ? `Przywrócono wersję ${selectedVersion.versionNumber}` 
      : `Rolled back to version ${selectedVersion.versionNumber}`
    );
    setShowRollbackConfirm(false);
    setRollbackReason('');
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getTimeAgo = (dateStr: string) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) {
      return language === 'pl' ? `${diffMins} min temu` : `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return language === 'pl' ? `${diffHours}h temu` : `${diffHours}h ago`;
    } else {
      return language === 'pl' ? `${diffDays} dni temu` : `${diffDays}d ago`;
    }
  };

  // Generate comparison if both versions selected
  const comparison = selectedVersion && compareVersion 
    ? compareVersions(compareVersion, selectedVersion)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">{language === 'pl' ? 'Powrót do artykułu' : 'Back to Article'}</span>
          </button>
          <h2 className="text-2xl text-gray-900 mb-1">
            {language === 'pl' ? 'Historia wersji' : 'Version History'}
          </h2>
          <p className="text-sm text-gray-600">
            {article.title[language]}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg">
            <span className="text-sm font-medium">
              {language === 'pl' ? 'Wersja' : 'Version'} {latestVersion?.versionNumber}
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Version Timeline */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
              <h3 className="text-sm font-medium text-gray-900">
                {language === 'pl' ? 'Oś czasu wersji' : 'Version Timeline'}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {versions.length} {language === 'pl' ? 'wersji' : 'versions'}
              </p>
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-200" />

                {versions.map((version, idx) => {
                  const display = getChangeTypeDisplay(version.changeType);
                  const Icon = display.icon;
                  const isSelected = selectedVersion?.id === version.id;
                  const isCompare = compareVersion?.id === version.id;
                  const isLatest = idx === 0;

                  return (
                    <div
                      key={version.id}
                      className={`relative px-4 py-3 border-b border-gray-100 cursor-pointer transition-colors ${
                        isSelected ? 'bg-blue-50' : isCompare ? 'bg-purple-50' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedVersion(null);
                        } else if (selectedVersion && !isCompare) {
                          setCompareVersion(version);
                        } else {
                          setSelectedVersion(version);
                          setCompareVersion(null);
                        }
                      }}
                    >
                      {/* Timeline dot */}
                      <div className={`absolute left-6 w-4 h-4 rounded-full border-2 border-white ${display.bg} flex items-center justify-center`}>
                        <Icon className={`w-2.5 h-2.5 ${display.color}`} />
                      </div>

                      <div className="ml-10">
                        <div className="flex items-start justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-gray-900">
                              v{version.versionNumber}
                            </span>
                            {isLatest && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded">
                                {language === 'pl' ? 'Aktualna' : 'Current'}
                              </span>
                            )}
                          </div>
                          {isSelected && (
                            <Check className="w-4 h-4 text-blue-600" />
                          )}
                          {isCompare && (
                            <GitBranch className="w-4 h-4 text-purple-600" />
                          )}
                        </div>
                        <p className="text-xs text-gray-600 mb-1">
                          {display.label[language]}
                        </p>
                        <p className="text-xs text-gray-500 mb-1">
                          {version.changeDescription}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                          <User className="w-3 h-3" />
                          <span>{version.createdByName}</span>
                          <span>•</span>
                          <span>{getTimeAgo(version.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Compare hint */}
            {selectedVersion && !compareVersion && (
              <div className="px-4 py-3 bg-purple-50 border-t border-purple-200">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-purple-900">
                    {language === 'pl' 
                      ? 'Wybierz drugą wersję aby porównać zmiany' 
                      : 'Select another version to compare changes'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Details Panel */}
        <div className="lg:col-span-2">
          {!selectedVersion ? (
            <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
              <GitBranch className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg text-gray-900 font-medium mb-2">
                {language === 'pl' ? 'Wybierz wersję' : 'Select a Version'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'pl' 
                  ? 'Kliknij na wersję z lewej aby zobaczyć szczegóły i zmiany' 
                  : 'Click on a version from the left to view details and changes'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Version Details Card */}
              <div className="bg-white rounded-lg border border-gray-200">
                <div className="px-6 py-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg text-gray-900 font-medium">
                        {language === 'pl' ? 'Wersja' : 'Version'} {selectedVersion.versionNumber}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {formatDate(selectedVersion.createdAt)}
                      </p>
                    </div>
                    {selectedVersion.versionNumber < latestVersion.versionNumber && onRollback && (
                      <button
                        onClick={() => setShowRollbackConfirm(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {language === 'pl' ? 'Przywróć tę wersję' : 'Rollback to This'}
                      </button>
                    )}
                  </div>
                </div>

                <div className="px-6 py-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {language === 'pl' ? 'Typ zmiany' : 'Change Type'}
                    </label>
                    <div className="mt-1">
                      {(() => {
                        const display = getChangeTypeDisplay(selectedVersion.changeType);
                        const Icon = display.icon;
                        return (
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 ${display.bg} rounded-lg flex items-center justify-center`}>
                              <Icon className={`w-4 h-4 ${display.color}`} />
                            </div>
                            <span className="text-sm text-gray-900">{display.label[language]}</span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {language === 'pl' ? 'Opis zmiany' : 'Change Description'}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">{selectedVersion.changeDescription}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {language === 'pl' ? 'Autor' : 'Author'}
                    </label>
                    <p className="mt-1 text-sm text-gray-900">{selectedVersion.createdByName}</p>
                  </div>
                </div>
              </div>

              {/* Diff View */}
              {comparison && (
                <div className="bg-white rounded-lg border border-gray-200">
                  <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg text-gray-900 font-medium">
                      {language === 'pl' ? 'Zmiany' : 'Changes'}
                    </h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {language === 'pl' ? 'Porównanie' : 'Comparing'} v{compareVersion.versionNumber} → v{selectedVersion.versionNumber}
                    </p>
                  </div>

                  <div className="px-6 py-4">
                    {comparison.diffs.length === 0 ? (
                      <div className="text-center py-8">
                        <Check className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                        <p className="text-sm text-gray-600">
                          {language === 'pl' ? 'Brak zmian między tymi wersjami' : 'No changes between these versions'}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <AlertCircle className="w-4 h-4" />
                          <span>
                            {comparison.summary.totalChanges} {language === 'pl' ? 'zmian w' : 'changes in'} {comparison.summary.fieldsChanged.length} {language === 'pl' ? 'polach' : 'fields'}
                          </span>
                        </div>

                        <div className="space-y-3">
                          {comparison.diffs.map((diff, idx) => (
                            <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                              <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
                                <span className="text-sm font-medium text-gray-900">{diff.label}</span>
                                <span className={`ml-2 text-xs px-2 py-0.5 rounded ${
                                  diff.changeType === 'added' ? 'bg-green-100 text-green-800' :
                                  diff.changeType === 'removed' ? 'bg-red-100 text-red-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {diff.changeType === 'added' ? (language === 'pl' ? 'Dodano' : 'Added') :
                                   diff.changeType === 'removed' ? (language === 'pl' ? 'Usunięto' : 'Removed') :
                                   (language === 'pl' ? 'Zmieniono' : 'Modified')}
                                </span>
                              </div>
                              <div className="grid md:grid-cols-2 divide-x divide-gray-200">
                                <div className="px-4 py-3 bg-red-50">
                                  <p className="text-xs text-red-600 font-medium mb-1">
                                    {language === 'pl' ? 'Przed' : 'Before'} (v{compareVersion.versionNumber})
                                  </p>
                                  <p className="text-sm text-gray-900">
                                    {formatDiffValue(diff.oldValue, language)}
                                  </p>
                                </div>
                                <div className="px-4 py-3 bg-green-50">
                                  <p className="text-xs text-green-600 font-medium mb-1">
                                    {language === 'pl' ? 'Po' : 'After'} (v{selectedVersion.versionNumber})
                                  </p>
                                  <p className="text-sm text-gray-900">
                                    {formatDiffValue(diff.newValue, language)}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Rollback Confirmation Modal */}
      {showRollbackConfirm && selectedVersion && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg text-gray-900 font-medium">
                {language === 'pl' ? 'Potwierdź rollback' : 'Confirm Rollback'}
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-red-900 font-medium">
                    {language === 'pl' ? 'To przywróci artykuł do poprzedniej wersji' : 'This will restore the article to a previous version'}
                  </p>
                  <p className="text-xs text-red-700 mt-1">
                    {language === 'pl' 
                      ? 'Obecna wersja będzie zapisana w historii. Możesz przywrócić ją później.' 
                      : 'Current version will be saved in history. You can restore it later.'}
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {language === 'pl' ? 'Powód rollback' : 'Reason for Rollback'}
                </label>
                <textarea
                  value={rollbackReason}
                  onChange={(e) => setRollbackReason(e.target.value)}
                  placeholder={language === 'pl' ? 'Dlaczego przywracasz tę wersję?' : 'Why are you rolling back to this version?'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-900 mb-1">
                  {language === 'pl' ? 'Przywracasz do:' : 'Rolling back to:'}
                </p>
                <p className="text-sm text-gray-600">
                  Version {selectedVersion.versionNumber} • {formatDate(selectedVersion.createdAt)}
                </p>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-end gap-3">
              <button
                onClick={() => {
                  setShowRollbackConfirm(false);
                  setRollbackReason('');
                }}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                {language === 'pl' ? 'Anuluj' : 'Cancel'}
              </button>
              <button
                onClick={handleRollback}
                disabled={!rollbackReason.trim()}
                className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <RotateCcw className="w-4 h-4" />
                {language === 'pl' ? 'Potwierdź rollback' : 'Confirm Rollback'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
