# 📖 USER MANUAL - HITRO Platform

**Version:** 1.0.0  
**Last Updated:** January 7, 2026  
**For:** Production Managers, Talents, Clients, Admins  

---

## 🎯 TABLE OF CONTENTS

1. [Getting Started](#getting-started)
2. [For Talents](#for-talents)
3. [For Production Managers](#for-production-managers)
4. [For Clients](#for-clients)
5. [For Admins](#for-admins)
6. [AI Features (Phase 3)](#ai-features)
7. [FAQ](#faq)
8. [Troubleshooting](#troubleshooting)

---

## 🚀 GETTING STARTED

### **Creating an Account**

1. Go to **https://hitro.app**
2. Click **"Sign Up"**
3. Choose your role:
   - **Talent** (Filmmakers, crew)
   - **Production Manager** (PM)
   - **Client** (Companies ordering videos)
   - **Admin** (Platform administrators)
4. Fill in:
   - Email address
   - Password (min. 8 characters)
   - Full name
   - Phone number (optional)
5. Click **"Create Account"**
6. Check your email for verification link
7. Click verification link
8. **You're in!** 🎉

### **Logging In**

1. Go to **https://hitro.app**
2. Click **"Login"**
3. Enter email + password
4. Click **"Sign In"**
5. You'll see your dashboard

### **Resetting Password**

1. Click **"Forgot Password?"** on login page
2. Enter your email
3. Check email for reset link
4. Click link and enter new password
5. Login with new password

---

## 👤 FOR TALENTS

### **1. Submitting Expenses** (Phase 1)

**Step-by-Step:**

1. **Navigate to Expenses**
   - Click **"Expenses"** in sidebar
   - Click **"Submit Expense"** button

2. **Fill Expense Form**
   ```
   Amount: 125.50
   Category: Travel/Mileage
   Description: Taxi to shoot location
   Date: 2026-01-07
   Order: Select order (optional)
   ```

3. **Upload Receipt**
   - Click **"Upload Receipt"** or drag & drop
   - Supported: JPG, PNG, PDF (max 10MB)
   - **AI Tip:** Use Smart Scanner (see below)

4. **Review & Submit**
   - Check all fields
   - Click **"Submit Expense"**
   - You'll see confirmation toast

5. **Track Status**
   - **Pending:** Awaiting PM approval
   - **Approved:** You'll get paid!
   - **Rejected:** See rejection reason

**Categories:**
- **Travel/Mileage** - Taxi, Uber, gas, parking
- **Meals/Per Diem** - Food, drinks during shoot
- **Accommodation** - Hotel, Airbnb
- **Equipment Rental** - Personal gear rental
- **Other** - Anything else

**Pro Tips:**
- ✅ Upload receipt immediately (don't wait!)
- ✅ Clear, readable photos
- ✅ Include all details in description
- ✅ Submit within 30 days
- ❌ Don't submit duplicates

### **2. Smart Receipt Scanner** (Phase 3 Module 3) 🆕

**AI-Powered OCR:**

1. **Take Photo**
   - Click **"📸 Scan Receipt"**
   - Allow camera access
   - Center receipt in frame
   - Take photo

2. **AI Extraction**
   - AI automatically extracts:
     - ✅ Amount (98% accurate)
     - ✅ Date
     - ✅ Vendor name
     - ✅ VAT amount
     - ✅ Category suggestion
   - Takes ~3 seconds

3. **Review & Confirm**
   - Check extracted fields
   - Edit if needed
   - Click **"✓ Confirm"**

**Supported Languages:**
- 🇵🇱 Polish
- 🇬🇧 English
- 🇩🇪 German

**Example:**
```
[Photo of Uber receipt]

✨ AI Extracting...

✅ Amount:    125.50 PLN (98% confident)
✅ Date:      2026-01-07 (95% confident)
✅ Vendor:    Uber Poland (99% confident)
✅ VAT:       23% (28.87 PLN) ✓
✅ Category:  Travel/Mileage ✓

⚠️ Duplicate Alert:
Similar expense found: EXP-456

[✓ Confirm] [✏️ Edit] [❌ Cancel]
```

**Time Saved:** 8 minutes → 2 minutes!

### **3. Viewing Your Earnings**

**Dashboard Overview:**

```
💰 Your Earnings This Month

Approved:  2,450 PLN
Pending:     850 PLN
Rejected:    120 PLN
────────────────────
Total:     3,420 PLN
```

**Detailed View:**
1. Click **"Earnings"** tab
2. See breakdown by:
   - Order
   - Category
   - Month
3. Filter by date range
4. Export to CSV

### **4. Viewing Assigned Orders**

1. **Dashboard** → **"My Orders"**
2. See all orders you're assigned to
3. Click order to see details:
   - Shoot date
   - Location
   - Your tasks
   - Estimated pay

---

## 🎬 FOR PRODUCTION MANAGERS

### **1. Reviewing Expenses** (Phase 1)

**Approval Workflow:**

1. **See Pending Expenses**
   - Dashboard → **"Pending Approvals"** badge
   - Click to see list
   - Sorted by date (oldest first)

2. **Review Expense**
   ```
   Talent: Jan Kowalski
   Amount: 125.50 PLN
   Category: Travel/Mileage
   Description: Taxi to shoot location
   Receipt: [View Image]
   Date: 2026-01-07
   Order: #456 - Corporate Video
   ```

3. **AI Assistant** (Phase 3) 🆕
   ```
   💡 AI Suggestion
   
   Recommend: APPROVE
   Confidence: 85%
   
   Reasoning:
   • 84% of similar expenses approved
   • Low risk score (25/100)
   • No anomalies detected
   
   Similar Approved:
   • $120 - Travel (95% similar)
   • $130 - Travel (92% similar)
   
   Time saved: 3 minutes
   
   [Accept Suggestion] [Manual Review]
   ```

4. **Make Decision**
   - **Approve:** Click green ✓ button
   - **Reject:** Click red ✗ button, add reason
   - **Request Info:** Click "?" button

5. **Confirmation**
   - Talent gets notification
   - Expense moves to "Approved" or "Rejected"
   - You get confirmation toast

**Batch Approval** (Phase 2):
1. Select multiple expenses (checkboxes)
2. Click **"Bulk Approve"**
3. Confirm
4. All approved at once!

### **2. Anomaly Detection** (Phase 3) 🆕

**AI Fraud Prevention:**

When you open Expenses tab, AI automatically scans for anomalies.

**Example Alert:**
```
🚨 CRITICAL ANOMALY DETECTED

Expense: EXP-789
Talent: Jan Kowalski
Amount: $2,500 vs $450 expected (5.5x higher!)

Anomaly Score: 95/100
Type: AMOUNT_SPIKE
Severity: CRITICAL

Expected: $450 (historical average)
Actual: $2,500
Deviation: 13.7σ from mean

Similar Expenses:
• $420 - 2 days ago (95% similar)
• $380 - 1 week ago (92% similar)

Recommendation: FLAG FOR REVIEW

[View Details] [Reject] [Approve Anyway]
```

**Action:**
- Review carefully
- Contact talent if suspicious
- Approve only if legitimate

**False Positive Rate:** <5% (very accurate!)

### **3. Expense Forecasting** (Phase 3) 🆕

**Predict Future Expenses:**

1. **Dashboard** → **"Predictive Analytics"**
2. See 30-day forecast:
   ```
   🔮 Expense Forecast - Next 30 Days
   
   Predicted: $45,000 ±$5,000
   Confidence: 85%
   Trend: ↗️ +15% vs last month
   
   Range: $36K - $54K
   
   By Category:
   ▓▓▓▓▓▓▓░░░ Travel      $18K (40%) ↗️
   ▓▓▓▓▓░░░░░ Meals       $12K (27%) →
   ▓▓▓▓░░░░░░ Equipment   $10K (22%) ↗️
   
   💡 Key Driver: Holiday season (+30% impact)
   
   ⚠️ WARNING: 85% likely to exceed budget
   Recommendation: Reduce travel by 15%
   ```

3. **Use Insights:**
   - Plan ahead
   - Adjust budgets
   - Reduce categories over budget

**Benefits:**
- No budget surprises
- Better planning
- Proactive management

### **4. Surcharge Management** (Phase 1)

**Auto-Calculated Surcharges:**

HITRO automatically calculates surcharges for:
- **Weekends:** +50%
- **Nights (10pm-6am):** +25%
- **Holidays:** +100%
- **Rush (< 7 days):** +30-50%

**View Surcharges:**
1. Order Details → **"Financials"** tab
2. See breakdown:
   ```
   Base Rate:        $10,000
   Weekend:          +$5,000 (50%)
   Night Shoot:      +$2,500 (25%)
   ──────────────────────────
   Total Surcharges: $7,500
   Total Cost:       $17,500
   ```

**Surcharge Optimizer** (Phase 3 Module 4) 🆕:
```
💡 Schedule Optimizer

Current Date: Saturday, Jan 11
Surcharges: +$2,400 (weekend)

💰 Cost Impact Comparison:

✅ Thursday, Jan 9:  $0 (best option)
   Crew available ✓
   Savings: $2,400

⚠️ Friday, Jan 10:   +$800 (rush)
   Savings: $1,600

❌ Saturday, Jan 11: +$2,400 (current)
   No savings

[Apply Best Option] [Compare More Dates]
```

### **5. Change Orders** (Phase 1)

**When Client Requests Changes:**

1. Expense exceeds original estimate
2. Client wants extras (more shoot days, etc.)
3. Scope changes mid-project

**Create Change Order:**
1. Order Details → **"Change Orders"**
2. Click **"Create Change Order"**
3. Fill in:
   ```
   Type: Additional Services
   Description: Extra shoot day requested
   Original Cost: $10,000
   Additional Cost: $3,500
   New Total: $13,500
   
   Reason: Client wants behind-the-scenes footage
   ```
4. Click **"Send to Client"**
5. Client gets notification to approve

**Client Approval:**
```
📧 Email to Client:

Change Order #CO-123 Needs Your Approval

Order: #456 - Corporate Video
Change: Additional Services
Cost Impact: +$3,500

Original Budget: $10,000
New Budget: $13,500 (+35%)

Reason: Extra shoot day for BTS footage

[Approve] [Request Alternatives] [Reject]
```

**Client Responses:**
- **Approve** → You can proceed
- **Request Alternatives** → Smart AI suggests cheaper options
- **Reject** → Back to original scope

---

## 🏢 FOR CLIENTS

### **1. Viewing Budget Health** (Phase 3 Module 6) 🆕

**Real-Time Budget Dashboard:**

1. **Dashboard** → **"Budget Health"**
2. See health score:
   ```
   ╭─────────╮
   │   72    │ 📈 +5 vs last week
   │ ━━━━━━  │
   │ GOOD ✓  │
   ╰─────────╯
   
   Health Factors:
   ✅ Spending Rate:     85/100 (good)
   ✅ Budget Remaining:  80/100 (good)
   ⚠️ Forecast:          60/100 (warning)
   ✅ Compliance:        95/100 (excellent)
   
   💡 Top Recommendation:
   Reduce equipment rentals by 15% to
   improve forecast score to 75/100
   ```

**What Each Score Means:**
- **90-100:** Excellent (on track)
- **70-89:** Good (minor concerns)
- **50-69:** Warning (action needed)
- **0-49:** Critical (urgent action)

### **2. Spending Heatmap** 🆕

**Visual Spending Calendar:**

```
January 2026 Spending

Mon  Tue  Wed  Thu  Fri  Sat  Sun
───────────────────────────────────
                          1    2
                        $500 $0

 3    4    5    6    7    8    9
$0  $1.2K $800 $600 $2.4K $0   $0

10   11   12   13   14   15   16
$0  $900  $0  $1.5K $0   $0   $0

Hover for details:
Jan 7: $2,400 (2x normal) ⚠️
- Weekend shoot (+$1,200)
- Extra talent (+$800)
- Equipment (+$400)
```

**Color Legend:**
- 🟢 Green: Normal spending
- 🟡 Yellow: Above average
- 🔴 Red: High spending day

### **3. Approving Change Orders** (Phase 1)

**When PM Requests Budget Increase:**

1. You get email notification
2. Click **"Review Change Order"**
3. See details:
   ```
   Change Order #CO-123
   
   Order: #456 - Corporate Video
   Requested by: PM Jan Kowalski
   
   Change Type: Additional Services
   Description: Extra shoot day for BTS
   
   Cost Impact:
   Original:  $10,000
   Additional: +$3,500
   New Total:  $13,500 (+35%)
   
   Justification:
   "Client requested behind-the-scenes footage
   during production meeting on Jan 5."
   
   Timeline Impact: +2 days
   ```

4. **Options:**
   - **✅ Approve** - PM can proceed
   - **⚠️ Request Alternatives** - AI suggests cheaper options:
     ```
     💡 Smart Alternatives
     
     Option 1: Use existing footage
     Savings: $2,000 | Quality: 80%
     
     Option 2: Half-day shoot instead
     Savings: $1,500 | Quality: 90%
     
     Option 3: Reduce crew size
     Savings: $800 | Quality: 95%
     ```
   - **❌ Reject** - Keep original scope

### **4. Budget vs Actual** 🆕

**Track Spending:**

```
Budget vs Actual - Order #456

Category          Planned   Actual   Variance
─────────────────────────────────────────────
Travel            $5,000    $6,200   +24% ⚠️
Meals             $3,000    $2,400   -20% ✓
Equipment         $8,000    $7,800   -2.5% ✓
Crew              $12,000   $12,000   0% ✓
Other             $2,000    $1,600   -20% ✓
─────────────────────────────────────────────
TOTAL             $30,000   $30,000   0% ✓
```

**Drill Down:**
- Click category to see individual expenses
- Filter by date
- Export to Excel

### **5. Smart Budget Advisor** 🆕

**AI-Powered Recommendations:**

```
🤖 Smart Budget Advisor

Based on current trajectory:

⚠️ Warning: You're on track to exceed budget by $4K

Options:
1. Increase budget by $4K (easiest)
   Success rate: 95%
   
2. Cut Travel spending by 20% (requires discipline)
   Success rate: 70%
   Estimated savings: $4.2K
   
3. Delay Order #457 by 2 weeks (may impact timeline)
   Success rate: 60%
   Budget freed: $5K

[View Details] [Apply Recommendation]
```

---

## 👨‍💼 FOR ADMINS

### **1. Analytics Dashboard** (Phase 2)

**Comprehensive Metrics:**

1. **Dashboard** → **"Analytics"**
2. See KPIs:
   ```
   📊 Surcharges Analytics (Last 30 Days)
   
   Total Surcharges: $45,230
   Trend: ↗️ +12% vs last month
   
   By Type:
   Weekend:   $18,500 (41%)
   Night:     $12,000 (27%)
   Holiday:   $8,730 (19%)
   Rush:      $6,000 (13%)
   
   By Status:
   Auto-Applied: 85%
   Manual Override: 12%
   Disputed: 3%
   
   Average per Order: $1,230
   Highest: $4,500 (Order #789)
   ```

3. **Export Reports:**
   - Click **"Export"**
   - Choose format: CSV, Excel, PDF
   - Select date range
   - Download

### **2. Rules Engine** (Phase 2 Module 5)

**Business Rules Automation:**

**Example Rules:**

**Rule 1: Auto-Approve Small Expenses**
```
IF expense.amount < 100 PLN
AND expense.receiptUrl IS NOT NULL
AND talent.reliability > 80%
THEN auto_approve()
```

**Rule 2: Flag High-Risk Expenses**
```
IF expense.amount > 1000 PLN
OR anomaly_score > 80
OR expense.category == "OTHER"
THEN flag_for_manual_review()
```

**Rule 3: Apply Weekend Surcharge**
```
IF shoot_date IS weekend
THEN add_surcharge("WEEKEND", 0.50)
```

**Create Custom Rule:**
1. Admin Panel → **"Rules"**
2. Click **"Create Rule"**
3. Use rule builder:
   ```
   When: [Expense] [is submitted]
   If: [Amount] [greater than] [500]
   Then: [Send notification] to [PM]
   ```
4. Test rule
5. Activate

### **3. Holiday Calendar Manager** (Phase 1 Module 1)

**Manage Polish Holidays:**

1. Admin → **"Holidays"**
2. See calendar with all holidays
3. **Add Custom Holiday:**
   ```
   Name: Company Anniversary
   Date: 2026-03-15
   Type: Custom
   Surcharge: 50%
   Applies to: All orders
   ```
4. Click **"Add Holiday"**

**Import Bulk:**
- Click **"Import"**
- Upload CSV:
  ```csv
  date,name,type,surcharge
  2026-12-25,Christmas,National,100%
  2026-12-26,Boxing Day,National,100%
  ```
- Preview
- Confirm import

### **4. Expense Audit Trail** (Phase 2 Module 3)

**Complete Compliance Tracking:**

**View Audit Log:**
1. Admin → **"Audit"**
2. See all changes:
   ```
   📜 Audit Trail - Expense #EXP-456
   
   Jan 7, 10:15 AM - Created by Jan Kowalski
   Amount: 125.50 PLN
   
   Jan 7, 10:16 AM - Receipt uploaded
   File: receipt-12345.jpg
   
   Jan 7, 2:30 PM - Reviewed by PM Anna Nowak
   AI Suggestion: APPROVE (85% confidence)
   
   Jan 7, 2:31 PM - Approved by PM Anna Nowak
   Reason: "Normal commute expense"
   
   Jan 8, 9:00 AM - Payment processed
   Transaction ID: TXN-789
   ```

**Filter Options:**
- User
- Entity type (expense, order, etc.)
- Date range
- Action (created, updated, deleted)

**Export for Accountant:**
- Click **"Export Audit"**
- Select date range
- Choose format
- Share with accountant

### **5. Batch Operations** (Phase 2 Module 4)

**Bulk Actions:**

**Example: Approve 50 Expenses at Once**

1. **Expenses** → **"Pending"**
2. Apply filters:
   ```
   Amount: < 200 PLN
   Category: Travel/Mileage
   Receipt: Attached
   AI Confidence: > 80%
   ```
3. Select all (50 expenses)
4. Click **"Bulk Approve"**
5. Progress bar:
   ```
   Processing... 42/50 (84%)
   ████████████████░░░░
   ```
6. Completion:
   ```
   ✅ Success: 48 expenses approved
   ⚠️ Warnings: 2 expenses flagged
   ❌ Errors: 0
   
   Time saved: 3 hours 45 minutes!
   ```

**Other Batch Operations:**
- Bulk reject
- Bulk export
- Bulk category change
- Bulk talent assignment

---

## 🤖 AI FEATURES (PHASE 3)

### **1. Expense Forecasting**

**30-Day Predictions:**

Access: **Dashboard** → **"Predictive Analytics"**

**What You See:**
```
🔮 Expense Forecast - Next 30 Days

Algorithm: ENSEMBLE ML
Confidence: 85%
Training Data: 500+ expenses

Predicted: $45,000 ±$5,000
Range: $36K - $54K
Trend: ↗️ +15%

By Category:
▓▓▓▓▓▓▓░░░ Travel      $18K (40%)
▓▓▓▓▓░░░░░ Meals       $12K (27%)
▓▓▓▓░░░░░░ Equipment   $10K (22%)

Key Drivers:
• Holiday season (+30% impact)
• More active projects (+50%)
```

**How to Use:**
1. Review forecast monthly
2. Adjust budgets if needed
3. Plan cash flow
4. Prevent overruns

**Accuracy:** 80-85% (improves over time!)

### **2. Anomaly Detection**

**Real-Time Fraud Prevention:**

**How It Works:**
1. Talent submits expense
2. AI analyzes in <1 second:
   - Historical patterns
   - Similar expenses
   - Statistical deviation
3. Flags if anomalous

**Anomaly Types:**
- **Amount Spike:** Way higher than normal
- **Amount Drop:** Suspiciously low
- **Frequency:** Too many expenses
- **Category Unusual:** Wrong category
- **Duplicate:** Already submitted
- **Fraud Suspected:** Pattern matches fraud

**PM Action:**
```
🚨 CRITICAL ANOMALY

Expense: EXP-789
Anomaly Score: 95/100 (Very High!)

Recommendation: REJECT

[Auto-Reject] [Contact Talent] [Approve Override]
```

**False Positive Rate:** <5% (very accurate)

### **3. Smart Approval Assistant**

**AI Co-Pilot for PMs:**

**For Every Expense:**
```
💡 AI Smart Suggestion

Recommend: APPROVE
Confidence: 85%
Risk Score: 25/100 (Low)

Reasoning:
• 84% of similar expenses approved
• Amount within normal range
• Receipt quality: Good
• No anomalies detected

Historical Pattern:
50 similar expenses → 42 approved (84%)

Time Saved: ~3 minutes

[✓ Accept Suggestion] [Manual Review]
```

**Benefits:**
- ✅ Faster approvals (5 min → 2 min)
- ✅ Consistent decisions
- ✅ Learn from patterns
- ✅ Reduce bias

**Trust Level:**
- Start at 80% confidence threshold
- Gradually increase as you trust AI
- Can always override

### **4. Smart Receipt Scanner**

**OCR + AI Extraction:**

**How to Use:**
1. Take photo of receipt
2. AI extracts fields (3 seconds)
3. Review & confirm
4. Submit

**Supported:**
- 🇵🇱 Polish receipts
- 🇬🇧 English receipts
- 🇩🇪 German receipts

**Accuracy:**
- Amount: 98%
- Date: 95%
- Vendor: 99%
- VAT: 97%
- Category: 92%

**Time Saved:** 8 minutes → 2 minutes!

### **5. Budget Health Score**

**0-100 Score:**

**Calculation:**
```
Health Score = weighted average of:
• Spending Rate (30%)
• Budget Remaining (25%)
• Forecast (25%)
• Compliance (20%)
```

**Example:**
```
Spending Rate:     85/100 (good)
  → Spending at healthy pace

Budget Remaining:  60/100 (warning)
  → Only 40% budget left, 50% time left

Forecast:          55/100 (warning)
  → Predicted to exceed by 10%

Compliance:        95/100 (excellent)
  → All docs submitted on time

────────────────────────────
TOTAL: 72/100 (GOOD)
```

**Recommendations:**
```
💡 To improve to 80/100:
1. Reduce Travel by 15% → +5 points
2. Delay non-critical expenses → +3 points
```

### **6. Surcharge Optimizer**

**Find Cheapest Shoot Dates:**

**Example:**
```
Current: Saturday, Jan 11
Cost: $10,000 base + $5,000 surcharge = $15,000

💡 Optimizer Suggestions:

Option 1: Thursday, Jan 9 (BEST)
Cost: $10,000 (no surcharge)
Savings: $5,000 (33%)
Crew: All available ✓

Option 2: Friday, Jan 10
Cost: $13,000 (+$3K rush)
Savings: $2,000 (13%)
Crew: 1 not available ⚠️

Option 3: Monday, Jan 13
Cost: $11,000 (+$1K rush)
Savings: $4,000 (27%)
Crew: All available ✓

[Apply Option 1] [Compare More]
```

**AI Learns:**
- Which clients accept weekend surcharges
- Which clients always choose cheapest
- Historical negotiation success

---

## ❓ FAQ

### **General**

**Q: Is my data secure?**  
A: Yes! We use:
- End-to-end encryption
- Supabase RLS (Row Level Security)
- SOC 2 compliant hosting
- GDPR compliant

**Q: Can I export my data?**  
A: Yes! Settings → Data Export → Download ZIP

**Q: How do I delete my account?**  
A: Settings → Danger Zone → Delete Account (requires confirmation)

### **Expenses**

**Q: How long until my expense is approved?**  
A: Usually 24-48 hours. PMs get notified immediately.

**Q: What if I don't have a receipt?**  
A: For amounts <100 PLN, receipt is optional. For >100 PLN, required.

**Q: Can I edit an expense after submission?**  
A: Only if status is "PENDING". Contact PM if urgent.

**Q: What currencies are supported?**  
A: PLN, EUR, USD. Auto-converts using daily exchange rates.

### **AI Features**

**Q: How accurate is the AI?**  
A: 80-95% depending on feature:
- Forecast: 80-85%
- Anomaly detection: 95%+
- OCR: 95%+
- Approvals: 85%+

**Q: Can I turn off AI suggestions?**  
A: Yes! Settings → AI Features → Toggle off

**Q: Does AI replace humans?**  
A: No! AI assists, but humans make final decisions.

**Q: How does AI learn?**  
A: From historical patterns, not individual data. Privacy-first!

### **Surcharges**

**Q: Why so many surcharges?**  
A: Polish labor law + industry standards require fair compensation for:
- Weekend work
- Night work
- Holidays
- Rush jobs

**Q: Can surcharges be negotiated?**  
A: Some, yes. Contact PM for alternatives.

**Q: Are surcharges taxed?**  
A: Yes, included in total invoice amount with VAT.

---

## 🛠️ TROUBLESHOOTING

### **Login Issues**

**Problem:** "Invalid email or password"  
**Solution:**
1. Check caps lock
2. Try password reset
3. Clear browser cache
4. Try different browser

**Problem:** "Account not verified"  
**Solution:**
1. Check spam folder for verification email
2. Resend verification: Login → "Resend Email"
3. Contact support if not received

### **Upload Issues**

**Problem:** "File too large"  
**Solution:**
- Receipts: Max 10MB
- Compress image: tinypng.com
- Or save as PDF

**Problem:** "Upload failed"  
**Solution:**
1. Check internet connection
2. Try smaller file
3. Try different browser
4. Clear cache

### **AI Issues**

**Problem:** "AI prediction unavailable"  
**Solution:**
- Not enough historical data yet
- Need 30+ expenses for accurate predictions
- Wait for more data

**Problem:** "OCR extraction failed"  
**Solution:**
1. Retake photo (clear, well-lit)
2. Straighten receipt
3. Avoid glare
4. Manual entry fallback available

### **Performance Issues**

**Problem:** "Page loading slowly"  
**Solution:**
1. Check internet speed
2. Clear browser cache
3. Disable browser extensions
4. Try incognito mode

**Problem:** "App freezing"  
**Solution:**
1. Close unused tabs
2. Restart browser
3. Update browser
4. Check RAM usage

---

## 📞 SUPPORT

### **Self-Service**
- **Documentation:** hitro.app/docs
- **FAQ:** hitro.app/faq
- **Video Tutorials:** hitro.app/tutorials

### **Contact Support**
- **Email:** support@hitro.app (24h response)
- **Chat:** Bottom-right bubble (9am-5pm CET)
- **Phone:** +48 XXX XXX XXX (urgent only)

### **Report Bug**
- **GitHub:** github.com/hitro/issues
- **Email:** bugs@hitro.app

### **Feature Requests**
- **Roadmap:** hitro.app/roadmap
- **Vote:** upvote.hitro.app

---

## 🎓 TRAINING VIDEOS

**Coming Soon:**
- [ ] Getting Started (5 min)
- [ ] Submitting Expenses (3 min)
- [ ] Using AI Features (8 min)
- [ ] PM Approval Workflow (6 min)
- [ ] Client Budget Dashboard (7 min)

Watch at: **hitro.app/training**

---

**User Manual Complete!** ✅  
**Version:** 1.0.0  
**Last Updated:** January 7, 2026  

**Questions?** → support@hitro.app 📧
