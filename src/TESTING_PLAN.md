# 🧪 COMPREHENSIVE TESTING PLAN - HITRO Platform

**Version:** 1.0.0  
**Last Updated:** January 7, 2026  
**Coverage Target:** 80%+  

---

## 📋 TESTING PYRAMID

```
         /\
        /  \     E2E Tests (10%)
       /____\    - Critical user flows
      /      \   Integration Tests (30%)
     /        \  - API + DB interactions
    /__________\ Unit Tests (60%)
                 - Business logic, utils
```

---

## 1️⃣ UNIT TESTS

### **Services Testing**

#### **Surcharge Calculator** (`/utils/surchargeCalculator.ts`)

```typescript
describe('surchargeCalculator', () => {
  describe('calculateSurcharges', () => {
    it('should calculate weekend surcharge (50%)', () => {
      const result = calculateSurcharges({
        date: '2026-01-10', // Saturday
        baseRate: 1000,
        isWeekend: true,
      });
      
      expect(result.totalSurcharge).toBe(500);
      expect(result.surcharges).toContainEqual({
        type: 'WEEKEND',
        rate: 0.5,
        amount: 500,
      });
    });

    it('should calculate night surcharge (25%)', () => {
      const result = calculateSurcharges({
        startTime: '22:00',
        endTime: '06:00',
        baseRate: 1000,
      });
      
      expect(result.totalSurcharge).toBe(250);
    });

    it('should calculate holiday surcharge (100%)', () => {
      const result = calculateSurcharges({
        date: '2026-12-25', // Christmas
        baseRate: 1000,
        isHoliday: true,
      });
      
      expect(result.totalSurcharge).toBe(1000);
    });

    it('should stack surcharges (weekend + night + rush)', () => {
      const result = calculateSurcharges({
        date: '2026-01-10', // Saturday
        startTime: '22:00',
        baseRate: 1000,
        isWeekend: true,
        isNight: true,
        rushLevel: 1,
      });
      
      // 50% + 25% + 30% = 105%
      expect(result.totalSurcharge).toBe(1050);
    });

    it('should apply caps (max 200%)', () => {
      const result = calculateSurcharges({
        date: '2026-12-25', // Holiday (100%)
        isWeekend: true,    // + 50%
        isNight: true,      // + 25%
        rushLevel: 2,       // + 50%
        baseRate: 1000,
      });
      
      // Total would be 225%, capped at 200%
      expect(result.totalSurcharge).toBe(2000);
      expect(result.cappedAt).toBe(2.0);
    });
  });

  describe('isPolishHoliday', () => {
    it('should detect New Year', () => {
      expect(isPolishHoliday('2026-01-01')).toBe(true);
    });

    it('should detect Easter (variable date)', () => {
      expect(isPolishHoliday('2026-04-05')).toBe(true); // Easter 2026
    });

    it('should detect Independence Day', () => {
      expect(isPolishHoliday('2026-11-11')).toBe(true);
    });

    it('should return false for regular day', () => {
      expect(isPolishHoliday('2026-06-15')).toBe(false);
    });
  });
});
```

#### **Expense Service** (`/services/expenseService.ts`)

```typescript
describe('expenseService', () => {
  describe('calculateExpenseTotal', () => {
    it('should calculate total with VAT', () => {
      const expense = {
        amount: 100,
        vatRate: 0.23,
      };
      
      expect(calculateExpenseTotal(expense)).toBe(123);
    });

    it('should handle zero VAT', () => {
      const expense = {
        amount: 100,
        vatRate: 0,
      };
      
      expect(calculateExpenseTotal(expense)).toBe(100);
    });
  });

  describe('validateExpense', () => {
    it('should reject negative amounts', () => {
      const expense = { amount: -100 };
      
      expect(() => validateExpense(expense))
        .toThrow('Amount must be positive');
    });

    it('should reject future dates', () => {
      const expense = {
        amount: 100,
        date: '2027-01-01',
      };
      
      expect(() => validateExpense(expense))
        .toThrow('Date cannot be in the future');
    });

    it('should reject expenses older than 90 days', () => {
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 100);
      
      const expense = {
        amount: 100,
        date: oldDate.toISOString(),
      };
      
      expect(() => validateExpense(expense))
        .toThrow('Expense too old');
    });

    it('should require receipt for amounts > 100', () => {
      const expense = {
        amount: 150,
        receiptUrl: null,
      };
      
      expect(() => validateExpense(expense))
        .toThrow('Receipt required for amounts > 100');
    });

    it('should accept valid expense', () => {
      const expense = {
        amount: 50,
        date: new Date().toISOString(),
        category: 'TRAVEL_MILEAGE',
        receiptUrl: 'https://...',
      };
      
      expect(() => validateExpense(expense)).not.toThrow();
    });
  });
});
```

#### **Predictive Analytics** (`/services/predictiveAnalytics.ts` - Phase 3)

```typescript
describe('predictiveAnalytics', () => {
  describe('generateExpenseForecast', () => {
    it('should generate forecast with confidence interval', async () => {
      const forecast = await generateExpenseForecast({
        scope: 'GLOBAL',
        period: 'MONTH',
      });
      
      expect(forecast.predictedAmount).toBeGreaterThan(0);
      expect(forecast.confidenceInterval.lower).toBeLessThan(forecast.predictedAmount);
      expect(forecast.confidenceInterval.upper).toBeGreaterThan(forecast.predictedAmount);
      expect(forecast.confidence).toBeGreaterThanOrEqual(0);
      expect(forecast.confidence).toBeLessThanOrEqual(100);
    });

    it('should break down by category', async () => {
      const forecast = await generateExpenseForecast({
        scope: 'GLOBAL',
        period: 'MONTH',
      });
      
      expect(forecast.byCategory.length).toBeGreaterThan(0);
      
      const totalPercent = forecast.byCategory.reduce(
        (sum, cat) => sum + cat.percentOfTotal,
        0
      );
      expect(totalPercent).toBeCloseTo(100, 1);
    });
  });

  describe('detectAnomalies', () => {
    it('should detect amount spike anomaly', async () => {
      const expense = {
        id: 'exp-1',
        amount: 5000,
        category: 'TRAVEL_MILEAGE',
        userId: 'user-1',
        submittedAt: new Date().toISOString(),
      };
      
      const anomaly = await detectAnomalies(expense);
      
      expect(anomaly).not.toBeNull();
      expect(anomaly!.anomalyType).toBe('AMOUNT_SPIKE');
      expect(anomaly!.severity).toBe('CRITICAL');
      expect(anomaly!.anomalyScore).toBeGreaterThan(80);
    });

    it('should not flag normal expense', async () => {
      const expense = {
        id: 'exp-2',
        amount: 120,
        category: 'TRAVEL_MILEAGE',
        userId: 'user-1',
        submittedAt: new Date().toISOString(),
      };
      
      const anomaly = await detectAnomalies(expense);
      
      expect(anomaly).toBeNull();
    });
  });

  describe('generateApprovalSuggestion', () => {
    it('should suggest approval for normal expense', async () => {
      const expense = {
        id: 'exp-3',
        amount: 100,
        category: 'MEALS_PER_DIEM',
        userId: 'user-1',
        submittedAt: new Date().toISOString(),
      };
      
      const suggestion = await generateApprovalSuggestion(expense);
      
      expect(suggestion.suggestedAction).toBe('APPROVE');
      expect(suggestion.confidence).toBeGreaterThan(70);
      expect(suggestion.riskScore).toBeLessThan(40);
    });

    it('should suggest rejection for anomalous expense', async () => {
      const expense = {
        id: 'exp-4',
        amount: 10000,
        category: 'MEALS_PER_DIEM',
        userId: 'user-1',
        submittedAt: new Date().toISOString(),
        receiptUrl: null, // No receipt!
      };
      
      const suggestion = await generateApprovalSuggestion(expense);
      
      expect(suggestion.suggestedAction).toBe('REJECT');
      expect(suggestion.riskScore).toBeGreaterThan(60);
    });
  });
});
```

### **Utils Testing**

```typescript
describe('dateUtils', () => {
  it('should format date correctly (PL)', () => {
    const date = new Date('2026-01-07');
    expect(formatDate(date, 'pl')).toBe('7 stycznia 2026');
  });

  it('should format date correctly (EN)', () => {
    const date = new Date('2026-01-07');
    expect(formatDate(date, 'en')).toBe('January 7, 2026');
  });

  it('should calculate days between dates', () => {
    const start = new Date('2026-01-01');
    const end = new Date('2026-01-10');
    expect(daysBetween(start, end)).toBe(9);
  });
});

describe('pricingEngine', () => {
  it('should calculate package price with rush fee', () => {
    const price = calculatePackagePrice({
      basePrice: 1000,
      rushLevel: 1,
      surcharges: 500,
    });
    
    expect(price.subtotal).toBe(1000);
    expect(price.rushFee).toBe(300); // 30%
    expect(price.surcharges).toBe(500);
    expect(price.total).toBe(1800);
  });
});
```

---

## 2️⃣ INTEGRATION TESTS

### **Database Operations**

```typescript
describe('Expense CRUD', () => {
  let supabase: SupabaseClient;
  let testUser: User;
  
  beforeAll(async () => {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    testUser = await createTestUser();
  });
  
  afterAll(async () => {
    await cleanupTestData();
  });

  it('should create expense', async () => {
    const { data, error } = await supabase
      .from('expenses')
      .insert({
        user_id: testUser.id,
        amount: 100,
        category: 'TRAVEL_MILEAGE',
        description: 'Test expense',
      })
      .select()
      .single();
    
    expect(error).toBeNull();
    expect(data.id).toBeDefined();
    expect(data.amount).toBe(100);
  });

  it('should enforce RLS (cannot read others expenses)', async () => {
    const otherUser = await createTestUser();
    
    // Create expense as testUser
    const { data: expense } = await supabase
      .from('expenses')
      .insert({
        user_id: testUser.id,
        amount: 100,
      })
      .select()
      .single();
    
    // Try to read as otherUser
    await supabase.auth.signInWithPassword({
      email: otherUser.email,
      password: 'test123',
    });
    
    const { data, error } = await supabase
      .from('expenses')
      .select()
      .eq('id', expense.id);
    
    expect(data).toHaveLength(0); // Cannot see other user's expense
  });

  it('should update expense status', async () => {
    const { data: expense } = await supabase
      .from('expenses')
      .insert({
        user_id: testUser.id,
        amount: 100,
        status: 'PENDING',
      })
      .select()
      .single();
    
    const { data: updated, error } = await supabase
      .from('expenses')
      .update({ status: 'APPROVED' })
      .eq('id', expense.id)
      .select()
      .single();
    
    expect(error).toBeNull();
    expect(updated.status).toBe('APPROVED');
  });

  it('should soft delete expense', async () => {
    const { data: expense } = await supabase
      .from('expenses')
      .insert({
        user_id: testUser.id,
        amount: 100,
      })
      .select()
      .single();
    
    await supabase
      .from('expenses')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', expense.id);
    
    const { data } = await supabase
      .from('expenses')
      .select()
      .eq('id', expense.id)
      .is('deleted_at', null);
    
    expect(data).toHaveLength(0); // Soft deleted
  });
});
```

### **File Upload**

```typescript
describe('Receipt Upload', () => {
  let supabase: SupabaseClient;
  
  beforeAll(() => {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
  });

  it('should upload receipt to storage', async () => {
    const file = new File(['receipt content'], 'receipt.jpg', {
      type: 'image/jpeg',
    });
    
    const { data, error } = await supabase.storage
      .from('receipts')
      .upload(`${testUser.id}/receipt-${Date.now()}.jpg`, file);
    
    expect(error).toBeNull();
    expect(data.path).toBeDefined();
  });

  it('should reject files > 10MB', async () => {
    const largeFile = new File([new ArrayBuffer(11 * 1024 * 1024)], 'large.jpg');
    
    const { error } = await supabase.storage
      .from('receipts')
      .upload(`${testUser.id}/large.jpg`, largeFile);
    
    expect(error).not.toBeNull();
    expect(error.message).toContain('size');
  });

  it('should get public URL for receipt', async () => {
    const { data } = await supabase.storage
      .from('receipts')
      .upload(`${testUser.id}/receipt.jpg`, file);
    
    const { data: publicUrl } = supabase.storage
      .from('receipts')
      .getPublicUrl(data.path);
    
    expect(publicUrl.publicUrl).toContain('supabase.co');
  });
});
```

---

## 3️⃣ E2E TESTS (Playwright)

### **Setup**

```bash
npm install -D @playwright/test
npx playwright install
```

### **Critical User Flows**

#### **Flow 1: Complete Expense Submission** (Phase 1)

```typescript
import { test, expect } from '@playwright/test';

test('Talent submits expense and PM approves', async ({ page }) => {
  // 1. Talent logs in
  await page.goto('https://hitro.app');
  await page.click('text=Login');
  await page.fill('[name=email]', 'talent@test.com');
  await page.fill('[name=password]', 'test123');
  await page.click('button[type=submit]');
  
  await expect(page).toHaveURL('/dashboard');
  
  // 2. Navigate to expenses
  await page.click('text=Expenses');
  await page.click('text=Submit Expense');
  
  // 3. Fill expense form
  await page.fill('[name=amount]', '125.50');
  await page.selectOption('[name=category]', 'TRAVEL_MILEAGE');
  await page.fill('[name=description]', 'Taxi to shoot location');
  
  // 4. Upload receipt
  await page.setInputFiles('[name=receipt]', './test-receipt.jpg');
  await expect(page.locator('text=receipt.jpg')).toBeVisible();
  
  // 5. Submit
  await page.click('button:has-text("Submit Expense")');
  await expect(page.locator('.toast')).toContainText('Expense submitted');
  
  // 6. Verify in database
  const expenseId = await page.locator('[data-expense-id]').first().getAttribute('data-expense-id');
  expect(expenseId).toBeDefined();
  
  // 7. Switch to PM account
  await page.click('[data-testid=user-menu]');
  await page.click('text=Logout');
  
  await page.fill('[name=email]', 'pm@test.com');
  await page.fill('[name=password]', 'test123');
  await page.click('button[type=submit]');
  
  // 8. PM approves expense
  await page.click('text=Expenses');
  await page.click('text=Pending Approval');
  
  await expect(page.locator(`[data-expense-id="${expenseId}"]`)).toBeVisible();
  await page.click(`[data-expense-id="${expenseId}"] >> text=Approve`);
  
  await expect(page.locator('.toast')).toContainText('Expense approved');
  
  // 9. Verify status changed
  await page.click('text=Approved');
  await expect(page.locator(`[data-expense-id="${expenseId}"]`)).toBeVisible();
});
```

#### **Flow 2: AI-Powered Expense Prediction** (Phase 3)

```typescript
test('AI suggests approval for normal expense', async ({ page }) => {
  await loginAs(page, 'pm@test.com');
  
  await page.goto('/expenses/pending');
  
  // Wait for AI analysis
  await page.waitForSelector('[data-testid=ai-suggestion]', {
    timeout: 5000,
  });
  
  // Check AI suggestion
  const suggestion = page.locator('[data-testid=ai-suggestion]');
  await expect(suggestion).toContainText('Recommend APPROVE');
  
  const confidence = await suggestion.locator('[data-testid=confidence]').textContent();
  expect(parseInt(confidence!)).toBeGreaterThan(70);
  
  // Accept AI suggestion
  await page.click('button:has-text("Accept Suggestion")');
  
  await expect(page.locator('.toast')).toContainText('Expense approved');
});
```

#### **Flow 3: Anomaly Detection** (Phase 3)

```typescript
test('AI flags anomalous expense for review', async ({ page }) => {
  await loginAs(page, 'talent@test.com');
  
  // Submit suspicious expense (very high amount)
  await page.goto('/expenses/submit');
  await page.fill('[name=amount]', '5000'); // Way above normal
  await page.selectOption('[name=category]', 'MEALS_PER_DIEM');
  await page.click('button:has-text("Submit")');
  
  // Switch to PM
  await loginAs(page, 'pm@test.com');
  await page.goto('/anomalies');
  
  // Should see anomaly alert
  await expect(page.locator('.anomaly-alert')).toBeVisible();
  await expect(page.locator('.anomaly-type')).toContainText('AMOUNT_SPIKE');
  await expect(page.locator('.severity')).toContainText('CRITICAL');
  
  // Check anomaly score
  const score = await page.locator('[data-testid=anomaly-score]').textContent();
  expect(parseInt(score!)).toBeGreaterThan(80);
});
```

#### **Flow 4: Budget Health Dashboard** (Phase 3 Module 6)

```typescript
test('Client views budget health score', async ({ page }) => {
  await loginAs(page, 'client@test.com');
  
  await page.goto('/budget/health');
  
  // Check health score displayed
  const scoreElement = page.locator('[data-testid=health-score]');
  await expect(scoreElement).toBeVisible();
  
  const score = await scoreElement.textContent();
  expect(parseInt(score!)).toBeGreaterThanOrEqual(0);
  expect(parseInt(score!)).toBeLessThanOrEqual(100);
  
  // Check spending heatmap
  await expect(page.locator('[data-testid=spending-heatmap]')).toBeVisible();
  
  // Check recommendations
  await expect(page.locator('[data-testid=recommendations]')).toBeVisible();
  const recommendations = await page.locator('.recommendation-card').count();
  expect(recommendations).toBeGreaterThan(0);
});
```

---

## 4️⃣ PERFORMANCE TESTS

### **Load Testing with Artillery**

```yaml
# artillery.yml
config:
  target: "https://hitro.app"
  phases:
    - duration: 60
      arrivalRate: 10  # 10 users/second
    - duration: 120
      arrivalRate: 50  # Ramp to 50 users/second
  
scenarios:
  - name: "Browse expenses"
    flow:
      - get:
          url: "/api/expenses"
          headers:
            Authorization: "Bearer {{ token }}"
      - think: 2
      - get:
          url: "/api/expenses/{{ expenseId }}"

  - name: "Submit expense"
    flow:
      - post:
          url: "/api/expenses"
          json:
            amount: 100
            category: "TRAVEL_MILEAGE"
      - think: 5
```

Run:
```bash
artillery run artillery.yml
```

**Expected Results:**
- p95 response time < 200ms
- p99 response time < 500ms
- Error rate < 0.1%
- Throughput > 100 req/sec

### **Lighthouse Performance**

```bash
npm install -g lighthouse

lighthouse https://hitro.app \
  --output html \
  --output-path ./lighthouse-report.html
```

**Target Scores:**
- Performance: >90
- Accessibility: >95
- Best Practices: >90
- SEO: >90

---

## 5️⃣ SECURITY TESTS

### **OWASP Top 10**

```typescript
describe('Security Tests', () => {
  it('should prevent SQL injection', async () => {
    const maliciousInput = "'; DROP TABLE expenses; --";
    
    const { error } = await supabase
      .from('expenses')
      .select()
      .eq('description', maliciousInput);
    
    // Should not cause error
    expect(error).toBeNull();
  });

  it('should prevent XSS', async () => {
    await page.fill('[name=description]', '<script>alert("xss")</script>');
    await page.click('button:has-text("Submit")');
    
    // Script should be escaped
    const description = await page.locator('[data-testid=description]').textContent();
    expect(description).not.toContain('<script>');
    expect(description).toContain('&lt;script&gt;');
  });

  it('should enforce authentication', async () => {
    const response = await fetch('https://hitro.app/api/expenses');
    expect(response.status).toBe(401);
  });

  it('should enforce rate limiting', async () => {
    const requests = [];
    
    // Send 100 requests in 1 second
    for (let i = 0; i < 100; i++) {
      requests.push(fetch('https://hitro.app/api/expenses'));
    }
    
    const responses = await Promise.all(requests);
    const tooManyRequests = responses.filter(r => r.status === 429);
    
    expect(tooManyRequests.length).toBeGreaterThan(0);
  });
});
```

---

## 6️⃣ ACCESSIBILITY TESTS

```typescript
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('should pass accessibility audit', async ({ page }) => {
  await page.goto('/');
  
  const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
  
  expect(accessibilityScanResults.violations).toEqual([]);
});

test('should be keyboard navigable', async ({ page }) => {
  await page.goto('/expenses');
  
  // Tab through form
  await page.keyboard.press('Tab');
  await expect(page.locator('[name=amount]')).toBeFocused();
  
  await page.keyboard.press('Tab');
  await expect(page.locator('[name=category]')).toBeFocused();
});

test('should have proper ARIA labels', async ({ page }) => {
  await page.goto('/expenses/submit');
  
  const submitButton = page.locator('button[type=submit]');
  const ariaLabel = await submitButton.getAttribute('aria-label');
  
  expect(ariaLabel).toBeTruthy();
});
```

---

## 7️⃣ REGRESSION TESTS

Create test suite for each release:

```typescript
describe('Regression Suite v1.0', () => {
  it('should not break existing expense flow', async () => {
    // Test all Phase 1 features still work
  });

  it('should not break analytics dashboard', async () => {
    // Test Phase 2 features still work
  });

  it('should not break AI predictions', async () => {
    // Test Phase 3 features still work
  });
});
```

---

## 📊 TEST COVERAGE REPORT

### **Run Coverage**

```bash
npm run test:coverage
```

**Target Coverage:**
- Statements: >80%
- Branches: >75%
- Functions: >80%
- Lines: >80%

### **Example Report**

```
File                          | % Stmts | % Branch | % Funcs | % Lines |
------------------------------|---------|----------|---------|---------|
All files                     |   85.2  |   78.3   |   82.1  |   86.4  |
 services/                    |   92.1  |   85.4   |   90.2  |   93.5  |
  surchargeCalculator.ts      |   95.3  |   90.1   |   94.2  |   96.1  |
  expenseService.ts           |   88.7  |   82.3   |   85.4  |   89.2  |
  predictiveAnalytics.ts      |   91.2  |   84.6   |   91.8  |   92.3  |
 components/                  |   78.3  |   71.2   |   74.5  |   79.1  |
  PredictiveDashboard.tsx     |   82.1  |   75.3   |   78.9  |   83.4  |
```

---

## ✅ TEST EXECUTION CHECKLIST

### **Before Each Release:**

- [ ] All unit tests passing (100%)
- [ ] All integration tests passing
- [ ] E2E critical paths tested
- [ ] Performance benchmarks met
- [ ] Security scan passed
- [ ] Accessibility audit passed
- [ ] Regression suite passed
- [ ] Coverage > 80%

### **Production Deployment:**

- [ ] Smoke tests in staging
- [ ] Load test passed
- [ ] Rollback plan tested
- [ ] Monitoring alerts configured

---

## 🎯 CI/CD INTEGRATION

### **GitHub Actions** (`.github/workflows/test.yml`)

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run unit tests
        run: npm run test:unit
      
      - name: Run integration tests
        run: npm run test:integration
      
      - name: Run E2E tests
        run: npx playwright test
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

---

**Testing Plan Complete!** ✅  
**Next: User Manual & API Documentation** 📚

