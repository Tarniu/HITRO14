# 📡 API DOCUMENTATION - HITRO Platform

**Version:** 1.0.0  
**Base URL:** `https://hitro.app/api`  
**Authentication:** Bearer Token (JWT)  
**Last Updated:** January 7, 2026  

---

## 🎯 TABLE OF CONTENTS

1. [Authentication](#authentication)
2. [Expenses API](#expenses-api)
3. [Orders API](#orders-api)
4. [Surcharges API](#surcharges-api)
5. [Predictive API (Phase 3)](#predictive-api)
6. [Users API](#users-api)
7. [Webhooks](#webhooks)
8. [Rate Limiting](#rate-limiting)
9. [Error Codes](#error-codes)
10. [SDKs](#sdks)

---

## 🔐 AUTHENTICATION

### **Get Access Token**

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "your_password"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600,
  "token_type": "Bearer",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "role": "TALENT"
  }
}
```

### **Refresh Token**

```http
POST /auth/refresh
Content-Type: application/json

{
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### **Using Access Token**

Include in all requests:

```http
GET /api/expenses
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 💰 EXPENSES API

### **List Expenses**

```http
GET /api/expenses
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Description | Default |
|-----------|------|-------------|---------|
| `status` | string | Filter by status: `PENDING`, `APPROVED`, `REJECTED` | all |
| `category` | string | Filter by category | all |
| `user_id` | string | Filter by user (admin only) | current user |
| `order_id` | string | Filter by order | all |
| `from_date` | string | Start date (ISO 8601) | - |
| `to_date` | string | End date (ISO 8601) | - |
| `limit` | number | Results per page | 50 |
| `offset` | number | Pagination offset | 0 |
| `sort` | string | Sort field: `submitted_at`, `amount` | `submitted_at` |
| `order` | string | Sort order: `asc`, `desc` | `desc` |

**Example:**
```http
GET /api/expenses?status=PENDING&limit=20&sort=amount&order=desc
```

**Response:**
```json
{
  "data": [
    {
      "id": "exp-123",
      "user_id": "user-456",
      "order_id": "order-789",
      "amount": 125.50,
      "currency": "PLN",
      "category": "TRAVEL_MILEAGE",
      "description": "Taxi to shoot location",
      "receipt_url": "https://storage.supabase.co/receipts/...",
      "status": "PENDING",
      "submitted_at": "2026-01-07T10:15:00Z",
      "approved_at": null,
      "approved_by": null,
      "rejection_reason": null,
      "metadata": {
        "vendor": "Uber Poland",
        "vat_rate": 0.23,
        "vat_amount": 28.87
      }
    }
  ],
  "pagination": {
    "total": 150,
    "limit": 20,
    "offset": 0,
    "has_more": true
  }
}
```

### **Get Expense by ID**

```http
GET /api/expenses/{expense_id}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "exp-123",
  "user_id": "user-456",
  "user": {
    "id": "user-456",
    "name": "Jan Kowalski",
    "email": "jan@example.com"
  },
  "order_id": "order-789",
  "order": {
    "id": "order-789",
    "name": "Corporate Video",
    "client_name": "ABC Corp"
  },
  "amount": 125.50,
  "currency": "PLN",
  "category": "TRAVEL_MILEAGE",
  "description": "Taxi to shoot location",
  "receipt_url": "https://...",
  "status": "APPROVED",
  "submitted_at": "2026-01-07T10:15:00Z",
  "approved_at": "2026-01-07T14:30:00Z",
  "approved_by": "pm-123",
  "ai_suggestion": {
    "suggested_action": "APPROVE",
    "confidence": 85,
    "risk_score": 25
  },
  "anomaly": null
}
```

### **Create Expense**

```http
POST /api/expenses
Authorization: Bearer {token}
Content-Type: application/json

{
  "order_id": "order-789",
  "amount": 125.50,
  "currency": "PLN",
  "category": "TRAVEL_MILEAGE",
  "description": "Taxi to shoot location",
  "receipt_url": "https://...",
  "date": "2026-01-07",
  "metadata": {
    "vendor": "Uber Poland",
    "vat_rate": 0.23
  }
}
```

**Validation:**
- `amount`: Required, positive number
- `category`: Required, valid enum
- `receipt_url`: Required if amount > 100
- `date`: Required, not in future, not older than 90 days

**Response:**
```json
{
  "id": "exp-124",
  "status": "PENDING",
  "submitted_at": "2026-01-07T10:15:00Z",
  "message": "Expense submitted successfully"
}
```

### **Update Expense**

```http
PATCH /api/expenses/{expense_id}
Authorization: Bearer {token}
Content-Type: application/json

{
  "description": "Updated description",
  "amount": 130.00
}
```

**Note:** Can only update if status is `PENDING`

### **Delete Expense**

```http
DELETE /api/expenses/{expense_id}
Authorization: Bearer {token}
```

**Note:** Soft delete (sets `deleted_at` timestamp)

### **Approve Expense** (PM only)

```http
POST /api/expenses/{expense_id}/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "notes": "Approved - normal commute expense"
}
```

**Response:**
```json
{
  "id": "exp-123",
  "status": "APPROVED",
  "approved_at": "2026-01-07T14:30:00Z",
  "approved_by": "pm-123"
}
```

### **Reject Expense** (PM only)

```http
POST /api/expenses/{expense_id}/reject
Authorization: Bearer {token}
Content-Type: application/json

{
  "reason": "Missing receipt",
  "notes": "Please resubmit with proper documentation"
}
```

### **Bulk Approve** (PM only) - Phase 2

```http
POST /api/expenses/bulk/approve
Authorization: Bearer {token}
Content-Type: application/json

{
  "expense_ids": ["exp-123", "exp-124", "exp-125"],
  "notes": "Batch approval - all valid"
}
```

**Response:**
```json
{
  "success": ["exp-123", "exp-124", "exp-125"],
  "failed": [],
  "total": 3,
  "success_count": 3,
  "failed_count": 0
}
```

### **Upload Receipt**

```http
POST /api/expenses/{expense_id}/receipt
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: [binary data]
```

**Constraints:**
- Max file size: 10MB
- Allowed types: image/*, application/pdf
- Filename: auto-generated UUID

**Response:**
```json
{
  "receipt_url": "https://storage.supabase.co/receipts/user-456/receipt-uuid.jpg",
  "file_size": 2048576,
  "content_type": "image/jpeg"
}
```

---

## 📋 ORDERS API

### **List Orders**

```http
GET /api/orders
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `status` | string | Filter by status |
| `client_id` | string | Filter by client |
| `pm_id` | string | Filter by PM |
| `from_date` | string | Shoot date from |
| `to_date` | string | Shoot date to |

**Response:**
```json
{
  "data": [
    {
      "id": "order-789",
      "name": "Corporate Video",
      "client_id": "client-123",
      "client_name": "ABC Corp",
      "pm_id": "pm-456",
      "pm_name": "Anna Nowak",
      "status": "IN_PROGRESS",
      "shoot_date": "2026-01-15",
      "budget": 30000,
      "spent": 12500,
      "remaining": 17500,
      "surcharges_total": 2400,
      "created_at": "2026-01-01T10:00:00Z"
    }
  ]
}
```

### **Get Order Financials**

```http
GET /api/orders/{order_id}/financials
Authorization: Bearer {token}
```

**Response:**
```json
{
  "order_id": "order-789",
  "budget": 30000,
  "spent": 12500,
  "remaining": 17500,
  "breakdown": {
    "base_cost": 10000,
    "surcharges": 2400,
    "expenses": 100,
    "change_orders": 0
  },
  "surcharges": [
    {
      "type": "WEEKEND",
      "rate": 0.5,
      "amount": 1500,
      "reason": "Saturday shoot"
    },
    {
      "type": "NIGHT",
      "rate": 0.25,
      "amount": 900,
      "reason": "Night shoot (10pm-2am)"
    }
  ],
  "expenses": {
    "pending": 850,
    "approved": 12500,
    "rejected": 120
  }
}
```

---

## 📊 SURCHARGES API

### **Calculate Surcharges**

```http
POST /api/surcharges/calculate
Authorization: Bearer {token}
Content-Type: application/json

{
  "base_rate": 10000,
  "shoot_date": "2026-01-11",
  "start_time": "08:00",
  "end_time": "18:00",
  "rush_days": 5,
  "custom_surcharges": [
    {
      "type": "SPECIAL_EQUIPMENT",
      "rate": 0.15,
      "reason": "Drone filming"
    }
  ]
}
```

**Response:**
```json
{
  "base_rate": 10000,
  "surcharges": [
    {
      "type": "WEEKEND",
      "rate": 0.5,
      "amount": 5000,
      "reason": "Saturday shoot",
      "auto_applied": true
    },
    {
      "type": "RUSH",
      "rate": 0.3,
      "amount": 3000,
      "reason": "Less than 7 days notice",
      "auto_applied": true
    },
    {
      "type": "SPECIAL_EQUIPMENT",
      "rate": 0.15,
      "amount": 1500,
      "reason": "Drone filming",
      "auto_applied": false
    }
  ],
  "total_surcharge": 9500,
  "total_cost": 19500,
  "surcharge_percentage": 95,
  "capped": false,
  "cap_percentage": 200
}
```

### **Get Holiday Calendar**

```http
GET /api/surcharges/holidays
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| `year` | number | Year (default: current) |
| `country` | string | Country code (default: PL) |

**Response:**
```json
{
  "year": 2026,
  "country": "PL",
  "holidays": [
    {
      "date": "2026-01-01",
      "name": "New Year's Day",
      "type": "NATIONAL",
      "surcharge_rate": 1.0
    },
    {
      "date": "2026-04-05",
      "name": "Easter Sunday",
      "type": "NATIONAL",
      "surcharge_rate": 1.0
    },
    {
      "date": "2026-12-25",
      "name": "Christmas Day",
      "type": "NATIONAL",
      "surcharge_rate": 1.0
    }
  ]
}
```

---

## 🤖 PREDICTIVE API (PHASE 3)

### **Generate Expense Forecast**

```http
POST /api/predictive/forecast
Authorization: Bearer {token}
Content-Type: application/json

{
  "scope": "GLOBAL",
  "scope_id": null,
  "period": "MONTH"
}
```

**Scopes:**
- `GLOBAL`: All expenses
- `CLIENT`: Specific client
- `ORDER`: Specific order
- `TALENT`: Specific talent
- `CATEGORY`: Specific category

**Response:**
```json
{
  "id": "forecast-123",
  "scope": "GLOBAL",
  "forecast_period": "MONTH",
  "start_date": "2026-01-07",
  "end_date": "2026-02-07",
  "predicted_amount": 45000,
  "confidence_interval": {
    "lower": 36000,
    "upper": 54000
  },
  "confidence": 85,
  "by_category": [
    {
      "category": "TRAVEL_MILEAGE",
      "predicted_amount": 18000,
      "percent_of_total": 40,
      "trend": "INCREASING",
      "confidence": 82
    }
  ],
  "comparison": {
    "last_period": 39000,
    "percent_change": 15.4,
    "average_period": 42000
  },
  "drivers": [
    {
      "factor": "Seasonal increase",
      "impact": 0.3,
      "description": "Holiday season increases travel costs"
    }
  ],
  "model_version": "1.0.0",
  "algorithm": "ENSEMBLE",
  "training_data_points": 500,
  "generated_at": "2026-01-07T10:00:00Z"
}
```

### **Detect Anomalies**

```http
POST /api/predictive/anomalies/detect
Authorization: Bearer {token}
Content-Type: application/json

{
  "expense_id": "exp-123"
}
```

**Response:**
```json
{
  "expense_id": "exp-123",
  "anomaly_detected": true,
  "anomaly": {
    "id": "anomaly-456",
    "type": "AMOUNT_SPIKE",
    "severity": "CRITICAL",
    "score": 95,
    "reason": "Amount $2,500 is significantly higher than average ($450)",
    "details": {
      "expected_value": 450,
      "actual_value": 2500,
      "deviation": 13.7,
      "percentile": 99.5
    },
    "recommendation": "REJECT",
    "flagged_for_review": true
  }
}
```

### **Get Approval Suggestion**

```http
POST /api/predictive/approval-suggestion
Authorization: Bearer {token}
Content-Type: application/json

{
  "expense_id": "exp-123"
}
```

**Response:**
```json
{
  "expense_id": "exp-123",
  "suggested_action": "APPROVE",
  "confidence": 85,
  "reasoning": [
    {
      "factor": "Historical approval rate",
      "weight": 0.4,
      "description": "84% of similar expenses approved"
    }
  ],
  "historical_decisions": {
    "total_similar": 50,
    "approved_count": 42,
    "rejected_count": 8,
    "approval_rate": 0.84
  },
  "risk_score": 25,
  "risk_factors": [],
  "estimated_time_saved": 180,
  "generated_at": "2026-01-07T10:00:00Z"
}
```

### **OCR Receipt Scan** (Phase 3 Module 3)

```http
POST /api/predictive/receipt/scan
Authorization: Bearer {token}
Content-Type: multipart/form-data

image: [binary image data]
language: "pl"
```

**Response:**
```json
{
  "success": true,
  "extraction": {
    "amount": {
      "value": 125.50,
      "currency": "PLN",
      "confidence": 0.98
    },
    "date": {
      "value": "2026-01-07",
      "confidence": 0.95
    },
    "vendor": {
      "value": "Uber Poland",
      "confidence": 0.99
    },
    "vat": {
      "rate": 0.23,
      "amount": 28.87,
      "confidence": 0.97
    },
    "category": {
      "value": "TRAVEL_MILEAGE",
      "confidence": 0.92
    }
  },
  "duplicate_check": {
    "is_duplicate": true,
    "similar_expense_id": "exp-456",
    "similarity": 0.95
  },
  "processing_time_ms": 2850
}
```

### **Budget Health Score** (Phase 3 Module 6)

```http
GET /api/predictive/budget/health?order_id=order-789
Authorization: Bearer {token}
```

**Response:**
```json
{
  "order_id": "order-789",
  "health_score": 72,
  "status": "GOOD",
  "trend": "UP",
  "change_from_last_week": 5,
  "factors": {
    "spending_rate": {
      "score": 85,
      "status": "GOOD",
      "description": "Spending at healthy pace"
    },
    "budget_remaining": {
      "score": 80,
      "status": "GOOD",
      "description": "40% budget left, 50% time left"
    },
    "forecast": {
      "score": 60,
      "status": "WARNING",
      "description": "Predicted to exceed by 10%"
    },
    "compliance": {
      "score": 95,
      "status": "EXCELLENT",
      "description": "All docs submitted on time"
    }
  },
  "recommendations": [
    {
      "action": "Reduce equipment rentals by 15%",
      "estimated_impact": 5,
      "priority": 1
    }
  ],
  "generated_at": "2026-01-07T10:00:00Z"
}
```

---

## 👥 USERS API

### **Get Current User**

```http
GET /api/users/me
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "user-123",
  "email": "user@example.com",
  "name": "Jan Kowalski",
  "role": "TALENT",
  "phone": "+48123456789",
  "avatar_url": "https://...",
  "preferences": {
    "language": "pl",
    "currency": "PLN",
    "notifications": {
      "email": true,
      "push": false,
      "sms": false
    }
  },
  "created_at": "2025-12-01T10:00:00Z"
}
```

### **Update User Profile**

```http
PATCH /api/users/me
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Jan Kowalski",
  "phone": "+48987654321",
  "preferences": {
    "language": "en",
    "currency": "EUR"
  }
}
```

---

## 🔔 WEBHOOKS

### **Configure Webhook**

```http
POST /api/webhooks
Authorization: Bearer {token}
Content-Type: application/json

{
  "url": "https://your-app.com/webhooks/hitro",
  "events": [
    "expense.created",
    "expense.approved",
    "expense.rejected",
    "order.created",
    "anomaly.detected"
  ],
  "secret": "your_webhook_secret"
}
```

### **Webhook Events**

**expense.created**
```json
{
  "event": "expense.created",
  "timestamp": "2026-01-07T10:15:00Z",
  "data": {
    "expense_id": "exp-123",
    "user_id": "user-456",
    "amount": 125.50,
    "status": "PENDING"
  }
}
```

**expense.approved**
```json
{
  "event": "expense.approved",
  "timestamp": "2026-01-07T14:30:00Z",
  "data": {
    "expense_id": "exp-123",
    "approved_by": "pm-123",
    "amount": 125.50
  }
}
```

**anomaly.detected** (Phase 3)
```json
{
  "event": "anomaly.detected",
  "timestamp": "2026-01-07T10:16:00Z",
  "data": {
    "expense_id": "exp-124",
    "anomaly_id": "anomaly-456",
    "severity": "CRITICAL",
    "score": 95,
    "type": "AMOUNT_SPIKE"
  }
}
```

### **Verify Webhook Signature**

```javascript
const crypto = require('crypto');

function verifyWebhook(payload, signature, secret) {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(JSON.stringify(payload))
    .digest('hex');
  
  return signature === expectedSignature;
}
```

---

## 🚦 RATE LIMITING

**Limits:**
- **Authenticated:** 1000 requests/hour
- **Unauthenticated:** 100 requests/hour
- **Webhooks:** 10 requests/second

**Headers:**
```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 998
X-RateLimit-Reset: 1641556800
```

**Rate Limit Exceeded:**
```http
HTTP/1.1 429 Too Many Requests
Retry-After: 3600

{
  "error": "rate_limit_exceeded",
  "message": "Too many requests. Please try again in 1 hour.",
  "retry_after": 3600
}
```

---

## ❌ ERROR CODES

**Standard Error Response:**
```json
{
  "error": "validation_error",
  "message": "Amount must be a positive number",
  "details": {
    "field": "amount",
    "value": -100,
    "constraint": "positive"
  },
  "request_id": "req-123456",
  "timestamp": "2026-01-07T10:00:00Z"
}
```

**HTTP Status Codes:**
| Code | Error | Description |
|------|-------|-------------|
| 200 | OK | Success |
| 201 | Created | Resource created |
| 400 | Bad Request | Invalid input |
| 401 | Unauthorized | Missing/invalid token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 409 | Conflict | Duplicate resource |
| 422 | Unprocessable Entity | Validation failed |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | Maintenance mode |

**Error Types:**
- `authentication_error` - Invalid credentials
- `authorization_error` - Insufficient permissions
- `validation_error` - Input validation failed
- `not_found_error` - Resource not found
- `duplicate_error` - Resource already exists
- `rate_limit_error` - Too many requests
- `server_error` - Internal server error

---

## 📚 SDKs

### **JavaScript/TypeScript**

```bash
npm install @hitro/sdk
```

```typescript
import { Hitro } from '@hitro/sdk';

const hitro = new Hitro({
  apiKey: 'your_api_key',
  environment: 'production',
});

// List expenses
const expenses = await hitro.expenses.list({
  status: 'PENDING',
  limit: 20,
});

// Create expense
const expense = await hitro.expenses.create({
  amount: 125.50,
  category: 'TRAVEL_MILEAGE',
  description: 'Taxi to shoot',
});

// Get AI suggestion (Phase 3)
const suggestion = await hitro.predictive.approvalSuggestion({
  expenseId: 'exp-123',
});

console.log(suggestion.suggestedAction); // "APPROVE"
console.log(suggestion.confidence); // 85
```

### **Python**

```bash
pip install hitro-sdk
```

```python
from hitro import Hitro

hitro = Hitro(api_key='your_api_key')

# List expenses
expenses = hitro.expenses.list(status='PENDING', limit=20)

# Create expense
expense = hitro.expenses.create(
    amount=125.50,
    category='TRAVEL_MILEAGE',
    description='Taxi to shoot'
)

# Get forecast (Phase 3)
forecast = hitro.predictive.forecast(
    scope='GLOBAL',
    period='MONTH'
)

print(forecast.predicted_amount)  # 45000
print(forecast.confidence)  # 85
```

### **cURL Examples**

```bash
# Get expenses
curl -X GET "https://hitro.app/api/expenses" \
  -H "Authorization: Bearer YOUR_TOKEN"

# Create expense
curl -X POST "https://hitro.app/api/expenses" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 125.50,
    "category": "TRAVEL_MILEAGE",
    "description": "Taxi to shoot"
  }'

# Get AI suggestion
curl -X POST "https://hitro.app/api/predictive/approval-suggestion" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "expense_id": "exp-123"
  }'
```

---

## 📖 ADDITIONAL RESOURCES

- **API Reference:** https://hitro.app/api/docs
- **Postman Collection:** https://hitro.app/api/postman
- **OpenAPI Spec:** https://hitro.app/api/openapi.json
- **Support:** api-support@hitro.app
- **Status Page:** https://status.hitro.app

---

**API Documentation Complete!** ✅  
**Version:** 1.0.0  
**Last Updated:** January 7, 2026
