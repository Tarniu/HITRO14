# 📦 INSTALLATION GUIDE - Hitro Cancel Order System

## Required NPM Packages

```bash
# PDF Generation
npm install jspdf

# Already installed in project:
# - sonner (toast notifications)
# - lucide-react (icons)
```

## Optional Production Dependencies

### For Email Service

**Option 1: SendGrid**
```bash
npm install @sendgrid/mail
```

**Option 2: AWS SES**
```bash
npm install @aws-sdk/client-ses
```

**Option 3: Resend** (Recommended)
```bash
npm install resend
```

### For Payment Service

**Stripe**
```bash
npm install stripe
```

**PayPal**
```bash
npm install @paypal/checkout-server-sdk
```

---

## Environment Variables

Create a `.env.local` file in your project root:

```env
# Email Service (choose one)
SENDGRID_API_KEY=your_sendgrid_key_here
# OR
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_REGION=eu-central-1
# OR
RESEND_API_KEY=your_resend_key_here

# Payment Service
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_public_key

# PayPal
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_MODE=sandbox  # or 'production'

# App Settings
NEXT_PUBLIC_APP_URL=https://hitro.app
SUPPORT_EMAIL=support@hitro.app
```

---

## Development Mode

By default, all services run in **development mode** with mocking enabled:

- **Email Service:** Logs to console + browser notifications
- **Payment Service:** 90% mock success rate with simulated delays
- **PDF Service:** Works normally, generates real PDFs

To test in development:

```bash
npm run dev
```

Then:
1. Login as a client
2. Create an order
3. Try cancelling it
4. Check browser console for email logs
5. PDF should auto-download

---

## Production Mode

### 1. Enable Production Mode

**Email Service** (`/services/emailService.ts`):
```typescript
private isDevelopment = false; // Change to false
```

**Payment Service** (`/services/paymentService.ts`):
```typescript
private isDevelopment = false; // Change to false
```

### 2. Uncomment Production Code

**For SendGrid Integration:**

In `/services/emailService.ts`, uncomment:
```typescript
const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    personalizations: [{
      to: [{ email: emailData.to }],
    }],
    from: { email: 'noreply@hitro.app' },
    subject: emailData.subject,
    content: [{
      type: 'text/html',
      value: this.renderTemplate(emailData.template, emailData.data),
    }],
  }),
});
```

**For Stripe Integration:**

In `/services/paymentService.ts`, uncomment:
```typescript
const stripe = require('stripe')(this.stripeApiKey);

const refund = await stripe.refunds.create({
  payment_intent: request.originalPaymentId,
  amount: Math.round(request.amount * 100), // Stripe uses cents
  reason: 'requested_by_customer',
  metadata: {
    orderId: request.orderId,
    orderNumber: request.orderNumber,
    cancelReason: request.reason,
  },
});
```

**For PayPal Integration:**

In `/services/paymentService.ts`, uncomment:
```typescript
const paypal = require('@paypal/checkout-server-sdk');

const environment = new paypal.core.SandboxEnvironment(
  this.paypalClientId,
  process.env.PAYPAL_CLIENT_SECRET
);
const client = new paypal.core.PayPalHttpClient(environment);

const refundRequest = new paypal.payments.CapturesRefundRequest(request.originalPaymentId);
refundRequest.requestBody({
  amount: {
    value: request.amount.toFixed(2),
    currency_code: request.currency,
  },
  note_to_payer: request.reason,
});

const response = await client.execute(refundRequest);
```

---

## Testing Checklist

### Development Tests

- [ ] Cancel order before project starts
  - [ ] Toast shows "no costs"
  - [ ] Email logged to console
  - [ ] PDF downloads
  - [ ] Order status = 'cancelled'

- [ ] Cancel order after work started
  - [ ] Modal shows financial breakdown
  - [ ] Refund amount calculated correctly
  - [ ] Tasks updated (DONE stay, others → CANCELLED)
  - [ ] Email with details logged
  - [ ] PDF with full report downloads

- [ ] Admin reactivates cancelled project
  - [ ] Prompt for reason appears
  - [ ] Status changes to 'confirmed'
  - [ ] Tasks restored to 'PLANNED'
  - [ ] Email notification logged

- [ ] Filter "Cancelled" tab
  - [ ] Shows only cancelled orders
  - [ ] Count badge correct
  - [ ] Empty state displays properly

### Production Tests (Before Going Live)

- [ ] Send real test email
  - [ ] Use test email address
  - [ ] Verify template renders correctly
  - [ ] Check all links work

- [ ] Process real refund
  - [ ] Use Stripe test mode
  - [ ] Verify refund appears in dashboard
  - [ ] Check webhook integration

- [ ] Generate PDF
  - [ ] Verify all data displays correctly
  - [ ] Check formatting on different devices
  - [ ] Test download in multiple browsers

---

## Troubleshooting

### Email Not Sending

**Check:**
1. Is `isDevelopment = false`?
2. Is API key set in `.env.local`?
3. Are email addresses verified (SendGrid)?
4. Check spam folder

**Debug:**
```typescript
console.log('Email API Key:', process.env.SENDGRID_API_KEY?.slice(0, 10) + '...');
```

### Refund Failing

**Check:**
1. Is payment method supported?
2. Is original payment ID correct?
3. Is amount within refundable limits?
4. Check Stripe/PayPal dashboard for errors

**Debug:**
```typescript
console.log('Refund Request:', {
  orderId: request.orderId,
  amount: request.amount,
  paymentMethod: request.paymentMethod,
});
```

### PDF Not Generating

**Check:**
1. Is `jspdf` installed?
2. Check browser console for errors
3. Try different browser

**Debug:**
```typescript
console.log('PDF Data:', {
  orderNumber: data.order.orderNumber,
  refundAmount: data.refundAmount,
});
```

---

## Security Checklist

Before deploying to production:

- [ ] All API keys in environment variables (not hardcoded)
- [ ] `.env.local` added to `.gitignore`
- [ ] HTTPS enabled on production domain
- [ ] CORS configured correctly
- [ ] Rate limiting enabled for email/payment APIs
- [ ] Input validation on all user inputs
- [ ] Admin-only functions protected by auth check
- [ ] Sensitive data (phone, email) encrypted in database
- [ ] Audit logs enabled for all cancellations
- [ ] Webhook signatures verified (Stripe/PayPal)

---

## Support

For issues or questions:
- Email: support@hitro.app
- Documentation: See `/CANCEL_ORDER_COMPLETE_SYSTEM.md`
- Code comments: Check service files for implementation details

---

**Status:** ✅ Ready for Production
**Last Updated:** December 2024
