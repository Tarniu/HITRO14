# 🚀 QUICK REFERENCE - Cancel Order System

## 📁 File Structure

```
/services/
  ├── emailService.ts          # Email notifications
  ├── pdfService.ts            # PDF report generation
  └── paymentService.ts        # Payment & refund processing

/components/
  ├── modals/
  │   └── CancelOrderModal.tsx # Cancellation confirmation modal
  └── order-tabs/
      └── OrderOverviewTab.tsx # Main order view with cancel/reactivate

/types/
  └── (in App.tsx)
      ├── ProjectRefund        # Refund data model
      └── ProjectFinancials    # Updated with refund fields
```

---

## 🎯 Key Functions

### Cancel Order
```typescript
// Location: /components/order-tabs/OrderOverviewTab.tsx
const handleCancelOrder = async (adminReason?: string) => {
  // 1. Process refund via paymentService
  // 2. Update order status to 'cancelled'
  // 3. Update tasks (DONE stay, others → CANCELLED)
  // 4. Send emails (client + admins)
  // 5. Generate PDF report
  // 6. Show toast confirmation
}
```

### Reactivate Project
```typescript
// Location: /components/order-tabs/OrderOverviewTab.tsx
const handleReactivateProject = async () => {
  // 1. Prompt for reason
  // 2. Change status: cancelled → confirmed
  // 3. Restore tasks: CANCELLED → PLANNED
  // 4. Send email to client
  // 5. Show toast confirmation
}
```

### Process Refund
```typescript
// Location: /services/paymentService.ts
await paymentService.processRefund({
  orderId: 'order-123',
  orderNumber: 'HITRO-2025-001',
  amount: 5000,
  currency: 'PLN',
  reason: 'Client cancelled project',
  paymentMethod: 'stripe',
});
```

### Send Email
```typescript
// Location: /services/emailService.ts
await emailService.sendOrderCancellationEmail({
  clientEmail: 'client@example.com',
  clientName: 'John Doe',
  orderNumber: 'HITRO-2025-001',
  orderId: 'order-123',
  refundAmount: 5000,
  currency: 'PLN',
  completedTasksValue: 2000,
  totalPaid: 7000,
  hasStarted: true,
  cancelledAt: '2024-12-13T10:00:00Z',
});
```

### Generate PDF
```typescript
// Location: /services/pdfService.ts
await pdfService.generateCancellationReport({
  order: orderObject,
  refundAmount: 5000,
  completedTasksValue: 2000,
  totalPaid: 7000,
  cancelledBy: 'Admin Name',
  cancelledAt: '2024-12-13T10:00:00Z',
  reason: 'Client request',
  clientName: 'John Doe',
  clientEmail: 'client@example.com',
});
```

---

## 🔑 Key Data Models

### ProjectRefund
```typescript
{
  id: string;
  orderId: string;
  amount: number;
  currency: 'PLN' | 'EUR' | 'USD';
  reason: string;
  createdAt: string;
  createdBy: string;
  notes?: string;
}
```

### RefundResponse
```typescript
{
  success: boolean;
  refundId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  estimatedArrival?: string;
  provider: 'stripe' | 'paypal' | 'transfer' | 'card';
  error?: string;
}
```

---

## 🎨 UI Components

### Cancel Button (Client)
```tsx
{viewMode === 'client' && canCancelWithoutCost && (
  <Button onClick={() => setShowCancelModal(true)}>
    <XCircle className="w-4 h-4 mr-2" />
    Anuluj zamówienie
  </Button>
)}
```

### Reactivate Button (Admin)
```tsx
{viewMode === 'admin' && order.status === 'cancelled' && (
  <Button onClick={handleReactivateProject}>
    <Play className="w-4 h-4 mr-2" />
    Reaktywuj projekt
  </Button>
)}
```

### Cancelled Tab (Dashboard)
```tsx
<button onClick={() => setView('cancelled')}>
  Cancelled ({cancelledOrders.length})
</button>
```

---

## 💡 Common Patterns

### Check if project can be cancelled without cost
```typescript
const canCancelWithoutCost = !order.tasks?.some(t => 
  t.status === 'IN_PROGRESS' || t.status === 'DONE'
);
```

### Calculate refund amount
```typescript
const completedTasksValue = order.tasks
  ?.filter(t => t.status === 'DONE')
  .reduce((sum, task) => sum + (task.estimatedPrice || 0), 0) || 0;

const inProgressTasksValue = order.tasks
  ?.filter(t => t.status === 'IN_PROGRESS')
  .reduce((sum, task) => sum + ((task.estimatedPrice || 0) * 0.5), 0) || 0;

const totalCompletedValue = completedTasksValue + inProgressTasksValue;
const potentialRefund = Math.max(paidAmount - totalCompletedValue, 0);
```

### Update tasks on cancellation
```typescript
const updatedTasks = order.tasks?.map(task => {
  if (task.status === 'PLANNED' || task.status === 'IN_PROGRESS') {
    return { ...task, status: 'CANCELLED' };
  }
  return task; // Keep DONE tasks as DONE
});
```

### Add refund to financials
```typescript
const updatedFinancials = {
  ...order.financials,
  totalRefundedAmount: (order.financials.totalRefundedAmount || 0) + potentialRefund,
  refunds: [
    ...(order.financials.refunds || []),
    {
      id: `refund-${Date.now()}`,
      orderId: order.id,
      amount: potentialRefund,
      currency: order.currency || 'PLN',
      reason: 'Project cancellation',
      createdAt: new Date().toISOString(),
      createdBy: currentUser.id,
      notes: adminReason,
    },
  ],
};
```

---

## 🔧 Configuration Quick Switches

### Enable Production Mode

**Email:**
```typescript
// In /services/emailService.ts
private isDevelopment = false;
```

**Payment:**
```typescript
// In /services/paymentService.ts
private isDevelopment = false;
```

### Switch Email Provider

**SendGrid:**
```typescript
const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
  headers: {
    'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
  },
  // ...
});
```

**Resend (Recommended):**
```typescript
import { Resend } from 'resend';
const resend = new Resend(process.env.RESEND_API_KEY);

await resend.emails.send({
  from: 'noreply@hitro.app',
  to: emailData.to,
  subject: emailData.subject,
  html: this.renderTemplate(emailData.template, emailData.data),
});
```

### Switch Payment Provider

**Stripe:**
```typescript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const refund = await stripe.refunds.create({
  payment_intent: request.originalPaymentId,
  amount: Math.round(request.amount * 100),
});
```

**PayPal:**
```typescript
const paypal = require('@paypal/checkout-server-sdk');
// See /services/paymentService.ts for full implementation
```

---

## 🐛 Debug Commands

### Check email service
```typescript
console.log('📧 Email Service Test:', {
  isDevelopment: emailService.isDevelopment,
  apiKey: process.env.SENDGRID_API_KEY ? '✅ Set' : '❌ Missing',
});
```

### Check payment service
```typescript
console.log('💳 Payment Service Test:', {
  isDevelopment: paymentService.isDevelopment,
  stripeKey: process.env.STRIPE_SECRET_KEY ? '✅ Set' : '❌ Missing',
  paypalId: process.env.PAYPAL_CLIENT_ID ? '✅ Set' : '❌ Missing',
});
```

### Test PDF generation
```typescript
await pdfService.generateCancellationReport({
  order: mockOrder,
  refundAmount: 1000,
  completedTasksValue: 500,
  totalPaid: 1500,
  cancelledBy: 'Test User',
  cancelledAt: new Date().toISOString(),
  reason: 'Test cancellation',
  clientName: 'Test Client',
  clientEmail: 'test@example.com',
});
```

---

## 📊 Status Codes

### Order Status
```typescript
'draft'           // Not completed wizard
'confirmed'       // Active project
'in-progress'     // Work started
'cancelled'       // Cancelled (soft-delete)
'completed'       // Successfully finished
```

### Task Status
```typescript
'PLANNED'         // Not started
'IN_PROGRESS'     // Being worked on
'DONE'            // Completed
'CANCELLED'       // Cancelled (from project cancellation)
```

### Refund Status
```typescript
'pending'         // Waiting for processing
'processing'      // Being processed
'completed'       // Money refunded
'failed'          // Refund failed
```

---

## ⚡ Quick Commands

### Cancel order (Client view)
1. Click "Anuluj zamówienie"
2. Review modal with financial details
3. Confirm cancellation
4. Wait for processing (email, PDF, refund)

### Reactivate order (Admin view)
1. Open cancelled order
2. Click "Reaktywuj projekt"
3. Enter reason (optional)
4. Confirm
5. Client receives email

### View cancelled orders
1. Go to Dashboard
2. Click "Cancelled" tab
3. See all cancelled/rejected orders

---

## 🎯 Best Practices

1. **Always validate user permissions** before allowing cancellation/reactivation
2. **Show loading states** during async operations (toast.loading)
3. **Generate PDF** before sending confirmation email
4. **Log all cancellations** to adminNotes with timestamp
5. **Send emails** to both client and admins
6. **Calculate refunds accurately** based on completed work
7. **Keep DONE tasks** as historical record
8. **Update financials** atomically with order status

---

## 📞 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Email not sending | Check isDevelopment flag, verify API key |
| PDF not downloading | Check jsPDF import, verify browser permissions |
| Refund failing | Verify payment method support, check original payment ID |
| Modal not showing | Check state management, verify onClose callback |
| Tasks not updating | Ensure proper mapping, check status values |
| Cancelled tab empty | Verify filter logic includes 'cancelled' and 'rejected' |

---

**Last Updated:** December 2024  
**Version:** 1.0.0  
**Status:** ✅ Production Ready
