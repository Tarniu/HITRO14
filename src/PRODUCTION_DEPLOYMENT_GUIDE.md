# 🚀 PRODUCTION DEPLOYMENT GUIDE - HITRO Platform

**Version:** 1.0.0  
**Last Updated:** January 7, 2026  
**Environment:** Production  

---

## 📋 PRE-DEPLOYMENT CHECKLIST

### **Phase 1: Prerequisites** ✓
- [ ] Supabase account created
- [ ] Domain name registered (e.g., hitro.app)
- [ ] SSL certificate ready (Let's Encrypt or CloudFlare)
- [ ] AWS/Vercel account for hosting
- [ ] Email service (SendGrid/Postmark) configured
- [ ] SMS service (Twilio) configured (optional)
- [ ] Stripe account for payments (if needed)
- [ ] Google Cloud account for OCR (Module 3)
- [ ] OpenAI API key (for GPT-4 Vision OCR)

### **Phase 2: Environment Variables** ✓
- [ ] All `.env` variables documented
- [ ] Production secrets generated
- [ ] API keys secured
- [ ] Database URLs configured
- [ ] Redis/cache URLs (if needed)

### **Phase 3: Code Quality** ✓
- [ ] All tests passing
- [ ] No console errors
- [ ] TypeScript strict mode enabled
- [ ] ESLint passing
- [ ] Bundle size optimized (<500KB)

### **Phase 4: Security** ✓
- [ ] Row Level Security (RLS) enabled
- [ ] API rate limiting configured
- [ ] CORS properly set
- [ ] SQL injection protection
- [ ] XSS protection
- [ ] HTTPS only

---

## 🗄️ SUPABASE SETUP

### **Step 1: Create Supabase Project**

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in:
   ```
   Project Name: HITRO Production
   Database Password: [STRONG PASSWORD - save to 1Password]
   Region: Europe West (Frankfurt) - closest to Poland
   ```
4. Wait for project creation (~2 minutes)

### **Step 2: Database Schema Migration**

Run all migrations in order:

```bash
# 1. Initial schema
supabase db push --file supabase/migrations/20251211000001_initial_schema.sql

# 2. RLS policies
supabase db push --file supabase/migrations/20251211000002_rls_policies.sql

# 3. Database functions
supabase db push --file supabase/migrations/20251211000003_database_functions.sql

# 4. Holidays schema (Phase 1 Module 1)
supabase db push --file supabase/migrations/20250107_holidays_schema.sql
```

Or use Supabase CLI:
```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

### **Step 3: Create Tables**

Tables needed (from migrations):

**Core Tables:**
```sql
- users (profiles, roles, preferences)
- orders (projects, budgets, status)
- expenses (amounts, categories, receipts)
- surcharges (types, amounts, dates)
- change_orders (client approvals, pricing)
- budgets (client budgets, forecasts)
- invoices (generated invoices, tax)
```

**Phase 1 Tables:**
```sql
- holidays (Polish calendar, custom holidays)
- expense_submissions (talent submissions)
- expense_approvals (PM/admin approvals)
- surcharge_calculations (auto-calculated)
```

**Phase 2 Tables:**
```sql
- audit_logs (all changes tracked)
- notification_preferences (user settings)
- rules (business rules engine)
- batch_operations (bulk actions)
```

**Phase 3 Tables:**
```sql
- expense_forecasts (ML predictions)
- anomalies (detected anomalies)
- approval_suggestions (AI suggestions)
- spending_patterns (analyzed patterns)
- ml_models (model metadata)
```

### **Step 4: Enable Row Level Security (RLS)**

For each table, enable RLS:

```sql
-- Example for expenses table
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own expenses
CREATE POLICY "Users can read own expenses"
ON expenses FOR SELECT
USING (auth.uid() = user_id);

-- Policy: Admins can read all
CREATE POLICY "Admins can read all expenses"
ON expenses FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'ADMIN'
  )
);

-- Policy: Users can insert own expenses
CREATE POLICY "Users can insert own expenses"
ON expenses FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Policy: Admins can update all
CREATE POLICY "Admins can update expenses"
ON expenses FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM users
    WHERE users.id = auth.uid()
    AND users.role = 'ADMIN'
  )
);
```

Apply similar policies to all tables!

### **Step 5: Storage Buckets**

Create storage buckets for file uploads:

```bash
# In Supabase Dashboard > Storage

Buckets:
1. receipts (public: false)
   - Max file size: 10MB
   - Allowed types: image/*, application/pdf

2. invoices (public: false)
   - Max file size: 5MB
   - Allowed types: application/pdf

3. brand-assets (public: false)
   - Max file size: 50MB
   - Allowed types: image/*, video/*, application/pdf

4. avatars (public: true)
   - Max file size: 2MB
   - Allowed types: image/*
```

**Storage Policies:**

```sql
-- Receipts bucket
CREATE POLICY "Users can upload own receipts"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'receipts' AND
  auth.uid() = owner
);

CREATE POLICY "Users can read own receipts"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'receipts' AND
  (auth.uid() = owner OR is_admin())
);

-- Admins can read all
CREATE POLICY "Admins can read all receipts"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'receipts' AND
  is_admin()
);
```

### **Step 6: Edge Functions**

Deploy edge functions:

```bash
# 1. Delete account function
supabase functions deploy delete-account

# 2. Generate data export
supabase functions deploy generate-data-export

# 3. Email notifications (if using)
supabase functions deploy send-email

# Set secrets
supabase secrets set SENDGRID_API_KEY=your_key
supabase secrets set OPENAI_API_KEY=your_key
supabase secrets set ENCRYPTION_KEY=your_32_char_key
```

### **Step 7: Database Indexes**

For performance, create indexes:

```sql
-- Expenses
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_order_id ON expenses(order_id);
CREATE INDEX idx_expenses_status ON expenses(status);
CREATE INDEX idx_expenses_submitted_at ON expenses(submitted_at DESC);

-- Orders
CREATE INDEX idx_orders_client_id ON orders(client_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_shoot_date ON orders(shoot_date);

-- Surcharges
CREATE INDEX idx_surcharges_order_id ON surcharges(order_id);
CREATE INDEX idx_surcharges_date ON surcharges(date);

-- Audit logs
CREATE INDEX idx_audit_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);

-- Forecasts (Phase 3)
CREATE INDEX idx_forecasts_scope ON expense_forecasts(scope, scope_id);
CREATE INDEX idx_forecasts_period ON expense_forecasts(forecast_period);
```

---

## 🌐 FRONTEND DEPLOYMENT (Vercel)

### **Step 1: Connect Repository**

1. Go to [vercel.com](https://vercel.com)
2. Import Git Repository
3. Select your HITRO repo
4. Configure:
   ```
   Framework Preset: Vite
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

### **Step 2: Environment Variables**

Add these in Vercel Dashboard > Settings > Environment Variables:

```bash
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGc...your_anon_key

# OpenAI (for OCR)
VITE_OPENAI_API_KEY=sk-...your_api_key

# SendGrid (emails)
VITE_SENDGRID_API_KEY=SG....your_key

# Twilio (SMS - optional)
VITE_TWILIO_ACCOUNT_SID=AC...
VITE_TWILIO_AUTH_TOKEN=...
VITE_TWILIO_PHONE_NUMBER=+1...

# Stripe (payments - optional)
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...

# Environment
VITE_ENVIRONMENT=production
VITE_APP_URL=https://hitro.app
```

### **Step 3: Deploy**

```bash
# Vercel will auto-deploy on push to main
git push origin main

# Or manual deploy
vercel --prod
```

### **Step 4: Custom Domain**

1. Vercel Dashboard > Domains
2. Add domain: `hitro.app`
3. Configure DNS (if using CloudFlare):
   ```
   Type: CNAME
   Name: @
   Target: cname.vercel-dns.com
   ```
4. Wait for SSL certificate (~5 minutes)

---

## 📧 EMAIL SERVICE SETUP

### **Option 1: SendGrid (Recommended)**

1. Create account at [sendgrid.com](https://sendgrid.com)
2. Verify sender email: `noreply@hitro.app`
3. Create API key (Settings > API Keys)
4. Add to Vercel env vars
5. Configure DNS records:
   ```
   Type: TXT
   Name: @
   Value: v=spf1 include:sendgrid.net ~all
   
   Type: CNAME
   Name: em1234
   Value: u1234567.wl123.sendgrid.net
   
   Type: CNAME
   Name: s1._domainkey
   Value: s1.domainkey.u1234567.wl123.sendgrid.net
   ```

### **Option 2: Postmark**

1. Create account at [postmarkapp.com](https://postmarkapp.com)
2. Add sender signature: `noreply@hitro.app`
3. Get server API token
4. Configure DNS (SPF, DKIM)

---

## 💳 PAYMENT SETUP (Optional - if using Stripe)

### **Stripe Integration**

1. Create account at [stripe.com](https://stripe.com)
2. Get API keys (Dashboard > Developers > API keys)
3. Add to env vars:
   ```
   VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   ```
4. Configure webhooks:
   ```
   Endpoint: https://hitro.app/api/stripe-webhook
   Events: payment_intent.succeeded, invoice.paid
   ```
5. Test in Stripe test mode first!

---

## 🔒 SECURITY HARDENING

### **1. Rate Limiting**

In Supabase:

```sql
-- Create rate limit function
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_user_id UUID,
  p_action TEXT,
  p_max_requests INT,
  p_window_seconds INT
)
RETURNS BOOLEAN AS $$
DECLARE
  v_count INT;
BEGIN
  SELECT COUNT(*)
  INTO v_count
  FROM rate_limits
  WHERE user_id = p_user_id
    AND action = p_action
    AND created_at > NOW() - (p_window_seconds || ' seconds')::INTERVAL;
  
  IF v_count >= p_max_requests THEN
    RETURN FALSE;
  END IF;
  
  INSERT INTO rate_limits (user_id, action)
  VALUES (p_user_id, p_action);
  
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql;
```

### **2. CORS Configuration**

In Supabase Dashboard > Settings > API:

```
Allowed Origins:
- https://hitro.app
- https://www.hitro.app
(Remove localhost in production!)
```

### **3. Content Security Policy**

Add to `index.html`:

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https: blob:;
  font-src 'self' data:;
  connect-src 'self' https://*.supabase.co https://api.openai.com;
  media-src 'self' blob:;
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none';
">
```

### **4. Security Headers**

Configure in `vercel.json`:

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-XSS-Protection",
          "value": "1; mode=block"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=()"
        }
      ]
    }
  ]
}
```

---

## 📊 MONITORING SETUP

### **1. Supabase Dashboard**

Monitor:
- Database size
- API requests
- Storage usage
- Edge function invocations

Set up alerts:
```
Settings > Alerts
- Database > 80% capacity → Email
- API > 1M requests/day → Email
- Storage > 80% capacity → Email
```

### **2. Vercel Analytics**

Enable in Vercel Dashboard:
- Web Analytics (free)
- Speed Insights
- Audience Insights

### **3. Error Tracking - Sentry**

1. Create account at [sentry.io](https://sentry.io)
2. Install SDK:
   ```bash
   npm install @sentry/react
   ```
3. Initialize in `main.tsx`:
   ```typescript
   import * as Sentry from "@sentry/react";
   
   Sentry.init({
     dsn: "https://...@sentry.io/...",
     environment: "production",
     tracesSampleRate: 0.1,
   });
   ```

### **4. Uptime Monitoring**

Use UptimeRobot (free):
1. Create account at [uptimerobot.com](https://uptimerobot.com)
2. Add monitor:
   ```
   Type: HTTPS
   URL: https://hitro.app
   Interval: 5 minutes
   ```
3. Alert contacts: email, SMS, Slack

---

## 🧪 SMOKE TESTS (Post-Deployment)

After deployment, test these flows:

### **Critical Paths:**

1. **User Registration**
   - [ ] Sign up with email
   - [ ] Email verification works
   - [ ] Profile created in DB

2. **Login**
   - [ ] Login with correct password
   - [ ] Failed login with wrong password
   - [ ] Password reset email

3. **Create Order**
   - [ ] Order wizard loads
   - [ ] Can select date
   - [ ] Surcharges calculated correctly
   - [ ] Order saved to DB

4. **Submit Expense** (Phase 1)
   - [ ] Upload receipt
   - [ ] Receipt stored in Supabase Storage
   - [ ] Expense created in DB
   - [ ] Notification sent to PM

5. **Approve Expense** (Phase 2)
   - [ ] PM can see pending expenses
   - [ ] Approve button works
   - [ ] Status updated in DB
   - [ ] Notification sent to talent

6. **AI Forecast** (Phase 3)
   - [ ] Predictive dashboard loads
   - [ ] Forecast generates
   - [ ] No console errors
   - [ ] Data displays correctly

### **Performance:**

- [ ] Page load < 3 seconds
- [ ] Time to Interactive < 5 seconds
- [ ] Lighthouse score > 90
- [ ] No memory leaks

### **Security:**

- [ ] Cannot access other users' data
- [ ] RLS policies working
- [ ] HTTPS enforced
- [ ] XSS/CSRF protection

---

## 🚨 ROLLBACK PLAN

If deployment fails:

### **Option 1: Revert Vercel Deployment**

```bash
# Vercel Dashboard > Deployments
# Click "..." on previous deployment
# Click "Promote to Production"
```

### **Option 2: Database Rollback**

```bash
# If migrations break something
supabase db reset --db-url postgresql://...

# Or restore from backup
# Supabase Dashboard > Database > Backups
```

### **Option 3: Emergency Maintenance**

Create `maintenance.html`:

```html
<!DOCTYPE html>
<html>
<head>
  <title>HITRO - Maintenance</title>
</head>
<body style="font-family: sans-serif; text-align: center; padding: 50px;">
  <h1>🔧 Maintenance in Progress</h1>
  <p>We'll be back shortly. Sorry for the inconvenience!</p>
  <p>ETA: 30 minutes</p>
</body>
</html>
```

Deploy to Vercel as static page.

---

## 📋 POST-DEPLOYMENT CHECKLIST

### **Week 1:**
- [ ] Monitor error rate (should be <1%)
- [ ] Check server response times (<200ms)
- [ ] Verify emails sending
- [ ] Check database growth rate
- [ ] Review user feedback

### **Week 2:**
- [ ] Optimize slow queries
- [ ] Add missing indexes
- [ ] Fine-tune caching
- [ ] A/B test AI features

### **Month 1:**
- [ ] Review analytics
- [ ] Plan feature improvements
- [ ] Collect user testimonials
- [ ] Security audit

---

## 🎯 SUCCESS METRICS

Monitor these KPIs:

**Technical:**
- Uptime: >99.9%
- Response time: <200ms (p95)
- Error rate: <0.1%
- Page load: <3s

**Business:**
- Active users: track growth
- Orders created: track conversion
- Expenses approved: track velocity
- AI adoption: % using predictions

**AI Performance (Phase 3):**
- Forecast accuracy: >80%
- Auto-approval rate: >40%
- Anomaly detection: <5% false positives
- OCR accuracy: >95%

---

## 📞 SUPPORT & ESCALATION

### **Tier 1: Self-Service**
- Documentation: `/docs`
- FAQ: `/faq`
- Status page: status.hitro.app

### **Tier 2: Email Support**
- support@hitro.app
- Response time: 24 hours

### **Tier 3: Critical Issues**
- Slack channel: #hitro-critical
- On-call engineer
- Response time: 1 hour

### **Emergency Contact:**
```
CTO: +48 XXX XXX XXX
DevOps: +48 XXX XXX XXX
Supabase Support: support@supabase.io
```

---

## ✅ DEPLOYMENT COMPLETE!

Once all checkboxes are checked:

🎉 **HITRO is LIVE in Production!**

Next steps:
1. Monitor for 48 hours
2. Send announcement email
3. Train team on new features
4. Collect early feedback
5. Plan iteration 2

---

**Deployed by:** [Your Name]  
**Date:** January 7, 2026  
**Version:** 1.0.0  
**Status:** 🚀 **PRODUCTION**
