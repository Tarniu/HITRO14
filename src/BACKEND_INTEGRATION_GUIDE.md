# 🔌 Backend Integration Guide - PM Analytics System

## Overview

This guide provides complete backend integration specifications for the PM Analytics System including:
- REST API endpoints
- Database schema
- Cron jobs for scheduled tasks
- Email/Slack notification services
- Webhook integrations

---

## 📋 Table of Contents

1. [Database Schema](#database-schema)
2. [REST API Endpoints](#rest-api-endpoints)
3. [Cron Jobs](#cron-jobs)
4. [Email Service](#email-service)
5. [Slack Integration](#slack-integration)
6. [Webhooks](#webhooks)
7. [Authentication & Authorization](#authentication--authorization)
8. [Rate Limiting](#rate-limiting)
9. [Error Handling](#error-handling)
10. [Testing](#testing)

---

## 1. Database Schema

### Table: `pm_assignment_events`
Stores all PM offer/accept/decline events.

```sql
CREATE TABLE pm_assignment_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES orders(id),
  talent_id UUID NOT NULL REFERENCES users(id),
  talent_name VARCHAR(255) NOT NULL,
  
  -- Event lifecycle
  offer_sent_at TIMESTAMP NOT NULL,
  offer_deadline TIMESTAMP NOT NULL,
  decided_at TIMESTAMP,
  decision VARCHAR(20), -- 'PENDING', 'ACCEPTED', 'REJECTED', 'EXPIRED'
  
  -- Decline details
  decline_reason VARCHAR(50), -- 'TIME_UNAVAILABLE', 'PROJECT_CONFLICT', etc.
  decline_reason_text TEXT,
  
  -- Metadata
  attempt_number INT NOT NULL DEFAULT 1,
  compensation_amount DECIMAL(10, 2),
  compensation_currency VARCHAR(3),
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_pm_events_order ON pm_assignment_events(order_id);
CREATE INDEX idx_pm_events_talent ON pm_assignment_events(talent_id);
CREATE INDEX idx_pm_events_decision ON pm_assignment_events(decision);
CREATE INDEX idx_pm_events_offer_sent ON pm_assignment_events(offer_sent_at);
```

### Table: `email_report_configs`
Stores email report automation settings.

```sql
CREATE TABLE email_report_configs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  -- Schedule
  enabled BOOLEAN DEFAULT true,
  frequency VARCHAR(20) NOT NULL, -- 'DAILY', 'WEEKLY', 'MONTHLY'
  day_of_week INT, -- 0-6 (Sunday = 0)
  time_of_day TIME NOT NULL,
  
  -- Content
  include_kpis BOOLEAN DEFAULT true,
  include_pm_performance BOOLEAN DEFAULT true,
  include_decline_reasons BOOLEAN DEFAULT true,
  include_predictions BOOLEAN DEFAULT true,
  include_anomalies BOOLEAN DEFAULT true,
  
  -- Recipients (JSON array)
  recipients JSONB NOT NULL,
  
  -- Tracking
  last_sent_at TIMESTAMP,
  next_send_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: `alert_thresholds`
Stores alert threshold configurations.

```sql
CREATE TABLE alert_thresholds (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  metric VARCHAR(50) NOT NULL, -- 'ACCEPTANCE_RATE', 'DECLINE_RATE', etc.
  condition VARCHAR(10) NOT NULL, -- 'BELOW', 'ABOVE'
  threshold DECIMAL(10, 2) NOT NULL,
  
  enabled BOOLEAN DEFAULT true,
  notify_email BOOLEAN DEFAULT true,
  notify_slack BOOLEAN DEFAULT false,
  
  recipients JSONB NOT NULL, -- Array of email addresses
  
  -- Throttling (avoid spam)
  last_triggered_at TIMESTAMP,
  trigger_cooldown_minutes INT DEFAULT 15,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Table: `alert_history`
Logs all triggered alerts.

```sql
CREATE TABLE alert_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  
  threshold_id UUID REFERENCES alert_thresholds(id),
  metric VARCHAR(50) NOT NULL,
  threshold_value DECIMAL(10, 2) NOT NULL,
  actual_value DECIMAL(10, 2) NOT NULL,
  
  notification_sent_email BOOLEAN DEFAULT false,
  notification_sent_slack BOOLEAN DEFAULT false,
  
  triggered_at TIMESTAMP DEFAULT NOW()
);

-- Index
CREATE INDEX idx_alert_history_triggered ON alert_history(triggered_at);
```

---

## 2. REST API Endpoints

### Analytics Endpoints

#### `GET /api/analytics/pm/kpis`
Get overall PM analytics KPIs.

**Query Parameters:**
- `startDate` (optional): ISO date string (default: 30 days ago)
- `endDate` (optional): ISO date string (default: today)

**Response:**
```json
{
  "totalOffersSent": 156,
  "totalAccepted": 122,
  "totalDeclined": 24,
  "totalExpired": 8,
  "totalPending": 2,
  "totalAdminInterventions": 3,
  "acceptanceRate": 78.2,
  "declineRate": 15.4,
  "expiryRate": 5.1,
  "avgResponseTimeMinutes": 45.3,
  "avgAcceptanceTimeMinutes": 38.7,
  "avgDeclineTimeMinutes": 62.1,
  "slaComplianceRate": 92.3,
  "dateRange": {
    "start": "2026-01-01T00:00:00Z",
    "end": "2026-01-31T23:59:59Z"
  }
}
```

#### `GET /api/analytics/pm/performance`
Get individual PM performance metrics.

**Query Parameters:**
- `startDate` (optional)
- `endDate` (optional)
- `sortBy` (optional): `reliabilityScore` | `acceptanceRate` | `avgResponseTime`
- `order` (optional): `asc` | `desc` (default: `desc`)

**Response:**
```json
{
  "data": [
    {
      "pmId": "uuid",
      "pmName": "Jan Kowalski",
      "pmAvatar": "https://...",
      "totalOffersReceived": 45,
      "totalAccepted": 38,
      "totalDeclined": 5,
      "totalExpired": 2,
      "acceptanceRate": 84.4,
      "declineRate": 11.1,
      "expiryRate": 4.4,
      "avgResponseTimeMinutes": 38.5,
      "reliabilityScore": 94,
      "topDeclineReason": "PROJECT_CONFLICT",
      "topDeclineReasonCount": 3
    }
  ],
  "total": 15,
  "dateRange": {
    "start": "2026-01-01T00:00:00Z",
    "end": "2026-01-31T23:59:59Z"
  }
}
```

#### `GET /api/analytics/pm/decline-reasons`
Get decline reasons breakdown.

**Response:**
```json
{
  "data": [
    {
      "reason": "PROJECT_CONFLICT",
      "count": 8,
      "percentage": 40.0,
      "label": {
        "pl": "Konflikt projektów",
        "en": "Project conflict"
      }
    }
  ],
  "totalDeclines": 20
}
```

#### `GET /api/analytics/pm/trends`
Get historical trends.

**Query Parameters:**
- `days` (optional): Number of days (default: 30)

**Response:**
```json
{
  "data": [
    {
      "date": "2026-01-01",
      "offersSent": 6,
      "accepted": 5,
      "declined": 1,
      "expired": 0,
      "acceptanceRate": 83.3
    }
  ],
  "summary": {
    "totalOffersSent": 156,
    "avgAcceptanceRate": 78.2
  }
}
```

#### `GET /api/analytics/pm/predictions`
Get AI-powered predictions.

**Response:**
```json
{
  "prediction": {
    "predictedAcceptanceRate": 76.3,
    "confidence": 85,
    "trend": "STABLE",
    "recommendation": "Monitor closely...",
    "expectedOffers": 42,
    "expectedAcceptances": 32,
    "expectedDeclines": 10,
    "riskLevel": "MEDIUM"
  },
  "capacityForecast": [
    {
      "date": "2026-01-10",
      "estimatedOffers": 6,
      "availableCapacity": 15,
      "utilizationRate": 40.0,
      "warning": null
    }
  ],
  "anomalies": [
    {
      "date": "2026-01-05",
      "type": "DROP",
      "severity": "CRITICAL",
      "message": "Acceptance rate dropped to 45%..."
    }
  ],
  "pmPoolRecommendation": {
    "recommendedPMCount": 7,
    "reason": "Current capacity insufficient...",
    "expectedUtilization": 85.0,
    "adjustment": "INCREASE"
  }
}
```

#### `GET /api/analytics/pm/interventions`
Get orders requiring admin intervention.

**Response:**
```json
{
  "data": [
    {
      "orderId": "uuid",
      "orderNumber": "ORD-2026-001",
      "packageName": "Commercial Shoot",
      "clientName": "Brand X",
      "totalPrice": 15000,
      "currency": "PLN",
      "shootDate": "2026-02-15",
      "createdAt": "2026-01-05T10:00:00Z",
      "hoursWaiting": 36,
      "rejectionHistory": [
        {
          "talentId": "uuid",
          "talentName": "Jan Kowalski",
          "declinedAt": "2026-01-05T12:00:00Z",
          "declineReason": "TIME_UNAVAILABLE",
          "declineReasonText": "Zajęty innym projektem"
        }
      ]
    }
  ],
  "total": 3
}
```

### PM Assignment Endpoints

#### `POST /api/orders/:orderId/assign-pm-manual`
Manually assign PM to order (admin intervention).

**Request Body:**
```json
{
  "talentId": "uuid",
  "compensationAmount": 500,
  "compensationCurrency": "PLN",
  "note": "Manually assigned after 3x rejection"
}
```

**Response:**
```json
{
  "success": true,
  "order": {
    "id": "uuid",
    "productionManagerId": "uuid",
    "productionManagerAssignmentStatus": "ASSIGNED"
  }
}
```

### Email Report Endpoints

#### `GET /api/email-reports/config`
Get email report configuration.

**Response:**
```json
{
  "id": "uuid",
  "enabled": true,
  "frequency": "WEEKLY",
  "dayOfWeek": 1,
  "timeOfDay": "09:00",
  "includeKPIs": true,
  "includePMPerformance": true,
  "includeDeclineReasons": true,
  "includePredictions": true,
  "includeAnomalies": true,
  "recipients": [
    {
      "name": "Admin Team",
      "email": "admin@hitro.pl"
    }
  ],
  "lastSentAt": "2026-01-06T09:00:00Z",
  "nextSendAt": "2026-01-13T09:00:00Z"
}
```

#### `PUT /api/email-reports/config`
Update email report configuration.

**Request Body:**
```json
{
  "enabled": true,
  "frequency": "WEEKLY",
  "dayOfWeek": 1,
  "timeOfDay": "09:00",
  "includeKPIs": true,
  "includePMPerformance": true,
  "includeDeclineReasons": true,
  "includePredictions": true,
  "includeAnomalies": true,
  "recipients": [
    {
      "name": "Admin Team",
      "email": "admin@hitro.pl"
    }
  ]
}
```

**Response:**
```json
{
  "success": true,
  "config": { /* updated config */ }
}
```

#### `POST /api/email-reports/test`
Send test email report immediately.

**Request Body:**
```json
{
  "recipients": ["test@example.com"]
}
```

**Response:**
```json
{
  "success": true,
  "message": "Test email sent",
  "sentTo": ["test@example.com"]
}
```

### Alert Threshold Endpoints

#### `GET /api/alert-thresholds`
Get all alert threshold configurations.

**Response:**
```json
{
  "data": [
    {
      "id": "uuid",
      "metric": "ACCEPTANCE_RATE",
      "condition": "BELOW",
      "threshold": 70.0,
      "enabled": true,
      "notifyEmail": true,
      "notifySlack": false,
      "recipients": ["admin@hitro.pl"],
      "lastTriggeredAt": "2026-01-05T14:30:00Z"
    }
  ]
}
```

#### `PUT /api/alert-thresholds/:id`
Update alert threshold.

**Request Body:**
```json
{
  "metric": "ACCEPTANCE_RATE",
  "condition": "BELOW",
  "threshold": 70.0,
  "enabled": true,
  "notifyEmail": true,
  "notifySlack": true,
  "recipients": ["admin@hitro.pl", "ops@hitro.pl"]
}
```

#### `POST /api/alert-thresholds/:id/test`
Send test alert notification.

**Response:**
```json
{
  "success": true,
  "message": "Test alert sent",
  "emailSent": true,
  "slackSent": false
}
```

---

## 3. Cron Jobs

### Job: `pm-analytics-email-report`
**Schedule:** Based on config (daily/weekly/monthly at specified time)

**Pseudocode:**
```javascript
async function sendScheduledEmailReports() {
  // 1. Get all active email report configs
  const configs = await db.emailReportConfigs.findAll({
    where: { enabled: true }
  });

  // 2. For each config, check if it's time to send
  for (const config of configs) {
    const now = new Date();
    
    if (shouldSendNow(config, now)) {
      // 3. Generate report data
      const kpis = await calculateKPIs();
      const pmPerformance = await calculatePMPerformance();
      const declineReasons = await calculateDeclineReasons();
      const predictions = await calculatePredictions();
      const anomalies = await detectAnomalies();
      
      // 4. Build email HTML
      const emailHTML = await buildEmailReport({
        config,
        kpis,
        pmPerformance,
        declineReasons,
        predictions,
        anomalies
      });
      
      // 5. Send email to all recipients
      for (const recipient of config.recipients) {
        await emailService.send({
          to: recipient.email,
          subject: `Hitro PM Analytics - ${config.frequency} Report`,
          html: emailHTML
        });
      }
      
      // 6. Update last sent timestamp
      await db.emailReportConfigs.update(config.id, {
        lastSentAt: now,
        nextSendAt: calculateNextSendTime(config, now)
      });
    }
  }
}

function shouldSendNow(config, now) {
  if (!config.nextSendAt) return true;
  return now >= new Date(config.nextSendAt);
}
```

**Frequency:** Every 1 minute (check if any reports should be sent)

---

### Job: `pm-analytics-threshold-monitor`
**Schedule:** Every 30 seconds

**Pseudocode:**
```javascript
async function monitorThresholds() {
  // 1. Get all active thresholds
  const thresholds = await db.alertThresholds.findAll({
    where: { enabled: true }
  });

  // 2. Calculate current metrics
  const currentMetrics = await calculateCurrentMetrics();

  // 3. Check each threshold
  for (const threshold of thresholds) {
    const currentValue = currentMetrics[threshold.metric];
    const isBreached = checkThresholdBreached(threshold, currentValue);

    if (isBreached) {
      // Check cooldown (avoid spam)
      const canTrigger = await canTriggerAlert(threshold);
      
      if (canTrigger) {
        // 4. Send notifications
        if (threshold.notifyEmail) {
          await sendEmailAlert(threshold, currentValue);
        }
        
        if (threshold.notifySlack) {
          await sendSlackAlert(threshold, currentValue);
        }
        
        // 5. Log alert
        await db.alertHistory.create({
          thresholdId: threshold.id,
          metric: threshold.metric,
          thresholdValue: threshold.threshold,
          actualValue: currentValue,
          notificationSentEmail: threshold.notifyEmail,
          notificationSentSlack: threshold.notifySlack
        });
        
        // 6. Update last triggered
        await db.alertThresholds.update(threshold.id, {
          lastTriggeredAt: new Date()
        });
      }
    }
  }
}

function checkThresholdBreached(threshold, currentValue) {
  if (threshold.condition === 'BELOW') {
    return currentValue < threshold.threshold;
  } else {
    return currentValue > threshold.threshold;
  }
}

async function canTriggerAlert(threshold) {
  if (!threshold.lastTriggeredAt) return true;
  
  const cooldownMs = threshold.triggerCooldownMinutes * 60 * 1000;
  const timeSinceLastTrigger = Date.now() - new Date(threshold.lastTriggeredAt).getTime();
  
  return timeSinceLastTrigger >= cooldownMs;
}
```

---

### Job: `pm-analytics-daily-snapshot`
**Schedule:** Daily at 00:05 (after midnight)

**Purpose:** Store daily aggregated metrics for historical analysis.

**Pseudocode:**
```javascript
async function createDailySnapshot() {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  const endOfYesterday = new Date(yesterday);
  endOfYesterday.setHours(23, 59, 59, 999);

  // Calculate metrics for yesterday
  const snapshot = await calculateKPIs(yesterday, endOfYesterday);

  // Store in analytics_daily_snapshots table
  await db.analyticsDailySnapshots.create({
    date: yesterday,
    totalOffersSent: snapshot.totalOffersSent,
    totalAccepted: snapshot.totalAccepted,
    totalDeclined: snapshot.totalDeclined,
    totalExpired: snapshot.totalExpired,
    acceptanceRate: snapshot.acceptanceRate,
    declineRate: snapshot.declineRate,
    avgResponseTimeMinutes: snapshot.avgResponseTimeMinutes
  });
}
```

---

## 4. Email Service

### Email Templates

#### Template: `pm-analytics-weekly-report`

**HTML Structure:**
```html
<!DOCTYPE html>
<html>
<head>
  <style>
    /* Inline CSS for email compatibility */
    .container { max-width: 600px; margin: 0 auto; font-family: Arial, sans-serif; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
    .kpi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; padding: 20px; }
    .kpi-card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; }
    .kpi-value { font-size: 32px; font-weight: bold; color: #111827; }
    .kpi-label { font-size: 14px; color: #6b7280; margin-top: 5px; }
    .trend-up { color: #10b981; }
    .trend-down { color: #ef4444; }
  </style>
</head>
<body>
  <div class="container">
    <!-- Header -->
    <div class="header">
      <h1>Hitro PM Analytics</h1>
      <p>Weekly Report - {{week}}</p>
    </div>

    <!-- KPIs -->
    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-value">{{acceptanceRate}}%</div>
        <div class="kpi-label">Acceptance Rate</div>
        <div class="{{trendClass}}">{{trendChange}}</div>
      </div>
      
      <div class="kpi-card">
        <div class="kpi-value">{{totalOffers}}</div>
        <div class="kpi-label">Total Offers</div>
      </div>
      
      <!-- More KPIs... -->
    </div>

    <!-- Top Performers -->
    <div style="padding: 20px;">
      <h2>Top Performers</h2>
      <table style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="background: #f3f4f6;">
            <th style="padding: 10px; text-align: left;">Rank</th>
            <th style="padding: 10px; text-align: left;">Name</th>
            <th style="padding: 10px; text-align: right;">Score</th>
          </tr>
        </thead>
        <tbody>
          {{#each topPMs}}
          <tr style="border-bottom: 1px solid #e5e7eb;">
            <td style="padding: 10px;">{{rank}}</td>
            <td style="padding: 10px;">{{name}}</td>
            <td style="padding: 10px; text-align: right; font-weight: bold;">{{score}}</td>
          </tr>
          {{/each}}
        </tbody>
      </table>
    </div>

    <!-- Predictions -->
    <div style="padding: 20px; background: #fef3c7; border: 2px solid #f59e0b; border-radius: 8px; margin: 20px;">
      <h3>7-Day Forecast</h3>
      <p><strong>Predicted Acceptance Rate:</strong> {{predictedRate}}% (Confidence: {{confidence}}%)</p>
      <p><strong>Risk Level:</strong> <span style="color: {{riskColor}};">{{riskLevel}}</span></p>
      <p><strong>Recommendation:</strong> {{recommendation}}</p>
    </div>

    <!-- Footer -->
    <div style="padding: 20px; text-align: center; color: #6b7280; font-size: 12px;">
      <p>Generated by Hitro PM Analytics Dashboard</p>
      <p>{{timestamp}}</p>
    </div>
  </div>
</body>
</html>
```

### Email Service Integration (SendGrid)

```javascript
const sgMail = require('@sendgrid/mail');
sgMail.setApiKey(process.env.SENDGRID_API_KEY);

async function sendPMAnalyticsReport(config, reportData) {
  const emailHTML = await renderTemplate('pm-analytics-weekly-report', reportData);

  const msg = {
    to: config.recipients.map(r => r.email),
    from: {
      email: 'analytics@hitro.pl',
      name: 'Hitro PM Analytics'
    },
    subject: `Hitro PM Analytics - ${config.frequency} Report`,
    html: emailHTML,
    attachments: [
      {
        content: generateCSVAttachment(reportData),
        filename: `pm-analytics-${Date.now()}.csv`,
        type: 'text/csv',
        disposition: 'attachment'
      }
    ]
  };

  await sgMail.send(msg);
}
```

---

## 5. Slack Integration

### Slack Webhook Setup

**Environment Variable:**
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
```

### Send Alert to Slack

```javascript
async function sendSlackAlert(threshold, currentValue) {
  const webhookUrl = process.env.SLACK_WEBHOOK_URL;

  const message = {
    blocks: [
      {
        type: 'header',
        text: {
          type: 'plain_text',
          text: '🚨 PM Analytics Alert',
          emoji: true
        }
      },
      {
        type: 'section',
        fields: [
          {
            type: 'mrkdwn',
            text: `*Metric:*\n${threshold.metric}`
          },
          {
            type: 'mrkdwn',
            text: `*Threshold:*\n${threshold.condition} ${threshold.threshold}%`
          },
          {
            type: 'mrkdwn',
            text: `*Current Value:*\n${currentValue.toFixed(1)}%`
          },
          {
            type: 'mrkdwn',
            text: `*Severity:*\nCRITICAL`
          }
        ]
      },
      {
        type: 'section',
        text: {
          type: 'mrkdwn',
          text: `*Recommendation:*\n${getRecommendation(threshold, currentValue)}`
        }
      },
      {
        type: 'actions',
        elements: [
          {
            type: 'button',
            text: {
              type: 'plain_text',
              text: 'View Dashboard'
            },
            url: 'https://app.hitro.pl/admin/pm-analytics'
          }
        ]
      }
    ]
  };

  await axios.post(webhookUrl, message);
}
```

---

## 6. Webhooks

### Webhook: PM Decision Made

**Endpoint:** Client provides webhook URL in settings

**Trigger:** When PM accepts/declines/timeout on offer

**Payload:**
```json
{
  "event": "pm_decision_made",
  "timestamp": "2026-01-06T14:30:00Z",
  "data": {
    "orderId": "uuid",
    "orderNumber": "ORD-2026-001",
    "talentId": "uuid",
    "talentName": "Jan Kowalski",
    "decision": "ACCEPTED",
    "decidedAt": "2026-01-06T14:30:00Z",
    "responseTimeMinutes": 45,
    "declineReason": null,
    "compensationAmount": 500,
    "compensationCurrency": "PLN"
  }
}
```

### Webhook: Admin Intervention Required

**Trigger:** When order reaches 3x rejection

**Payload:**
```json
{
  "event": "admin_intervention_required",
  "timestamp": "2026-01-06T15:00:00Z",
  "data": {
    "orderId": "uuid",
    "orderNumber": "ORD-2026-001",
    "packageName": "Commercial Shoot",
    "clientName": "Brand X",
    "rejectionCount": 3,
    "rejectionHistory": [
      {
        "talentId": "uuid",
        "talentName": "Jan Kowalski",
        "declinedAt": "2026-01-06T10:00:00Z",
        "declineReason": "PROJECT_CONFLICT"
      }
    ]
  }
}
```

---

## 7. Authentication & Authorization

### JWT Authentication

**Required Headers:**
```
Authorization: Bearer <JWT_TOKEN>
```

**JWT Payload:**
```json
{
  "userId": "uuid",
  "email": "admin@hitro.pl",
  "role": "ADMIN",
  "permissions": ["analytics:read", "analytics:write"],
  "iat": 1704542400,
  "exp": 1704628800
}
```

### Permission Levels

| Endpoint | Required Permission |
|----------|---------------------|
| `GET /api/analytics/*` | `analytics:read` |
| `POST /api/email-reports/config` | `analytics:write` |
| `POST /api/alert-thresholds` | `analytics:write` |
| `POST /api/orders/:id/assign-pm-manual` | `orders:manage` |

---

## 8. Rate Limiting

**Limits:**
- Analytics endpoints: 100 requests/minute per user
- Email test: 5 requests/hour per user
- Alert test: 10 requests/hour per user

**Response when rate limited:**
```json
{
  "error": "Rate limit exceeded",
  "retryAfter": 60,
  "limit": 100,
  "remaining": 0
}
```

**HTTP Status:** `429 Too Many Requests`

---

## 9. Error Handling

### Standard Error Response

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid date range",
    "details": {
      "field": "startDate",
      "issue": "Start date must be before end date"
    },
    "timestamp": "2026-01-06T14:30:00Z",
    "requestId": "uuid"
  }
}
```

### Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `VALIDATION_ERROR` | 400 | Invalid request parameters |
| `UNAUTHORIZED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict (e.g., duplicate) |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |

---

## 10. Testing

### Unit Tests

```javascript
describe('PM Analytics Service', () => {
  describe('calculateKPIs', () => {
    it('should calculate acceptance rate correctly', async () => {
      const events = [
        { decision: 'ACCEPTED' },
        { decision: 'ACCEPTED' },
        { decision: 'REJECTED' }
      ];
      
      const kpis = await calculateKPIs(events);
      
      expect(kpis.acceptanceRate).toBe(66.67);
      expect(kpis.totalAccepted).toBe(2);
      expect(kpis.totalDeclined).toBe(1);
    });
  });

  describe('predictAcceptanceRate', () => {
    it('should predict acceptance rate with confidence', async () => {
      const trends = generateMockTrends(30);
      
      const prediction = await predictAcceptanceRate(trends);
      
      expect(prediction.predictedAcceptanceRate).toBeGreaterThan(0);
      expect(prediction.confidence).toBeLessThanOrEqual(100);
      expect(['IMPROVING', 'STABLE', 'DECLINING']).toContain(prediction.trend);
    });
  });
});
```

### Integration Tests

```javascript
describe('Analytics API Endpoints', () => {
  describe('GET /api/analytics/pm/kpis', () => {
    it('should return KPIs for date range', async () => {
      const response = await request(app)
        .get('/api/analytics/pm/kpis')
        .query({
          startDate: '2026-01-01',
          endDate: '2026-01-31'
        })
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('acceptanceRate');
      expect(response.body).toHaveProperty('totalOffersSent');
    });

    it('should return 401 without auth token', async () => {
      const response = await request(app)
        .get('/api/analytics/pm/kpis');

      expect(response.status).toBe(401);
    });
  });
});
```

### Load Tests (Artillery)

```yaml
config:
  target: "https://api.hitro.pl"
  phases:
    - duration: 60
      arrivalRate: 10
      name: "Warm up"
    - duration: 300
      arrivalRate: 50
      name: "Sustained load"
  
scenarios:
  - name: "Get PM KPIs"
    flow:
      - get:
          url: "/api/analytics/pm/kpis"
          headers:
            Authorization: "Bearer {{authToken}}"
```

---

## 11. Deployment Checklist

### Environment Variables

```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/hitro

# Email
SENDGRID_API_KEY=SG.xxxxx
EMAIL_FROM=analytics@hitro.pl

# Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/xxx

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRY=24h

# Analytics
ANALYTICS_CACHE_TTL=300 # 5 minutes
ANALYTICS_MAX_DATE_RANGE_DAYS=365

# Cron
ENABLE_CRON_JOBS=true
```

### Database Migrations

```bash
# Run migrations
npm run migrate:up

# Rollback
npm run migrate:down

# Seed data (dev only)
npm run seed
```

### Cron Job Setup (PM2)

```json
{
  "apps": [
    {
      "name": "hitro-api",
      "script": "dist/server.js",
      "instances": 4,
      "exec_mode": "cluster"
    },
    {
      "name": "pm-analytics-email-report",
      "script": "dist/cron/email-report.js",
      "cron_restart": "0 * * * *",
      "autorestart": false
    },
    {
      "name": "pm-analytics-threshold-monitor",
      "script": "dist/cron/threshold-monitor.js",
      "cron_restart": "*/1 * * * *",
      "autorestart": false
    }
  ]
}
```

### Health Check Endpoint

```javascript
// GET /health
app.get('/health', async (req, res) => {
  try {
    // Check database
    await db.raw('SELECT 1');
    
    // Check cron job status
    const lastEmailReport = await getLastCronRun('email-report');
    const lastThresholdCheck = await getLastCronRun('threshold-monitor');
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'up',
        cron: {
          emailReport: lastEmailReport,
          thresholdMonitor: lastThresholdCheck
        }
      }
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      error: error.message
    });
  }
});
```

---

## 12. Monitoring & Observability

### Metrics to Track

- **API Response Time:** p50, p95, p99 for each endpoint
- **Database Query Time:** Slow queries (>1s)
- **Cron Job Success Rate:** % successful runs
- **Email Delivery Rate:** % emails successfully delivered
- **Alert Trigger Count:** Number of alerts triggered per hour
- **Cache Hit Rate:** % cache hits vs misses

### Logging

**Log Levels:**
- `ERROR`: Failed operations, exceptions
- `WARN`: Slow queries, rate limits hit
- `INFO`: Cron job runs, email sent
- `DEBUG`: Detailed request/response data

**Example Log:**
```json
{
  "level": "INFO",
  "timestamp": "2026-01-06T14:30:00Z",
  "service": "pm-analytics",
  "event": "email_report_sent",
  "data": {
    "configId": "uuid",
    "frequency": "WEEKLY",
    "recipientCount": 3,
    "duration": 1234
  }
}
```

---

## Summary

This backend integration guide provides:
✅ Complete database schema (4 tables)
✅ 15+ REST API endpoints
✅ 3 cron jobs for automation
✅ Email service integration (SendGrid)
✅ Slack webhook integration
✅ 2 webhook events for external systems
✅ JWT authentication & permissions
✅ Rate limiting & error handling
✅ Testing strategy (unit, integration, load)
✅ Deployment checklist

**Next Steps:**
1. Review and approve schema
2. Implement API endpoints (start with GET /kpis)
3. Set up cron jobs
4. Configure SendGrid/Slack
5. Write tests
6. Deploy to staging
7. Load test
8. Deploy to production

**Estimated Implementation Time:**
- Backend APIs: 2-3 weeks
- Cron jobs: 1 week
- Email/Slack integration: 1 week
- Testing: 1 week
- **Total: 5-6 weeks**
