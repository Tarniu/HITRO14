# 🛠️ HITRO - Przewodnik Implementacji

## Jak wdrożyć META INTEGRACJĘ w istniejącym kodzie

---

## Krok 1: Zastąp stare typy nowymi

### ❌ Przed (rozrzucone typy):

```typescript
// W App.tsx
type Project = { ... }

// W Orders.tsx
type Order = { ... }

// W Tasks.tsx
type Task = { ... }

// W Timeline.tsx
type Milestone = { ... }
```

### ✅ Po (zunifikowane):

```typescript
// Wszędzie używaj:
import { Order, OrderTask, ProjectMilestone } from './types/core';
```

**Akcja:**
1. Usuń wszystkie lokalne definicje `Order`, `Task`, `Project`
2. Zaimportuj z `/types/core.ts`
3. Zmień nazwy pól zgodnie z nowym modelem

---

## Krok 2: Zastąp localStorage nowymi funkcjami

### ❌ Przed:

```typescript
// Różne miejsca:
localStorage.setItem('orders', JSON.stringify(orders));
localStorage.setItem('tasks', JSON.stringify(tasks));
localStorage.setItem('events', JSON.stringify(events));
```

### ✅ Po:

```typescript
import {
  createOrder,
  getOrder,
  updateOrder,
  addTask,
  addEvent,
} from './services/unifiedProjectService';

// Wszystko w jednym miejscu
const order = createOrder({ ... });
addTask(order.id, taskData);
addEvent(order.id, eventData);
```

**Akcja:**
1. Znajdź wszystkie `localStorage.setItem` dotyczące orders/tasks/events
2. Zastąp funkcjami z `unifiedProjectService`
3. Usuń duplikaty logiki

---

## Krok 3: Integruj Wizard z Service

### ❌ Przed:

```typescript
// HybridWizardV3.tsx
const handleFinish = () => {
  const newOrder = {
    id: generateId(),
    // ... manual creation
  };
  
  localStorage.setItem('currentOrder', JSON.stringify(newOrder));
};
```

### ✅ Po:

```typescript
// HybridWizardV3.tsx
import { createOrder, generateTasksFromPackage } from './services/unifiedProjectService';
import { getPackage } from './services/packageService';

const handleFinish = () => {
  const pkg = getPackage(selectedPackageId);
  
  // Generate tasks from package
  const tasks = generateTasksFromPackage(
    orderId,
    pkg,
    startDate,
    removedTaskTypes // Tasks removed by client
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
  
  // Navigate to order
  navigate(`/orders/${order.id}`);
};
```

**Akcja:**
1. W `onComplete` wizarda wywołaj `createOrder()`
2. Użyj `generateTasksFromPackage()` dla tasków
3. Przekaż `brief` z wizarda do order
4. Usuń manual ID generation

---

## Krok 4: Integruj Events z Timeline

### ❌ Przed:

```typescript
// Manual timeline shift
const shiftTimeline = (days: number) => {
  milestones.forEach(m => {
    m.date = addDays(m.date, days);
  });
  // Ręcznie update tasks...
};
```

### ✅ Po:

```typescript
import { addEvent } from './services/unifiedProjectService';

// Event auto-shifts timeline
const event = addEvent(orderId, {
  type: 'CLIENT_DELAY',
  title: 'Client delayed approval',
  description: 'Script approval delayed by 3 days',
  responsibility: 'CLIENT',
  impactOnTimelineDays: 3, // Auto-shift!
  createdByUserId: currentUser.id,
});

// Timeline automatically shifted +3 days
```

**Akcja:**
1. Znajdź wszystkie ręczne `shiftTimeline` / `updateMilestones`
2. Zastąp przez `addEvent()` z `impactOnTimelineDays`
3. Usuń duplikaty shift logic

---

## Krok 5: Integruj Additional Fees z Events

### ❌ Przed:

```typescript
// Niezależne tworzenie fee
const fee = {
  id: generateId(),
  amount: 3000,
  description: 'Extra costs',
};

additionalFees.push(fee);
```

### ✅ Po:

```typescript
import { addEvent, addAdditionalFee } from './services/unifiedProjectService';

// 1. Create event
const event = addEvent(orderId, {
  type: 'SCOPE_CHANGE',
  title: 'Additional drone footage',
  description: 'Client requested drone shots',
  responsibility: 'CLIENT',
  impactOnTimelineDays: 2,
  createdByUserId: adminId,
  metadata: {
    estimatedCost: 5000,
    severity: 'medium',
  },
});

// 2. Create linked fee
const fee = addAdditionalFee(orderId, {
  name: 'Drone Footage Package',
  description: event.description,
  amount: 5000,
  currency: 'PLN',
  causeCategory: 'scope_change',
  relatedEventId: event.id, // LINKED!
  status: 'DRAFT',
  createdBy: adminId,
  paid: false,
});

// Event ↔ Fee są połączone
```

**Akcja:**
1. Wszystkie additional fees linkuj do events
2. Używaj `relatedEventId` dla traceability
3. Wyświetlaj w UI powiązanie event ↔ fee

---

## Krok 6: Integruj Talent Assignment

### ❌ Przed:

```typescript
// Różne miejsca assignują talenty
task.assignee = talentId;
projectTalents.push(talent);
```

### ✅ Po:

```typescript
import { assignTaskToTalent, assignTalentToProject } from './services/unifiedProjectService';

// 1. Assign talent to project
const talent = assignTalentToProject(orderId, {
  userId: talentProfile.userId,
  name: talentProfile.name,
  role: 'Director',
  assignedTasks: [],
  assignedBy: adminId,
  status: 'assigned',
});

// 2. Assign talent to specific tasks
assignTaskToTalent(orderId, task1.id, talent.userId, talent.name);
assignTaskToTalent(orderId, task2.id, talent.userId, talent.name);

// Talent automatically added to talent.assignedTasks array
```

**Akcja:**
1. Wszystkie talent assignments przez `assignTalentToProject()`
2. Task assignments przez `assignTaskToTalent()`
3. Usuń duplikaty talent management

---

## Krok 7: Integruj Role Views

### ❌ Przed:

```typescript
// Każdy komponent sam filtruje
const tasksToShow = currentUser.type === 'client'
  ? tasks.filter(t => t.ownerId === currentUser.id)
  : tasks;
```

### ✅ Po:

```typescript
import { Order, OrderTask } from './types/core';

// Centralna funkcja filtracji
function getVisibleTasks(order: Order, currentUser: User): OrderTask[] {
  if (currentUser.type === 'admin') {
    return order.tasks; // All tasks
  }
  
  if (currentUser.type === 'client') {
    // Only client tasks + critical milestones
    return order.tasks.filter(t =>
      t.ownerType === 'CLIENT' ||
      t.criticalForTimeline
    );
  }
  
  if (currentUser.type === 'talent') {
    // Only assigned tasks
    return order.tasks.filter(t =>
      t.ownerUserId === currentUser.id
    );
  }
  
  return [];
}

// Użycie:
const visibleTasks = getVisibleTasks(order, currentUser);
```

**Akcja:**
1. Stwórz helper functions dla każdej roli
2. Użyj tych samych funkcji wszędzie
3. Usuń rozproszoną logikę filtracji

---

## Krok 8: Integruj Notifications

### ❌ Przed:

```typescript
// Ręczne tworzenie notyfikacji
notifications.push({
  userId: clientId,
  message: 'Task assigned',
});
```

### ✅ Po:

```typescript
import { createNotification } from './services/notificationService';

// Automatyczne przy events
onTaskAssigned(task, talent) {
  createNotification({
    recipientUserId: talent.userId,
    type: 'TASK_ASSIGNED',
    priority: 'IMPORTANT',
    title: 'New Task',
    message: `You've been assigned: ${task.name}`,
    projectId: task.projectId,
    taskId: task.id,
    actionUrl: `/projects/${task.projectId}?task=${task.id}`,
  });
}

onEventCreated(event) {
  if (event.responsibility === 'CLIENT') {
    createNotification({
      recipientUserId: order.clientId,
      type: 'SCHEDULE_CHANGE',
      priority: event.impactOnTimelineDays > 5 ? 'CRITICAL' : 'IMPORTANT',
      title: 'Timeline Changed',
      message: event.title,
      projectId: event.projectId,
    });
  }
}
```

**Akcja:**
1. Hook notifications do wszystkich kluczowych events
2. Używaj role-appropriate notifications
3. Linkuj do konkretnych actions

---

## Krok 9: Payment & Stage 3 Lock

### ❌ Przed:

```typescript
// Brak blokady postprod
const canStartPostprod = true;
```

### ✅ Po:

```typescript
import { canStartStage3, markBaseCompensationPaid } from './services/unifiedProjectService';

// Check before starting postprod
if (order.currentStage === 'postprod' && !canStartStage3(order)) {
  showWarning({
    title: 'Stage 3 Locked',
    message: 'Post-production is locked until base compensation is paid.',
    action: 'Contact admin to unlock',
  });
  return;
}

// Mark paid
onPaymentReceived(orderId, paymentData) {
  markBaseCompensationPaid(orderId);
  
  // Auto notification
  createNotification({
    recipientUserId: order.clientId,
    type: 'PAYMENT_RECEIVED',
    title: 'Payment Confirmed',
    message: 'Your project can now proceed to all stages!',
  });
}
```

**Akcja:**
1. Implementuj `canStartStage3()` check wszędzie gdzie postprod
2. Blokuj UI dla locked stage
3. Clear messaging o dlaczego locked

---

## Krok 10: Activity Log everywhere

### ❌ Przed:

```typescript
// Brak activity tracking
updateTask(taskId, { status: 'completed' });
```

### ✅ Po:

```typescript
import { updateTask } from './services/unifiedProjectService';

// Automatyczne logowanie w service
updateTask(orderId, taskId, { status: 'completed' });
// → Internally logs: "Task 'Script Writing' completed"

// Activity log widoczny:
<ActivityFeed 
  activities={order.activityLog}
  userType={currentUser.type}
/>
```

**Akcja:**
1. Service functions automatically log
2. Display activity log w project view
3. Filter by role

---

## 🎯 Checklist Migracji

### Typy & Models
- [ ] Zaimportować `/types/core.ts` wszędzie
- [ ] Usunąć lokalne type definitions
- [ ] Zmienić nazwy pól (e.g., `Project` → `Order`)
- [ ] Dodać `ownerType` do wszystkich tasks

### Services
- [ ] Używać `unifiedProjectService` zamiast localStorage
- [ ] Migrować dane z localStorage do nowego formatu
- [ ] Usunąć duplikaty storage logic

### Wizard Integration
- [ ] Wywołać `createOrder()` w `onComplete`
- [ ] Użyć `generateTasksFromPackage()`
- [ ] Przekazać `brief` do order
- [ ] Link brand z profilu

### Events & Timeline
- [ ] Wszystkie zmiany timeline przez `addEvent()`
- [ ] Usunąć manual shift functions
- [ ] Auto-detect delays

### Financials
- [ ] Używać `order.financials` dla wszystkiego
- [ ] Link additional fees do events
- [ ] Implementować Stage 3 lock

### Talent Management
- [ ] Wszystkie assignments przez service functions
- [ ] Respect `clientFacing` flag
- [ ] Auto-assign logic

### Role Views
- [ ] Centralne filtering functions
- [ ] Enforce permissions
- [ ] Hide sensitive data per role

### Notifications
- [ ] Hook do wszystkich major events
- [ ] Role-appropriate content
- [ ] Link to actions

### Testing
- [ ] Test scenariusz 1 (prosty)
- [ ] Test scenariusz 2 (średni z modyfikacją)
- [ ] Test scenariusz 3 (złożony z eventami)
- [ ] Verify data persistence
- [ ] Verify role views

---

## 🚨 Common Pitfalls

### 1. Duplikacja danych

❌ **ZŁE:**
```typescript
// Tasks w 2 miejscach
order.tasks = [...];
separateTasks = [...];
```

✅ **DOBRE:**
```typescript
// Tasks TYLKO w order
order.tasks = [...];

// Wszędzie używaj:
const tasks = getOrder(orderId).tasks;
```

### 2. Manual timeline shifts

❌ **ZŁE:**
```typescript
milestone.date = addDays(milestone.date, 3);
task.endDate = addDays(task.endDate, 3);
```

✅ **DOBRE:**
```typescript
addEvent(orderId, {
  type: 'CLIENT_DELAY',
  impactOnTimelineDays: 3,
  // Auto-shifts everything
});
```

### 3. Niespójne statuses

❌ **ZŁE:**
```typescript
// Różne miejsca różne statusy
order.status = 'active';
// vs
order.status = 'in_progress';
```

✅ **DOBRE:**
```typescript
// Używaj enuma
import { ProjectStatus } from './types/core';

order.status: ProjectStatus = 'in_progress';
```

### 4. Brak owner type

❌ **ZŁE:**
```typescript
const task = {
  name: 'Review',
  // ownerType missing!
};
```

✅ **DOBRE:**
```typescript
const task = {
  name: 'Review',
  ownerType: 'CLIENT', // ALWAYS set!
  ownerUserId: clientId,
};
```

### 5. Missing activity log

❌ **ZŁE:**
```typescript
// Silent updates
task.status = 'completed';
```

✅ **DOBRE:**
```typescript
// Use service (auto-logs)
updateTask(orderId, taskId, { status: 'completed' });
// → Logs: "Task completed"
```

---

## 📝 Migration Script Example

```typescript
/**
 * Migration script: Old format → New unified format
 */

function migrateToUnifiedFormat() {
  // 1. Load old data
  const oldOrders = JSON.parse(localStorage.getItem('orders') || '[]');
  const oldTasks = JSON.parse(localStorage.getItem('tasks') || '[]');
  const oldEvents = JSON.parse(localStorage.getItem('events') || '[]');
  
  // 2. Convert to new format
  oldOrders.forEach(oldOrder => {
    const newOrder: Order = {
      id: oldOrder.id,
      orderNumber: oldOrder.orderNumber || generateOrderNumber(),
      
      clientId: oldOrder.clientId,
      clientName: oldOrder.clientName,
      brandId: oldOrder.brandId,
      packageId: oldOrder.packageId,
      packageName: oldOrder.packageName,
      
      status: mapOldStatus(oldOrder.status),
      currentStage: mapOldStage(oldOrder.stage),
      
      createdAt: oldOrder.createdAt,
      startDate: oldOrder.startDate,
      expectedEndDate: oldOrder.endDate,
      
      tasks: oldTasks
        .filter(t => t.orderId === oldOrder.id)
        .map(oldTask => ({
          ...oldTask,
          ownerType: inferOwnerType(oldTask),
          projectId: oldOrder.id,
        })),
      
      talents: oldOrder.assignedTalents || [],
      locations: oldOrder.locations || [],
      gear: oldOrder.gear || [],
      milestones: oldOrder.milestones || [],
      
      financials: {
        projectId: oldOrder.id,
        currency: 'PLN',
        baseCompensation: {
          amount: oldOrder.price || 0,
          paid: oldOrder.paid || false,
        },
        additionalFees: oldOrder.additionalCosts || [],
        totalRevenue: calculateTotalRevenue(oldOrder),
        stage3Locked: true,
      },
      
      events: oldEvents.filter(e => e.projectId === oldOrder.id),
      chatMessages: oldOrder.chat || [],
      activityLog: oldOrder.activity || [],
      
      updatedAt: new Date().toISOString(),
    };
    
    // Save in new format
    localStorage.setItem(`order_${newOrder.id}`, JSON.stringify(newOrder));
  });
  
  // 3. Clean old data
  localStorage.removeItem('orders');
  localStorage.removeItem('tasks');
  localStorage.removeItem('events');
  
  console.log('✅ Migration completed!');
}

function inferOwnerType(oldTask: any): TaskOwnerType {
  if (oldTask.isClientTask) return 'CLIENT';
  if (oldTask.assignedTo) return 'TALENT';
  if (oldTask.internal) return 'ADMIN';
  return 'TALENT'; // Default
}

function mapOldStatus(oldStatus: string): ProjectStatus {
  const mapping: Record<string, ProjectStatus> = {
    'new': 'confirmed',
    'active': 'in_progress',
    'done': 'completed',
    'cancelled': 'cancelled',
  };
  return mapping[oldStatus] || 'confirmed';
}
```

---

**READY TO MIGRATE! 🚀**

Po wykonaniu wszystkich kroków aplikacja będzie w pełni zintegrowana i production-ready.
