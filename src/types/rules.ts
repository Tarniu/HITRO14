/**
 * ADVANCED RULES ENGINE TYPES
 * 
 * Flexible rule system for automation, validation, and workflows
 */

// ============================================================================
// RULE TYPES
// ============================================================================

export type RuleType =
  | 'VALIDATION'        // Validate data before saving
  | 'AUTOMATION'        // Auto-execute actions
  | 'NOTIFICATION'      // Send notifications
  | 'APPROVAL'          // Require approvals
  | 'CALCULATION'       // Auto-calculate values
  | 'WORKFLOW'          // Multi-step workflows
  | 'ESCALATION'        // Escalate to higher level
  | 'SCHEDULING';       // Time-based triggers

export type RuleTrigger =
  | 'ON_CREATE'         // When entity created
  | 'ON_UPDATE'         // When entity updated
  | 'ON_DELETE'         // When entity deleted
  | 'ON_STATUS_CHANGE'  // When status changes
  | 'ON_AMOUNT_CHANGE'  // When amount changes
  | 'ON_SUBMIT'         // When submitted
  | 'ON_APPROVE'        // When approved
  | 'ON_REJECT'         // When rejected
  | 'ON_SCHEDULE'       // Time-based (cron)
  | 'MANUAL';           // Manually triggered

export type RuleAction =
  | 'SEND_NOTIFICATION'
  | 'SEND_EMAIL'
  | 'SEND_SMS'
  | 'AUTO_APPROVE'
  | 'AUTO_REJECT'
  | 'REQUIRE_APPROVAL'
  | 'ESCALATE'
  | 'ASSIGN_TO'
  | 'SET_FIELD'
  | 'CALCULATE_FIELD'
  | 'ADD_TAG'
  | 'REMOVE_TAG'
  | 'CREATE_TASK'
  | 'CALL_WEBHOOK'
  | 'RUN_SCRIPT';

// ============================================================================
// CONDITION OPERATORS
// ============================================================================

export type ConditionOperator =
  // Comparison
  | 'EQUALS'
  | 'NOT_EQUALS'
  | 'GREATER_THAN'
  | 'GREATER_THAN_OR_EQUAL'
  | 'LESS_THAN'
  | 'LESS_THAN_OR_EQUAL'
  
  // String
  | 'CONTAINS'
  | 'NOT_CONTAINS'
  | 'STARTS_WITH'
  | 'ENDS_WITH'
  | 'MATCHES_REGEX'
  
  // Array
  | 'IN'
  | 'NOT_IN'
  
  // Existence
  | 'IS_EMPTY'
  | 'IS_NOT_EMPTY'
  | 'IS_NULL'
  | 'IS_NOT_NULL'
  
  // Date
  | 'DATE_BEFORE'
  | 'DATE_AFTER'
  | 'DATE_BETWEEN'
  | 'DAYS_AGO'
  | 'DAYS_FROM_NOW'
  
  // Boolean
  | 'IS_TRUE'
  | 'IS_FALSE'
  
  // Advanced
  | 'CHANGED'          // Field value changed
  | 'CHANGED_FROM'     // Changed from specific value
  | 'CHANGED_TO';      // Changed to specific value

// ============================================================================
// RULE
// ============================================================================

export interface Rule {
  id: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  
  // Type & trigger
  type: RuleType;
  trigger: RuleTrigger;
  
  // Scope
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT' | 'ALL';
  
  // Conditions (ALL must be true)
  conditions: RuleCondition[];
  
  // Actions to execute
  actions: RuleActionConfig[];
  
  // Priority (higher = executed first)
  priority: number;
  
  // Settings
  isActive: boolean;
  isSystem: boolean;           // Cannot be edited/deleted
  
  // Scheduling (if trigger = ON_SCHEDULE)
  schedule?: {
    cronExpression: string;
    timezone: string;
    nextRunAt?: string;
  };
  
  // Stats
  executionCount: number;
  successCount: number;
  failureCount: number;
  lastExecutedAt?: string;
  
  // Audit
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// RULE CONDITION
// ============================================================================

export interface RuleCondition {
  id: string;
  
  // What to check
  field: string;                // e.g., "amount", "status", "user.role"
  operator: ConditionOperator;
  value: any;
  
  // Optional second value (for BETWEEN)
  value2?: any;
  
  // Logical grouping
  logicalOperator?: 'AND' | 'OR';
  
  // Negate condition
  negate?: boolean;
}

// ============================================================================
// RULE ACTION CONFIG
// ============================================================================

export interface RuleActionConfig {
  id: string;
  action: RuleAction;
  
  // Action parameters
  parameters: Record<string, any>;
  
  // Conditional execution (optional)
  executeIf?: RuleCondition[];
  
  // Delay execution
  delaySeconds?: number;
  
  // Retry settings
  retryOnFailure?: boolean;
  maxRetries?: number;
}

// ============================================================================
// RULE EXECUTION
// ============================================================================

export interface RuleExecution {
  id: string;
  ruleId: string;
  ruleName: string;
  
  // Context
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER' | 'PAYMENT';
  entityId: string;
  
  // Trigger
  trigger: RuleTrigger;
  triggeredBy: string;         // User ID or 'SYSTEM'
  
  // Evaluation
  conditionsEvaluated: {
    conditionId: string;
    field: string;
    operator: ConditionOperator;
    expectedValue: any;
    actualValue: any;
    passed: boolean;
  }[];
  
  conditionsPassed: boolean;
  
  // Actions
  actionsExecuted: {
    actionId: string;
    action: RuleAction;
    parameters: Record<string, any>;
    result: 'SUCCESS' | 'FAILED' | 'SKIPPED';
    output?: any;
    error?: string;
    executedAt: string;
  }[];
  
  // Status
  status: 'SUCCESS' | 'FAILED' | 'PARTIAL';
  
  // Timing
  executionTimeMs: number;
  
  executedAt: string;
}

// ============================================================================
// RULE TEMPLATE
// ============================================================================

export interface RuleTemplate {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  
  category: 'APPROVAL' | 'NOTIFICATION' | 'AUTOMATION' | 'VALIDATION';
  
  // Pre-configured rule
  template: Partial<Rule>;
  
  // Variables user can customize
  variables: {
    name: string;
    label: string;
    labelEn: string;
    type: 'STRING' | 'NUMBER' | 'BOOLEAN' | 'SELECT' | 'USER';
    required: boolean;
    defaultValue?: any;
    options?: { value: any; label: string }[];
  }[];
  
  // Icon & color
  icon?: string;
  color?: string;
  
  isPopular: boolean;
  usageCount: number;
  
  createdAt: string;
}

// ============================================================================
// WORKFLOW
// ============================================================================

export interface Workflow {
  id: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  
  // Trigger
  trigger: RuleTrigger;
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  
  // Steps (executed in order)
  steps: WorkflowStep[];
  
  // Settings
  isActive: boolean;
  
  // Stats
  executionCount: number;
  avgExecutionTimeMs: number;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// WORKFLOW STEP
// ============================================================================

export interface WorkflowStep {
  id: string;
  order: number;
  
  name: string;
  nameEn: string;
  
  // Type
  type: 'CONDITION' | 'ACTION' | 'APPROVAL' | 'DELAY';
  
  // Condition step
  conditions?: RuleCondition[];
  
  // Action step
  actions?: RuleActionConfig[];
  
  // Approval step
  approval?: {
    approverRole: string;
    timeoutHours?: number;
    timeoutAction?: 'AUTO_APPROVE' | 'AUTO_REJECT' | 'ESCALATE';
  };
  
  // Delay step
  delaySeconds?: number;
  
  // Branching
  onSuccess?: string;          // Next step ID if success
  onFailure?: string;          // Next step ID if failure
  
  // Allow skip
  canSkip: boolean;
  skipConditions?: RuleCondition[];
}

// ============================================================================
// WORKFLOW EXECUTION
// ============================================================================

export interface WorkflowExecution {
  id: string;
  workflowId: string;
  workflowName: string;
  
  // Context
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  entityId: string;
  
  // Status
  status: 'PENDING' | 'RUNNING' | 'WAITING_APPROVAL' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  
  // Current state
  currentStepId?: string;
  currentStepOrder?: number;
  
  // Steps executed
  stepsExecuted: {
    stepId: string;
    stepName: string;
    status: 'SUCCESS' | 'FAILED' | 'SKIPPED' | 'WAITING';
    result?: any;
    error?: string;
    startedAt: string;
    completedAt?: string;
  }[];
  
  // Timing
  startedAt: string;
  completedAt?: string;
  
  // User
  triggeredBy: string;
  
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// CALCULATED FIELD
// ============================================================================

export interface CalculatedField {
  id: string;
  
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  fieldName: string;
  
  label: string;
  labelEn: string;
  
  // Calculation
  calculationType: 'FORMULA' | 'SCRIPT' | 'LOOKUP' | 'ROLLUP';
  
  // Formula: "amount * 1.23" or "basePrice + surcharge"
  formula?: string;
  
  // Script: JavaScript function
  script?: string;
  
  // Lookup: Get value from related entity
  lookup?: {
    relatedEntity: string;
    relatedField: string;
    matchField: string;
  };
  
  // Rollup: Aggregate from child entities
  rollup?: {
    childEntity: string;
    aggregation: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX';
    childField: string;
  };
  
  // When to calculate
  calculateOn: ('CREATE' | 'UPDATE' | 'SUBMIT' | 'MANUAL')[];
  
  // Output
  outputType: 'NUMBER' | 'STRING' | 'DATE' | 'BOOLEAN';
  decimalPlaces?: number;
  
  isActive: boolean;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// SMART TAG
// ============================================================================

export interface SmartTag {
  id: string;
  name: string;
  nameEn: string;
  
  color: string;
  icon?: string;
  
  // Auto-apply conditions
  autoApply: boolean;
  conditions?: RuleCondition[];
  
  // Stats
  appliedCount: number;
  
  createdBy: string;
  createdAt: string;
}

// ============================================================================
// ESCALATION RULE
// ============================================================================

export interface EscalationRule {
  id: string;
  name: string;
  nameEn: string;
  
  // Trigger
  entityType: 'EXPENSE' | 'CHANGE_ORDER' | 'ORDER';
  
  // Conditions for escalation
  conditions: RuleCondition[];
  
  // Escalation levels
  levels: {
    order: number;
    delayHours: number;
    escalateTo: string;        // User ID or role
    notificationTemplate: string;
    actions?: RuleActionConfig[];
  }[];
  
  // Stop escalation when
  stopConditions?: RuleCondition[];
  
  isActive: boolean;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// RULE SET
// ============================================================================

export interface RuleSet {
  id: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  
  // Rules in this set
  ruleIds: string[];
  
  // Execution order
  executionOrder: 'PRIORITY' | 'SEQUENCE' | 'PARALLEL';
  
  // Stop on first match
  stopOnFirstMatch: boolean;
  
  isActive: boolean;
  
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// RULE ANALYTICS
// ============================================================================

export interface RuleAnalytics {
  period: string;
  
  // Overall
  totalRules: number;
  activeRules: number;
  
  // Executions
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  
  // By type
  byType: {
    type: RuleType;
    count: number;
    executionCount: number;
    successRate: number;
  }[];
  
  // Top rules
  topExecutedRules: {
    ruleId: string;
    ruleName: string;
    executionCount: number;
    successRate: number;
    avgExecutionTimeMs: number;
  }[];
  
  // Failed rules
  failedRules: {
    ruleId: string;
    ruleName: string;
    failureCount: number;
    lastError: string;
  }[];
  
  // Performance
  avgExecutionTimeMs: number;
  maxExecutionTimeMs: number;
  
  // Impact
  automatedActions: number;
  timesSaved: number;          // Minutes
}

// ============================================================================
// RULE BUILDER STATE
// ============================================================================

export interface RuleBuilderState {
  rule: Partial<Rule>;
  
  // UI state
  currentStep: 'TRIGGER' | 'CONDITIONS' | 'ACTIONS' | 'REVIEW';
  
  // Validation
  errors: {
    field: string;
    message: string;
  }[];
  
  // Preview
  previewResult?: {
    conditionsPassed: boolean;
    actionsToExecute: RuleActionConfig[];
    estimatedImpact: string;
  };
}
