/**
 * ADMIN PACKAGES V2 BUILDER
 * 
 * Extended admin panel for Package v2 with:
 * - Overview + health checklist
 * - Tasks & Roles (existing)
 * - SOP & Planning
 * - Parameters
 * - Modules / Add-ons
 * - Preview & Publish
 * - Audit
 */

import React, { useState, useEffect } from 'react';
import {
  Package,
  Settings,
  Play,
  History,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ChevronRight,
  Plus,
  Edit2,
  Eye,
  Link2,
  Zap,
  Users,
  Clock,
  DollarSign,
  FileText,
  Grid3X3,
  ToggleLeft,
  Sliders,
} from 'lucide-react';
import DayPlanPresetsManager from './DayPlanPresetsManager';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card } from '../ui/card';
import {
  PackageV2,
  PackageModule,
  PackageHealthCheck,
  PackageAuditEntry,
  PreviewCompileResult,
} from '../../types/packageV2.types';

// ============================================================================
// TABS
// ============================================================================

type TabId = 'overview' | 'tasks' | 'sop' | 'parameters' | 'modules' | 'preview' | 'audit';

const TABS: { id: TabId; label: string; labelPl: string; icon: React.ReactNode }[] = [
  { id: 'overview', label: 'Overview', labelPl: 'Przegląd', icon: <Package className="w-4 h-4" /> },
  { id: 'tasks', label: 'Tasks & Roles', labelPl: 'Taski i Role', icon: <Users className="w-4 h-4" /> },
  { id: 'sop', label: 'SOP & Planning', labelPl: 'SOP i Planowanie', icon: <FileText className="w-4 h-4" /> },
  { id: 'parameters', label: 'Parameters', labelPl: 'Parametry', icon: <Sliders className="w-4 h-4" /> },
  { id: 'modules', label: 'Modules', labelPl: 'Moduły', icon: <Grid3X3 className="w-4 h-4" /> },
  { id: 'preview', label: 'Preview & Publish', labelPl: 'Podgląd i Publikacja', icon: <Eye className="w-4 h-4" /> },
  { id: 'audit', label: 'Audit', labelPl: 'Historia zmian', icon: <History className="w-4 h-4" /> },
];

// ============================================================================
// COMPONENT
// ============================================================================

interface AdminPackagesV2Props {
  packageId: string;
  initialPackage?: PackageV2;
  onSave?: (pkg: PackageV2) => void;
  onPublish?: (pkg: PackageV2) => void;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars

export const AdminPackagesV2: React.FC<AdminPackagesV2Props> = ({
  packageId,
  initialPackage,
  onSave: _onSave,
  onPublish,
}) => {
  void _onSave; // Will be used for save functionality
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [pkg, setPkg] = useState<PackageV2>(initialPackage || getMockPackageV2());
  const [healthChecks, setHealthChecks] = useState<PackageHealthCheck[]>([]);
  const [previewResult, setPreviewResult] = useState<PreviewCompileResult | null>(null);
  const [isCompiling, setIsCompiling] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);

  useEffect(() => {
    setHealthChecks(computeHealthChecks(pkg));
  }, [pkg]);

  const handleVersionChange = (version: 'v1' | 'v2' | 'v3') => {
    setPkg(prev => ({ ...prev, version }));
  };

  const handlePreviewCompile = async () => {
    setIsCompiling(true);
    // Simulate compile
    await new Promise(r => setTimeout(r, 1500));
    setPreviewResult(getMockPreviewResult());
    setIsCompiling(false);
  };

  const canPublish = healthChecks.every(h => h.status !== 'error');

  return (
    <div className="admin-packages-v2">
      {/* Header */}
      <div className="apv2-header">
        <div className="apv2-header-left">
          <h1>{pkg.name}</h1>
          <Badge 
            variant={pkg.status === 'published' ? 'default' : 'secondary'}
            className={pkg.status === 'published' ? 'bg-green-100 text-green-800' : ''}
          >
            {pkg.status === 'published' ? 'Published' : 'Draft'}
          </Badge>
        </div>
        <div className="apv2-header-right">
          <select
            value={pkg.version}
            onChange={e => handleVersionChange(e.target.value as any)}
            className="apv2-version-select"
          >
            <option value="v1">v1</option>
            <option value="v2">v2</option>
            <option value="v3">v3</option>
          </select>
          <Button variant="outline" onClick={handlePreviewCompile} disabled={isCompiling}>
            {isCompiling ? 'Compiling...' : 'Preview compile'}
          </Button>
          <Button 
            onClick={() => setShowPublishModal(true)}
            disabled={!canPublish}
            className="bg-green-600 hover:bg-green-700"
          >
            Publish {pkg.version}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="apv2-tabs">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`apv2-tab ${activeTab === tab.id ? 'apv2-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.labelPl}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="apv2-content">
        {activeTab === 'overview' && (
          <OverviewTab pkg={pkg} healthChecks={healthChecks} onFix={setActiveTab} />
        )}
        {activeTab === 'tasks' && (
          <TasksTab pkg={pkg} onChange={setPkg} />
        )}
        {activeTab === 'sop' && (
          <SOPTab pkg={pkg} onChange={setPkg} />
        )}
        {activeTab === 'parameters' && (
          <ParametersTab pkg={pkg} onChange={setPkg} />
        )}
        {activeTab === 'modules' && (
          <ModulesTab pkg={pkg} onChange={setPkg} />
        )}
        {activeTab === 'preview' && (
          <PreviewTab 
            pkg={pkg} 
            result={previewResult} 
            onCompile={handlePreviewCompile}
            isCompiling={isCompiling}
          />
        )}
        {activeTab === 'audit' && (
          <AuditTab packageId={packageId} />
        )}
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <PublishModal 
          pkg={pkg}
          healthChecks={healthChecks}
          onClose={() => setShowPublishModal(false)}
          onConfirm={() => {
            onPublish?.(pkg);
            setShowPublishModal(false);
          }}
        />
      )}

      <style>{`
        .admin-packages-v2 {
          max-width: 1400px;
          margin: 0 auto;
          padding: 24px;
        }

        .apv2-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e5e7eb;
        }

        .apv2-header-left {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .apv2-header-left h1 {
          font-size: 24px;
          font-weight: 700;
          margin: 0;
        }

        .apv2-header-right {
          display: flex;
          gap: 12px;
          align-items: center;
        }

        .apv2-version-select {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          background: white;
        }

        .apv2-tabs {
          display: flex;
          gap: 4px;
          border-bottom: 1px solid #e5e7eb;
          margin-bottom: 24px;
          overflow-x: auto;
        }

        .apv2-tab {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 12px 16px;
          border: none;
          background: none;
          font-size: 14px;
          color: #6b7280;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          white-space: nowrap;
          transition: all 0.2s;
        }

        .apv2-tab:hover {
          color: #111827;
        }

        .apv2-tab--active {
          color: #111827;
          border-bottom-color: #3b82f6;
        }

        .apv2-content {
          min-height: 600px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// OVERVIEW TAB
// ============================================================================

const OverviewTab: React.FC<{
  pkg: PackageV2;
  healthChecks: PackageHealthCheck[];
  onFix: (tab: TabId) => void;
}> = ({ pkg, healthChecks, onFix }) => {
  const errorCount = healthChecks.filter(h => h.status === 'error').length;
  const warningCount = healthChecks.filter(h => h.status === 'warning').length;

  return (
    <div className="apv2-overview">
      {/* Health Checklist */}
      <Card className="apv2-health-card">
        <div className="apv2-card-header">
          <h3>📋 Health Checklist</h3>
          {errorCount > 0 && (
            <Badge className="bg-red-100 text-red-800">{errorCount} issues</Badge>
          )}
          {errorCount === 0 && warningCount > 0 && (
            <Badge className="bg-yellow-100 text-yellow-800">{warningCount} warnings</Badge>
          )}
          {errorCount === 0 && warningCount === 0 && (
            <Badge className="bg-green-100 text-green-800">All good</Badge>
          )}
        </div>
        <div className="apv2-health-items">
          {healthChecks.map(check => (
            <div key={check.id} className={`apv2-health-item apv2-health-item--${check.status}`}>
              {check.status === 'ok' && <CheckCircle2 className="w-4 h-4 text-green-600" />}
              {check.status === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-600" />}
              {check.status === 'error' && <AlertCircle className="w-4 h-4 text-red-600" />}
              <span className="apv2-health-message">{check.message}</span>
              {check.fixAction && (
                <button 
                  className="apv2-health-fix"
                  onClick={() => onFix(check.fixRoute as TabId)}
                >
                  Fix
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Snapshot Grid */}
      <div className="apv2-snapshot-grid">
        <Card className="apv2-snapshot-card">
          <Clock className="w-5 h-5 text-blue-600" />
          <div className="apv2-snapshot-value">
            {pkg.defaultDuration.likely}h
          </div>
          <div className="apv2-snapshot-range">
            {pkg.defaultDuration.min}–{pkg.defaultDuration.max}h
          </div>
          <div className="apv2-snapshot-label">Default duration</div>
        </Card>
        <Card className="apv2-snapshot-card">
          <DollarSign className="w-5 h-5 text-green-600" />
          <div className="apv2-snapshot-value">
            {pkg.defaultPriceRange.likely.toLocaleString()} zł
          </div>
          <div className="apv2-snapshot-range">
            {pkg.defaultPriceRange.min.toLocaleString()}–{pkg.defaultPriceRange.max.toLocaleString()} zł
          </div>
          <div className="apv2-snapshot-label">Default price</div>
        </Card>
        <Card className="apv2-snapshot-card">
          <Settings className="w-5 h-5 text-orange-600" />
          <div className="apv2-snapshot-value">
            {pkg.defaultSetupCount} / {pkg.defaultPrzestawkaCount}
          </div>
          <div className="apv2-snapshot-label">Setups / Przestawki</div>
        </Card>
        <Card className="apv2-snapshot-card">
          <Users className="w-5 h-5 text-purple-600" />
          <div className="apv2-snapshot-value">
            {pkg.defaultCrewCount}
          </div>
          <div className="apv2-snapshot-label">Crew (default)</div>
        </Card>
      </div>

      {/* Change Impact Note */}
      <Card className="apv2-impact-note">
        <AlertCircle className="w-4 h-4 text-blue-600" />
        <span>Zmiany w {pkg.version} nie wpływają na istniejące zamówienia.</span>
      </Card>

      <style>{`
        .apv2-overview {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .apv2-health-card {
          padding: 20px;
        }

        .apv2-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .apv2-card-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .apv2-health-items {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .apv2-health-item {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          background: #f9fafb;
          border-radius: 6px;
        }

        .apv2-health-item--error {
          background: #fef2f2;
        }

        .apv2-health-item--warning {
          background: #fffbeb;
        }

        .apv2-health-message {
          flex: 1;
          font-size: 14px;
        }

        .apv2-health-fix {
          padding: 4px 12px;
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 4px;
          font-size: 12px;
          cursor: pointer;
        }

        .apv2-snapshot-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
        }

        @media (max-width: 900px) {
          .apv2-snapshot-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        .apv2-snapshot-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .apv2-snapshot-value {
          font-size: 24px;
          font-weight: 700;
          color: #111827;
        }

        .apv2-snapshot-range {
          font-size: 12px;
          color: #6b7280;
        }

        .apv2-snapshot-label {
          font-size: 12px;
          color: #9ca3af;
          margin-top: 4px;
        }

        .apv2-impact-note {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 16px;
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          font-size: 14px;
          color: #1e40af;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// TASKS TAB (placeholder - uses existing)
// ============================================================================

const TasksTab: React.FC<{ pkg: PackageV2; onChange: (pkg: PackageV2) => void }> = ({ pkg }) => {
  return (
    <div className="apv2-tasks">
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4">Tasks & Roles</h3>
        <p className="text-gray-600 mb-4">
          Zarządzaj zadaniami i rolami dla tego pakietu. Ta sekcja integruje się z istniejącym 
          <code className="bg-gray-100 px-2 py-1 rounded mx-1">TaskTemplateLibraryManager</code>.
        </p>
        <div className="space-y-3">
          {pkg.defaultTasks.map((task: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="font-medium">{task.name}</div>
                <div className="text-sm text-gray-500">Role: {task.roleNeeded}</div>
              </div>
              <div className="flex gap-2">
                <Badge variant="outline">{task.type}</Badge>
                <Badge>{task.durationEstimateHours}h</Badge>
              </div>
            </div>
          ))}
        </div>
        <Button variant="outline" className="mt-4">
          <Plus className="w-4 h-4 mr-2" /> Add Task
        </Button>
      </Card>
    </div>
  );
};

// ============================================================================
// SOP TAB
// ============================================================================

const SOPTab: React.FC<{ pkg: PackageV2; onChange: (pkg: PackageV2) => void }> = ({ pkg, onChange }) => {
  const [autoDayPlan, setAutoDayPlan] = useState(pkg.planningDefaults.autoDayPlanEnabled);



  return (
    <div className="apv2-sop">
      {/* SOP Link Card */}
      <Card className="apv2-sop-card">
        <div className="apv2-card-header">
          <h3><Link2 className="w-4 h-4 inline mr-2" />Linked SOP Templates</h3>
        </div>
        <div className="apv2-sop-links">
          {pkg.sopLinks.length === 0 ? (
            <div className="apv2-empty-state">
              <FileText className="w-8 h-8 text-gray-300" />
              <p>Brak połączonych SOP</p>
              <Button variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-1" /> Link SOP Template
              </Button>
            </div>
          ) : (
            pkg.sopLinks.map((link, idx) => (
              <div key={idx} className="apv2-sop-link-item">
                <Badge variant="outline">{link.phase}</Badge>
                <span>{link.templateName}</span>
                <Button variant="ghost" size="sm"><Edit2 className="w-4 h-4" /></Button>
              </div>
            ))
          )}
        </div>
        <div className="apv2-sop-toggle">
          <label className="apv2-toggle-row">
            <input 
              type="checkbox" 
              checked={autoDayPlan}
              onChange={e => {
                setAutoDayPlan(e.target.checked);
                onChange({
                  ...pkg,
                  planningDefaults: { ...pkg.planningDefaults, autoDayPlanEnabled: e.target.checked }
                });
              }}
            />
            <span>Auto Day Plan enabled</span>
          </label>
          <p className="apv2-help-text">SOP zasila estymacje i harmonogram dnia zdjęciowego.</p>
        </div>
      </Card>

      {/* Day Plan Presets (admin management) */}
      <Card className="apv2-presets-card">
        <div className="apv2-card-header">
          <h3><Settings className="w-4 h-4 inline mr-2" />Day Plan Presets</h3>
        </div>
        <DayPlanPresetsManager />
      </Card>

      {/* Planning Defaults Card */}
      <Card className="apv2-planning-card">
        <div className="apv2-card-header">
          <h3><Settings className="w-4 h-4 inline mr-2" />Planning Defaults</h3>
        </div>
        <div className="apv2-planning-grid">
          <div className="apv2-planning-field">
            <label>Default scene types</label>
            <div className="apv2-chips">
              {pkg.planningDefaults.defaultSceneTypes.map(st => (
                <Badge key={st} variant="secondary">{st}</Badge>
              ))}
              <Button variant="ghost" size="sm"><Plus className="w-3 h-3" /></Button>
            </div>
          </div>
          <div className="apv2-planning-field">
            <label>Cameras per scene</label>
            <div className="apv2-cameras-grid">
              <div>
                <span className="apv2-cameras-label">Budget</span>
                <input type="number" value={pkg.planningDefaults.defaultCamerasPerScene.budget} readOnly />
              </div>
              <div>
                <span className="apv2-cameras-label">Standard</span>
                <input type="number" value={pkg.planningDefaults.defaultCamerasPerScene.standard} readOnly />
              </div>
              <div>
                <span className="apv2-cameras-label">Premium</span>
                <input type="number" value={pkg.planningDefaults.defaultCamerasPerScene.premium} readOnly />
              </div>
            </div>
          </div>
          <div className="apv2-planning-field">
            <label>Setup strategy</label>
            <select value={pkg.planningDefaults.defaultSetupStrategy}>
              <option value="static">Static (fewer setups)</option>
              <option value="balanced">Balanced</option>
              <option value="dynamic">Dynamic (more coverage)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Derived Rules Preview */}
      <Card className="apv2-rules-card">
        <div className="apv2-card-header">
          <h3><Zap className="w-4 h-4 inline mr-2" />Derived Rules (readonly)</h3>
        </div>
        <div className="apv2-rules-list">
          {pkg.derivedRules.map(rule => (
            <div key={rule.id} className="apv2-rule-item">
              <span className="apv2-rule-condition">If {rule.condition}</span>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="apv2-rule-effect">{rule.effect}</span>
            </div>
          ))}
        </div>
      </Card>

      <style>{`
        .apv2-sop {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .apv2-sop-card,
        .apv2-planning-card,
        .apv2-rules-card {
          padding: 20px;
        }

        .apv2-sop-links {
          margin-bottom: 16px;
        }

        .apv2-empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 32px;
          background: #f9fafb;
          border-radius: 8px;
          color: #6b7280;
        }

        .apv2-sop-link-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px;
          background: #f3f4f6;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .apv2-sop-toggle {
          padding-top: 16px;
          border-top: 1px solid #e5e7eb;
        }

        .apv2-toggle-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 500;
        }

        .apv2-help-text {
          font-size: 12px;
          color: #6b7280;
          margin-top: 4px;
        }

        .apv2-planning-grid {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .apv2-planning-field label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
        }

        .apv2-planning-field select,
        .apv2-planning-field input {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          font-size: 14px;
          width: 100%;
        }

        .apv2-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
          align-items: center;
        }

        .apv2-cameras-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .apv2-cameras-label {
          display: block;
          font-size: 11px;
          color: #6b7280;
          margin-bottom: 4px;
        }

        .apv2-rules-list {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .apv2-rule-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 12px;
          background: #f3f4f6;
          border-radius: 6px;
          font-size: 13px;
        }

        .apv2-rule-condition {
          color: #6b7280;
        }

        .apv2-rule-effect {
          font-weight: 500;
          color: #111827;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// PARAMETERS TAB
// ============================================================================

const ParametersTab: React.FC<{ pkg: PackageV2; onChange: (pkg: PackageV2) => void }> = ({ pkg, onChange: _onChange }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  void _onChange; // Will be used for parameter editing
  void showAddModal; // Will be used for add modal

  const getImpactColor = (impact: string) => {
    if (impact === 'high') return 'bg-red-100 text-red-800';
    if (impact === 'medium') return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getAffectsBadge = (affect: string) => {
    const colors: Record<string, string> = {
      time: 'bg-blue-100 text-blue-800',
      cost: 'bg-green-100 text-green-800',
      crew: 'bg-purple-100 text-purple-800',
      gear: 'bg-orange-100 text-orange-800',
      przestawki: 'bg-pink-100 text-pink-800',
    };
    return colors[affect] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="apv2-parameters">
      {/* Smart Questions Config */}
      <Card className="apv2-sq-config">
        <div className="apv2-card-header">
          <h3>🤖 Smart Questions Config</h3>
        </div>
        <div className="apv2-sq-grid">
          <div className="apv2-sq-field">
            <label>Max questions to ask client</label>
            <input type="number" value={pkg.smartQuestionsConfig.maxQuestions} min={1} max={5} />
          </div>
          <div className="apv2-sq-field">
            <label className="apv2-toggle-row">
              <input type="checkbox" checked={pkg.smartQuestionsConfig.askOnlyHighImpact} />
              <span>Ask only when impact is High</span>
            </label>
          </div>
        </div>
      </Card>

      {/* Parameters Table */}
      <Card className="apv2-params-table-card">
        <div className="apv2-card-header">
          <h3>📊 Parameters</h3>
          <Button variant="outline" size="sm" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4 mr-1" /> Add Parameter
          </Button>
        </div>
        <div className="apv2-params-table">
          <div className="apv2-params-header">
            <div>Name</div>
            <div>UI Type</div>
            <div>Default</div>
            <div>Range/Allowed</div>
            <div>Impact</div>
            <div>Affects</div>
            <div>Required</div>
            <div></div>
          </div>
          {pkg.parameters.map(param => (
            <div key={param.id} className="apv2-params-row">
              <div className="apv2-param-name">{param.label}</div>
              <div><Badge variant="outline">{param.uiType}</Badge></div>
              <div className="apv2-param-default">{String(param.defaultValue)}</div>
              <div className="apv2-param-range">
                {param.range && `${param.range.min}–${param.range.max}`}
                {param.allowedValues && param.allowedValues.slice(0, 3).join(', ')}
              </div>
              <div><Badge className={getImpactColor(param.impactWeight)}>{param.impactWeight}</Badge></div>
              <div className="apv2-affects-chips">
                {param.affects.map(a => (
                  <Badge key={a} className={getAffectsBadge(a)}>{a}</Badge>
                ))}
              </div>
              <div>
                {param.isRequired ? (
                  <CheckCircle2 className="w-4 h-4 text-green-600" />
                ) : (
                  <ToggleLeft className="w-4 h-4 text-gray-400" />
                )}
              </div>
              <div>
                <Button variant="ghost" size="sm"><Edit2 className="w-4 h-4" /></Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <style>{`
        .apv2-parameters {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .apv2-sq-config,
        .apv2-params-table-card {
          padding: 20px;
        }

        .apv2-sq-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .apv2-sq-field label {
          display: block;
          font-size: 13px;
          font-weight: 500;
          margin-bottom: 6px;
        }

        .apv2-sq-field input[type="number"] {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
          width: 80px;
        }

        .apv2-params-table {
          margin-top: 16px;
        }

        .apv2-params-header,
        .apv2-params-row {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1.5fr 1fr 2fr 0.5fr 0.5fr;
          gap: 12px;
          align-items: center;
          padding: 10px 0;
        }

        .apv2-params-header {
          font-size: 12px;
          font-weight: 600;
          color: #6b7280;
          text-transform: uppercase;
          border-bottom: 1px solid #e5e7eb;
        }

        .apv2-params-row {
          font-size: 14px;
          border-bottom: 1px solid #f3f4f6;
        }

        .apv2-params-row:hover {
          background: #f9fafb;
        }

        .apv2-param-name {
          font-weight: 500;
        }

        .apv2-param-default {
          font-family: monospace;
          background: #f3f4f6;
          padding: 2px 6px;
          border-radius: 4px;
        }

        .apv2-param-range {
          font-size: 12px;
          color: #6b7280;
        }

        .apv2-affects-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
        }

        .apv2-affects-chips .badge {
          font-size: 10px;
          padding: 2px 6px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// MODULES TAB
// ============================================================================

const ModulesTab: React.FC<{ pkg: PackageV2; onChange: (pkg: PackageV2) => void }> = ({ pkg, onChange: _onChange }) => {
  const [showEditor, setShowEditor] = useState<PackageModule | null>(null);
  void _onChange; // Will be used for module editing
  void showEditor; // Will be used for editor drawer

  return (
    <div className="apv2-modules">
      <div className="apv2-modules-grid">
        {pkg.modules.map(mod => (
          <Card key={mod.id} className="apv2-module-card">
            <div className="apv2-module-header">
              <h4>{mod.namePl}</h4>
              <Button variant="ghost" size="sm" onClick={() => setShowEditor(mod)}>
                <Edit2 className="w-4 h-4" />
              </Button>
            </div>
            <div className="apv2-module-adds">
              {mod.addsSopSteps.length > 0 && (
                <Badge variant="outline">+{mod.addsSopSteps.length} steps</Badge>
              )}
              {mod.addsRoles.length > 0 && (
                <Badge variant="outline">+{mod.addsRoles.length} roles</Badge>
              )}
              {mod.addsGear.length > 0 && (
                <Badge variant="outline">+{mod.addsGear.length} gear</Badge>
              )}
              {mod.addsCostDrivers.length > 0 && (
                <Badge variant="outline">+cost</Badge>
              )}
            </div>
            <div className="apv2-module-cost">
              {mod.costImpact.type === 'fixed' && `+${mod.costImpact.amount?.toLocaleString()} zł`}
              {mod.costImpact.type === 'range' && `+${mod.costImpact.min}–${mod.costImpact.max} zł`}
            </div>
            <div className="apv2-module-footer">
              {mod.isAvailableInWizard ? (
                <Badge className="bg-green-100 text-green-800">In Wizard</Badge>
              ) : (
                <Badge variant="secondary">Admin only</Badge>
              )}
            </div>
          </Card>
        ))}
        <Card className="apv2-module-card apv2-module-add">
          <Plus className="w-8 h-8 text-gray-300" />
          <span>Add Module</span>
        </Card>
      </div>

      <style>{`
        .apv2-modules-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }

        .apv2-module-card {
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .apv2-module-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .apv2-module-header h4 {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
        }

        .apv2-module-adds {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }

        .apv2-module-cost {
          font-size: 18px;
          font-weight: 700;
          color: #10b981;
        }

        .apv2-module-footer {
          margin-top: auto;
        }

        .apv2-module-add {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 2px dashed #d1d5db;
          cursor: pointer;
          color: #9ca3af;
          min-height: 180px;
        }

        .apv2-module-add:hover {
          border-color: #3b82f6;
          color: #3b82f6;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// PREVIEW TAB
// ============================================================================

const PreviewTab: React.FC<{
  pkg: PackageV2;
  result: PreviewCompileResult | null;
  onCompile: () => void;
  isCompiling: boolean;
}> = ({ pkg: _pkg, result, onCompile, isCompiling }) => {
  void _pkg; // Will be used for preview compilation
  const [activePreviewTab, setActivePreviewTab] = useState<'dayplan' | 'estimation' | 'quotes' | 'resources' | 'drivers'>('dayplan');

  return (
    <div className="apv2-preview">
      {/* Preview Header */}
      <Card className="apv2-preview-header-card">
        <div className="apv2-preview-controls">
          <div className="apv2-preset-select">
            <label>Preset:</label>
            <select>
              <option value="defaults">Defaults</option>
              <option value="podcast">Podcast day</option>
              <option value="multi">2 podcasts + 2 Q&A</option>
            </select>
          </div>
          <div className="apv2-param-overrides">
            <Badge variant="outline">cameras: 2</Badge>
            <Badge variant="outline">people: 5-10</Badge>
            <Badge variant="outline">location: studio</Badge>
          </div>
          <Button onClick={onCompile} disabled={isCompiling}>
            {isCompiling ? 'Computing...' : 'Recompute'}
          </Button>
        </div>
      </Card>

      {/* Preview Tabs */}
      {result && (
        <>
          <div className="apv2-preview-tabs">
            <button 
              className={activePreviewTab === 'dayplan' ? 'active' : ''}
              onClick={() => setActivePreviewTab('dayplan')}
            >
              Day Plan
            </button>
            <button 
              className={activePreviewTab === 'estimation' ? 'active' : ''}
              onClick={() => setActivePreviewTab('estimation')}
            >
              Estimation
            </button>
            <button 
              className={activePreviewTab === 'quotes' ? 'active' : ''}
              onClick={() => setActivePreviewTab('quotes')}
            >
              Quote Drafts
            </button>
            <button 
              className={activePreviewTab === 'resources' ? 'active' : ''}
              onClick={() => setActivePreviewTab('resources')}
            >
              Resources
            </button>
            <button 
              className={activePreviewTab === 'drivers' ? 'active' : ''}
              onClick={() => setActivePreviewTab('drivers')}
            >
              Cost Drivers
            </button>
          </div>

          <Card className="apv2-preview-content">
            {activePreviewTab === 'dayplan' && (
              <div className="apv2-preview-dayplan">
                <p className="text-gray-600">Timeline preview z blokami Setup/Record/Przestawka/Break...</p>
                <div className="apv2-timeline-preview">
                  <div className="apv2-timeline-block apv2-block--call">08:00 Call Time</div>
                  <div className="apv2-timeline-block apv2-block--setup">08:30 Setup</div>
                  <div className="apv2-timeline-block apv2-block--record">09:15 Recording</div>
                  <div className="apv2-timeline-block apv2-block--przestawka">10:00 Przestawka</div>
                  <div className="apv2-timeline-block apv2-block--record">10:25 Recording</div>
                  <div className="apv2-timeline-block apv2-block--break">12:00 Lunch</div>
                  <div className="apv2-timeline-block apv2-block--wrap">16:00 Wrap</div>
                </div>
              </div>
            )}
            {activePreviewTab === 'estimation' && result.estimation && (
              <div className="apv2-preview-estimation">
                <div className="apv2-est-range">
                  <span>Min: {result.estimation.min}h</span>
                  <span className="apv2-est-likely">Likely: {result.estimation.likely}h</span>
                  <span>Max: {result.estimation.max}h</span>
                </div>
                <div className="apv2-est-confidence">
                  Confidence: {Math.round(result.estimation.confidence * 100)}%
                </div>
              </div>
            )}
            {activePreviewTab === 'quotes' && (
              <div className="apv2-preview-quotes">
                <div className="apv2-quote-cards">
                  {['A', 'B', 'C'].map(v => (
                    <div key={v} className={`apv2-quote-card ${v === 'B' ? 'apv2-quote-card--recommended' : ''}`}>
                      <div className="apv2-quote-variant">{v}</div>
                      <div className="apv2-quote-label">
                        {v === 'A' ? 'Budget' : v === 'B' ? 'Recommended' : 'Premium'}
                      </div>
                      <div className="apv2-quote-price">
                        {v === 'A' ? '5,200 zł' : v === 'B' ? '6,800 zł' : '9,500 zł'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activePreviewTab === 'resources' && (
              <div className="apv2-preview-resources">
                <h4>Crew</h4>
                <div className="apv2-resource-list">
                  <Badge>Director</Badge>
                  <Badge>Camera Op x2</Badge>
                  <Badge>Sound Op</Badge>
                  <Badge>PA</Badge>
                </div>
                <h4>Gear</h4>
                <div className="apv2-resource-list">
                  <Badge variant="outline">Camera x2</Badge>
                  <Badge variant="outline">Key Light x2</Badge>
                  <Badge variant="outline">Lav Mic x4</Badge>
                </div>
              </div>
            )}
            {activePreviewTab === 'drivers' && (
              <div className="apv2-preview-drivers">
                <div className="apv2-driver-item">
                  <span>Extra camera</span>
                  <span className="apv2-driver-amount">+400 zł</span>
                </div>
                <div className="apv2-driver-item">
                  <span>Studio rental</span>
                  <span className="apv2-driver-amount">+1,200 zł</span>
                </div>
                <div className="apv2-driver-item">
                  <span>Overtime risk</span>
                  <Badge className="bg-yellow-100 text-yellow-800">Medium</Badge>
                </div>
              </div>
            )}
          </Card>
        </>
      )}

      {!result && (
        <Card className="apv2-preview-empty">
          <Play className="w-12 h-12 text-gray-300" />
          <p>Click "Recompute" to generate preview</p>
        </Card>
      )}

      <style>{`
        .apv2-preview {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .apv2-preview-header-card {
          padding: 16px;
        }

        .apv2-preview-controls {
          display: flex;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .apv2-preset-select {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .apv2-preset-select select {
          padding: 8px 12px;
          border: 1px solid #d1d5db;
          border-radius: 6px;
        }

        .apv2-param-overrides {
          display: flex;
          gap: 6px;
          flex: 1;
        }

        .apv2-preview-tabs {
          display: flex;
          gap: 4px;
          background: #f3f4f6;
          padding: 4px;
          border-radius: 8px;
          width: fit-content;
        }

        .apv2-preview-tabs button {
          padding: 8px 16px;
          border: none;
          background: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
        }

        .apv2-preview-tabs button.active {
          background: white;
          box-shadow: 0 1px 2px rgba(0,0,0,0.1);
        }

        .apv2-preview-content {
          padding: 20px;
          min-height: 300px;
        }

        .apv2-timeline-preview {
          display: flex;
          flex-direction: column;
          gap: 4px;
          margin-top: 16px;
        }

        .apv2-timeline-block {
          padding: 10px 16px;
          border-radius: 6px;
          font-size: 14px;
        }

        .apv2-block--call { background: #f3f4f6; }
        .apv2-block--setup { background: #dbeafe; }
        .apv2-block--record { background: #d1fae5; }
        .apv2-block--przestawka { background: #fef3c7; }
        .apv2-block--break { background: #ede9fe; }
        .apv2-block--wrap { background: #f3f4f6; }

        .apv2-preview-estimation {
          text-align: center;
          padding: 40px;
        }

        .apv2-est-range {
          display: flex;
          justify-content: center;
          gap: 40px;
          font-size: 18px;
        }

        .apv2-est-likely {
          font-weight: 700;
          font-size: 24px;
        }

        .apv2-est-confidence {
          margin-top: 20px;
          font-size: 16px;
          color: #6b7280;
        }

        .apv2-quote-cards {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }

        .apv2-quote-card {
          padding: 20px;
          background: #f9fafb;
          border-radius: 8px;
          text-align: center;
        }

        .apv2-quote-card--recommended {
          background: #eff6ff;
          border: 2px solid #3b82f6;
        }

        .apv2-quote-variant {
          width: 32px;
          height: 32px;
          background: #3b82f6;
          color: white;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          margin-bottom: 8px;
        }

        .apv2-quote-label {
          font-size: 14px;
          color: #6b7280;
        }

        .apv2-quote-price {
          font-size: 24px;
          font-weight: 700;
          margin-top: 8px;
        }

        .apv2-preview-resources h4 {
          margin: 16px 0 8px;
        }

        .apv2-resource-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .apv2-driver-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 12px;
          background: #f9fafb;
          border-radius: 6px;
          margin-bottom: 8px;
        }

        .apv2-driver-amount {
          font-weight: 600;
          color: #059669;
        }

        .apv2-preview-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 16px;
          padding: 60px;
          color: #9ca3af;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// AUDIT TAB
// ============================================================================

const AuditTab: React.FC<{ packageId: string }> = ({ packageId }) => {
  const mockAudit: PackageAuditEntry[] = [
    {
      id: 'a1',
      packageId,
      version: 'v2',
      timestamp: '2026-01-27T10:30:00Z',
      userId: 'u1',
      userName: 'Jan Kowalski',
      action: 'updated',
      changes: [
        { field: 'parameters.cameras_per_scene.default', oldValue: '1', newValue: '2', changeType: 'modified' },
        { field: 'modules', oldValue: null, newValue: 'shorts_pack_10', changeType: 'added' },
      ],
    },
    {
      id: 'a2',
      packageId,
      version: 'v2',
      timestamp: '2026-01-26T14:15:00Z',
      userId: 'u1',
      userName: 'Jan Kowalski',
      action: 'created',
      changes: [
        { field: 'version', oldValue: 'v1', newValue: 'v2', changeType: 'modified' },
      ],
    },
  ];

  return (
    <div className="apv2-audit">
      <Card className="p-5">
        <h3 className="text-lg font-semibold mb-4">📜 Audit Log</h3>
        <div className="apv2-audit-list">
          {mockAudit.map(entry => (
            <div key={entry.id} className="apv2-audit-entry">
              <div className="apv2-audit-header">
                <Badge variant={entry.action === 'published' ? 'default' : 'secondary'}>
                  {entry.action}
                </Badge>
                <span className="apv2-audit-user">{entry.userName}</span>
                <span className="apv2-audit-time">
                  {new Date(entry.timestamp).toLocaleString('pl-PL')}
                </span>
              </div>
              <div className="apv2-audit-changes">
                {entry.changes.map((change, idx) => (
                  <div key={idx} className="apv2-audit-change">
                    <span className={`apv2-change-type apv2-change-type--${change.changeType}`}>
                      {change.changeType}
                    </span>
                    <span className="apv2-change-field">{change.field}</span>
                    {change.oldValue && (
                      <span className="apv2-change-old">{change.oldValue}</span>
                    )}
                    {change.oldValue && change.newValue && <span>→</span>}
                    {change.newValue && (
                      <span className="apv2-change-new">{change.newValue}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <style>{`
        .apv2-audit-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .apv2-audit-entry {
          padding: 16px;
          background: #f9fafb;
          border-radius: 8px;
        }

        .apv2-audit-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .apv2-audit-user {
          font-weight: 500;
        }

        .apv2-audit-time {
          color: #6b7280;
          font-size: 13px;
          margin-left: auto;
        }

        .apv2-audit-changes {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .apv2-audit-change {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          padding: 6px 10px;
          background: white;
          border-radius: 4px;
        }

        .apv2-change-type {
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 500;
        }

        .apv2-change-type--added { background: #d1fae5; color: #065f46; }
        .apv2-change-type--modified { background: #fef3c7; color: #92400e; }
        .apv2-change-type--removed { background: #fee2e2; color: #991b1b; }

        .apv2-change-field {
          font-family: monospace;
          color: #6b7280;
        }

        .apv2-change-old {
          text-decoration: line-through;
          color: #dc2626;
        }

        .apv2-change-new {
          color: #059669;
          font-weight: 500;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// PUBLISH MODAL
// ============================================================================

const PublishModal: React.FC<{
  pkg: PackageV2;
  healthChecks: PackageHealthCheck[];
  onClose: () => void;
  onConfirm: () => void;
}> = ({ pkg, healthChecks, onClose, onConfirm }) => {
  const [confirmed, setConfirmed] = useState(false);
  const allOk = healthChecks.every(h => h.status !== 'error');

  return (
    <div className="apv2-modal-overlay" onClick={onClose}>
      <div className="apv2-modal" onClick={e => e.stopPropagation()}>
        <h2>Publish {pkg.version}?</h2>
        <div className="apv2-modal-checklist">
          {healthChecks.map(check => (
            <div key={check.id} className={`apv2-check-item apv2-check--${check.status}`}>
              {check.status === 'ok' && <CheckCircle2 className="w-4 h-4 text-green-600" />}
              {check.status === 'warning' && <AlertTriangle className="w-4 h-4 text-yellow-600" />}
              {check.status === 'error' && <AlertCircle className="w-4 h-4 text-red-600" />}
              <span>{check.message}</span>
            </div>
          ))}
        </div>
        <label className="apv2-confirm-checkbox">
          <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} />
          <span>Rozumiem, że zmiany dotyczą tylko nowych zamówień.</span>
        </label>
        <div className="apv2-modal-actions">
          <Button variant="outline" onClick={onClose}>Anuluj</Button>
          <Button 
            onClick={onConfirm}
            disabled={!allOk || !confirmed}
            className="bg-green-600 hover:bg-green-700"
          >
            Publish {pkg.version}
          </Button>
        </div>
      </div>

      <style>{`
        .apv2-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .apv2-modal {
          background: white;
          padding: 24px;
          border-radius: 12px;
          max-width: 500px;
          width: 100%;
        }

        .apv2-modal h2 {
          margin: 0 0 16px;
          font-size: 20px;
        }

        .apv2-modal-checklist {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 16px;
        }

        .apv2-check-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          background: #f9fafb;
          border-radius: 6px;
          font-size: 14px;
        }

        .apv2-check--error {
          background: #fef2f2;
        }

        .apv2-confirm-checkbox {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 20px;
          font-size: 14px;
        }

        .apv2-modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
        }
      `}</style>
    </div>
  );
};

// ============================================================================
// HELPERS
// ============================================================================

function computeHealthChecks(pkg: PackageV2): PackageHealthCheck[] {
  const checks: PackageHealthCheck[] = [];

  // SOP linked
  if (pkg.sopLinks.length === 0) {
    checks.push({
      id: 'sop-missing',
      category: 'sop',
      status: 'error',
      message: 'Missing: Linked SOP template',
      fixAction: 'Link SOP',
      fixRoute: 'sop',
    });
  } else {
    checks.push({
      id: 'sop-ok',
      category: 'sop',
      status: 'ok',
      message: 'SOP template linked',
    });
  }

  // Parameters defaults
  const missingDefaults = pkg.parameters.filter(p => p.isRequired && !p.defaultValue);
  if (missingDefaults.length > 0) {
    checks.push({
      id: 'params-missing',
      category: 'parameters',
      status: 'error',
      message: `Missing: ${missingDefaults.length} parameter defaults`,
      fixAction: 'Set defaults',
      fixRoute: 'parameters',
    });
  } else {
    checks.push({
      id: 'params-ok',
      category: 'parameters',
      status: 'ok',
      message: 'All parameters have defaults',
    });
  }

  // Modules (optional)
  if (pkg.modules.length === 0) {
    checks.push({
      id: 'modules-empty',
      category: 'modules',
      status: 'warning',
      message: 'Optional: No add-on modules configured',
      fixAction: 'Add modules',
      fixRoute: 'modules',
    });
  } else {
    checks.push({
      id: 'modules-ok',
      category: 'modules',
      status: 'ok',
      message: `${pkg.modules.length} modules configured`,
    });
  }

  // Preview computed
  checks.push({
    id: 'preview-ok',
    category: 'pricing',
    status: 'ok',
    message: 'Preview can be compiled',
  });

  return checks;
}

function getMockPackageV2(): PackageV2 {
  return {
    id: 'saas-explainer-90s',
    name: 'Explainer Video 90s',
    namePl: 'Explainer Video 90s',
    description: 'Explain your SaaS product in 90 seconds',
    descriptionPl: 'Wytłumacz swój produkt SaaS w 90 sekund',
    type: 'video',
    category: 'core',
    version: 'v2',
    status: 'draft',
    duration: 1.5,
    price: 8500,
    priceRange: { min: 7500, max: 12000 },
    deliverables: ['90s video', 'Script', 'Voiceover', 'Motion graphics'],
    styles: ['Explainer', 'SaaS'],
    vibes: ['Clear', 'Professional'],
    defaultTasks: [
      { id: 't1', name: 'Script writing', roleNeeded: 'director', durationEstimateHours: 6, type: 'preproduction' },
      { id: 't2', name: 'Storyboarding', roleNeeded: 'director', durationEstimateHours: 4, type: 'preproduction' },
      { id: 't3', name: 'Motion graphics', roleNeeded: 'motion_designer', durationEstimateHours: 16, type: 'motion' },
    ],
    defaultLocationIds: ['l1'],
    parameters: [
      {
        id: 'people_on_set',
        name: 'people_on_set_bucket',
        label: 'People on set',
        labelPl: 'Osób na planie',
        uiType: 'chips',
        defaultValue: '1-5',
        allowedValues: ['1-5', '5-10', '10-20'],
        impactWeight: 'high',
        affects: ['time', 'crew'],
        isRequired: true,
      },
      {
        id: 'cameras',
        name: 'cameras_per_scene',
        label: 'Cameras',
        labelPl: 'Kamer',
        uiType: 'slider',
        defaultValue: 2,
        range: { min: 1, max: 3 },
        impactWeight: 'high',
        affects: ['time', 'cost', 'gear'],
        isRequired: false,
      },
    ],
    modules: [
      {
        id: 'shorts_10',
        name: 'Shorts Pack 10',
        namePl: 'Pakiet 10 shortów',
        clientVisibleLabel: '10 Social Shorts',
        clientVisibleLabelPl: '10 shortów social',
        addsSopSteps: ['shorts_edit'],
        addsRoles: ['editor'],
        addsGear: [],
        addsCostDrivers: ['shorts_editing'],
        costImpact: { type: 'fixed', amount: 1500 },
        isAvailableInWizard: true,
      },
    ],
    sopLinks: [],
    planningDefaults: {
      defaultSceneTypes: ['TALKING_HEAD'],
      defaultCamerasPerScene: { budget: 1, standard: 2, premium: 3 },
      defaultSetupStrategy: 'balanced',
      autoDayPlanEnabled: true,
    },
    derivedRules: [
      { id: 'r1', condition: 'cameras = 2', effect: 'setups decrease by 30%' },
      { id: 'r2', condition: 'people >= 21', effect: 'overhead increases +35%' },
    ],
    defaultDuration: { min: 4, likely: 6, max: 8 },
    defaultPriceRange: { min: 7500, likely: 8500, max: 12000 },
    defaultSetupCount: 3,
    defaultPrzestawkaCount: 2,
    defaultCrewCount: 5,
    smartQuestionsConfig: {
      maxQuestions: 3,
      askOnlyHighImpact: true,
      questionOrder: ['people_on_set', 'cameras', 'location'],
    },
    bestFor: ['Homepage hero', 'Product launch'],
    bestForPl: ['Hero na stronie', 'Launch produktu'],
    typicalDurationLabel: '4-8h shoot day',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-27T00:00:00Z',
    createdBy: 'admin',
    updatedBy: 'admin',
  };
}

function getMockPreviewResult(): PreviewCompileResult {
  return {
    success: true,
    dayPlan: {},
    estimation: { min: 4, likely: 6, max: 8, confidence: 0.82 },
    quoteDrafts: { A: {}, B: {}, C: {} },
    resources: { crew: [], gear: [] },
    costDrivers: [],
  };
}

export default AdminPackagesV2;
