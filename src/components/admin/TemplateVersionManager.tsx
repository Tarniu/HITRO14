/**
 * Template Version Manager
 * 
 * Zarządzanie wersjami policy templates:
 * - Version history timeline
 * - Compare versions
 * - Rollback to previous version
 * - Change tracking
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  History, 
  GitBranch, 
  RotateCcw, 
  Eye, 
  AlertTriangle,
  CheckCircle,
  Clock,
  User,
  ArrowRight,
  FileText,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { TemplateVersion, TemplateChange, VersionComparisonResult } from '../../types/template-versioning';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';

type TemplateVersionManagerProps = {
  templateId: string;
  templateName: string;
  versions: TemplateVersion[];
  onRollback?: (versionId: string) => void;
  onCompare?: (v1: string, v2: string) => void;
};

export function TemplateVersionManager({
  templateId,
  templateName,
  versions,
  onRollback,
  onCompare,
}: TemplateVersionManagerProps) {
  const { language } = useI18n();
  const [selectedVersion, setSelectedVersion] = useState<TemplateVersion | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [compareVersions, setCompareVersions] = useState<[string?, string?]>([undefined, undefined]);

  const currentVersion = versions.find(v => v.isCurrentVersion);
  const sortedVersions = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'CREATED':
        return 'bg-blue-100 text-blue-800';
      case 'MINOR_UPDATE':
        return 'bg-green-100 text-green-800';
      case 'MAJOR_UPDATE':
        return 'bg-orange-100 text-orange-800';
      case 'ROLLBACK':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-500';
      case 'DRAFT':
        return 'bg-yellow-500';
      case 'DEPRECATED':
        return 'bg-orange-500';
      case 'ARCHIVED':
        return 'bg-gray-500';
      default:
        return 'bg-gray-400';
    }
  };

  const handleRollback = (version: TemplateVersion) => {
    if (version.canRollback && onRollback) {
      if (confirm(
        language === 'pl'
          ? `Czy na pewno chcesz cofnąć template do wersji ${version.version}?`
          : `Are you sure you want to rollback to version ${version.version}?`
      )) {
        onRollback(version.id);
      }
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <History className="w-8 h-8 text-purple-600" />
            <h2 className="text-3xl font-bold text-gray-900">
              {language === 'pl' ? 'Historia wersji' : 'Version History'}
            </h2>
          </div>
          <p className="text-gray-600">{templateName}</p>
        </div>

        {/* Current Version Badge */}
        {currentVersion && (
          <div className="text-right">
            <div className="text-sm text-gray-600 mb-1">
              {language === 'pl' ? 'Aktualna wersja' : 'Current version'}
            </div>
            <div className="text-3xl font-bold text-purple-700">
              v{currentVersion.version}
            </div>
            <div className="text-xs text-gray-500">
              {currentVersion.projectsUsing} {language === 'pl' ? 'projektów' : 'projects'}
            </div>
          </div>
        )}
      </div>

      {/* Compare Mode Toggle */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => setCompareMode(!compareMode)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            compareMode
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          {language === 'pl' ? 'Tryb porównania' : 'Compare mode'}
        </button>

        {compareMode && compareVersions[0] && compareVersions[1] && (
          <button
            onClick={() => onCompare && onCompare(compareVersions[0]!, compareVersions[1]!)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Eye className="w-4 h-4" />
            {language === 'pl' ? 'Porównaj wybrane' : 'Compare selected'}
          </button>
        )}
      </div>

      {/* Version Timeline */}
      <div className="relative">
        {/* Timeline line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300" />

        {/* Version items */}
        <div className="space-y-6">
          {sortedVersions.map((version, index) => {
            const isSelected = compareMode && (
              compareVersions[0] === version.id || compareVersions[1] === version.id
            );

            return (
              <div
                key={version.id}
                className={`relative pl-20 ${
                  isSelected ? 'bg-purple-50 -ml-4 p-4 rounded-lg' : ''
                }`}
              >
                {/* Timeline dot */}
                <div
                  className={`absolute left-6 w-5 h-5 rounded-full border-4 border-white ${getStatusColor(
                    version.status
                  )}`}
                />

                {/* Version card */}
                <div className="bg-white border-2 border-gray-200 rounded-lg p-5 hover:border-purple-300 transition-colors">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl font-bold text-gray-900">
                          v{version.version}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${getChangeTypeColor(
                            version.changeType
                          )}`}
                        >
                          {version.changeType}
                        </span>
                        {version.isCurrentVersion && (
                          <span className="px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                            {language === 'pl' ? 'AKTYWNA' : 'CURRENT'}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700">{version.changeDescription}</p>
                    </div>

                    {/* Compare checkbox */}
                    {compareMode && (
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {
                          if (!compareVersions[0]) {
                            setCompareVersions([version.id, undefined]);
                          } else if (!compareVersions[1] && compareVersions[0] !== version.id) {
                            setCompareVersions([compareVersions[0], version.id]);
                          } else if (compareVersions[0] === version.id) {
                            setCompareVersions([compareVersions[1], undefined]);
                          } else if (compareVersions[1] === version.id) {
                            setCompareVersions([compareVersions[0], undefined]);
                          }
                        }}
                        className="w-5 h-5"
                      />
                    )}
                  </div>

                  {/* Metadata */}
                  <div className="grid md:grid-cols-3 gap-4 mb-4 text-sm">
                    <div className="flex items-center gap-2 text-gray-600">
                      <User className="w-4 h-4" />
                      <span>{version.createdByName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Clock className="w-4 h-4" />
                      <span>{formatDate(version.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <FileText className="w-4 h-4" />
                      <span>
                        {version.projectsUsing} {language === 'pl' ? 'projektów' : 'projects'}
                      </span>
                    </div>
                  </div>

                  {/* Changed Fields */}
                  {version.changedFields.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <div className="text-xs font-semibold text-gray-700 mb-2 uppercase">
                        {language === 'pl' ? 'Zmienione pola:' : 'Changed fields:'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {version.changedFields.map((field) => (
                          <span
                            key={field}
                            className="px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-700"
                          >
                            {field}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Key Rates Preview */}
                  <div className="grid grid-cols-4 gap-3 mb-4 text-sm">
                    <div className="bg-purple-50 rounded p-2">
                      <div className="text-xs text-purple-600 mb-1">
                        {language === 'pl' ? 'Noc' : 'Night'}
                      </div>
                      <div className="font-semibold text-purple-900">
                        +{version.policy.nightRate.value}%
                      </div>
                    </div>
                    <div className="bg-amber-50 rounded p-2">
                      <div className="text-xs text-amber-600 mb-1">
                        {language === 'pl' ? 'Weekend' : 'Weekend'}
                      </div>
                      <div className="font-semibold text-amber-900">
                        +{version.policy.weekendRate.value}%
                      </div>
                    </div>
                    <div className="bg-red-50 rounded p-2">
                      <div className="text-xs text-red-600 mb-1">
                        {language === 'pl' ? 'Święta' : 'Holidays'}
                      </div>
                      <div className="font-semibold text-red-900">
                        +{version.policy.holidayRate.value}%
                      </div>
                    </div>
                    <div className="bg-blue-50 rounded p-2">
                      <div className="text-xs text-blue-600 mb-1">
                        {language === 'pl' ? 'Wyjazdy' : 'Travel'}
                      </div>
                      <div className="font-semibold text-blue-900">
                        +{version.policy.travelRate.value}%
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => setSelectedVersion(version)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      {language === 'pl' ? 'Szczegóły' : 'Details'}
                    </button>

                    {!version.isCurrentVersion && version.canRollback && (
                      <button
                        onClick={() => handleRollback(version)}
                        className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors text-sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                        {language === 'pl' ? 'Rollback' : 'Rollback'}
                      </button>
                    )}

                    {!version.canRollback && !version.isCurrentVersion && (
                      <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm">
                        <AlertTriangle className="w-4 h-4" />
                        {language === 'pl'
                          ? 'W użyciu - rollback niemożliwy'
                          : 'In use - cannot rollback'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid md:grid-cols-3 gap-6 mt-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <GitBranch className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Wszystkie wersje' : 'Total versions'}
            </span>
          </div>
          <div className="text-4xl font-bold">{versions.length}</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Wersje aktywne' : 'Active versions'}
            </span>
          </div>
          <div className="text-4xl font-bold">
            {versions.filter((v) => v.status === 'ACTIVE').length}
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-lg p-6">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 opacity-80" />
            <span className="text-sm opacity-80">
              {language === 'pl' ? 'Projekty w użyciu' : 'Projects using'}
            </span>
          </div>
          <div className="text-4xl font-bold">
            {versions.reduce((sum, v) => sum + v.projectsUsing, 0)}
          </div>
        </div>
      </div>
    </div>
  );
}
