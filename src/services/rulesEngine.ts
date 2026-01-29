/**
 * RULES ENGINE SERVICE
 * 
 * Execute rules, workflows, and automation
 */

import {
  Rule,
  RuleExecution,
  RuleCondition,
  RuleActionConfig,
  ConditionOperator,
  RuleTrigger,
  Workflow,
  WorkflowExecution,
  CalculatedField,
} from '../types/rules';
import { Expense } from '../types/expense';
import { logAuditEntry } from './auditService';

// ============================================================================
// EVALUATE RULE
// ============================================================================

export async function evaluateRule(
  rule: Rule,
  entity: any,
  trigger: RuleTrigger,
  triggeredBy: string = 'SYSTEM'
): Promise<RuleExecution> {
  const startTime = Date.now();

  // 1. Evaluate conditions
  const conditionsEvaluated = [];
  let conditionsPassed = true;

  for (const condition of rule.conditions) {
    const result = evaluateCondition(condition, entity);
    conditionsEvaluated.push(result);
    
    if (!result.passed) {
      conditionsPassed = false;
      break; // Stop on first failed condition (AND logic)
    }
  }

  // 2. Execute actions if conditions passed
  const actionsExecuted = [];
  
  if (conditionsPassed) {
    for (const action of rule.actions) {
      const actionResult = await executeAction(action, entity);
      actionsExecuted.push(actionResult);
    }
  }

  // 3. Create execution record
  const execution: RuleExecution = {
    id: `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ruleId: rule.id,
    ruleName: rule.name,
    entityType: rule.entityType as any,
    entityId: entity.id,
    trigger,
    triggeredBy,
    conditionsEvaluated,
    conditionsPassed,
    actionsExecuted,
    status: determineExecutionStatus(actionsExecuted),
    executionTimeMs: Date.now() - startTime,
    executedAt: new Date().toISOString(),
  };

  // 4. Update rule stats
  await updateRuleStats(rule.id, execution.status === 'SUCCESS');

  // 5. Log audit entry
  await logAuditEntry({
    eventType: 'AUTOMATIC_ACTION',
    action: `Wykonano regułę: ${rule.name}`,
    actionEn: `Executed rule: ${rule.nameEn}`,
    actorId: 'SYSTEM',
    actorType: 'SYSTEM',
    actorName: 'Rules Engine',
    entityType: 'EXPENSE',
    entityId: entity.id,
    metadata: {
      ruleId: rule.id,
      conditionsPassed,
      actionsCount: actionsExecuted.length,
      executionTimeMs: execution.executionTimeMs,
    },
  });

  return execution;
}

// ============================================================================
// EVALUATE CONDITION
// ============================================================================

function evaluateCondition(condition: RuleCondition, entity: any): {
  conditionId: string;
  field: string;
  operator: ConditionOperator;
  expectedValue: any;
  actualValue: any;
  passed: boolean;
} {
  const actualValue = getFieldValue(entity, condition.field);
  const expectedValue = condition.value;
  
  let passed = false;

  switch (condition.operator) {
    case 'EQUALS':
      passed = actualValue === expectedValue;
      break;
    
    case 'NOT_EQUALS':
      passed = actualValue !== expectedValue;
      break;
    
    case 'GREATER_THAN':
      passed = actualValue > expectedValue;
      break;
    
    case 'GREATER_THAN_OR_EQUAL':
      passed = actualValue >= expectedValue;
      break;
    
    case 'LESS_THAN':
      passed = actualValue < expectedValue;
      break;
    
    case 'LESS_THAN_OR_EQUAL':
      passed = actualValue <= expectedValue;
      break;
    
    case 'CONTAINS':
      passed = actualValue?.includes(expectedValue);
      break;
    
    case 'NOT_CONTAINS':
      passed = !actualValue?.includes(expectedValue);
      break;
    
    case 'IN':
      passed = Array.isArray(expectedValue) && expectedValue.includes(actualValue);
      break;
    
    case 'NOT_IN':
      passed = Array.isArray(expectedValue) && !expectedValue.includes(actualValue);
      break;
    
    case 'IS_EMPTY':
      passed = !actualValue || actualValue === '' || (Array.isArray(actualValue) && actualValue.length === 0);
      break;
    
    case 'IS_NOT_EMPTY':
      passed = !!actualValue && (typeof actualValue !== 'string' || actualValue !== '') && (!Array.isArray(actualValue) || actualValue.length > 0);
      break;
    
    case 'IS_NULL':
      passed = actualValue === null || actualValue === undefined;
      break;
    
    case 'IS_NOT_NULL':
      passed = actualValue !== null && actualValue !== undefined;
      break;
    
    case 'DATE_BEFORE':
      passed = new Date(actualValue) < new Date(expectedValue);
      break;
    
    case 'DATE_AFTER':
      passed = new Date(actualValue) > new Date(expectedValue);
      break;
    
    case 'DAYS_AGO':
      const daysAgo = Math.floor((Date.now() - new Date(actualValue).getTime()) / (1000 * 60 * 60 * 24));
      passed = daysAgo === expectedValue;
      break;
    
    case 'MATCHES_REGEX':
      passed = new RegExp(expectedValue).test(actualValue);
      break;
    
    default:
      passed = false;
  }

  // Apply negation if specified
  if (condition.negate) {
    passed = !passed;
  }

  return {
    conditionId: condition.id,
    field: condition.field,
    operator: condition.operator,
    expectedValue,
    actualValue,
    passed,
  };
}

function getFieldValue(obj: any, path: string): any {
  return path.split('.').reduce((acc, part) => acc?.[part], obj);
}

// ============================================================================
// EXECUTE ACTION
// ============================================================================

async function executeAction(action: RuleActionConfig, entity: any): Promise<{
  actionId: string;
  action: string;
  parameters: Record<string, any>;
  result: 'SUCCESS' | 'FAILED' | 'SKIPPED';
  output?: any;
  error?: string;
  executedAt: string;
}> {
  try {
    let output: any;

    switch (action.action) {
      case 'SEND_NOTIFICATION':
        output = await sendNotification(entity, action.parameters);
        break;
      
      case 'SEND_EMAIL':
        output = await sendEmail(entity, action.parameters);
        break;
      
      case 'AUTO_APPROVE':
        output = await autoApprove(entity, action.parameters);
        break;
      
      case 'AUTO_REJECT':
        output = await autoReject(entity, action.parameters);
        break;
      
      case 'REQUIRE_APPROVAL':
        output = await requireApproval(entity, action.parameters);
        break;
      
      case 'ESCALATE':
        output = await escalate(entity, action.parameters);
        break;
      
      case 'ASSIGN_TO':
        output = await assignTo(entity, action.parameters);
        break;
      
      case 'SET_FIELD':
        output = await setField(entity, action.parameters);
        break;
      
      case 'CALCULATE_FIELD':
        output = await calculateField(entity, action.parameters);
        break;
      
      case 'ADD_TAG':
        output = await addTag(entity, action.parameters);
        break;
      
      case 'CALL_WEBHOOK':
        output = await callWebhook(entity, action.parameters);
        break;
      
      default:
        throw new Error(`Unsupported action: ${action.action}`);
    }

    return {
      actionId: action.id,
      action: action.action,
      parameters: action.parameters,
      result: 'SUCCESS',
      output,
      executedAt: new Date().toISOString(),
    };

  } catch (error) {
    return {
      actionId: action.id,
      action: action.action,
      parameters: action.parameters,
      result: 'FAILED',
      error: (error as Error).message,
      executedAt: new Date().toISOString(),
    };
  }
}

// ============================================================================
// ACTION HANDLERS
// ============================================================================

async function sendNotification(entity: any, params: any): Promise<any> {
  console.log(`📧 Sending notification: ${params.message}`);
  return { notificationId: `notif-${Date.now()}` };
}

async function sendEmail(entity: any, params: any): Promise<any> {
  console.log(`📨 Sending email to ${params.to}: ${params.subject}`);
  return { emailId: `email-${Date.now()}` };
}

async function autoApprove(entity: any, params: any): Promise<any> {
  console.log(`✅ Auto-approved ${entity.id}`);
  // In production: Update entity status
  return { approved: true, reason: params.reason || 'Auto-approved by rule' };
}

async function autoReject(entity: any, params: any): Promise<any> {
  console.log(`❌ Auto-rejected ${entity.id}: ${params.reason}`);
  return { rejected: true, reason: params.reason };
}

async function requireApproval(entity: any, params: any): Promise<any> {
  console.log(`⏳ Requiring approval from ${params.approverRole}`);
  return { approvalRequired: true, approver: params.approverRole };
}

async function escalate(entity: any, params: any): Promise<any> {
  console.log(`⬆️ Escalating to ${params.escalateTo}`);
  return { escalatedTo: params.escalateTo };
}

async function assignTo(entity: any, params: any): Promise<any> {
  console.log(`👤 Assigned ${entity.id} to ${params.userId}`);
  return { assignedTo: params.userId };
}

async function setField(entity: any, params: any): Promise<any> {
  console.log(`📝 Set field ${params.field} = ${params.value}`);
  // In production: Update entity field
  return { field: params.field, oldValue: entity[params.field], newValue: params.value };
}

async function calculateField(entity: any, params: any): Promise<any> {
  console.log(`🔢 Calculate field ${params.field} using ${params.formula}`);
  const result = evaluateFormula(params.formula, entity);
  return { field: params.field, calculatedValue: result };
}

async function addTag(entity: any, params: any): Promise<any> {
  console.log(`🏷️ Added tag: ${params.tag}`);
  return { tag: params.tag };
}

async function callWebhook(entity: any, params: any): Promise<any> {
  console.log(`🌐 Calling webhook: ${params.url}`);
  // In production: Make HTTP request
  return { webhookCalled: true, url: params.url };
}

// ============================================================================
// EVALUATE FORMULA
// ============================================================================

function evaluateFormula(formula: string, entity: any): any {
  try {
    // Replace field references with actual values
    let expression = formula;
    
    // Match {{fieldName}} patterns
    const matches = formula.match(/\{\{([^}]+)\}\}/g);
    if (matches) {
      for (const match of matches) {
        const fieldName = match.replace(/\{\{|\}\}/g, '');
        const value = getFieldValue(entity, fieldName);
        expression = expression.replace(match, String(value));
      }
    }
    
    // Evaluate expression (in production, use safe evaluator)
    // eslint-disable-next-line no-eval
    const result = eval(expression);
    return result;
    
  } catch (error) {
    console.error('Formula evaluation error:', error);
    return null;
  }
}

// ============================================================================
// FIND MATCHING RULES
// ============================================================================

export async function findMatchingRules(
  entityType: string,
  trigger: RuleTrigger
): Promise<Rule[]> {
  // In production: Fetch from Supabase
  const allRules = await getAllRules();
  
  return allRules.filter(rule => 
    rule.isActive &&
    (rule.entityType === entityType || rule.entityType === 'ALL') &&
    rule.trigger === trigger
  ).sort((a, b) => b.priority - a.priority); // Higher priority first
}

// ============================================================================
// EXECUTE RULES FOR ENTITY
// ============================================================================

export async function executeRulesForEntity(
  entity: any,
  entityType: string,
  trigger: RuleTrigger,
  triggeredBy: string = 'SYSTEM'
): Promise<RuleExecution[]> {
  const rules = await findMatchingRules(entityType, trigger);
  const executions: RuleExecution[] = [];

  for (const rule of rules) {
    const execution = await evaluateRule(rule, entity, trigger, triggeredBy);
    executions.push(execution);
    
    // If rule says to stop on match, break
    // (This would be a rule setting we could add)
  }

  return executions;
}

// ============================================================================
// CALCULATE FIELD
// ============================================================================

export async function calculateFieldValue(
  entity: any,
  calculatedField: CalculatedField
): Promise<any> {
  switch (calculatedField.calculationType) {
    case 'FORMULA':
      return evaluateFormula(calculatedField.formula!, entity);
    
    case 'SCRIPT':
      // In production: Execute in sandbox
      return null;
    
    case 'LOOKUP':
      // Get value from related entity
      const lookup = calculatedField.lookup!;
      // In production: Query related entity
      return null;
    
    case 'ROLLUP':
      // Aggregate child entities
      const rollup = calculatedField.rollup!;
      // In production: Aggregate query
      return null;
    
    default:
      return null;
  }
}

// ============================================================================
// RULE TEMPLATES
// ============================================================================

export function getRuleTemplates() {
  return [
    {
      id: 'template-auto-approve-small',
      name: 'Auto-zatwierdź małe koszty',
      nameEn: 'Auto-approve small expenses',
      description: 'Automatycznie zatwierdza koszty poniżej określonego progu',
      descriptionEn: 'Automatically approves expenses below specified threshold',
      category: 'APPROVAL',
      template: {
        type: 'AUTOMATION',
        trigger: 'ON_SUBMIT',
        conditions: [
          {
            id: 'cond-1',
            field: 'amount',
            operator: 'LESS_THAN',
            value: 100,
          },
        ],
        actions: [
          {
            id: 'act-1',
            action: 'AUTO_APPROVE',
            parameters: {
              reason: 'Auto-approved: amount below threshold',
            },
          },
        ],
      },
      variables: [
        {
          name: 'threshold',
          label: 'Próg kwoty',
          labelEn: 'Amount threshold',
          type: 'NUMBER',
          required: true,
          defaultValue: 100,
        },
      ],
      icon: '✅',
      color: 'green',
      isPopular: true,
      usageCount: 234,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'template-notify-large',
      name: 'Powiadom o dużych kosztach',
      nameEn: 'Notify about large expenses',
      description: 'Wysyła powiadomienie gdy koszt przekracza próg',
      descriptionEn: 'Sends notification when expense exceeds threshold',
      category: 'NOTIFICATION',
      template: {
        type: 'NOTIFICATION',
        trigger: 'ON_CREATE',
        conditions: [
          {
            id: 'cond-1',
            field: 'amount',
            operator: 'GREATER_THAN',
            value: 1000,
          },
        ],
        actions: [
          {
            id: 'act-1',
            action: 'SEND_NOTIFICATION',
            parameters: {
              message: 'Duży koszt: {{amount}} PLN',
              recipients: ['finance-team'],
            },
          },
        ],
      },
      variables: [
        {
          name: 'threshold',
          label: 'Próg kwoty',
          labelEn: 'Amount threshold',
          type: 'NUMBER',
          required: true,
          defaultValue: 1000,
        },
        {
          name: 'recipients',
          label: 'Odbiorcy',
          labelEn: 'Recipients',
          type: 'SELECT',
          required: true,
          options: [
            { value: 'finance-team', label: 'Finance Team' },
            { value: 'pm-team', label: 'PM Team' },
            { value: 'admin', label: 'Admin' },
          ],
        },
      ],
      icon: '📧',
      color: 'blue',
      isPopular: true,
      usageCount: 189,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'template-escalate-overdue',
      name: 'Eskaluj przeterminowane',
      nameEn: 'Escalate overdue items',
      description: 'Eskaluje koszty oczekujące ponad X dni',
      descriptionEn: 'Escalates expenses pending for more than X days',
      category: 'AUTOMATION',
      template: {
        type: 'ESCALATION',
        trigger: 'ON_SCHEDULE',
        conditions: [
          {
            id: 'cond-1',
            field: 'status',
            operator: 'EQUALS',
            value: 'PENDING',
          },
          {
            id: 'cond-2',
            field: 'submittedAt',
            operator: 'DAYS_AGO',
            value: 7,
          },
        ],
        actions: [
          {
            id: 'act-1',
            action: 'ESCALATE',
            parameters: {
              escalateTo: 'senior-pm',
            },
          },
        ],
        schedule: {
          cronExpression: '0 9 * * *',
          timezone: 'Europe/Warsaw',
        },
      },
      variables: [
        {
          name: 'daysOverdue',
          label: 'Dni opóźnienia',
          labelEn: 'Days overdue',
          type: 'NUMBER',
          required: true,
          defaultValue: 7,
        },
      ],
      icon: '⬆️',
      color: 'orange',
      isPopular: false,
      usageCount: 45,
      createdAt: new Date().toISOString(),
    },
  ];
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function getAllRules(): Promise<Rule[]> {
  // In production: Fetch from Supabase
  return [];
}

async function updateRuleStats(ruleId: string, success: boolean): Promise<void> {
  // In production: Update stats in Supabase
  console.log(`📊 Updated rule ${ruleId} stats: ${success ? 'success' : 'failure'}`);
}

function determineExecutionStatus(actions: any[]): 'SUCCESS' | 'FAILED' | 'PARTIAL' {
  const failed = actions.filter(a => a.result === 'FAILED').length;
  const success = actions.filter(a => a.result === 'SUCCESS').length;
  
  if (failed === 0) return 'SUCCESS';
  if (success === 0) return 'FAILED';
  return 'PARTIAL';
}
