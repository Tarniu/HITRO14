# 📊 MONITORING SETUP GUIDE - HITRO Platform

**Version:** 1.0.0  
**Last Updated:** January 7, 2026  
**Status:** Production Ready  

---

## 🎯 TABLE OF CONTENTS

1. [Overview](#overview)
2. [Application Monitoring (Sentry)](#application-monitoring)
3. [Analytics (Vercel + Google Analytics)](#analytics)
4. [Database Monitoring (Supabase)](#database-monitoring)
5. [Uptime Monitoring](#uptime-monitoring)
6. [Performance Monitoring](#performance-monitoring)
7. [AI/ML Monitoring (Phase 3)](#ai-ml-monitoring)
8. [Alerts & Notifications](#alerts--notifications)
9. [Dashboards](#dashboards)
10. [On-Call Procedures](#on-call-procedures)

---

## 📋 OVERVIEW

**Monitoring Stack:**
```
Application Errors → Sentry
User Analytics → Google Analytics 4 + Vercel Analytics
Database → Supabase Dashboard + Custom Metrics
Uptime → UptimeRobot
Performance → Lighthouse CI + Web Vitals
AI/ML → Custom Dashboard (Phase 3)
Logs → Supabase Logs + CloudWatch
```

**Key Metrics to Monitor:**
- **Availability:** >99.9% uptime
- **Performance:** <200ms API response (p95)
- **Errors:** <0.1% error rate
- **User Activity:** DAU, MAU, retention
- **AI Accuracy:** >80% forecast accuracy (Phase 3)

---

## 🚨 APPLICATION MONITORING (SENTRY)

### **1. Setup Sentry**

**Install:**
```bash
npm install @sentry/react @sentry/tracing
```

**Configure:**
```typescript
// src/main.tsx
import * as Sentry from "@sentry/react";
import { BrowserTracing } from "@sentry/tracing";

Sentry.init({
  dsn: "https://...@o123456.ingest.sentry.io/123456",
  
  environment: import.meta.env.MODE, // 'production' or 'development'
  
  integrations: [
    new BrowserTracing(),
    new Sentry.Replay({
      maskAllText: true,
      blockAllMedia: true,
    }),
  ],
  
  // Performance Monitoring
  tracesSampleRate: 0.1, // 10% of transactions
  
  // Session Replay
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  
  // Release tracking
  release: `hitro@${process.env.npm_package_version}`,
  
  // Ignore common errors
  ignoreErrors: [
    'ResizeObserver loop limit exceeded',
    'Non-Error promise rejection captured',
  ],
  
  // Filter sensitive data
  beforeSend(event, hint) {
    // Remove PII
    if (event.user) {
      delete event.user.email;
      delete event.user.ip_address;
    }
    
    // Filter sensitive URLs
    if (event.request?.url?.includes('password')) {
      return null;
    }
    
    return event;
  },
});
```

### **2. Error Tracking**

**Automatic Tracking:**
```typescript
// Sentry auto-captures:
// - Unhandled exceptions
// - Promise rejections
// - Console errors
```

**Manual Tracking:**
```typescript
// Critical errors
try {
  await approveExpense(expenseId);
} catch (error) {
  Sentry.captureException(error, {
    level: 'error',
    tags: {
      feature: 'expense-approval',
      expense_id: expenseId,
    },
    extra: {
      user_role: currentUser.role,
      amount: expense.amount,
    },
  });
  
  throw error;
}

// Business logic warnings
if (expense.amount > 10000) {
  Sentry.captureMessage('High-value expense detected', {
    level: 'warning',
    tags: { feature: 'expense-submission' },
  });
}
```

### **3. Performance Tracking**

**Track Slow Operations:**
```typescript
// Track AI prediction latency (Phase 3)
const transaction = Sentry.startTransaction({
  name: 'AI Expense Forecast',
  op: 'ai.prediction',
});

const span = transaction.startChild({
  op: 'ml.inference',
  description: 'Generate expense forecast',
});

const forecast = await generateExpenseForecast({ 
  scope: 'GLOBAL', 
  period: 'MONTH' 
});

span.finish();
transaction.finish();
```

**Track API Calls:**
```typescript
// Auto-track all API calls
Sentry.addBreadcrumb({
  category: 'api',
  message: 'Fetching expenses',
  level: 'info',
  data: {
    url: '/api/expenses',
    method: 'GET',
  },
});
```

### **4. User Context**

```typescript
// Set user context (no PII!)
Sentry.setUser({
  id: user.id,
  role: user.role,
  // Don't include email, name, etc.
});

// Set custom context
Sentry.setContext('business', {
  order_id: currentOrder?.id,
  client_id: currentOrder?.client_id,
});
```

### **5. Alerts**

**Sentry Alert Rules:**

**Alert 1: High Error Rate**
```
Condition: Error count > 100 in 1 hour
Action: Email team + Slack #alerts
Priority: High
```

**Alert 2: Critical Error**
```
Condition: Error level = 'fatal'
Action: Page on-call engineer
Priority: Critical
```

**Alert 3: Performance Degradation**
```
Condition: p95 response time > 1000ms
Action: Email team
Priority: Medium
```

**Alert 4: AI Model Failure** (Phase 3)
```
Condition: AI prediction errors > 10 in 5 min
Action: Email AI team + disable AI suggestions
Priority: High
```

---

## 📈 ANALYTICS

### **1. Google Analytics 4**

**Setup:**
```html
<!-- public/index.html -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX', {
    anonymize_ip: true, // GDPR compliance
    cookie_flags: 'SameSite=None;Secure'
  });
</script>
```

**Track Events:**
```typescript
// Expense submission
gtag('event', 'expense_submitted', {
  category: expense.category,
  amount_range: getAmountBucket(expense.amount),
  has_receipt: !!expense.receiptUrl,
});

// Expense approval
gtag('event', 'expense_approved', {
  approval_time_minutes: calculateApprovalTime(expense),
  ai_assisted: !!expense.aiSuggestion,
});

// AI usage (Phase 3)
gtag('event', 'ai_suggestion_accepted', {
  confidence: suggestion.confidence,
  suggested_action: suggestion.suggestedAction,
});

// Don't track PII!
// ❌ gtag('event', 'user_login', { email: user.email });
// ✅ gtag('event', 'user_login', { role: user.role });
```

**Custom Dimensions:**
```typescript
// User properties (not PII)
gtag('set', 'user_properties', {
  role: user.role,
  account_age_days: getAccountAge(user),
  feature_flags: getActiveFeatures(user),
});
```

### **2. Vercel Analytics**

**Enable in `vercel.json`:**
```json
{
  "analytics": {
    "enabled": true
  }
}
```

**Track Web Vitals:**
```typescript
// src/main.tsx
import { onCLS, onFID, onFCP, onLCP, onTTFB } from 'web-vitals';

function sendToAnalytics({ name, delta, id }) {
  // Send to Vercel Analytics
  if (window.va) {
    window.va('event', {
      name,
      data: { value: delta, id },
    });
  }
  
  // Also send to GA4
  gtag('event', name, {
    event_category: 'Web Vitals',
    value: Math.round(delta),
    event_label: id,
    non_interaction: true,
  });
}

onCLS(sendToAnalytics);
onFID(sendToAnalytics);
onFCP(sendToAnalytics);
onLCP(sendToAnalytics);
onTTFB(sendToAnalytics);
```

**Target Web Vitals:**
- **LCP (Largest Contentful Paint):** <2.5s
- **FID (First Input Delay):** <100ms
- **CLS (Cumulative Layout Shift):** <0.1
- **FCP (First Contentful Paint):** <1.8s
- **TTFB (Time to First Byte):** <600ms

---

## 🗄️ DATABASE MONITORING (SUPABASE)

### **1. Supabase Dashboard Metrics**

**Monitor:**
- Database size: Alert at 80% capacity
- API requests: Alert at 1M/day
- Storage usage: Alert at 80% capacity
- Connection pool: Alert at >80 connections

**Setup Alerts:**
```
Supabase Dashboard > Settings > Alerts

1. Database Size Alert
   Threshold: 8GB (80% of 10GB)
   Action: Email admin

2. API Request Spike
   Threshold: 100K requests/hour
   Action: Email + Slack

3. Slow Queries
   Threshold: >1000ms
   Action: Log to dashboard
```

### **2. Custom Metrics Dashboard**

**Create Metrics View:**
```sql
-- Create materialized view for daily metrics
CREATE MATERIALIZED VIEW daily_metrics AS
SELECT 
  DATE(created_at) as date,
  
  -- Expenses
  COUNT(*) FILTER (WHERE entity_type = 'expense') as expenses_total,
  COUNT(*) FILTER (WHERE entity_type = 'expense' AND status = 'APPROVED') as expenses_approved,
  COUNT(*) FILTER (WHERE entity_type = 'expense' AND status = 'REJECTED') as expenses_rejected,
  
  -- AI Metrics (Phase 3)
  AVG(CASE WHEN ai_confidence IS NOT NULL THEN ai_confidence END) as avg_ai_confidence,
  COUNT(*) FILTER (WHERE ai_suggestion_accepted = true) as ai_suggestions_accepted,
  
  -- Anomalies (Phase 3)
  COUNT(*) FILTER (WHERE anomaly_detected = true) as anomalies_detected,
  
  -- Performance
  AVG(processing_time_ms) as avg_processing_time

FROM audit_logs
GROUP BY DATE(created_at);

-- Refresh daily at midnight
CREATE EXTENSION IF NOT EXISTS pg_cron;

SELECT cron.schedule(
  'refresh-daily-metrics',
  '0 0 * * *',
  'REFRESH MATERIALIZED VIEW daily_metrics'
);
```

**Query Metrics:**
```typescript
// Get today's metrics
const { data: metrics } = await supabase
  .from('daily_metrics')
  .select('*')
  .eq('date', new Date().toISOString().split('T')[0])
  .single();

console.log({
  expenses_total: metrics.expenses_total,
  approval_rate: metrics.expenses_approved / metrics.expenses_total,
  ai_accuracy: metrics.avg_ai_confidence,
  anomaly_rate: metrics.anomalies_detected / metrics.expenses_total,
});
```

### **3. Slow Query Detection**

**Enable pg_stat_statements:**
```sql
-- Find slow queries
SELECT 
  query,
  calls,
  mean_exec_time,
  max_exec_time,
  total_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- Slower than 100ms
ORDER BY mean_exec_time DESC
LIMIT 10;
```

**Alert on Slow Queries:**
```typescript
// Run hourly via cron
async function checkSlowQueries() {
  const { data: slowQueries } = await supabase.rpc('get_slow_queries');
  
  if (slowQueries.length > 0) {
    await sendAlert({
      title: 'Slow Queries Detected',
      queries: slowQueries,
      severity: 'warning',
    });
  }
}
```

---

## ⏱️ UPTIME MONITORING

### **1. UptimeRobot Setup**

**Create Monitors:**

**Monitor 1: Homepage**
```
Type: HTTPS
URL: https://hitro.app
Interval: 5 minutes
Alert if down for: 2 checks (10 min)
```

**Monitor 2: API Health**
```
Type: HTTPS
URL: https://hitro.app/api/health
Interval: 5 minutes
Expected: 200 OK
Alert if down for: 2 checks
```

**Monitor 3: Database Connection**
```
Type: HTTPS
URL: https://hitro.app/api/health/db
Interval: 5 minutes
Expected: {"status":"ok"}
Alert if down for: 1 check (5 min)
```

**Monitor 4: AI Service** (Phase 3)
```
Type: HTTPS
URL: https://hitro.app/api/health/ai
Interval: 15 minutes
Expected: {"status":"ok","models_loaded":true}
```

**Alert Contacts:**
```
1. Email: ops@hitro.app
2. SMS: +48 XXX XXX XXX (on-call)
3. Slack: #alerts channel
4. PagerDuty: For critical only
```

### **2. Health Check Endpoints**

```typescript
// /api/health
export async function GET() {
  return Response.json({ 
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version,
  });
}

// /api/health/db
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('users')
      .select('count')
      .limit(1);
    
    if (error) throw error;
    
    return Response.json({ status: 'ok' });
  } catch (error) {
    return Response.json(
      { status: 'error', message: error.message },
      { status: 503 }
    );
  }
}

// /api/health/ai (Phase 3)
export async function GET() {
  try {
    // Quick test prediction
    const forecast = await generateExpenseForecast({
      scope: 'GLOBAL',
      period: 'WEEK',
    });
    
    return Response.json({ 
      status: 'ok',
      models_loaded: true,
      last_prediction_at: forecast.generatedAt,
    });
  } catch (error) {
    return Response.json(
      { status: 'error', models_loaded: false },
      { status: 503 }
    );
  }
}
```

---

## 🚀 PERFORMANCE MONITORING

### **1. Lighthouse CI**

**Setup:**
```bash
npm install -D @lhci/cli
```

**Configure `.lighthouserc.js`:**
```javascript
module.exports = {
  ci: {
    collect: {
      url: ['https://hitro.app', 'https://hitro.app/expenses'],
      numberOfRuns: 3,
    },
    assert: {
      preset: 'lighthouse:recommended',
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }],
        
        // Custom metrics
        'first-contentful-paint': ['error', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
      },
    },
    upload: {
      target: 'temporary-public-storage',
    },
  },
};
```

**Run in CI:**
```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI

on: [push]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Lighthouse
        run: |
          npm install
          npm run build
          npx lhci autorun
```

### **2. Real User Monitoring (RUM)**

**Track Real User Performance:**
```typescript
// Track page load time
window.addEventListener('load', () => {
  const perfData = performance.getEntriesByType('navigation')[0];
  
  gtag('event', 'page_load', {
    event_category: 'Performance',
    page_load_time: perfData.loadEventEnd - perfData.fetchStart,
    dns_time: perfData.domainLookupEnd - perfData.domainLookupStart,
    tcp_time: perfData.connectEnd - perfData.connectStart,
    ttfb: perfData.responseStart - perfData.requestStart,
  });
});

// Track API response times
async function fetchWithTiming(url: string) {
  const start = performance.now();
  
  try {
    const response = await fetch(url);
    const duration = performance.now() - start;
    
    // Log to analytics
    gtag('event', 'api_request', {
      event_category: 'Performance',
      endpoint: url,
      duration_ms: Math.round(duration),
      status: response.status,
    });
    
    return response;
  } catch (error) {
    const duration = performance.now() - start;
    
    gtag('event', 'api_error', {
      event_category: 'Performance',
      endpoint: url,
      duration_ms: Math.round(duration),
    });
    
    throw error;
  }
}
```

---

## 🤖 AI/ML MONITORING (PHASE 3)

### **1. Model Performance Dashboard**

**Create Custom Dashboard:**
```typescript
// /components/admin/AIMetricsDashboard.tsx
export function AIMetricsDashboard() {
  const [metrics, setMetrics] = useState<AIMetrics | null>(null);
  
  useEffect(() => {
    async function loadMetrics() {
      const { data } = await supabase
        .from('ai_metrics')
        .select('*')
        .order('date', { ascending: false })
        .limit(30);
      
      setMetrics(aggregateMetrics(data));
    }
    
    loadMetrics();
  }, []);
  
  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Forecast Accuracy */}
      <Card>
        <h3>Forecast Accuracy</h3>
        <p className="text-4xl font-bold">
          {metrics.forecastAccuracy}%
        </p>
        <p className="text-sm text-gray-600">
          Target: >80%
        </p>
      </Card>
      
      {/* Anomaly Detection */}
      <Card>
        <h3>Anomaly Detection</h3>
        <p className="text-4xl font-bold">
          {metrics.anomalyFalsePositiveRate}%
        </p>
        <p className="text-sm text-gray-600">
          False Positives (Target: <5%)
        </p>
      </Card>
      
      {/* AI Adoption */}
      <Card>
        <h3>AI Adoption</h3>
        <p className="text-4xl font-bold">
          {metrics.aiSuggestionAcceptanceRate}%
        </p>
        <p className="text-sm text-gray-600">
          Suggestions Accepted
        </p>
      </Card>
    </div>
  );
}
```

### **2. Track AI Metrics**

```typescript
// After each prediction
async function trackPrediction(prediction: ExpenseForecast) {
  await supabase.from('ai_metrics').insert({
    model_type: 'EXPENSE_FORECAST',
    model_version: prediction.modelVersion,
    confidence: prediction.confidence,
    prediction_time_ms: prediction.processingTimeMs,
    created_at: new Date().toISOString(),
  });
}

// After actual outcome known
async function trackAccuracy(forecastId: string, actual: number) {
  const { data: forecast } = await supabase
    .from('expense_forecasts')
    .select('predicted_amount')
    .eq('id', forecastId)
    .single();
  
  const error = Math.abs(actual - forecast.predicted_amount);
  const percentError = (error / actual) * 100;
  const accuracy = 100 - percentError;
  
  await supabase.from('forecast_accuracy').insert({
    forecast_id: forecastId,
    predicted: forecast.predicted_amount,
    actual,
    accuracy,
    error,
    percent_error: percentError,
  });
}
```

### **3. AI Alert Rules**

**Alert 1: Low Accuracy**
```typescript
// Daily check
async function checkAIAccuracy() {
  const { data } = await supabase
    .from('forecast_accuracy')
    .select('accuracy')
    .gte('created_at', thirtyDaysAgo())
    .avg('accuracy');
  
  if (data.avg < 70) {
    await sendAlert({
      title: 'AI Forecast Accuracy Below Threshold',
      severity: 'high',
      metrics: {
        current_accuracy: data.avg,
        target_accuracy: 80,
      },
      action: 'Retrain model or disable AI suggestions',
    });
  }
}
```

**Alert 2: High False Positive Rate**
```typescript
async function checkAnomalyFalsePositives() {
  const { data } = await supabase
    .from('anomalies')
    .select('id, confirmed_as_anomaly')
    .gte('created_at', sevenDaysAgo());
  
  const falsePositives = data.filter(a => !a.confirmed_as_anomaly).length;
  const falsePositiveRate = (falsePositives / data.length) * 100;
  
  if (falsePositiveRate > 10) {
    await sendAlert({
      title: 'Anomaly Detection: High False Positive Rate',
      severity: 'medium',
      metrics: {
        false_positive_rate: falsePositiveRate,
        target: 5,
      },
    });
  }
}
```

---

## 🔔 ALERTS & NOTIFICATIONS

### **1. Alert Channels**

**Slack Integration:**
```typescript
async function sendSlackAlert(message: string, severity: 'info' | 'warning' | 'critical') {
  const webhook = process.env.SLACK_WEBHOOK_URL;
  
  const color = {
    info: '#36a64f',
    warning: '#ff9900',
    critical: '#ff0000',
  }[severity];
  
  await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      attachments: [{
        color,
        title: `[${severity.toUpperCase()}] HITRO Alert`,
        text: message,
        footer: 'HITRO Monitoring',
        ts: Math.floor(Date.now() / 1000),
      }],
    }),
  });
}
```

**Email Alerts:**
```typescript
async function sendEmailAlert(alert: Alert) {
  await sendEmail({
    to: 'ops@hitro.app',
    subject: `[${alert.severity}] ${alert.title}`,
    html: `
      <h2>${alert.title}</h2>
      <p>${alert.message}</p>
      
      <h3>Metrics:</h3>
      <ul>
        ${Object.entries(alert.metrics).map(([key, value]) => 
          `<li>${key}: ${value}</li>`
        ).join('')}
      </ul>
      
      <h3>Recommended Action:</h3>
      <p>${alert.action}</p>
      
      <a href="https://hitro.app/admin/alerts/${alert.id}">
        View in Dashboard
      </a>
    `,
  });
}
```

### **2. Alert Routing**

```typescript
const ALERT_ROUTING = {
  // Critical (page on-call)
  critical: ['pagerduty', 'slack', 'email', 'sms'],
  
  // High (email + slack)
  high: ['slack', 'email'],
  
  // Medium (slack only)
  medium: ['slack'],
  
  // Low (log only)
  low: ['logs'],
};

async function sendAlert(alert: Alert) {
  const channels = ALERT_ROUTING[alert.severity];
  
  for (const channel of channels) {
    switch (channel) {
      case 'pagerduty':
        await triggerPagerDuty(alert);
        break;
      case 'slack':
        await sendSlackAlert(alert.message, alert.severity);
        break;
      case 'email':
        await sendEmailAlert(alert);
        break;
      case 'sms':
        await sendSMS(alert);
        break;
      case 'logs':
        console.error('[ALERT]', alert);
        break;
    }
  }
}
```

---

## 📊 DASHBOARDS

### **1. Executive Dashboard**

**Key Metrics:**
```
┌─────────────────────────────────────┐
│ HITRO - Executive Dashboard         │
├─────────────────────────────────────┤
│ Uptime (30d):        99.97% ✅      │
│ Active Users (DAU):  1,245          │
│ Expenses Today:      342            │
│ AI Accuracy:         87% ✅         │
│ Error Rate:          0.03% ✅       │
│ Avg Response Time:   145ms ✅       │
└─────────────────────────────────────┘
```

### **2. Operations Dashboard**

**Real-Time Monitoring:**
```
┌─────────────────────────────────────┐
│ HITRO - Operations Dashboard        │
├─────────────────────────────────────┤
│ API Requests (now):  42/sec         │
│ Database Conn:       23/100         │
│ Storage Used:        4.2GB/10GB     │
│ Cache Hit Rate:      94%            │
│ Error Rate (1h):     0.02%          │
│ Slow Queries (1h):   3              │
└─────────────────────────────────────┘
```

### **3. AI Dashboard** (Phase 3)

```
┌─────────────────────────────────────┐
│ HITRO - AI Performance Dashboard    │
├─────────────────────────────────────┤
│ Forecast Accuracy:   87%   ✅       │
│ Anomaly Detection:   95%   ✅       │
│ OCR Accuracy:        97%   ✅       │
│ AI Adoption Rate:    68%            │
│ Avg Prediction Time: 2.1s  ✅       │
│ Model Version:       v1.2.3         │
└─────────────────────────────────────┘
```

---

## 🚨 ON-CALL PROCEDURES

### **1. On-Call Schedule**

```
Week 1: Engineer A (Primary) + Engineer B (Backup)
Week 2: Engineer C (Primary) + Engineer A (Backup)
Week 3: Engineer D (Primary) + Engineer C (Backup)
Week 4: Engineer B (Primary) + Engineer D (Backup)
```

### **2. Escalation Path**

```
Severity: CRITICAL
├─ 0 min: Page on-call engineer
├─ 15 min: If no response, page backup
├─ 30 min: Escalate to Engineering Manager
└─ 1 hour: Escalate to CTO

Severity: HIGH
├─ 0 min: Slack + Email on-call
├─ 1 hour: If no response, page
└─ 2 hours: Escalate to manager

Severity: MEDIUM
├─ 0 min: Slack notification
└─ 4 hours: Email if unresolved
```

### **3. Runbooks**

**Runbook 1: High Error Rate**
```
SYMPTOM: Error rate >1% for 5+ minutes

INVESTIGATION:
1. Check Sentry for error types
2. Check recent deployments
3. Check database status
4. Check API rate limits

MITIGATION:
1. If deployment related → Rollback
2. If database → Scale up
3. If rate limit → Increase limits
4. If external API → Enable fallback

RESOLUTION:
1. Fix root cause
2. Deploy fix
3. Monitor for 1 hour
4. Write post-mortem
```

**Runbook 2: Database Connection Pool Exhausted**
```
SYMPTOM: "connection pool exhausted" errors

INVESTIGATION:
1. Check current connections in Supabase
2. Check for long-running queries
3. Check for connection leaks

MITIGATION:
1. Kill idle connections
2. Restart application (recycling)
3. Increase pool size temporarily

RESOLUTION:
1. Fix connection leaks in code
2. Optimize queries
3. Adjust pool size permanently
```

**Runbook 3: AI Model Failure** (Phase 3)
```
SYMPTOM: AI predictions failing or very slow

INVESTIGATION:
1. Check /api/health/ai endpoint
2. Check model loading errors in Sentry
3. Check prediction latency (should be <5s)

MITIGATION:
1. Disable AI suggestions (fallback to manual)
2. Restart AI service
3. Use cached predictions

RESOLUTION:
1. Fix model loading issue
2. Re-enable AI gradually (10% → 50% → 100%)
3. Monitor accuracy for 24 hours
```

---

## ✅ MONITORING CHECKLIST

### **Pre-Production:**
- [ ] Sentry configured & tested
- [ ] Google Analytics deployed
- [ ] Supabase alerts configured
- [ ] UptimeRobot monitors active
- [ ] Health check endpoints working
- [ ] Slack webhooks tested
- [ ] On-call schedule published
- [ ] Runbooks documented

### **Post-Production (Week 1):**
- [ ] Review error logs daily
- [ ] Check uptime stats
- [ ] Monitor performance metrics
- [ ] Verify alerts working
- [ ] Test on-call procedures

### **Ongoing (Monthly):**
- [ ] Review dashboard metrics
- [ ] Update alert thresholds
- [ ] Test disaster recovery
- [ ] Update runbooks
- [ ] Review AI accuracy (Phase 3)

---

**Monitoring Setup Complete!** ✅  
**All systems monitored and alerting configured!**  

Next: **Final UI Polish** 🎨
