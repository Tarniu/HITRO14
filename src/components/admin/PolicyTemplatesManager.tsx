/**
 * Policy Templates Manager (Admin Console)
 * 
 * Zarządzanie szablonami rozliczeń:
 * - Employment (PL baseline) - tylko odczyt
 * - B2B Film Market (default) - edytowalny
 * - Custom Templates - tworzenie i zarządzanie
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  FileText, 
  Shield, 
  Briefcase, 
  Plus, 
  Edit, 
  Trash2, 
  AlertTriangle, 
  Info,
  CheckCircle,
  Lock,
  Copy,
  Settings
} from 'lucide-react';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';
import { SurchargePolicy } from '../../types/surcharge-policy';

type PolicyTemplate = {
  id: string;
  type: 'employment' | 'b2b' | 'custom';
  name: string;
  description: string;
  policy: SurchargePolicy;
  isLocked: boolean; // Employment i B2B są locked
  isDefault: boolean;
  createdAt: string;
  createdBy: string;
  lastModified?: string;
  lastModifiedBy?: string;
  usageCount?: number; // Ile projektów używa tego template
};

export function PolicyTemplatesManager() {
  const { language } = useI18n();
  
  // Mock data - w produkcji z API
  const [templates, setTemplates] = useState<PolicyTemplate[]>([
    {
      id: 'template-employment',
      type: 'employment',
      name: language === 'pl' ? 'Employment (PL baseline)' : 'Employment (PL baseline)',
      description: language === 'pl' 
        ? 'Minimalny standard zgodny z Kodeksem Pracy (PL). Nie można edytować.'
        : 'Minimum standard based on Polish Labor Code. Cannot be edited.',
      policy: {
        id: 'policy-employment',
        name: 'Employment (PL baseline)',
        type: 'EMPLOYMENT',
        nightRate: { type: 'MINIMUM_PERCENTAGE', value: 20 },
        weekendRate: { type: 'PERCENTAGE', value: 0 },
        holidayRate: { type: 'PERCENTAGE', value: 100 },
        travelRate: { type: 'PERCENTAGE', value: 0 },
        overtimeRate: { weekdayRate: 50, nightRate: 100, holidayRate: 100 },
        antiDouble100Enabled: true,
        dayOffDeadlineDays: 6,
      },
      isLocked: true,
      isDefault: false,
      createdAt: '2024-01-01T00:00:00Z',
      createdBy: 'SYSTEM',
      usageCount: 12,
    },
    {
      id: 'template-b2b',
      type: 'b2b',
      name: language === 'pl' ? 'B2B Film Market (Default)' : 'B2B Film Market (Default)',
      description: language === 'pl'
        ? 'HITRO Rate Card z rynkowymi mnożnikami. Domyślny dla większości projektów.'
        : 'HITRO Rate Card with market multipliers. Default for most projects.',
      policy: {
        id: 'policy-b2b',
        name: 'B2B Film Market',
        type: 'B2B',
        nightRate: { type: 'PERCENTAGE', value: 50 },
        weekendRate: { type: 'PERCENTAGE', value: 50 },
        holidayRate: { type: 'PERCENTAGE', value: 100 },
        travelRate: { type: 'PERCENTAGE', value: 50 },
        overtimeRate: { weekdayRate: 0, nightRate: 0, holidayRate: 0 },
        antiDouble100Enabled: false,
        dayOffDeadlineDays: 0,
      },
      isLocked: true,
      isDefault: true,
      createdAt: '2024-01-01T00:00:00Z',
      createdBy: 'SYSTEM',
      usageCount: 143,
    },
    {
      id: 'template-custom-1',
      type: 'custom',
      name: language === 'pl' ? 'Netflix Premium' : 'Netflix Premium',
      description: language === 'pl'
        ? 'Wyższe stawki dla produkcji streamingowych (weekend +75%, święta +150%)'
        : 'Higher rates for streaming productions (weekend +75%, holidays +150%)',
      policy: {
        id: 'policy-custom-1',
        name: 'Netflix Premium',
        type: 'CUSTOM',
        nightRate: { type: 'PERCENTAGE', value: 75 },
        weekendRate: { type: 'PERCENTAGE', value: 75 },
        holidayRate: { type: 'PERCENTAGE', value: 150 },
        travelRate: { type: 'PERCENTAGE', value: 75 },
        overtimeRate: { weekdayRate: 0, nightRate: 0, holidayRate: 0 },
        antiDouble100Enabled: false,
        dayOffDeadlineDays: 0,
      },
      isLocked: false,
      isDefault: false,
      createdAt: '2025-10-15T10:30:00Z',
      createdBy: 'admin-001',
      lastModified: '2025-12-01T14:20:00Z',
      lastModifiedBy: 'admin-002',
      usageCount: 5,
    },
  ]);

  const [selectedTemplate, setSelectedTemplate] = useState<PolicyTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const handleCreateNew = () => {
    setIsCreating(true);
    setSelectedTemplate(null);
  };

  const handleEdit = (template: PolicyTemplate) => {
    if (template.isLocked) return;
    setSelectedTemplate(template);
    setIsCreating(false);
  };

  const handleDuplicate = (template: PolicyTemplate) => {
    // Create a copy
    const newTemplate: PolicyTemplate = {
      ...template,
      id: `template-custom-${Date.now()}`,
      name: `${template.name} (Copy)`,
      type: 'custom',
      isLocked: false,
      isDefault: false,
      createdAt: new Date().toISOString(),
      createdBy: 'current-admin',
      usageCount: 0,
    };
    
    setTemplates([...templates, newTemplate]);
    setSelectedTemplate(newTemplate);
  };

  const handleDelete = (templateId: string) => {
    setTemplates(templates.filter(t => t.id !== templateId));
    setShowDeleteConfirm(null);
  };

  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">
              {language === 'pl' ? 'Policy Templates Manager' : 'Policy Templates Manager'}
            </h1>
          </div>
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            {language === 'pl' ? 'Nowy template' : 'New template'}
          </button>
        </div>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Zarządzaj schematami rozliczeń dla projektów i talentów. Employment i B2B są systemowe (locked).'
            : 'Manage billing templates for projects and talents. Employment and B2B are system templates (locked).'}
        </p>
      </div>

      {/* Templates Grid */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {templates.map((template) => (
          <div
            key={template.id}
            className={`bg-white rounded-lg border-2 p-6 transition-all ${
              selectedTemplate?.id === template.id
                ? 'border-blue-500 shadow-lg'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {template.type === 'employment' && <Shield className="w-5 h-5 text-blue-600" />}
                  {template.type === 'b2b' && <Briefcase className="w-5 h-5 text-green-600" />}
                  {template.type === 'custom' && <FileText className="w-5 h-5 text-purple-600" />}
                  <h3 className="font-semibold text-gray-900">{template.name}</h3>
                  {template.isLocked && <Lock className="w-4 h-4 text-gray-400" />}
                </div>
                <PolicyTemplateBadge 
                  template={template.type} 
                  size="sm" 
                  showTooltip={false}
                />
              </div>
            </div>

            {/* Description */}
            <p className="text-sm text-gray-600 mb-4">{template.description}</p>

            {/* Key Rates */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">
                  {language === 'pl' ? 'Noc' : 'Night'}
                </span>
                <span className="font-medium">+{template.policy.nightRate.value}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">
                  {language === 'pl' ? 'Weekend' : 'Weekend'}
                </span>
                <span className="font-medium">+{template.policy.weekendRate.value}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">
                  {language === 'pl' ? 'Święta' : 'Holidays'}
                </span>
                <span className="font-medium">+{template.policy.holidayRate.value}%</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">
                  {language === 'pl' ? 'Wyjazdy' : 'Travel'}
                </span>
                <span className="font-medium">+{template.policy.travelRate.value}%</span>
              </div>
            </div>

            {/* Usage Stats */}
            <div className="flex items-center gap-2 mb-4 text-xs text-gray-500">
              <CheckCircle className="w-3 h-3" />
              {language === 'pl' ? 'Używane w' : 'Used in'} {template.usageCount} {language === 'pl' ? 'projektach' : 'projects'}
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              {!template.isLocked && (
                <>
                  <button
                    onClick={() => handleEdit(template)}
                    className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                  >
                    <Edit className="w-4 h-4" />
                    {language === 'pl' ? 'Edytuj' : 'Edit'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(template.id)}
                    className="flex items-center justify-center px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </>
              )}
              
              {template.isLocked && (
                <button
                  onClick={() => handleDuplicate(template)}
                  className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                >
                  <Copy className="w-4 h-4" />
                  {language === 'pl' ? 'Duplikuj' : 'Duplicate'}
                </button>
              )}
            </div>

            {/* Delete Confirmation */}
            {showDeleteConfirm === template.id && (
              <div className="mt-3 bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800 mb-2">
                  {language === 'pl' 
                    ? 'Czy na pewno usunąć ten template?' 
                    : 'Are you sure you want to delete this template?'}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(template.id)}
                    className="flex-1 px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                  >
                    {language === 'pl' ? 'Usuń' : 'Delete'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(null)}
                    className="flex-1 px-3 py-1 bg-gray-200 text-gray-700 rounded text-sm hover:bg-gray-300"
                  >
                    {language === 'pl' ? 'Anuluj' : 'Cancel'}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Info Cards */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Employment Info */}
        <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-6">
          <div className="flex items-start gap-3 mb-3">
            <Shield className="w-6 h-6 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-blue-900 mb-1">
                {language === 'pl' ? 'Employment Template (Locked)' : 'Employment Template (Locked)'}
              </h3>
              <p className="text-sm text-blue-800">
                {language === 'pl'
                  ? 'Ten template jest zgodny z Kodeksem Pracy (PL) i nie może być edytowany. Wymusza minimalne dopłaty prawne i wymóg dnia wolnego.'
                  : 'This template is compliant with Polish Labor Code and cannot be edited. Enforces minimum legal surcharges and day-off requirements.'}
              </p>
            </div>
          </div>
          <div className="bg-blue-100 rounded p-3 text-xs text-blue-900">
            <div className="font-semibold mb-1">
              {language === 'pl' ? 'Kluczowe wymogi:' : 'Key requirements:'}
            </div>
            <ul className="space-y-1 ml-4 list-disc">
              <li>{language === 'pl' ? 'Dodatek nocny min. 20%' : 'Night allowance min. 20%'}</li>
              <li>{language === 'pl' ? 'Nadgodziny 50-100%' : 'Overtime 50-100%'}</li>
              <li>{language === 'pl' ? 'Niedziela/święta: dzień wolny + 100%' : 'Sunday/holidays: day off + 100%'}</li>
              <li>{language === 'pl' ? 'Anti-double-100% rule' : 'Anti-double-100% rule'}</li>
            </ul>
          </div>
        </div>

        {/* B2B Info */}
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
          <div className="flex items-start gap-3 mb-3">
            <Briefcase className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-green-900 mb-1">
                {language === 'pl' ? 'B2B Template (Default)' : 'B2B Template (Default)'}
              </h3>
              <p className="text-sm text-green-800">
                {language === 'pl'
                  ? 'Domyślny template dla większości projektów filmowych. Elastyczne dopłaty bez wymogów prawnych. Rekomendowany dla freelancerów i talentów B2B.'
                  : 'Default template for most film projects. Flexible surcharges without legal requirements. Recommended for freelancers and B2B talents.'}
              </p>
            </div>
          </div>
          <div className="bg-green-100 rounded p-3 text-xs text-green-900">
            <div className="font-semibold mb-1">
              {language === 'pl' ? 'Zalety:' : 'Benefits:'}
            </div>
            <ul className="space-y-1 ml-4 list-disc">
              <li>{language === 'pl' ? 'Elastyczne dopłaty weekendowe' : 'Flexible weekend premiums'}</li>
              <li>{language === 'pl' ? 'Brak wymogu dnia wolnego' : 'No day-off requirement'}</li>
              <li>{language === 'pl' ? 'Szybsze rozliczenia' : 'Faster settlements'}</li>
              <li>{language === 'pl' ? 'Standard rynkowy dla filmu' : 'Film industry standard'}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="mt-6 bg-amber-50 border border-amber-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-amber-900 font-medium mb-1">
              {language === 'pl' ? 'Uwaga prawna' : 'Legal notice'}
            </p>
            <p className="text-sm text-amber-800">
              {language === 'pl'
                ? 'Custom templates nie mogą naruszać Kodeksu Pracy dla umów Employment. Jeśli talent ma umowę o pracę, system automatycznie wymusi minimalne wymogi prawne niezależnie od wybranego template.'
                : 'Custom templates cannot violate Labor Code for Employment contracts. If a talent has an employment contract, the system will automatically enforce minimum legal requirements regardless of the selected template.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
