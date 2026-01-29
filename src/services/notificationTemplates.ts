/**
 * NOTIFICATION TEMPLATES
 * 
 * Pre-built notification templates for common scenarios
 */

import { NotificationTemplate, NotificationType } from '../types/notification';

// ============================================================================
// TEMPLATE LIBRARY
// ============================================================================

export const NOTIFICATION_TEMPLATES: Record<NotificationType, NotificationTemplate> = {
  // ============================================================================
  // CHANGE ORDERS
  // ============================================================================

  CHANGE_ORDER_CREATED: {
    id: 'template-co-created',
    name: 'Change Order utworzony',
    nameEn: 'Change Order Created',
    type: 'CHANGE_ORDER_CREATED',
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: 'Change Order wymaga zatwierdzenia - {{orderNumber}}',
    subjectTemplateEn: 'Change Order requires approval - {{orderNumber}}',
    
    messageTemplate: 'PM {{pmName}} utworzył Change Order na kwotę {{amount}} dla zamówienia {{orderNumber}}. Powód: {{reason}}',
    messageTemplateEn: 'PM {{pmName}} created a Change Order for {{amount}} for order {{orderNumber}}. Reason: {{reason}}',
    
    htmlTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">Change Order wymaga Twojej akceptacji</h2>
        <p>Witaj {{clientName}},</p>
        <p>Project Manager <strong>{{pmName}}</strong> utworzył Change Order dla zamówienia <strong>{{orderNumber}}</strong>.</p>
        
        <div style="background: #f9fafb; border-left: 4px solid #4f46e5; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0;">Szczegóły:</h3>
          <p style="margin: 5px 0;"><strong>Kwota:</strong> {{amount}}</p>
          <p style="margin: 5px 0;"><strong>Powód:</strong> {{reason}}</p>
        </div>
        
        <p>Masz następujące opcje:</p>
        <ul>
          <li>✅ Zaakceptuj zmianę</li>
          <li>📋 Wybierz alternatywne rozwiązanie (może zaoszczędzić pieniądze!)</li>
          <li>💬 Rozpocznij negocjacje z PM</li>
          <li>❌ Odrzuć zmianę</li>
        </ul>
        
        <a href="{{actionUrl}}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 6px;">
          Zobacz szczegóły i podejmij decyzję
        </a>
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          To powiadomienie zostało wysłane automatycznie z platformy Hitro.
        </p>
      </div>
    `,
    
    htmlTemplateEn: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4f46e5;">Change Order Requires Your Approval</h2>
        <p>Hello {{clientName}},</p>
        <p>Project Manager <strong>{{pmName}}</strong> has created a Change Order for order <strong>{{orderNumber}}</strong>.</p>
        
        <div style="background: #f9fafb; border-left: 4px solid #4f46e5; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0;">Details:</h3>
          <p style="margin: 5px 0;"><strong>Amount:</strong> {{amount}}</p>
          <p style="margin: 5px 0;"><strong>Reason:</strong> {{reason}}</p>
        </div>
        
        <p>You have the following options:</p>
        <ul>
          <li>✅ Accept the change</li>
          <li>📋 Select an alternative solution (may save money!)</li>
          <li>💬 Start negotiation with PM</li>
          <li>❌ Reject the change</li>
        </ul>
        
        <a href="{{actionUrl}}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background: #4f46e5; color: white; text-decoration: none; border-radius: 6px;">
          View details and make decision
        </a>
        
        <p style="color: #6b7280; font-size: 12px; margin-top: 30px;">
          This notification was sent automatically from Hitro platform.
        </p>
      </div>
    `,
    
    smsTemplate: 'Change Order {{amount}} dla {{orderNumber}}. Zobacz: {{actionUrl}}',
    smsTemplateEn: 'Change Order {{amount}} for {{orderNumber}}. View: {{actionUrl}}',
    
    pushTitle: 'Change Order wymaga akceptacji',
    pushTitleEn: 'Change Order needs approval',
    pushBody: '{{amount}} dla {{orderNumber}}',
    pushBodyEn: '{{amount}} for {{orderNumber}}',
    
    requiredVariables: ['orderNumber', 'amount', 'reason', 'pmName', 'clientName', 'actionUrl'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CHANGE_ORDER_APPROVED: {
    id: 'template-co-approved',
    name: 'Change Order zatwierdzony',
    nameEn: 'Change Order Approved',
    type: 'CHANGE_ORDER_APPROVED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '✅ Change Order zatwierdzony - {{orderNumber}}',
    subjectTemplateEn: '✅ Change Order Approved - {{orderNumber}}',
    
    messageTemplate: 'Klient zaakceptował Change Order na kwotę {{amount}}. Możesz kontynuować projekt.',
    messageTemplateEn: 'Client has accepted the Change Order for {{amount}}. You can continue the project.',
    
    requiredVariables: ['orderNumber', 'amount'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CHANGE_ORDER_REJECTED: {
    id: 'template-co-rejected',
    name: 'Change Order odrzucony',
    nameEn: 'Change Order Rejected',
    type: 'CHANGE_ORDER_REJECTED',
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '❌ Change Order odrzucony - {{orderNumber}}',
    subjectTemplateEn: '❌ Change Order Rejected - {{orderNumber}}',
    
    messageTemplate: 'Klient odrzucił Change Order. Powód: {{rejectionReason}}. Skontaktuj się z klientem.',
    messageTemplateEn: 'Client rejected the Change Order. Reason: {{rejectionReason}}. Please contact the client.',
    
    requiredVariables: ['orderNumber', 'rejectionReason'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CHANGE_ORDER_PENDING_APPROVAL: {
    id: 'template-co-pending',
    name: 'Przypomnienie o Change Order',
    nameEn: 'Change Order Reminder',
    type: 'CHANGE_ORDER_PENDING_APPROVAL',
    channels: ['EMAIL', 'PUSH'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '⏰ Przypomnienie: Change Order czeka na akceptację',
    subjectTemplateEn: '⏰ Reminder: Change Order awaiting approval',
    
    messageTemplate: 'Change Order {{changeOrderId}} dla zamówienia {{orderNumber}} czeka na Twoją decyzję już {{daysPending}} dni.',
    messageTemplateEn: 'Change Order {{changeOrderId}} for order {{orderNumber}} has been waiting for your decision for {{daysPending}} days.',
    
    requiredVariables: ['changeOrderId', 'orderNumber', 'daysPending'],
    allowUnsubscribe: true,
    batchable: true,
    throttleMinutes: 1440, // Once per day max
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CHANGE_ORDER_ALTERNATIVE_SUGGESTED: {
    id: 'template-co-alternative',
    name: 'Alternatywa dla Change Order',
    nameEn: 'Change Order Alternative',
    type: 'CHANGE_ORDER_ALTERNATIVE_SUGGESTED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '💡 Możesz zaoszczędzić {{savings}} - Zobacz alternatywę',
    subjectTemplateEn: '💡 You can save {{savings}} - View Alternative',
    
    messageTemplate: 'Zamiast akceptować Change Order za {{originalAmount}}, możesz wybrać alternatywne rozwiązanie i zaoszczędzić {{savings}}!',
    messageTemplateEn: 'Instead of accepting the Change Order for {{originalAmount}}, you can choose an alternative solution and save {{savings}}!',
    
    requiredVariables: ['originalAmount', 'savings'],
    allowUnsubscribe: true,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ============================================================================
  // EXPENSES
  // ============================================================================

  EXPENSE_SUBMITTED: {
    id: 'template-expense-submitted',
    name: 'Koszt zgłoszony',
    nameEn: 'Expense Submitted',
    type: 'EXPENSE_SUBMITTED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: 'Nowy koszt do zatwierdzenia - {{talentName}}',
    subjectTemplateEn: 'New expense to approve - {{talentName}}',
    
    messageTemplate: '{{talentName}} zgłosił koszt {{amount}} ({{category}}). Wymaga Twojej akceptacji.',
    messageTemplateEn: '{{talentName}} submitted an expense of {{amount}} ({{category}}). Requires your approval.',
    
    requiredVariables: ['talentName', 'amount', 'category'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  EXPENSE_APPROVED: {
    id: 'template-expense-approved',
    name: 'Koszt zatwierdzony',
    nameEn: 'Expense Approved',
    type: 'EXPENSE_APPROVED',
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '✅ Twój koszt został zatwierdzony',
    subjectTemplateEn: '✅ Your expense was approved',
    
    messageTemplate: 'Koszt {{amount}} ({{category}}) został zatwierdzony. Zwrot zostanie wypłacony w ciągu {{paymentDays}} dni.',
    messageTemplateEn: 'Expense {{amount}} ({{category}}) has been approved. Reimbursement will be paid within {{paymentDays}} days.',
    
    requiredVariables: ['amount', 'category', 'paymentDays'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  EXPENSE_REJECTED: {
    id: 'template-expense-rejected',
    name: 'Koszt odrzucony',
    nameEn: 'Expense Rejected',
    type: 'EXPENSE_REJECTED',
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '❌ Twój koszt został odrzucony',
    subjectTemplateEn: '❌ Your expense was rejected',
    
    messageTemplate: 'Koszt {{amount}} ({{category}}) został odrzucony. Powód: {{rejectionReason}}',
    messageTemplateEn: 'Expense {{amount}} ({{category}}) was rejected. Reason: {{rejectionReason}}',
    
    requiredVariables: ['amount', 'category', 'rejectionReason'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  EXPENSE_PAID: {
    id: 'template-expense-paid',
    name: 'Zwrot wypłacony',
    nameEn: 'Reimbursement Paid',
    type: 'EXPENSE_PAID',
    channels: ['EMAIL', 'IN_APP', 'SMS'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '💰 Zwrot kosztów został wypłacony',
    subjectTemplateEn: '💰 Reimbursement has been paid',
    
    messageTemplate: 'Zwrot {{amount}} został przelany na Twoje konto. Dziękujemy!',
    messageTemplateEn: 'Reimbursement of {{amount}} has been transferred to your account. Thank you!',
    
    requiredVariables: ['amount'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  EXPENSE_NEEDS_REVIEW: {
    id: 'template-expense-review',
    name: 'Koszt wymaga weryfikacji',
    nameEn: 'Expense Needs Review',
    type: 'EXPENSE_NEEDS_REVIEW',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '⚠️ Twój koszt wymaga dodatkowych informacji',
    subjectTemplateEn: '⚠️ Your expense needs additional information',
    
    messageTemplate: 'Koszt {{amount}} wymaga weryfikacji. {{reviewNote}}',
    messageTemplateEn: 'Expense {{amount}} needs review. {{reviewNote}}',
    
    requiredVariables: ['amount', 'reviewNote'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ============================================================================
  // ORDERS
  // ============================================================================

  ORDER_CREATED: {
    id: 'template-order-created',
    name: 'Zamówienie utworzone',
    nameEn: 'Order Created',
    type: 'ORDER_CREATED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '🎬 Nowe zamówienie {{orderNumber}}',
    subjectTemplateEn: '🎬 New Order {{orderNumber}}',
    
    messageTemplate: 'Twoje zamówienie {{orderNumber}} zostało utworzone. Data sesji: {{shootDate}}. Total: {{amount}}',
    messageTemplateEn: 'Your order {{orderNumber}} has been created. Shoot date: {{shootDate}}. Total: {{amount}}',
    
    requiredVariables: ['orderNumber', 'shootDate', 'amount'],
    allowUnsubscribe: true,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ORDER_CONFIRMED: {
    id: 'template-order-confirmed',
    name: 'Zamówienie potwierdzone',
    nameEn: 'Order Confirmed',
    type: 'ORDER_CONFIRMED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '✅ Zamówienie {{orderNumber}} potwierdzone',
    subjectTemplateEn: '✅ Order {{orderNumber}} Confirmed',
    
    messageTemplate: 'Zamówienie zostało potwierdzone. PM: {{pmName}}. Sesja: {{shootDate}}',
    messageTemplateEn: 'Order has been confirmed. PM: {{pmName}}. Shoot: {{shootDate}}',
    
    requiredVariables: ['orderNumber', 'pmName', 'shootDate'],
    allowUnsubscribe: true,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ORDER_IN_PROGRESS: {
    id: 'template-order-progress',
    name: 'Zamówienie w realizacji',
    nameEn: 'Order In Progress',
    type: 'ORDER_IN_PROGRESS',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'LOW',
    
    subjectTemplate: '🎥 Zamówienie {{orderNumber}} w trakcie',
    subjectTemplateEn: '🎥 Order {{orderNumber}} In Progress',
    
    messageTemplate: 'Sesja dla zamówienia {{orderNumber}} rozpoczęła się. PM: {{pmName}}',
    messageTemplateEn: 'Shoot for order {{orderNumber}} has started. PM: {{pmName}}',
    
    requiredVariables: ['orderNumber', 'pmName'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ORDER_COMPLETED: {
    id: 'template-order-completed',
    name: 'Zamówienie ukończone',
    nameEn: 'Order Completed',
    type: 'ORDER_COMPLETED',
    channels: ['EMAIL', 'IN_APP', 'PUSH'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '🎉 Zamówienie {{orderNumber}} ukończone!',
    subjectTemplateEn: '🎉 Order {{orderNumber}} Completed!',
    
    messageTemplate: 'Twoje materiały są gotowe! Pobierz je klikając w link poniżej.',
    messageTemplateEn: 'Your materials are ready! Download them by clicking the link below.',
    
    htmlTemplate: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">🎉 Zamówienie ukończone!</h2>
        <p>Witaj {{clientName}},</p>
        <p>Świetne wieści! Twoje zamówienie <strong>{{orderNumber}}</strong> zostało ukończone.</p>
        
        <div style="background: #f0fdf4; border-left: 4px solid #10b981; padding: 20px; margin: 20px 0;">
          <h3 style="margin: 0 0 10px 0; color: #10b981;">Materiały gotowe do pobrania:</h3>
          <ul style="margin: 10px 0;">
            <li>📹 Filmy wideo ({{videoCount}})</li>
            <li>📸 Zdjęcia ({{photoCount}})</li>
            <li>✂️ Edycje ({{editCount}})</li>
          </ul>
        </div>
        
        <a href="{{downloadUrl}}" style="display: inline-block; margin: 20px 0; padding: 12px 24px; background: #10b981; color: white; text-decoration: none; border-radius: 6px;">
          Pobierz materiały
        </a>
        
        <p>Czy jesteś zadowolony? <a href="{{reviewUrl}}">Zostaw opinię!</a></p>
      </div>
    `,
    
    requiredVariables: ['orderNumber', 'clientName'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ORDER_CANCELLED: {
    id: 'template-order-cancelled',
    name: 'Zamówienie anulowane',
    nameEn: 'Order Cancelled',
    type: 'ORDER_CANCELLED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '❌ Zamówienie {{orderNumber}} anulowane',
    subjectTemplateEn: '❌ Order {{orderNumber}} Cancelled',
    
    messageTemplate: 'Zamówienie zostało anulowane. Powód: {{cancellationReason}}',
    messageTemplateEn: 'Order has been cancelled. Reason: {{cancellationReason}}',
    
    requiredVariables: ['orderNumber', 'cancellationReason'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ORDER_DELAYED: {
    id: 'template-order-delayed',
    name: 'Zamówienie opóźnione',
    nameEn: 'Order Delayed',
    type: 'ORDER_DELAYED',
    channels: ['EMAIL', 'IN_APP', 'SMS'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '⏰ Zamówienie {{orderNumber}} opóźnione',
    subjectTemplateEn: '⏰ Order {{orderNumber}} Delayed',
    
    messageTemplate: 'Dostawę opóźniono do {{newDate}}. Powód: {{delayReason}}. Przepraszamy!',
    messageTemplateEn: 'Delivery delayed until {{newDate}}. Reason: {{delayReason}}. We apologize!',
    
    requiredVariables: ['orderNumber', 'newDate', 'delayReason'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ============================================================================
  // SURCHARGES
  // ============================================================================

  SURCHARGE_APPLIED: {
    id: 'template-surcharge-applied',
    name: 'Dopłata naliczona',
    nameEn: 'Surcharge Applied',
    type: 'SURCHARGE_APPLIED',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: 'Dopłata {{surchargeType}} naliczona - {{amount}}',
    subjectTemplateEn: '{{surchargeType}} Surcharge Applied - {{amount}}',
    
    messageTemplate: 'Do zamówienia {{orderNumber}} naliczono dopłatę {{surchargeType}}: {{amount}}. Powód: {{reason}}',
    messageTemplateEn: 'A {{surchargeType}} surcharge of {{amount}} was applied to order {{orderNumber}}. Reason: {{reason}}',
    
    requiredVariables: ['orderNumber', 'surchargeType', 'amount', 'reason'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ALTERNATIVE_DATE_AVAILABLE: {
    id: 'template-alternative-date',
    name: 'Dostępna lepsza data',
    nameEn: 'Better Date Available',
    type: 'ALTERNATIVE_DATE_AVAILABLE',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '💡 Zaoszczędź {{savings}} wybierając inną datę!',
    subjectTemplateEn: '💡 Save {{savings}} by choosing another date!',
    
    messageTemplate: 'Wybrana data {{currentDate}} ma dopłatę {{surcharge}}. Przenosząc na {{alternativeDate}} zaoszczędzisz {{savings}}!',
    messageTemplateEn: 'Selected date {{currentDate}} has a {{surcharge}} surcharge. Moving to {{alternativeDate}} saves {{savings}}!',
    
    requiredVariables: ['currentDate', 'alternativeDate', 'surcharge', 'savings'],
    allowUnsubscribe: true,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  COST_SAVING_OPPORTUNITY: {
    id: 'template-cost-saving',
    name: 'Możliwość oszczędności',
    nameEn: 'Cost Saving Opportunity',
    type: 'COST_SAVING_OPPORTUNITY',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '💰 Oszczędź {{savings}} - Zobacz jak!',
    subjectTemplateEn: '💰 Save {{savings}} - See how!',
    
    messageTemplate: 'Znaleźliśmy sposób jak zaoszczędzić {{savings}} na Twoim zamówieniu. {{suggestion}}',
    messageTemplateEn: 'We found a way to save {{savings}} on your order. {{suggestion}}',
    
    requiredVariables: ['savings', 'suggestion'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ============================================================================
  // ANALYTICS ALERTS
  // ============================================================================

  HIGH_REJECTION_RATE_ALERT: {
    id: 'template-high-rejection',
    name: 'Alert - Wysoki wskaźnik odrzuceń',
    nameEn: 'Alert - High Rejection Rate',
    type: 'HIGH_REJECTION_RATE_ALERT',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '⚠️ Alert: {{metricName}} ma {{rejectionRate}}% odrzuceń',
    subjectTemplateEn: '⚠️ Alert: {{metricName}} has {{rejectionRate}}% rejection rate',
    
    messageTemplate: 'Wskaźnik odrzuceń dla {{metricName}} przekroczył próg: {{rejectionRate}}% (max {{threshold}}%). Wymaga działania.',
    messageTemplateEn: 'Rejection rate for {{metricName}} exceeded threshold: {{rejectionRate}}% (max {{threshold}}%). Action required.',
    
    requiredVariables: ['metricName', 'rejectionRate', 'threshold'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CHURN_RISK_ALERT: {
    id: 'template-churn-risk',
    name: 'Alert - Ryzyko utraty klienta',
    nameEn: 'Alert - Client Churn Risk',
    type: 'CHURN_RISK_ALERT',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'CRITICAL',
    
    subjectTemplate: '🚨 Klient {{clientName}} jest zagrożony odejściem ({{churnProbability}}%)',
    subjectTemplateEn: '🚨 Client {{clientName}} at risk of churning ({{churnProbability}}%)',
    
    messageTemplate: 'Prawdopodobieństwo odejścia: {{churnProbability}}%. Powody: {{reasons}}. Sugerowane działania: {{actions}}',
    messageTemplateEn: 'Churn probability: {{churnProbability}}%. Reasons: {{reasons}}. Suggested actions: {{actions}}',
    
    requiredVariables: ['clientName', 'churnProbability', 'reasons', 'actions'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CAPACITY_WARNING: {
    id: 'template-capacity-warning',
    name: 'Ostrzeżenie - Przekroczona pojemność',
    nameEn: 'Warning - Capacity Exceeded',
    type: 'CAPACITY_WARNING',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'HIGH',
    
    subjectTemplate: '⚠️ {{resourceType}} przekroczył {{loadPercentage}}% pojemności',
    subjectTemplateEn: '⚠️ {{resourceType}} exceeded {{loadPercentage}}% capacity',
    
    messageTemplate: '{{resourceType}} jest obciążony na {{loadPercentage}}%. Może wpłynąć na jakość/terminy.',
    messageTemplateEn: '{{resourceType}} is at {{loadPercentage}}% capacity. May impact quality/deadlines.',
    
    requiredVariables: ['resourceType', 'loadPercentage'],
    allowUnsubscribe: false,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  PERFORMANCE_MILESTONE: {
    id: 'template-milestone',
    name: 'Osiągnięcie milestone',
    nameEn: 'Performance Milestone',
    type: 'PERFORMANCE_MILESTONE',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'LOW',
    
    subjectTemplate: 'Kamień milowy osiągnięty: {{milestoneName}}',
    subjectTemplateEn: '🎉 Congratulations! You reached {{milestoneName}}',
    
    messageTemplate: 'Świetna robota! {{achievementDescription}}',
    messageTemplateEn: 'Great job! {{achievementDescription}}',
    
    requiredVariables: ['milestoneName', 'achievementDescription'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  // ============================================================================
  // SYSTEM / PAYMENTS
  // ============================================================================

  PAYMENT_RECEIVED: {
    id: 'template-payment-received',
    name: 'Płatność otrzymana',
    nameEn: 'Payment Received',
    type: 'PAYMENT_RECEIVED',
    channels: ['EMAIL', 'IN_APP', 'SMS'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '✅ Płatność {{amount}} otrzymana',
    subjectTemplateEn: '✅ Payment {{amount}} Received',
    
    messageTemplate: 'Otrzymaliśmy płatność {{amount}} za zamówienie {{orderNumber}}. Dziękujemy!',
    messageTemplateEn: 'We received payment of {{amount}} for order {{orderNumber}}. Thank you!',
    
    requiredVariables: ['amount', 'orderNumber'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  PAYMENT_DUE: {
    id: 'template-payment-due',
    name: 'Płatność do zapłaty',
    nameEn: 'Payment Due',
    type: 'PAYMENT_DUE',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '💳 Płatność {{amount}} - termin {{dueDate}}',
    subjectTemplateEn: '💳 Payment {{amount}} due {{dueDate}}',
    
    messageTemplate: 'Przypominamy o płatności {{amount}} za zamówienie {{orderNumber}}. Termin: {{dueDate}}',
    messageTemplateEn: 'Reminder: Payment of {{amount}} for order {{orderNumber}} is due {{dueDate}}',
    
    requiredVariables: ['amount', 'orderNumber', 'dueDate'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  PAYMENT_OVERDUE: {
    id: 'template-payment-overdue',
    name: 'Płatność zaległa',
    nameEn: 'Payment Overdue',
    type: 'PAYMENT_OVERDUE',
    channels: ['EMAIL', 'SMS'],
    defaultPriority: 'URGENT',
    
    subjectTemplate: '🚨 Płatność {{amount}} zaległa - {{daysOverdue}} dni',
    subjectTemplateEn: '🚨 Payment {{amount}} overdue - {{daysOverdue}} days',
    
    messageTemplate: 'Płatność {{amount}} jest zaległa o {{daysOverdue}} dni. Prosimy o pilną wpłatę.',
    messageTemplateEn: 'Payment of {{amount}} is {{daysOverdue}} days overdue. Please pay urgently.',
    
    requiredVariables: ['amount', 'daysOverdue'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  ACCOUNT_UPDATE: {
    id: 'template-account-update',
    name: 'Aktualizacja konta',
    nameEn: 'Account Update',
    type: 'ACCOUNT_UPDATE',
    channels: ['EMAIL'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: 'Twoje konto zostało zaktualizowane',
    subjectTemplateEn: 'Your account was updated',
    
    messageTemplate: '{{updateDescription}}',
    messageTemplateEn: '{{updateDescription}}',
    
    requiredVariables: ['updateDescription'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  SECURITY_ALERT: {
    id: 'template-security-alert',
    name: 'Alert bezpieczeństwa',
    nameEn: 'Security Alert',
    type: 'SECURITY_ALERT',
    channels: ['EMAIL', 'SMS'],
    defaultPriority: 'CRITICAL',
    
    subjectTemplate: '🔐 Alert bezpieczeństwa - {{alertType}}',
    subjectTemplateEn: '🔐 Security Alert - {{alertType}}',
    
    messageTemplate: '{{alertDescription}}. Jeśli to nie Ty, natychmiast zmień hasło.',
    messageTemplateEn: '{{alertDescription}}. If this wasn\'t you, change your password immediately.',
    
    requiredVariables: ['alertType', 'alertDescription'],
    allowUnsubscribe: false,
    batchable: false,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },

  CUSTOM: {
    id: 'template-custom',
    name: 'Niestandardowe',
    nameEn: 'Custom',
    type: 'CUSTOM',
    channels: ['EMAIL', 'IN_APP'],
    defaultPriority: 'NORMAL',
    
    subjectTemplate: '{{subject}}',
    subjectTemplateEn: '{{subject}}',
    
    messageTemplate: '{{message}}',
    messageTemplateEn: '{{message}}',
    
    requiredVariables: ['subject', 'message'],
    allowUnsubscribe: true,
    batchable: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

export function getTemplate(type: NotificationType): NotificationTemplate | undefined {
  return NOTIFICATION_TEMPLATES[type];
}

export function getAllTemplates(): NotificationTemplate[] {
  return Object.values(NOTIFICATION_TEMPLATES);
}

export function getTemplatesByChannel(channel: string): NotificationTemplate[] {
  return Object.values(NOTIFICATION_TEMPLATES).filter(t =>
    t.channels.includes(channel as any)
  );
}
