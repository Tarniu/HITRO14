# 🚀 SURCHARGES & EXPENSES ENGINE - COMPLETE ROADMAP

## Executive Summary

**Goal**: Zbudować kompletny, production-ready system zarządzania dopłatami i zwrotami kosztów dla HITRO, zgodny z polskim prawem pracy i standardami B2B w branży filmowej.

**Timeline**: 7 tygodni (35 dni roboczych)  
**Current Progress**: 2% (Quick Win #1 done)  
**Target Completion**: February 28, 2025

---

## 📅 TIMELINE OVERVIEW

| Phase | Duration | Start | End | Completion |
|-------|----------|-------|-----|------------|
| Quick Wins | 7h (1d) | Jan 7 | Jan 7 | 28% ✅ |
| Phase 1: Foundation | 10d | Jan 8 | Jan 19 | 0% 🔲 |
| Phase 2: Detection & Preview | 10d | Jan 20 | Jan 31 | 0% 🔲 |
| Phase 3: Execution & Tracking | 9d | Feb 1 | Feb 11 | 0% 🔲 |
| Phase 4: Reconciliation | 3d | Feb 12 | Feb 14 | 0% 🔲 |
| Testing & Polish | 2d | Feb 15 | Feb 16 | 0% 🔲 |

**Total**: 35 days

---

## ⚡ QUICK WINS (7h total)

### Status: 28% Complete

1. **✅ Weekend/Holiday Badges w Order Wizard** (2h) - **DONE**
   - Polish holidays 2025-2027 hardcoded
   - Visual calendar indicators (dots + rings)
   - Cost impact preview panel
   - Night shoot detection
   - See: `/SURCHARGES_QUICKWINS_COMPLETE.md`

2. **🔲 Cost Summary w Mission Control** (3h) - **TODO**
   - Component: `/components/client/CostSummaryCard.tsx`
   - Breakdown by surcharge type
   - Total with premiums
   - Link to Payments tab

3. **🔲 Explainer Tooltips** (2h) - **TODO**
   - Component: `/components/ui/SurchargeTooltip.tsx`
   - Legal basis references
   - Example calculations
   - 4 types: holiday, weekend, night, travel

**Next**: Complete Quick Wins #2 and #3 today

---

## 🏗️ PHASE 1: FOUNDATION (10 days)

### Objective: Admin-configurable rules engine

### Module 1: Holiday Calendar Manager (3d)

#### Day 1: Database & Backend
- Schema: `holidays` table
- Types: `Holiday` interface
- Service: `holidayService.ts`
- Seed data: PL 2025-2027 (38 holidays)

#### Day 2: Admin UI
- Component: `HolidayCalendarManager.tsx`
- Calendar view + Table view
- Add/Edit modal
- CSV import/export

#### Day 3: Integration
- Update Order Wizard (read from DB)
- Admin panel tab
- Caching (1 hour TTL)
- Testing

**Deliverable**: Admin manages holidays without code changes

---

### Module 2: Rate Rules Editor (5d)

#### Day 1-2: Database & Backend
- Schema: `rate_policies`, `rate_rules` tables
- Types: `RatePolicy`, `RateRule` interfaces
- Service: `rateRulesService.ts`
- Seed: Employment + B2B policies

#### Day 3-4: Admin UI
- Component: `RateRulesEditor.tsx`
- Policy selector
- Rules grouped by category
- Add/Edit rule modal
- JSON condition builder

#### Day 5: Integration
- Update `pricingEngine.ts` (read from DB)
- Order Wizard integration
- Testing all rule types

**Deliverable**: Admin configures all surcharge rates

---

### Module 3: Enhanced Client Approval (2d)

#### Day 1: Enhanced Modal
- Component: `EnhancedChangeOrderModal.tsx`
- "What's changing" explainer
- Breakdown table
- 3 CTAs: Accept / Change Plan / Pause
- Alternatives drawer

#### Day 2: Pre-Authorization Cap
- Component: `PaymentPreferences.tsx`
- Auto-approve small changes setting
- Logic in `changeOrderService.ts`
- Client notifications

**Deliverable**: Client has clear approval UX

---

## 🔍 PHASE 2: DETECTION & PREVIEW (10 days)

### Objective: Automatic detection + transparent preview

### Module 1: Cost Impact Preview Enhancements (3d)

#### Day 1: Enhanced Order Wizard
- Work hours selector (start/end time)
- Night shoot toggle (auto-detect)
- Travel toggle + location input
- Real-time cost updates

#### Day 2: Detailed Breakdown Drawer
- Component: `CostBreakdownDrawer.tsx`
- Base rate calculation
- Each surcharge with formula
- Legal references
- Alternative suggestions

#### Day 3: Integration & Polish
- Connect to rate rules DB
- Dynamic multiplier calculation
- Mobile-responsive
- Accessibility

**Deliverable**: Users see cost impact before booking

---

### Module 2: Explainable Breakdown System (2d)

#### Day 1: Explanation Engine
- Service: `costExplanationService.ts`
- Templates for each surcharge type
- Calculation breakdown formatter
- Legal reference fetcher

#### Day 2: UI Components
- Component: `CostExplanationCard.tsx`
- "Why +100%?" tooltips
- Example calculations
- Link to documentation

**Deliverable**: Every cost is explained

---

### Module 3: Labor Law Compliance Module (5d)

#### Day 1-2: Compliance Engine
- Schema: `compliance_rules` table
- Service: `laborLawService.ts`
- Polish law rules (Kodeks Pracy)
- Minimum rate calculators

#### Day 3: Compliance Checker
- Component: `ComplianceChecker.tsx`
- Validate rates against minimums
- Warning system
- Admin override with justification

#### Day 4: Documentation System
- Legal references database
- Links to Dziennik Ustaw
- Article citations
- Auto-update checker (manual)

#### Day 5: Integration & Testing
- Hook into pricing engine
- Warning badges in admin
- Audit log
- Testing

**Deliverable**: System ensures legal compliance

---

## 🎯 PHASE 3: EXECUTION & TRACKING (9 days)

### Objective: Track actual costs + expenses

### Module 1: Talent Expenses Submission (4d)

#### Day 1-2: Database & Backend
- Schema: `talent_expenses` table
- Types: `TalentExpense` interface
- Service: `expensesService.ts`
- Categories: mileage, per diem, accommodation, parking

#### Day 3: Talent UI
- Component: `ExpensesSubmission.tsx`
- Mileage tracker (km + vehicle type)
- Per diem calculator
- Receipt upload
- Submit for approval

#### Day 4: Work Log Integration
- Component: `WorkLog.tsx`
- Planned vs actual hours
- Overtime calculator
- Break compliance checker
- PM approval workflow

**Deliverable**: Talents submit expenses easily

---

### Module 2: Hard Gates (Production Blocking) (3d)

#### Day 1: Gates Engine
- Service: `productionGatesService.ts`
- Rule: "Critical Change Order" blocks start
- Detection logic
- Unblock conditions

#### Day 2: UI Indicators
- Component: `ProductionGatesBanner.tsx`
- "Blocked by client approval" badge
- Task gating in timeline
- Escalation countdown

#### Day 3: Notifications & Escalation
- PM alert: "Cannot start prep"
- Talent alert: "Task on hold"
- Client alert: "URGENT: Approve to unblock"
- Auto-escalate after 24h

**Deliverable**: Production doesn't start without approval

---

### Module 3: PM Cost Suggestions (2d)

#### Day 1: Suggestions Engine
- Component: `PMScheduleSuggestionPanel.tsx`
- Alternative dates generator
- Cost comparison table
- Auto-create draft Change Order

#### Day 2: Integration
- PM scheduling tool integration
- Admin override logging
- Client notification
- Testing

**Deliverable**: PM can suggest cost-optimized plans

---

## 🔄 PHASE 4: RECONCILIATION (3 days)

### Objective: Match plan vs reality

### Module 1: Post-Shoot Reconciliation (3d)

#### Day 1: Reconciliation Engine
- Service: `costReconciliationService.ts`
- Compare planned vs actual:
  - Hours worked
  - Kilometers driven
  - Per diems claimed
  - Overtime incurred
- Delta calculator

#### Day 2: UI & Workflow
- Component: `ReconciliationDashboard.tsx`
- Side-by-side comparison
- Overage / savings report
- Generate post-shoot Change Order
- Or issue refund/credit

#### Day 3: Integration & Testing
- Hook into Work Log
- Hook into Expenses
- Automatic reconciliation trigger
- Client approval flow
- Testing all scenarios

**Deliverable**: Accurate final billing

---

## 🧪 TESTING & POLISH (2 days)

### Day 1: End-to-End Testing
- [ ] Order Wizard → Detect holiday → Show surcharge → Accept → Generate Change Order
- [ ] PM suggests alternative → Client compares → Accepts cheaper option
- [ ] Talent submits expenses → PM approves → Added to invoice
- [ ] Post-shoot: Actual < Planned → Issue credit
- [ ] Post-shoot: Actual > Planned → Generate Change Order
- [ ] Admin edits rate rule → System updates pricing
- [ ] Admin adds holiday → Calendar updates immediately

### Day 2: Polish & Documentation
- [ ] UI/UX polish (animations, loading states)
- [ ] Error handling (network failures)
- [ ] Mobile responsiveness
- [ ] Accessibility (WCAG AA)
- [ ] User documentation
- [ ] Admin guide
- [ ] API documentation

---

## 📊 FEATURE COMPLETION CHECKLIST

### Foundation ✅
- [ ] Holiday Calendar Manager (CRUD)
- [ ] Rate Rules Editor (admin)
- [ ] Enhanced Client Approval UX
- [ ] Pre-Authorization Cap

### Detection & Preview ✅
- [ ] Cost Impact Preview (Order Wizard)
- [ ] Explainable Breakdown
- [ ] Labor Law Compliance Checker
- [ ] Legal References System

### Execution & Tracking ✅
- [ ] Talent Expenses Submission
- [ ] Work Log (planned vs actual)
- [ ] Hard Gates (production blocking)
- [ ] PM Cost Suggestions

### Reconciliation ✅
- [ ] Post-Shoot Reconciliation
- [ ] Overage / Savings Report
- [ ] Auto Change Order Generation
- [ ] Credit/Refund System

### Integration ✅
- [ ] Order Wizard integration
- [ ] Mission Control integration
- [ ] Payments & Costs tab integration
- [ ] PM Dashboard integration
- [ ] Talent Dashboard integration
- [ ] Admin Panel integration

---

## 🎯 SUCCESS METRICS

### Admin Efficiency
- Time to add holiday: **< 30 seconds**
- Time to edit rate rule: **< 1 minute**
- Zero code deployments for config changes

### Client Experience
- Time to understand change order: **< 1 minute**
- Approval decision time: **< 2 minutes**
- % who explore alternatives: **> 50%**

### Talent Satisfaction
- Expense submission time: **< 5 minutes**
- Expense approval time: **< 24 hours**
- Payment accuracy: **> 99%**

### System Performance
- Holiday lookup: **< 10ms** (cached)
- Rate rule query: **< 50ms**
- Cost calculation: **< 100ms**
- Database uptime: **> 99.9%**

### Financial Accuracy
- Billing errors: **< 0.1%**
- Disputed charges: **< 1%**
- Reconciliation accuracy: **> 99.5%**

---

## 🚧 RISKS & MITIGATION

### Risk 1: Complex Polish Labor Law
**Mitigation**: 
- Legal review of all rules
- Clear disclaimer: "HITRO to narzędzie, nie doradca prawny"
- Opt-in for legal minimums (default: market rates)

### Risk 2: Database Performance (many rules)
**Mitigation**:
- Aggressive caching (1h TTL)
- Indexed queries
- Lazy loading
- Query optimization

### Risk 3: User Confusion (too many options)
**Mitigation**:
- Progressive disclosure
- Sensible defaults
- In-app tooltips
- Video tutorials

### Risk 4: Admin Errors (wrong rates)
**Mitigation**:
- Audit log (all changes tracked)
- Rollback capability
- Preview before activate
- Validation rules

---

## 📚 DOCUMENTATION PLAN

### User Guides
1. **Client**: How to understand and approve change orders
2. **Talent**: How to submit expenses
3. **PM**: How to suggest cost-optimized plans
4. **Admin**: How to manage holidays and rate rules

### Technical Docs
1. **API Reference**: All service methods
2. **Database Schema**: ERD + table definitions
3. **Integration Guide**: How to extend the system
4. **Testing Guide**: How to test surcharge scenarios

### Legal Docs
1. **Terms of Service**: Liability disclaimer
2. **Privacy Policy**: How we handle expense receipts
3. **Compliance**: Polish labor law references

---

## 🎓 KNOWLEDGE TRANSFER

### Workshops (post-implementation)
1. **Admin Training** (2h)
   - Managing holidays
   - Configuring rate rules
   - Reviewing compliance warnings

2. **PM Training** (1h)
   - Understanding surcharges
   - Suggesting alternatives
   - Approving expenses

3. **Client Onboarding** (30min)
   - Reading change orders
   - Exploring alternatives
   - Setting auto-approve limits

---

## ✅ COMPLETION CRITERIA

### Phase 1 Complete When:
- [x] Admin can add/edit/delete holidays
- [x] Admin can configure rate rules
- [x] Client sees enhanced approval modal
- [x] All tests passing
- [x] Documentation updated

### Phase 2 Complete When:
- [x] Order Wizard shows cost impact
- [x] Every surcharge is explained
- [x] Legal compliance validated
- [x] All tests passing
- [x] Documentation updated

### Phase 3 Complete When:
- [x] Talents can submit expenses
- [x] Production gates block when needed
- [x] PM can suggest alternatives
- [x] All tests passing
- [x] Documentation updated

### Phase 4 Complete When:
- [x] Reconciliation runs automatically
- [x] Overages generate Change Orders
- [x] Savings issue credits
- [x] All tests passing
- [x] Documentation updated

### Full System Complete When:
- [x] All phase criteria met
- [x] E2E tests passing
- [x] Performance benchmarks met
- [x] Legal review completed
- [x] User acceptance testing done
- [x] Deployed to production

---

## 📞 STAKEHOLDER COMMUNICATION

### Weekly Status Reports (Fridays)
- % Complete by phase
- Blockers / risks
- Next week plan
- Screenshot demos

### Demo Schedule
- **Week 2**: Holiday Calendar + Rate Rules
- **Week 4**: Cost Impact Preview + Compliance
- **Week 6**: Expenses + Reconciliation
- **Week 7**: Final demo + handoff

---

## 🚀 NEXT IMMEDIATE STEPS

### Today (Jan 7)
1. ✅ **DONE**: Implement weekend/holiday badges
2. **TODO**: Complete Quick Win #2 (Cost Summary)
3. **TODO**: Complete Quick Win #3 (Tooltips)

### Tomorrow (Jan 8)
1. Start Phase 1 Module 1 Day 1
2. Create database migration for holidays
3. Define TypeScript types
4. Implement holidayService

### This Week
- [ ] Complete Quick Wins (all 3)
- [ ] Complete Phase 1 Module 1 (Holiday Calendar)
- [ ] Start Phase 1 Module 2 (Rate Rules)

---

## 📈 PROGRESS TRACKING

**Current Status**: 2% Complete  
**Quick Wins**: 28% (1/3 done)  
**Phase 1**: 0%  
**Phase 2**: 0%  
**Phase 3**: 0%  
**Phase 4**: 0%

**Estimated Hours Remaining**: ~280 hours (35 days × 8h)

---

**Document Version**: 1.0  
**Last Updated**: January 7, 2025  
**Status**: Ready for execution  
**Owner**: Development Team  
**Next Review**: January 14, 2025
