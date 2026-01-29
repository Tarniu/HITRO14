/**
 * AUDIT SERVICE
 * 
 * Comprehensive audit trail logging and compliance checking
 */

import {
  AuditEntry,
  AuditEventType,
  AuditTrail,
  ComplianceRule,
  ComplianceViolation,
  ExpensePolicy,
  FraudAlert,
} from '../types/audit';
import { Expense } from '../types/expense';

// ============================================================================
// LOG AUDIT ENTRY
// ============================================================================

export async function logAuditEntry(params: {
  eventType: AuditEventType;
  action: string;
  actionEn: string;
  actorId: string;
  actorType: 'USER' | 'SYSTEM' | 'API';
  actorName: string;
  actorRole?: string;
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT' | 'POLICY';
  entityId: string;
  entitySnapshot?: any;
  changes?: { field: string; oldValue: any; newValue: any }[];
  reason?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}): Promise<AuditEntry> {
  const entry: AuditEntry = {
    id: `audit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    eventType: params.eventType,
    action: params.action,
    actionEn: params.actionEn,
    timestamp: new Date().toISOString(),
    actorId: params.actorId,
    actorType: params.actorType,
    actorName: params.actorName,
    actorRole: params.actorRole,
    entityType: params.entityType,
    entityId: params.entityId,
    entitySnapshot: params.entitySnapshot,
    changes: params.changes,
    reason: params.reason,
    metadata: params.metadata,
    ipAddress: params.ipAddress,
    userAgent: params.userAgent,
    createdAt: new Date().toISOString(),
  };

  // In production: Save to Supabase
  console.log('📝 Audit entry logged:', entry.id);
  
  return entry;
}

// ============================================================================
// GET AUDIT TRAIL
// ============================================================================

export async function getAuditTrail(
  entityType: 'EXPENSE' | 'RECEIPT' | 'PAYMENT',
  entityId: string
): Promise<AuditTrail> {
  // In production: Fetch from Supabase
  const mockEntries: AuditEntry[] = [
    {
      id: 'audit-1',
      eventType: 'EXPENSE_CREATED',
      action: 'Utworzono koszt',
      actionEn: 'Expense created',
      timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
      actorId: 'T-001',
      actorType: 'USER',
      actorName: 'Jan Kowalski',
      actorRole: 'TALENT',
      entityType: 'EXPENSE',
      entityId,
      entitySnapshot: {
        amount: 540,
        category: 'TRAVEL_MILEAGE',
        description: 'Dojazd na sesję',
      },
      createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    },
    {
      id: 'audit-2',
      eventType: 'RECEIPT_UPLOADED',
      action: 'Dodano paragon',
      actionEn: 'Receipt uploaded',
      timestamp: new Date(Date.now() - 86400000 * 5 + 300000).toISOString(),
      actorId: 'T-001',
      actorType: 'USER',
      actorName: 'Jan Kowalski',
      actorRole: 'TALENT',
      entityType: 'RECEIPT',
      entityId: 'receipt-123',
      relatedEntities: [{ type: 'EXPENSE', id: entityId }],
      createdAt: new Date(Date.now() - 86400000 * 5 + 300000).toISOString(),
    },
    {
      id: 'audit-3',
      eventType: 'EXPENSE_SUBMITTED',
      action: 'Zgłoszono do akceptacji',
      actionEn: 'Submitted for approval',
      timestamp: new Date(Date.now() - 86400000 * 4).toISOString(),
      actorId: 'T-001',
      actorType: 'USER',
      actorName: 'Jan Kowalski',
      actorRole: 'TALENT',
      entityType: 'EXPENSE',
      entityId,
      changes: [
        { field: 'status', oldValue: 'DRAFT', newValue: 'PENDING' },
      ],
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
      id: 'audit-4',
      eventType: 'POLICY_VIOLATION_DETECTED',
      action: 'Wykryto naruszenie polityki',
      actionEn: 'Policy violation detected',
      timestamp: new Date(Date.now() - 86400000 * 4 + 60000).toISOString(),
      actorId: 'SYSTEM',
      actorType: 'SYSTEM',
      actorName: 'Compliance System',
      entityType: 'EXPENSE',
      entityId,
      policyViolations: ['Brak paragonu dla kwoty powyżej 100 PLN'],
      metadata: {
        ruleId: 'rule-receipt-required',
        severity: 'WARNING',
      },
      createdAt: new Date(Date.now() - 86400000 * 4 + 60000).toISOString(),
    },
    {
      id: 'audit-5',
      eventType: 'RECEIPT_UPLOADED',
      action: 'Dodano brakujący paragon',
      actionEn: 'Missing receipt uploaded',
      timestamp: new Date(Date.now() - 86400000 * 4 + 120000).toISOString(),
      actorId: 'T-001',
      actorType: 'USER',
      actorName: 'Jan Kowalski',
      actorRole: 'TALENT',
      entityType: 'RECEIPT',
      entityId: 'receipt-124',
      relatedEntities: [{ type: 'EXPENSE', id: entityId }],
      reason: 'Uzupełnienie brakującego paragonu',
      createdAt: new Date(Date.now() - 86400000 * 4 + 120000).toISOString(),
    },
    {
      id: 'audit-6',
      eventType: 'COMPLIANCE_CHECK_PASSED',
      action: 'Pozytywna weryfikacja zgodności',
      actionEn: 'Compliance check passed',
      timestamp: new Date(Date.now() - 86400000 * 4 + 180000).toISOString(),
      actorId: 'SYSTEM',
      actorType: 'SYSTEM',
      actorName: 'Compliance System',
      entityType: 'EXPENSE',
      entityId,
      complianceNotes: ['Wszystkie wymagania spełnione'],
      createdAt: new Date(Date.now() - 86400000 * 4 + 180000).toISOString(),
    },
    {
      id: 'audit-7',
      eventType: 'APPROVAL_GRANTED',
      action: 'Zatwierdzono koszt',
      actionEn: 'Expense approved',
      timestamp: new Date(Date.now() - 86400000 * 3).toISOString(),
      actorId: 'PM-001',
      actorType: 'USER',
      actorName: 'Anna Kowalska',
      actorRole: 'PM',
      entityType: 'EXPENSE',
      entityId,
      changes: [
        { field: 'status', oldValue: 'PENDING', newValue: 'APPROVED' },
        { field: 'approvedBy', oldValue: null, newValue: 'PM-001' },
      ],
      reason: 'Koszt zgodny z polityką',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
      id: 'audit-8',
      eventType: 'PAYMENT_SCHEDULED',
      action: 'Zaplanowano wypłatę',
      actionEn: 'Payment scheduled',
      timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
      actorId: 'SYSTEM',
      actorType: 'SYSTEM',
      actorName: 'Payment System',
      entityType: 'PAYMENT',
      entityId: 'payment-789',
      relatedEntities: [{ type: 'EXPENSE', id: entityId }],
      metadata: {
        scheduledDate: new Date(Date.now() + 86400000).toISOString(),
        amount: 540,
      },
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'audit-9',
      eventType: 'PAYMENT_PROCESSED',
      action: 'Wypłacono zwrot',
      actionEn: 'Reimbursement paid',
      timestamp: new Date(Date.now() - 86400000).toISOString(),
      actorId: 'SYSTEM',
      actorType: 'SYSTEM',
      actorName: 'Payment System',
      entityType: 'PAYMENT',
      entityId: 'payment-789',
      changes: [
        { field: 'paymentStatus', oldValue: 'SCHEDULED', newValue: 'COMPLETED' },
      ],
      metadata: {
        transactionId: 'TXN-123456',
        bankReference: 'REF-789012',
      },
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
  ];

  return {
    entityType,
    entityId,
    entries: mockEntries,
    totalEntries: mockEntries.length,
    firstAction: mockEntries[0].action,
    lastAction: mockEntries[mockEntries.length - 1].action,
    createdBy: mockEntries[0].actorName,
    lastModifiedBy: mockEntries[mockEntries.length - 1].actorName,
    createdAt: mockEntries[0].timestamp,
    updatedAt: mockEntries[mockEntries.length - 1].timestamp,
  };
}

// ============================================================================
// CHECK COMPLIANCE
// ============================================================================

export async function checkCompliance(expense: Expense): Promise<ComplianceViolation[]> {
  const violations: ComplianceViolation[] = [];
  const rules = await getComplianceRules();

  for (const rule of rules) {
    if (!rule.isActive) continue;

    const violated = evaluateRule(rule, expense);
    
    if (violated) {
      violations.push({
        id: `violation-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ruleId: rule.id,
        ruleName: rule.name,
        ruleCategory: rule.category,
        severity: rule.severity,
        entityType: 'EXPENSE',
        entityId: expense.id,
        message: rule.message,
        messageEn: rule.messageEn,
        recommendation: rule.recommendation,
        recommendationEn: rule.recommendationEn,
        status: 'ACTIVE',
        detectedAt: new Date().toISOString(),
        detectedBy: 'SYSTEM',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      // Log audit entry
      await logAuditEntry({
        eventType: 'POLICY_VIOLATION_DETECTED',
        action: `Wykryto naruszenie: ${rule.name}`,
        actionEn: `Violation detected: ${rule.nameEn}`,
        actorId: 'SYSTEM',
        actorType: 'SYSTEM',
        actorName: 'Compliance System',
        entityType: 'EXPENSE',
        entityId: expense.id,
        policyViolations: [rule.message],
        metadata: {
          ruleId: rule.id,
          severity: rule.severity,
        },
      });
    }
  }

  return violations;
}

// ============================================================================
// EVALUATE RULE
// ============================================================================

function evaluateRule(rule: ComplianceRule, expense: Expense): boolean {
  for (const condition of rule.condition) {
    const fieldValue = getFieldValue(expense, condition.field);
    const violated = checkCondition(fieldValue, condition.operator, condition.value);
    
    if (violated) {
      return true;
    }
  }
  
  return false;
}

function getFieldValue(obj: any, field: string): any {
  return field.split('.').reduce((acc, part) => acc?.[part], obj);
}

function checkCondition(actual: any, operator: string, expected: any): boolean {
  switch (operator) {
    case 'EQUALS':
      return actual === expected;
    case 'NOT_EQUALS':
      return actual !== expected;
    case 'GREATER_THAN':
      return actual > expected;
    case 'LESS_THAN':
      return actual < expected;
    case 'CONTAINS':
      return actual?.includes(expected);
    case 'MISSING':
      return actual === null || actual === undefined || actual === '';
    default:
      return false;
  }
}

// ============================================================================
// GET COMPLIANCE RULES
// ============================================================================

export async function getComplianceRules(): Promise<ComplianceRule[]> {
  // In production: Fetch from Supabase
  return [
    {
      id: 'rule-receipt-required',
      name: 'Paragon wymagany powyżej 100 PLN',
      nameEn: 'Receipt required above 100 PLN',
      category: 'POLICY',
      severity: 'WARNING',
      condition: [
        { field: 'amount', operator: 'GREATER_THAN', value: 100 },
        { field: 'receiptUrl', operator: 'MISSING', value: null },
      ],
      action: 'FLAG',
      message: 'Brak paragonu dla kwoty przekraczającej 100 PLN',
      messageEn: 'Missing receipt for amount exceeding 100 PLN',
      recommendation: 'Dodaj paragon do tego kosztu',
      recommendationEn: 'Upload a receipt for this expense',
      isActive: true,
      canBeWaived: false,
      requiresApproval: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-daily-limit',
      name: 'Limit dzienny per diem: 120 PLN',
      nameEn: 'Daily per diem limit: 120 PLN',
      category: 'POLICY',
      severity: 'ERROR',
      condition: [
        { field: 'category', operator: 'EQUALS', value: 'MEALS_PER_DIEM' },
        { field: 'amount', operator: 'GREATER_THAN', value: 120 },
      ],
      action: 'BLOCK',
      message: 'Per diem przekracza limit dzienny 120 PLN',
      messageEn: 'Per diem exceeds daily limit of 120 PLN',
      recommendation: 'Zmniejsz kwotę do maksymalnego limitu',
      recommendationEn: 'Reduce amount to maximum limit',
      isActive: true,
      canBeWaived: true,
      requiresApproval: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-late-submission',
      name: 'Zgłoszenie po terminie (30 dni)',
      nameEn: 'Late submission (30 days)',
      category: 'POLICY',
      severity: 'WARNING',
      condition: [
        { field: 'daysOld', operator: 'GREATER_THAN', value: 30 },
      ],
      action: 'NOTIFY',
      message: 'Koszt zgłoszony po terminie (ponad 30 dni od daty)',
      messageEn: 'Expense submitted late (over 30 days from date)',
      recommendation: 'Zgłaszaj koszty w ciągu 30 dni',
      recommendationEn: 'Submit expenses within 30 days',
      isActive: true,
      canBeWaived: true,
      requiresApproval: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-duplicate-check',
      name: 'Potencjalny duplikat',
      nameEn: 'Potential duplicate',
      category: 'FINANCIAL',
      severity: 'CRITICAL',
      condition: [
        { field: 'isDuplicate', operator: 'EQUALS', value: true },
      ],
      action: 'BLOCK',
      message: 'Wykryto potencjalny duplikat kosztu',
      messageEn: 'Potential duplicate expense detected',
      recommendation: 'Sprawdź czy ten koszt nie był już zgłoszony',
      recommendationEn: 'Check if this expense was already submitted',
      isActive: true,
      canBeWaived: false,
      requiresApproval: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'rule-vat-invoice',
      name: 'Faktura VAT dla kwot > 500 PLN',
      nameEn: 'VAT invoice for amounts > 500 PLN',
      category: 'TAX',
      severity: 'ERROR',
      condition: [
        { field: 'amount', operator: 'GREATER_THAN', value: 500 },
        { field: 'hasVATInvoice', operator: 'EQUALS', value: false },
      ],
      action: 'FLAG',
      message: 'Brak faktury VAT dla kwoty przekraczającej 500 PLN',
      messageEn: 'Missing VAT invoice for amount exceeding 500 PLN',
      recommendation: 'Dodaj fakturę VAT',
      recommendationEn: 'Upload VAT invoice',
      isActive: true,
      canBeWaived: false,
      requiresApproval: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];
}

// ============================================================================
// DETECT FRAUD
// ============================================================================

export async function detectFraud(expenses: Expense[]): Promise<FraudAlert[]> {
  const alerts: FraudAlert[] = [];

  // Check for duplicates
  const duplicates = findDuplicateExpenses(expenses);
  if (duplicates.length > 0) {
    alerts.push({
      id: `fraud-${Date.now()}-1`,
      alertType: 'DUPLICATE_EXPENSE',
      severity: 'HIGH',
      userId: expenses[0].userId,
      userName: expenses[0].userName || 'Unknown',
      expenseIds: duplicates.map(e => e.id),
      detectionMethod: 'Same amount, date, and category within 24 hours',
      confidence: 85,
      description: 'Wykryto identyczne koszty zgłoszone wielokrotnie',
      descriptionEn: 'Detected identical expenses submitted multiple times',
      evidence: [
        `${duplicates.length} koszty z tą samą kwotą i datą`,
        'Zgłoszone w odstępie < 24h',
      ],
      status: 'OPEN',
      detectedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  // Check for suspicious patterns (many expenses at exact limit)
  const atLimitCount = expenses.filter(e => e.amount === 120 || e.amount === 119.99).length;
  if (atLimitCount > 5) {
    alerts.push({
      id: `fraud-${Date.now()}-2`,
      alertType: 'POLICY_ABUSE',
      severity: 'MEDIUM',
      userId: expenses[0].userId,
      userName: expenses[0].userName || 'Unknown',
      expenseIds: expenses.filter(e => e.amount === 120 || e.amount === 119.99).map(e => e.id),
      detectionMethod: 'Multiple expenses at exact policy limit',
      confidence: 65,
      description: 'Wielokrotne koszty dokładnie na limicie polityki',
      descriptionEn: 'Multiple expenses at exact policy limit',
      evidence: [
        `${atLimitCount} kosztów na kwocie 120 PLN (limit)`,
        'Może wskazywać na zaokrąglanie w górę',
      ],
      status: 'OPEN',
      detectedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  }

  return alerts;
}

function findDuplicateExpenses(expenses: Expense[]): Expense[] {
  const seen = new Map<string, Expense>();
  const duplicates: Expense[] = [];

  for (const expense of expenses) {
    const key = `${expense.amount}-${expense.date}-${expense.category}`;
    if (seen.has(key)) {
      duplicates.push(expense);
    } else {
      seen.set(key, expense);
    }
  }

  return duplicates;
}

// ============================================================================
// WAIVE VIOLATION
// ============================================================================

export async function waiveViolation(
  violationId: string,
  waiverId: string,
  waiverName: string,
  reason: string
): Promise<void> {
  // In production: Update in Supabase
  console.log(`✅ Violation ${violationId} waived by ${waiverName}: ${reason}`);

  await logAuditEntry({
    eventType: 'POLICY_VIOLATION_WAIVED',
    action: 'Zniesiono naruszenie polityki',
    actionEn: 'Policy violation waived',
    actorId: waiverId,
    actorType: 'USER',
    actorName: waiverName,
    entityType: 'EXPENSE',
    entityId: violationId,
    reason,
  });
}

// ============================================================================
// GENERATE REPORT
// ============================================================================

export async function generateComplianceReport(
  startDate: string,
  endDate: string
): Promise<any> {
  // In production: Aggregate data from Supabase
  const report = {
    id: `report-${Date.now()}`,
    type: 'COMPLIANCE_SUMMARY',
    title: 'Raport zgodności',
    titleEn: 'Compliance Report',
    periodStart: startDate,
    periodEnd: endDate,
    summary: {
      totalExpenses: 156,
      totalAmount: 45600,
      approvedAmount: 43200,
      rejectedAmount: 2400,
      paidAmount: 41000,
      totalViolations: 23,
      criticalViolations: 2,
      resolvedViolations: 18,
      avgApprovalTime: 3.2,
      avgReimbursementTime: 1.8,
    },
    generatedBy: 'SYSTEM',
    generatedAt: new Date().toISOString(),
  };

  await logAuditEntry({
    eventType: 'AUDIT_REPORT_GENERATED',
    action: 'Wygenerowano raport zgodności',
    actionEn: 'Compliance report generated',
    actorId: 'SYSTEM',
    actorType: 'SYSTEM',
    actorName: 'Audit System',
    entityType: 'EXPENSE',
    entityId: report.id,
    metadata: {
      periodStart: startDate,
      periodEnd: endDate,
      totalExpenses: report.summary.totalExpenses,
    },
  });

  return report;
}
