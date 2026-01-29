# 📧 DATA PERSISTENCE AUDIT - PHASE 3: Messages & Notifications

**Date:** 2026-01-24  
**Status:** 🔍 AUDIT IN PROGRESS  
**Scope:** Order messages + In-app notifications

---

## 📋 EXECUTIVE SUMMARY

### 🔴 CRITICAL FINDINGS

1. **Order Messages (Chat) - ❌ ZERO DATABASE PERSISTENCE**
   - **Location:** `src/contexts/ChatContext.tsx`
   - **Problem:** Messages stored ONLY in React state (`useState<ChatMessage[]>([])`)
   - **Impact:** All chat history LOST on page refresh
   - **Severity:** CRITICAL - Data loss

2. **In-App Notifications - ⚠️ PARTIAL PERSISTENCE (localStorage only)**
   - **Location:** `src/components/NotificationBell.tsx`, `src/components/notifications/NotificationCenter.tsx`
   - **Problem:** Notifications saved to localStorage, NOT Supabase
   - **Impact:** No cross-device sync, no admin visibility, lost if localStorage cleared
   - **Severity:** HIGH - Feature incomplete

### 🟡 INFRASTRUCTURE STATUS

- **Database Tables:** ❌ NOT FOUND
  - `order_messages` - does NOT exist
  - `notifications` - does NOT exist
  - Only audit trail in `initial_schema.sql` (audit_log table exists)

- **Migration Files Checked:**
  - `20251211000001_initial_schema.sql` - Has orders, order_tasks, audit_log (NO messages/notifications tables)
  - No migration creates `order_messages` or `notifications` tables

---

## 🔍 DETAILED AUDIT

### 1. ORDER MESSAGES (CHAT SYSTEM)

#### Current Implementation

**File:** `/src/contexts/ChatContext.tsx` (165 lines)

```typescript
export function ChatProvider({ children }: ChatProviderProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [readStates, setReadStates] = useState<ChatReadState[]>([]);
  const [activeChatOrderId, setActiveChatOrderId] = useState<string | null>(null);

  // Send a user message
  const sendMessage = useCallback((
    orderId: string,
    senderUserId: string,
    senderRole: "CLIENT" | "TALENT" | "ADMIN",
    content: string,
    attachments?: ChatAttachment[],
    authorName?: string
  ): ChatMessage => {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      orderId,
      type: "USER",
      senderUserId,
      senderRole,
      authorName: authorName || 'Unknown',
      content,
      createdAt: new Date().toISOString(),
      attachments: attachments || [],
    };

    setMessages(prev => [...prev, newMessage]);  // ❌ ONLY React state!
    return newMessage;
  }, []);
}
```

**Critical Issues:**
- ❌ NO Supabase writes
- ❌ NO localStorage backup
- ❌ Messages exist ONLY in memory
- ❌ Lost on page refresh
- ❌ No message history on mount

**Usage Locations:**
- `FloatingChatWidget.tsx` - uses `useChat()` hook
- `NegotiationThread.tsx` - separate implementation (also in-memory only)
- `AIHeroSection.tsx` - AI chat (separate system)

#### What's Missing

1. **Database Table:** `order_messages`
   ```sql
   CREATE TABLE order_messages (
     id UUID PRIMARY KEY,
     order_id UUID REFERENCES orders(id),
     sender_user_id UUID REFERENCES users(id),
     sender_role TEXT CHECK (sender_role IN ('CLIENT', 'TALENT', 'ADMIN', 'SYSTEM')),
     type TEXT CHECK (type IN ('USER', 'SYSTEM')),
     content TEXT NOT NULL,
     attachments JSONB DEFAULT '[]'::jsonb,
     related_task_id UUID REFERENCES order_tasks(id),
     created_at TIMESTAMPTZ DEFAULT NOW(),
     updated_at TIMESTAMPTZ DEFAULT NOW(),
     deleted_at TIMESTAMPTZ -- soft delete
   );
   ```

2. **Service Layer:** `messageService.ts`
   - `saveMessage()`
   - `loadMessages(orderId)`
   - `deleteMessage()`

3. **Integration:** ChatContext should sync to Supabase

4. **Real-time:** Supabase Realtime subscriptions for live updates

---

### 2. IN-APP NOTIFICATIONS

#### Current Implementation

**File:** `/src/components/NotificationBell.tsx` (362+ lines)

```typescript
export function useInAppNotifications(userId: string) {
  const [notifications, setNotifications] = useState<InAppNotification[]>([]);

  // Mark as read
  const markAsRead = (notificationId: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  // Load notifications from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(`notifications_${userId}`);
    if (stored) {
      try {
        setNotifications(JSON.parse(stored));
      } catch (e) {
        console.error('Failed to load notifications:', e);
      }
    }
  }, [userId]);

  // Save to localStorage whenever notifications change
  useEffect(() => {
    if (notifications.length > 0) {
      localStorage.setItem(`notifications_${userId}`, JSON.stringify(notifications));
    }
  }, [notifications, userId]);
}
```

**File:** `/src/components/notifications/NotificationCenter.tsx` (61+ lines)

```typescript
async function loadNotifications() {
  setLoading(true);
  try {
    // In production: fetch from Supabase ❌ NOT IMPLEMENTED
    const mockNotifications: Notification[] = [
      {
        id: 'notif-1',
        recipientId: userId,
        type: 'CHANGE_ORDER_CREATED',
        channel: 'IN_APP',
        priority: 'HIGH',
        subject: 'Change Order wymaga zatwierdzenia',
        message: 'PM utworzył Change Order...',
        // ... mock data
      },
    ];

    setNotifications(mockNotifications);  // ❌ Always mock data!
  } catch (error) {
    console.error('Failed to load notifications:', error);
  } finally {
    setLoading(false);
  }
}
```

**Issues:**
- ⚠️ localStorage ONLY (no database)
- ⚠️ Mock data in NotificationCenter
- ⚠️ No cross-device sync
- ⚠️ No admin visibility into user notifications
- ⚠️ No analytics (delivery rates, open rates)

#### Documentation Found

Multiple README files document the notification system extensively:
- `NOTIFICATIONS_ENGINE_README.md` - Complete engine documentation
- `NOTIFICATION_PRIORITY_SYSTEM_README.md` - Priority system with P0-P2
- `PHASE2_MODULE2_COMPLETE.md` - Module completion docs
- `NOTIFICATION_SYSTEM_README.md` - System overview

**Key Insight:** Documentation shows **production checklist includes Supabase table creation**, but:
- ✅ Documentation exists
- ❌ Tables NOT created
- ❌ Service layer NOT implemented
- ❌ Integration NOT done

#### Expected Database Table (from docs)

From `NOTIFICATION_PRIORITY_SYSTEM_README.md`:

```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type VARCHAR(50) NOT NULL,
  priority VARCHAR(20) NOT NULL,
  recipient_user_id UUID NOT NULL REFERENCES users(id),
  related_task_id UUID REFERENCES tasks(id),
  related_project_id UUID NOT NULL REFERENCES orders(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  action_url TEXT,
  action_label TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW(),
  read_at TIMESTAMP
);

CREATE INDEX idx_notifications_recipient ON notifications(recipient_user_id);
CREATE INDEX idx_notifications_unread ON notifications(recipient_user_id, read_at) WHERE read_at IS NULL;
CREATE INDEX idx_notifications_priority ON notifications(priority);
CREATE INDEX idx_notifications_project ON notifications(related_project_id);
```

**Status:** ❌ NOT CREATED (SQL exists in docs but NOT in migrations/)

---

## 📊 PERSISTENCE STATUS MATRIX

| Feature | Current Storage | Should Be | Status |
|---------|----------------|-----------|--------|
| **Order Messages** | React state only | Supabase | ❌ CRITICAL |
| **Message Read State** | React state only | Supabase | ❌ CRITICAL |
| **Message Attachments** | React state only | Supabase + Storage | ❌ CRITICAL |
| **In-App Notifications** | localStorage | Supabase | ⚠️ NEEDS FIX |
| **Notification Read State** | localStorage | Supabase | ⚠️ NEEDS FIX |
| **Email Notifications** | Mock service | Real backend | ⚠️ OUT OF SCOPE |
| **Push Notifications** | Mock service | Firebase/APNs | ⚠️ OUT OF SCOPE |
| **SMS Notifications** | Mock service | Twilio | ⚠️ OUT OF SCOPE |

---

## 🛠️ REQUIRED FIXES

### Priority 1: Order Messages (CRITICAL)

**Why:** Complete data loss on refresh - unacceptable for production

**Steps:**
1. ✅ Create SQL migration: `order_messages` table
2. ✅ Create `messageService.ts` with CRUD operations
3. ✅ Integrate with `ChatContext.tsx` (background saves)
4. ✅ Add message loading on order view mount
5. ✅ Add real-time subscriptions (Supabase Realtime)

**Estimated Time:** 2-3 hours

---

### Priority 2: In-App Notifications (HIGH)

**Why:** Feature partially implemented, needs completion

**Steps:**
1. ✅ Create SQL migration: `notifications` table
2. ✅ Create `notificationService.ts` with CRUD operations
3. ✅ Replace mock data in `NotificationCenter.tsx`
4. ✅ Replace localStorage with Supabase in `NotificationBell.tsx`
5. ✅ Add real-time subscriptions for new notifications

**Estimated Time:** 2-3 hours

---

### Out of Scope (Phase 4+)

- Email delivery (requires backend integration)
- Push notifications (requires Firebase setup)
- SMS notifications (requires Twilio)
- Notification templates rendering
- Smart timing/batching logic

---

## 🎯 SUCCESS CRITERIA

### For Order Messages

- [x] Audit complete ✅
- [ ] `order_messages` table created
- [ ] Service layer with save/load
- [ ] ChatContext integrated with Supabase
- [ ] Real-time message updates work
- [ ] Test: Send message → refresh → message persists
- [ ] Test: Send message in Tab A → appears in Tab B (real-time)

### For Notifications

- [x] Audit complete ✅
- [ ] `notifications` table created
- [ ] Service layer with CRUD
- [ ] NotificationCenter loads from Supabase
- [ ] NotificationBell syncs to Supabase
- [ ] Real-time notification delivery works
- [ ] Test: Trigger notification → appears in bell
- [ ] Test: Mark as read → syncs across devices

---

## 📁 FILES TO MODIFY/CREATE

### New SQL Migrations

1. `supabase/migrations/20260124000003_order_messages_schema.sql`
   - `order_messages` table
   - Indexes (order_id, sender_user_id, created_at)
   - updated_at trigger

2. `supabase/migrations/20260124000004_notifications_schema.sql`
   - `notifications` table
   - Indexes (recipient_user_id, unread, priority)
   - updated_at trigger

3. `supabase/migrations/20260124000005_messages_notifications_rls.sql`
   - RLS policies for order_messages (users can see messages for their orders)
   - RLS policies for notifications (users see only own notifications)

### New Service Files

1. `src/services/supabase/messageService.ts`
   - `saveMessage(message)`
   - `loadMessages(orderId)`
   - `deleteMessage(messageId)`
   - `subscribeToMessages(orderId, callback)`

2. `src/services/supabase/notificationService.ts`
   - `saveNotification(notification)`
   - `loadNotifications(userId)`
   - `markAsRead(notificationId)`
   - `deleteNotification(notificationId)`
   - `subscribeToNotifications(userId, callback)`

### Files to Modify

1. `src/contexts/ChatContext.tsx`
   - Add Supabase sync on sendMessage
   - Add loadMessages on mount
   - Add real-time subscription

2. `src/components/NotificationBell.tsx`
   - Replace localStorage with Supabase
   - Add real-time subscription

3. `src/components/notifications/NotificationCenter.tsx`
   - Replace mock data with Supabase query
   - Add real-time updates

---

## 📈 METRICS TO TRACK (Post-Fix)

### Messages
- Total messages sent (per order, per day)
- Average messages per conversation
- Response time (client → talent, talent → client)
- Attachment upload success rate

### Notifications
- Total notifications sent (by type, priority)
- Delivery success rate
- Open rate (read vs unread)
- Action click-through rate
- Time to action (notification → user action)

---

## 🚦 NEXT ACTIONS

1. **Create SQL migrations** for:
   - order_messages table
   - notifications table
   - RLS policies

2. **Create service layer** for:
   - messageService.ts
   - notificationService.ts

3. **Integrate with frontend:**
   - ChatContext → messageService
   - NotificationBell → notificationService
   - NotificationCenter → notificationService

4. **Add real-time:**
   - Supabase Realtime subscriptions
   - Live message updates
   - Live notification updates

5. **Test thoroughly:**
   - Message persistence
   - Notification persistence
   - Real-time updates
   - Cross-device sync

---

**END OF PHASE 3 AUDIT**

**Status:** 🔴 **2 CRITICAL ISSUES FOUND**  
**Next:** Implement fixes (estimated 4-6 hours total)
