/**
 * PACKAGE V2 TYPES
 * 
 * Extended types for Packages v2 Builder with parameters, modules, SOP linking
 */

// ============================================================================
// PACKAGE V2 STATUS
// ============================================================================

export type PackageVersion = 'v1' | 'v2' | 'v3';
export type PackageStatus = 'draft' | 'published' | 'archived';

// ============================================================================
// PACKAGE PARAMETERS
// ============================================================================

export type ParameterUIType = 'chips' | 'slider' | 'select' | 'toggle' | 'number' | 'text';
export type ParameterImpact = 'low' | 'medium' | 'high';
export type ParameterAffects = 'time' | 'cost' | 'crew' | 'gear' | 'przestawki';

export interface PackageParameter {
  id: string;
  name: string;
  label: string;
  labelPl: string;
  description?: string;
  uiType: ParameterUIType;
  defaultValue: string | number | boolean;
  range?: { min: number; max: number };
  allowedValues?: string[];
  impactWeight: ParameterImpact;
  affects: ParameterAffects[];
  isRequired: boolean;
  // Help text for wizard
  helpText?: string;
  helpTextPl?: string;
  // Advanced
  dependencies?: ParameterDependency[];
  assumptionCopy?: string;
  assumptionCopyPl?: string;
}

export interface ParameterDependency {
  parameterId: string;
  condition: 'equals' | 'gt' | 'lt' | 'contains';
  value: string | number | boolean;
  action: 'show' | 'hide' | 'require' | 'add_cost_driver';
  costDriverId?: string;
}

// ============================================================================
// PACKAGE MODULES / ADD-ONS
// ============================================================================

export interface PackageModule {
  id: string;
  name: string;
  namePl: string;
  description?: string;
  clientVisibleLabel: string;
  clientVisibleLabelPl: string;
  // What it adds
  addsSopSteps: string[];
  addsRoles: string[];
  addsGear: string[];
  addsCostDrivers: string[];
  // Cost impact
  costImpact: {
    type: 'fixed' | 'percentage' | 'range';
    amount?: number;
    min?: number;
    max?: number;
  };
  // Availability
  isAvailableInWizard: boolean;
  requiresParameters?: string[];
}

// ============================================================================
// SOP & PLANNING DEFAULTS
// ============================================================================

export type SetupStrategy = 'static' | 'balanced' | 'dynamic';

export interface SOPLink {
  templateId: string;
  templateName: string;
  phase: 'pre' | 'shoot_day' | 'post';
}

export interface PlanningDefaults {
  defaultSceneTypes: string[];
  defaultCamerasPerScene: { budget: number; standard: number; premium: number };
  defaultSetupStrategy: SetupStrategy;
  autoDayPlanEnabled: boolean;
}

export interface DerivedRule {
  id: string;
  condition: string;
  effect: string;
  linkedParameterId?: string;
}

// ============================================================================
// PACKAGE V2 HEALTH
// ============================================================================

export interface PackageHealthCheck {
  id: string;
  category: 'sop' | 'parameters' | 'modules' | 'pricing';
  status: 'ok' | 'warning' | 'error';
  message: string;
  fixAction?: string;
  fixRoute?: string;
}

// ============================================================================
// PACKAGE V2 AUDIT
// ============================================================================

export interface PackageAuditEntry {
  id: string;
  packageId: string;
  version: PackageVersion;
  timestamp: string;
  userId: string;
  userName: string;
  action: 'created' | 'updated' | 'published' | 'archived';
  changes: PackageChange[];
}

export interface PackageChange {
  field: string;
  oldValue: string | null;
  newValue: string | null;
  changeType: 'added' | 'modified' | 'removed';
}

// ============================================================================
// PACKAGE V2 FULL
// ============================================================================

export interface PackageV2 {
  id: string;
  name: string;
  namePl: string;
  description: string;
  descriptionPl: string;
  type: 'video' | 'photo' | 'workshop' | 'bundle';
  category: 'core' | 'growth' | 'enterprise';
  
  // Version & Status
  version: PackageVersion;
  status: PackageStatus;
  publishedAt?: string;
  
  // Legacy fields (from v1)
  duration: number;
  price: number;
  priceRange?: { min: number; max: number };
  deliverables: string[];
  styles: string[];
  vibes: string[];
  defaultTasks: any[];
  defaultLocationIds: string[];
  
  // V2 Extensions
  parameters: PackageParameter[];
  modules: PackageModule[];
  sopLinks: SOPLink[];
  planningDefaults: PlanningDefaults;
  derivedRules: DerivedRule[];
  
  // Snapshots (computed from defaults)
  defaultDuration: { min: number; likely: number; max: number };
  defaultPriceRange: { min: number; likely: number; max: number };
  defaultSetupCount: number;
  defaultPrzestawkaCount: number;
  defaultCrewCount: number;
  
  // Smart Questions config
  smartQuestionsConfig: {
    maxQuestions: number;
    askOnlyHighImpact: boolean;
    questionOrder: string[];
  };
  
  // Metadata
  bestFor: string[];
  bestForPl: string[];
  typicalDurationLabel: string;
  
  // Audit
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

// ============================================================================
// PREVIEW COMPILE RESULT
// ============================================================================

export interface PreviewCompileResult {
  success: boolean;
  errors?: string[];
  dayPlan?: any;
  estimation?: {
    min: number;
    likely: number;
    max: number;
    confidence: number;
  };
  quoteDrafts?: {
    A: any;
    B: any;
    C: any;
  };
  resources?: {
    crew: any[];
    gear: any[];
  };
  costDrivers?: any[];
}

// ============================================================================
// PARAMETER TEMPLATES
// ============================================================================

export const PARAMETER_TEMPLATES: Partial<PackageParameter>[] = [
  {
    id: 'people_on_set_bucket',
    name: 'people_on_set_bucket',
    label: 'People on set',
    labelPl: 'Osób na planie',
    uiType: 'chips',
    defaultValue: '5-10',
    allowedValues: ['1-5', '5-10', '10-20', '20-35', '35+'],
    impactWeight: 'high',
    affects: ['time', 'crew', 'przestawki'],
    isRequired: true,
    assumptionCopyPl: 'Zakładamy {{value}} osób na planie',
  },
  {
    id: 'cameras_per_scene',
    name: 'cameras_per_scene',
    label: 'Cameras per scene',
    labelPl: 'Kamer na scenę',
    uiType: 'slider',
    defaultValue: 2,
    range: { min: 1, max: 4 },
    impactWeight: 'high',
    affects: ['time', 'cost', 'crew', 'gear'],
    isRequired: false,
    assumptionCopyPl: '{{value}} kamery na scenę',
  },
  {
    id: 'locations_count',
    name: 'locations_count',
    label: 'Number of locations',
    labelPl: 'Liczba lokacji',
    uiType: 'chips',
    defaultValue: '1',
    allowedValues: ['1', '2', '3+'],
    impactWeight: 'high',
    affects: ['time', 'cost', 'przestawki'],
    isRequired: true,
    assumptionCopyPl: '{{value}} lokacja',
  },
  {
    id: 'rush_level',
    name: 'rush_level',
    label: 'Rush level',
    labelPl: 'Tryb pilny',
    uiType: 'select',
    defaultValue: 'standard',
    allowedValues: ['standard', 'rush', 'super_rush'],
    impactWeight: 'high',
    affects: ['cost'],
    isRequired: false,
    assumptionCopyPl: 'Realizacja: {{value}}',
  },
  {
    id: 'shorts_pack',
    name: 'shorts_pack',
    label: 'Shorts pack',
    labelPl: 'Pakiet shortów',
    uiType: 'chips',
    defaultValue: 'none',
    allowedValues: ['none', '10', '30', '50'],
    impactWeight: 'medium',
    affects: ['time', 'cost'],
    isRequired: false,
    assumptionCopyPl: '{{value}} shortów w pakiecie',
  },
  {
    id: 'travel_radius',
    name: 'travel_radius',
    label: 'Travel radius',
    labelPl: 'Promień dojazdu',
    uiType: 'select',
    defaultValue: 'local',
    allowedValues: ['local', '50km', '100km', 'national'],
    impactWeight: 'medium',
    affects: ['cost'],
    isRequired: false,
    assumptionCopyPl: 'Dojazd: {{value}}',
  },
];

// ============================================================================
// MODULE TEMPLATES
// ============================================================================

export const MODULE_TEMPLATES: Partial<PackageModule>[] = [
  {
    id: 'shorts_pack_10',
    name: 'Shorts Pack 10',
    namePl: 'Pakiet 10 shortów',
    clientVisibleLabel: '10 Social Shorts',
    clientVisibleLabelPl: '10 shortów social',
    addsSopSteps: ['shorts_edit', 'shorts_export'],
    addsRoles: ['editor'],
    addsGear: [],
    addsCostDrivers: ['shorts_editing_10'],
    costImpact: { type: 'fixed', amount: 1500 },
    isAvailableInWizard: true,
  },
  {
    id: 'shorts_pack_30',
    name: 'Shorts Pack 30',
    namePl: 'Pakiet 30 shortów',
    clientVisibleLabel: '30 Social Shorts',
    clientVisibleLabelPl: '30 shortów social',
    addsSopSteps: ['shorts_edit', 'shorts_export', 'shorts_batch'],
    addsRoles: ['editor', 'motion_designer'],
    addsGear: [],
    addsCostDrivers: ['shorts_editing_30'],
    costImpact: { type: 'fixed', amount: 3500 },
    isAvailableInWizard: true,
  },
  {
    id: 'drone_coverage',
    name: 'Drone Coverage',
    namePl: 'Ujęcia z drona',
    clientVisibleLabel: 'Aerial shots',
    clientVisibleLabelPl: 'Ujęcia z drona',
    addsSopSteps: ['drone_setup', 'drone_flight'],
    addsRoles: ['drone_operator'],
    addsGear: ['drone'],
    addsCostDrivers: ['drone_operator', 'drone_rental'],
    costImpact: { type: 'fixed', amount: 2000 },
    isAvailableInWizard: true,
  },
  {
    id: 'teleprompter',
    name: 'Teleprompter',
    namePl: 'Teleprompter',
    clientVisibleLabel: 'Teleprompter setup',
    clientVisibleLabelPl: 'Obsługa telepromptera',
    addsSopSteps: ['teleprompter_setup'],
    addsRoles: ['teleprompter_operator'],
    addsGear: ['teleprompter'],
    addsCostDrivers: ['teleprompter_rental', 'teleprompter_operator'],
    costImpact: { type: 'fixed', amount: 800 },
    isAvailableInWizard: true,
  },
];
