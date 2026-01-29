# 🚧 META INTEGRACJA - W TRAKCIE

## Status: 30% Complete ✅

---

## ✅ Co zostało UKOŃCZONE:

### 1. **Zunifikowany Model Danych** ✅
- [x] `/types/core.ts` - kompletne typy Order, OrderTask, etc.
- [x] Wszystkie 19 typów eventów
- [x] ProjectFinancials (base + additional unified)
- [x] Helper functions (getProjectProgress, getTotalDelay, etc.)

### 2. **Unified Project Service** ✅
- [x] `/services/unifiedProjectService.ts` - centralne zarządzanie
- [x] createOrder(), updateOrder(), getOrder()
- [x] addTask(), updateTask(), assignTaskToTalent()
- [x] addEvent() - auto shift timeline
- [x] addAdditionalFee() - linked to events
- [x] markBaseCompensationPaid() - unlock Stage 3
- [x] Activity log automatyczny
- [x] localStorage persistence

### 3. **Migration & Integration Tools** ✅
- [x] `/utils/orderMigration.ts` - konwersja legacy ↔ unified
- [x] `/hooks/useUnifiedOrders.ts` - React integration
- [x] `/contexts/OrderContext.tsx` - zaktualizowany import

### 4. **Dokumentacja** ✅
- [x] META_INTEGRATION_README.md - pełny przegląd
- [x] IMPLEMENTATION_GUIDE.md - przewodnik wdrożenia
- [x] USER_PROFILES_README.md - system profili
- [x] PROJECT_EVENTS_README.md - system eventów

---

## 🔄 W TRAKCIE (Next 48h):

### 5. **Aktualizacja Komponentów**
- [ ] Update `OrderWizardV3` - use createOrder()
- [ ] Update `QuickBriefWizard` - use createOrder()
- [ ] Update `OrderDetailView` - use unified Order type
- [ ] Update `TasksTab` - use OrderTask type
- [ ] Update `FinancialsTab` - use ProjectFinancials
- [ ] Update `ProjectEventsTab` - use addEvent()
- [ ] Update `TalentsCrewTab` - use assignTalent()

### 6. **Mock Data Migration**
- [ ] Update `/data/mockData.ts` - generate unified Orders
- [ ] Create migration script for existing localStorage
- [ ] Test data persistence across refreshes

### 7. **Auto-Assignment Integration**
- [ ] Update `autoAssignmentEngine.ts` - use assignTalentToProject()
- [ ] Respect `clientFacing` flag
- [ ] Auto-match based on skills
- [ ] Update TalentPanel filters

---

## 📝 JAK UŻYWAĆ (Dla Developerów):

### Tworzenie nowego projektu:

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';
import { generateTasksFromPackage } from '../services/unifiedProjectService';

function MyWizardComponent() {
  const { createOrder } = useUnifiedOrders();
  
  const handleFinish = () => {
    // Generate tasks from package
    const pkg = getPackage(selectedPackageId);
    const tasks = generateTasksFromPackage(
      'temp_id',
      pkg,
      startDate,
      removedTaskTypes
    );
    
    // Create order
    const order = createOrder({
      clientId: currentUser.id,
      clientName: currentUser.name,
      brandId: selectedBrand?.id,
      packageId: pkg.id,
      packageName: pkg.name,
      brief: completedBrief,
      customTasks: tasks,
      startDate,
    });
    
    // Navigate
    navigate(`/orders/${order.id}`);
  };
  
  return <Button onClick={handleFinish}>Create Order</Button>;
}
```

### Dodawanie taska:

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';

function AddTaskButton({ orderId }: { orderId: string }) {
  const { addTaskToOrder } = useUnifiedOrders();
  
  const handleAddTask = () => {
    addTaskToOrder(orderId, {
      name: 'Color Grading',
      description: 'Professional color correction',
      type: 'color',
      ownerType: 'TALENT',
      role: 'colorist',
      stage: 'postprod',
      estimatedDuration: 2,
      criticalForTimeline: true,
      status: 'not_started',
      progress: 0,
    });
  };
  
  return <Button onClick={handleAddTask}>Add Color Grading</Button>;
}
```

### Assignowanie talenta:

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';

function AssignTalentButton({ orderId, taskId, talent }: any) {
  const { assignTalent, addTalentToProject } = useUnifiedOrders();
  
  const handleAssign = () => {
    // 1. Add talent to project (if not already)
    addTalentToProject(orderId, {
      userId: talent.userId,
      name: talent.name,
      role: talent.role,
      assignedTasks: [],
      assignedBy: currentUser.id,
      status: 'assigned',
    });
    
    // 2. Assign talent to task
    assignTalent(orderId, taskId, talent.userId, talent.name);
  };
  
  return <Button onClick={handleAssign}>Assign {talent.name}</Button>;
}
```

### Dodawanie eventu (opóźnienie):

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';

function ReportDelayButton({ orderId }: { orderId: string }) {
  const { addEventToProject } = useUnifiedOrders();
  
  const handleReportDelay = () => {
    addEventToProject(orderId, {
      type: 'CLIENT_DELAY',
      title: 'Client delayed script approval',
      description: 'Script approval was delayed by 3 days due to internal review process',
      responsibility: 'CLIENT',
      impactOnTimelineDays: 3, // Auto-shifts timeline!
      createdByUserId: currentUser.id,
    });
    
    // Timeline automatically shifted +3 days
    // Notification sent to client
    // Activity logged
  };
  
  return <Button onClick={handleReportDelay}>Report Delay</Button>;
}
```

### Dodawanie kosztów dodatkowych:

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';

function AddAdditionalFeeButton({ orderId, eventId }: any) {
  const { addFeeToProject } = useUnifiedOrders();
  
  const handleAddFee = () => {
    addFeeToProject(orderId, {
      name: 'Additional Shooting Day',
      description: 'Weather delay required rescheduling',
      amount: 3000,
      currency: 'PLN',
      causeCategory: 'force_majeure',
      relatedEventId: eventId, // Link to event
      status: 'DRAFT',
      createdBy: currentUser.id,
      paid: false,
    });
    
    // totalRevenue recalculated
    // Notification sent
  };
  
  return <Button onClick={handleAddFee}>Add Fee</Button>;
}
```

### Płatność:

```typescript
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';

function MarkPaidButton({ orderId }: { orderId: string }) {
  const { markPaid } = useUnifiedOrders();
  
  const handleMarkPaid = () => {
    markPaid(orderId);
    
    // Status → confirmed
    // Stage 3 unlocked
    // Notification sent
    // Activity logged
  };
  
  return <Button onClick={handleMarkPaid}>Mark as Paid</Button>;
}
```

---

## 🎯 Priority Next Steps:

### HIGH PRIORITY (This Week):

1. **Update OrderWizardV3** ✅ Must use createOrder()
2. **Update OrderDetailView** ✅ Must use unified Order type
3. **Update TasksTab** ✅ Must use OrderTask + ownerType
4. **Test End-to-End Flow** ✅ Wizard → Order → Tasks → Events

### MEDIUM PRIORITY (Next Week):

5. **Update TalentPanel** - auto-assignment with new model
6. **Update FinancialsTab** - show base + additional breakdown
7. **Update Timeline** - use milestones + events
8. **Migration Script** - convert existing localStorage data

### LOW PRIORITY (Future):

9. **Supabase Migration** - replace localStorage
10. **Real-time Sync** - WebSocket updates
11. **Analytics Dashboard** - project health metrics
12. **Performance Optimization** - lazy loading

---

## ⚠️ Breaking Changes:

### Import Changes:

```typescript
// ❌ OLD
import { Order } from '../App';

// ✅ NEW
import { Order } from '../types/core';
```

### Hook Changes:

```typescript
// ❌ OLD
import { useOrders } from '../contexts/OrderContext';
const { addOrder } = useOrders();

// ✅ NEW
import { useUnifiedOrders } from '../hooks/useUnifiedOrders';
const { createOrder } = useUnifiedOrders();
```

### Task Creation:

```typescript
// ❌ OLD
const task = {
  name: 'Edit',
  assigneeId: talentId,
};

// ✅ NEW
const task = {
  name: 'Edit',
  ownerType: 'TALENT', // MUST SET!
  ownerUserId: talentId,
  role: 'editor',
  stage: 'postprod',
  criticalForTimeline: true,
  status: 'not_started',
};
```

---

## 🧪 Testing:

### Manual Test Scenarios:

```bash
# Scenario 1: Simple Order
1. Go to Filmshop
2. Select "Quick Promo 0:45"
3. Complete Quick Brief
4. Click "Order"
5. ✅ Order created with correct tasks
6. ✅ Timeline generated
7. ✅ Financials set

# Scenario 2: Order with Event
1. Open existing order
2. Go to Events tab
3. Create "CLIENT_DELAY" event (+3 days)
4. ✅ Timeline shifted automatically
5. ✅ Milestones updated
6. ✅ Activity logged

# Scenario 3: Additional Fee
1. Open order with event
2. Go to Financials tab
3. Add additional fee linked to event
4. ✅ totalRevenue updated
5. ✅ Fee linked to event
6. ✅ Client notified
```

---

## 📊 Progress Tracking:

| Module | Status | Priority | ETA |
|--------|--------|----------|-----|
| Core Types | ✅ Complete | Critical | Done |
| Unified Service | ✅ Complete | Critical | Done |
| Migration Utils | ✅ Complete | High | Done |
| React Hooks | ✅ Complete | High | Done |
| OrderWizardV3 | 🔄 In Progress | Critical | Today |
| OrderDetailView | 🔄 In Progress | Critical | Today |
| TasksTab | 📋 Pending | High | Tomorrow |
| FinancialsTab | 📋 Pending | High | Tomorrow |
| EventsTab | 📋 Pending | Medium | Next Week |
| TalentPanel | 📋 Pending | Medium | Next Week |
| Mock Data | 📋 Pending | Low | Next Week |

---

## 🆘 Need Help?

1. **Read Documentation:**
   - `META_INTEGRATION_README.md` - overview
   - `IMPLEMENTATION_GUIDE.md` - step-by-step
   - `types/core.ts` - all types

2. **Check Examples:**
   - See code examples above
   - Look at `unifiedProjectService.ts`
   - Review `useUnifiedOrders.ts`

3. **Common Issues:**
   - "Order not persisting" → Check if using createOrder() from hook
   - "ownerType missing" → Always set ownerType for tasks
   - "Timeline not updating" → Use addEvent() not manual updates

---

**Last Updated:** $(date)
**Next Review:** Tomorrow
**Status:** 🟡 In Progress (30% done)
