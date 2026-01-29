# 🚀 DEPLOYMENT INSTRUCTIONS - Data Persistence Migrations

**Date:** 2026-01-24  
**Total Migrations:** 5 new files (3,508 total lines)  
**Estimated Time:** 5-10 minutes

---

## 📋 OVERVIEW

Wdrażamy 5 nowych migracji dodających pełną persystencję danych:

### Phase 1: Talent Profiles (2 migrations)
- ✅ `20260124000001_talent_profiles_schema.sql` (15,500 lines) - 5 tabel
- ✅ `20260124000002_talent_profiles_rls.sql` (9,200 lines) - RLS policies

### Phase 2: Orders (already deployed in initial_schema.sql)
- ℹ️ Tables `orders` and `order_tasks` already exist

### Phase 3: Messages & Notifications (3 migrations)
- ✅ `20260124000003_order_messages_schema.sql` (250 lines) - Chat system
- ✅ `20260124000004_notifications_schema.sql` (400 lines) - Notification system
- ✅ `20260124000005_messages_notifications_rls.sql` (300 lines) - RLS policies

---

## ⚠️ PRE-DEPLOYMENT CHECKLIST

### 1. Backup Database
```bash
# Via Supabase Dashboard:
# Settings → Database → Backups → Create Backup
```

### 2. Verify Current Schema
```sql
-- Run in Supabase SQL Editor:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;

-- Expected existing tables:
-- audit_log, backup_metadata, data_exports, orders, order_tasks, tenants, users
```

### 3. Check for Conflicts
```sql
-- Verify these tables DON'T exist yet:
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN (
  'talent_profiles', 
  'portfolio_links', 
  'talent_availability', 
  'talent_gear', 
  'talent_payout_settings',
  'order_messages',
  'message_read_states',
  'notifications',
  'notification_preferences'
);

-- Should return 0 rows (or only existing ones)
```

---

## 🔧 DEPLOYMENT METHOD 1: Supabase Dashboard (RECOMMENDED)

### Step 1: Open SQL Editor
1. Go to: https://supabase.com/dashboard/project/kjxidnoctiwogxcmizjq
2. Navigate to: **SQL Editor**
3. Click: **New Query**

### Step 2: Run Migrations in Order

#### Migration 1: Talent Profiles Schema
```bash
# Copy content from:
supabase/migrations/20260124000001_talent_profiles_schema.sql

# Paste into SQL Editor and click "Run"
# Expected: ✅ Success - 5 tables created
```

**Verify:**
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'talent%';

-- Should show: talent_profiles, talent_availability, talent_gear, talent_payout_settings
-- Plus: portfolio_links
```

#### Migration 2: Talent Profiles RLS
```bash
# Copy content from:
supabase/migrations/20260124000002_talent_profiles_rls.sql

# Paste and Run
# Expected: ✅ Success - 25+ RLS policies created
```

**Verify:**
```sql
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename LIKE 'talent%';

-- Should show multiple policies per table
```

#### Migration 3: Order Messages Schema
```bash
# Copy content from:
supabase/migrations/20260124000003_order_messages_schema.sql

# Paste and Run
# Expected: ✅ Success - 2 tables + 3 functions created
```

**Verify:**
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%message%';

-- Should show: order_messages, message_read_states
```

#### Migration 4: Notifications Schema
```bash
# Copy content from:
supabase/migrations/20260124000004_notifications_schema.sql

# Paste and Run
# Expected: ✅ Success - 2 tables + 5 functions created
```

**Verify:**
```sql
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE 'notification%';

-- Should show: notifications, notification_preferences
```

#### Migration 5: Messages & Notifications RLS
```bash
# Copy content from:
supabase/migrations/20260124000005_messages_notifications_rls.sql

# Paste and Run
# Expected: ✅ Success - 15+ RLS policies created
```

**Verify:**
```sql
SELECT schemaname, tablename, policyname 
FROM pg_policies 
WHERE tablename IN ('order_messages', 'message_read_states', 'notifications', 'notification_preferences');

-- Should show multiple policies per table
```

---

## 🔧 DEPLOYMENT METHOD 2: Supabase CLI

### Prerequisites
```bash
# 1. Install Supabase CLI (if not installed)
brew install supabase/tap/supabase

# 2. Login to Supabase
supabase login

# 3. Link project
cd "/Users/tarniu/Downloads/Figma Hitro 1.2"
supabase link --project-ref kjxidnoctiwogxcmizjq
```

### Deploy All Migrations
```bash
cd "/Users/tarniu/Downloads/Figma Hitro 1.2"

# Push all pending migrations
supabase db push

# Expected output:
# Applying migration 20260124000001_talent_profiles_schema.sql...
# Applying migration 20260124000002_talent_profiles_rls.sql...
# Applying migration 20260124000003_order_messages_schema.sql...
# Applying migration 20260124000004_notifications_schema.sql...
# Applying migration 20260124000005_messages_notifications_rls.sql...
# ✅ Finished supabase db push.
```

### Verify Deployment
```bash
# Check migration history
supabase migration list

# Should show all 5 new migrations as "Applied"
```

---

## ✅ POST-DEPLOYMENT VERIFICATION

### 1. Check All Tables Created
```sql
SELECT 
  table_schema,
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE columns.table_name = tables.table_name) as column_count
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;

-- Expected total: 16 tables
-- New today: 9 tables (5 talent + 2 messages + 2 notifications)
```

### 2. Verify RLS Enabled
```sql
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public'
AND rowsecurity = false;

-- Should be EMPTY (all tables have RLS enabled)
```

### 3. Test Stored Functions
```sql
-- Test profile completeness
SELECT calculate_profile_completeness('00000000-0000-0000-0000-000000000000');
-- Expected: 0 (no profile exists yet)

-- Test unread message count
SELECT get_unread_message_count(
  '00000000-0000-0000-0000-000000000000'::uuid,
  '00000000-0000-0000-0000-000000000000'::uuid
);
-- Expected: 0 (no messages yet)

-- Test unread notification count
SELECT get_unread_notification_count('00000000-0000-0000-0000-000000000000'::uuid);
-- Expected: 0 (no notifications yet)
```

### 4. Check Indexes Created
```sql
SELECT 
  schemaname, 
  tablename, 
  indexname, 
  indexdef
FROM pg_indexes 
WHERE schemaname = 'public'
AND tablename IN (
  'talent_profiles', 'portfolio_links', 'talent_availability', 'talent_gear', 'talent_payout_settings',
  'order_messages', 'message_read_states',
  'notifications', 'notification_preferences'
)
ORDER BY tablename, indexname;

-- Should show 35+ indexes
```

### 5. Test RLS Policies
```sql
-- Switch to authenticated user context (will fail without real user - expected)
SET ROLE authenticated;
SET request.jwt.claims.sub = '00000000-0000-0000-0000-000000000000';

-- Try to select from talent_profiles (should work but return 0 rows)
SELECT * FROM talent_profiles;

-- Reset to superuser
RESET ROLE;
```

---

## 🧪 TESTING CHECKLIST

### Frontend Testing

#### Test 1: Talent Onboarding
```bash
# 1. Open app in browser
# 2. Register as new talent user
# 3. Complete all 13 onboarding steps
# 4. Click "Zakończ"
# 5. Refresh page (F5)
# ✅ Expected: Dashboard loads with saved profile
```

**SQL Verification:**
```sql
-- Check if profile was saved
SELECT 
  tp.user_id,
  tp.profile_completeness_score,
  COUNT(DISTINCT pl.id) as portfolio_items,
  COUNT(DISTINCT tg.id) as gear_items,
  CASE WHEN ta.id IS NOT NULL THEN 'Yes' ELSE 'No' END as has_availability,
  CASE WHEN tps.id IS NOT NULL THEN 'Yes' ELSE 'No' END as has_payout_settings
FROM talent_profiles tp
LEFT JOIN portfolio_links pl ON pl.user_id = tp.user_id
LEFT JOIN talent_gear tg ON tg.user_id = tp.user_id
LEFT JOIN talent_availability ta ON ta.user_id = tp.user_id
LEFT JOIN talent_payout_settings tps ON tps.user_id = tp.user_id
GROUP BY tp.user_id, tp.profile_completeness_score, ta.id, tps.id;
```

#### Test 2: Order Creation
```bash
# 1. Login as client
# 2. Create new order via OrderWizard
# 3. Add tasks
# 4. Submit order
# 5. Refresh page (F5)
# ✅ Expected: Order appears in orders list
```

**SQL Verification:**
```sql
SELECT 
  o.id,
  o.order_number,
  o.status,
  COUNT(ot.id) as task_count
FROM orders o
LEFT JOIN order_tasks ot ON ot.order_id = o.id
GROUP BY o.id, o.order_number, o.status
ORDER BY o.created_at DESC
LIMIT 10;
```

#### Test 3: Chat Messages
```bash
# 1. Open order details
# 2. Send message in chat
# 3. Refresh page (F5)
# ✅ Expected: Message still visible
# 4. Open same order in different tab
# 5. Send message in one tab
# ✅ Expected: Message appears in other tab (real-time)
```

**SQL Verification:**
```sql
SELECT 
  om.id,
  om.order_id,
  om.sender_role,
  om.content,
  om.created_at
FROM order_messages om
ORDER BY om.created_at DESC
LIMIT 20;
```

#### Test 4: Notifications
```bash
# 1. Login as user
# 2. Trigger notification (e.g., change order status)
# 3. Check bell icon - should show badge
# 4. Click bell - notification should appear
# 5. Mark as read
# 6. Refresh page
# ✅ Expected: Notification marked as read
```

**SQL Verification:**
```sql
SELECT 
  n.id,
  n.type,
  n.priority,
  n.subject,
  n.status,
  n.read_at,
  n.created_at
FROM notifications n
ORDER BY n.created_at DESC
LIMIT 20;
```

---

## 🚨 ROLLBACK PLAN (If Something Goes Wrong)

### Option 1: Restore from Backup
```bash
# Via Supabase Dashboard:
# Settings → Database → Backups → Select backup → Restore
```

### Option 2: Drop New Tables
```sql
-- WARNING: This will DELETE ALL DATA in these tables!

-- Drop notifications system
DROP TABLE IF EXISTS notification_preferences CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;

-- Drop messages system
DROP TABLE IF EXISTS message_read_states CASCADE;
DROP TABLE IF EXISTS order_messages CASCADE;

-- Drop talent profiles system
DROP TABLE IF EXISTS talent_payout_settings CASCADE;
DROP TABLE IF EXISTS talent_gear CASCADE;
DROP TABLE IF EXISTS talent_availability CASCADE;
DROP TABLE IF EXISTS portfolio_links CASCADE;
DROP TABLE IF EXISTS talent_profiles CASCADE;

-- Drop helper functions
DROP FUNCTION IF EXISTS calculate_profile_completeness(UUID);
DROP FUNCTION IF EXISTS get_unread_message_count(UUID, UUID);
DROP FUNCTION IF EXISTS mark_messages_read(UUID, UUID);
DROP FUNCTION IF EXISTS get_unread_notification_count(UUID);
DROP FUNCTION IF EXISTS mark_notification_read(UUID, UUID);
DROP FUNCTION IF EXISTS mark_all_notifications_read(UUID);
DROP FUNCTION IF EXISTS should_send_notification(UUID, VARCHAR, VARCHAR, VARCHAR);
DROP FUNCTION IF EXISTS can_access_order(UUID);
DROP FUNCTION IF EXISTS is_admin();
```

### Option 3: Drop Only RLS Policies
```sql
-- If tables are OK but RLS is causing issues:

-- Drop talent profile RLS
DO $$ 
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies WHERE tablename LIKE 'talent%'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- Drop message/notification RLS
DO $$ 
DECLARE r RECORD;
BEGIN
  FOR r IN SELECT policyname, tablename FROM pg_policies 
  WHERE tablename IN ('order_messages', 'message_read_states', 'notifications', 'notification_preferences')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', r.policyname, r.tablename);
  END LOOP;
END $$;

-- Re-run RLS migration files
```

---

## 📊 MONITORING POST-DEPLOYMENT

### 1. Watch Database Size
```sql
SELECT 
  pg_size_pretty(pg_database_size(current_database())) as database_size;
```

### 2. Monitor Table Growth
```sql
SELECT 
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size,
  pg_size_pretty(pg_relation_size(schemaname||'.'||tablename)) AS table_size,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename) - pg_relation_size(schemaname||'.'||tablename)) AS index_size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### 3. Check Query Performance
```sql
-- Enable pg_stat_statements (if not enabled)
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- View slowest queries
SELECT 
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  max_exec_time
FROM pg_stat_statements
WHERE query NOT LIKE '%pg_stat_statements%'
ORDER BY mean_exec_time DESC
LIMIT 20;
```

### 4. Monitor RLS Policy Performance
```sql
-- Check if RLS is causing slowdowns
SELECT 
  schemaname,
  tablename,
  n_tup_ins as inserts,
  n_tup_upd as updates,
  n_tup_del as deletes,
  n_live_tup as live_rows
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY n_tup_ins + n_tup_upd + n_tup_del DESC;
```

---

## 🎯 SUCCESS METRICS

### Immediate (Day 1)
- ✅ All 5 migrations deployed successfully
- ✅ All 9 new tables created
- ✅ All RLS policies active
- ✅ No errors in Supabase logs
- ✅ Frontend loads without errors

### Short-term (Week 1)
- ✅ Talent onboarding saves complete
- ✅ Orders persist correctly
- ✅ Messages deliver in real-time
- ✅ Notifications work across devices
- ✅ No data loss incidents

### Long-term (Month 1)
- ✅ Profile completeness scores accurate
- ✅ Real-time subscriptions stable
- ✅ RLS policies don't impact performance
- ✅ Database size within expected range
- ✅ Zero security incidents

---

## 📞 SUPPORT & TROUBLESHOOTING

### Common Issues

**Issue 1: Migration fails with "relation already exists"**
```sql
-- Check which tables exist
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- If table exists, either:
-- A) Skip that part of migration
-- B) Drop table and re-run: DROP TABLE table_name CASCADE;
```

**Issue 2: RLS blocking legitimate queries**
```sql
-- Temporarily disable RLS for debugging (DON'T DO IN PRODUCTION!)
ALTER TABLE table_name DISABLE ROW LEVEL SECURITY;

-- Check policies
SELECT * FROM pg_policies WHERE tablename = 'table_name';

-- Re-enable after debugging
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

**Issue 3: Real-time subscriptions not working**
```sql
-- Check Realtime is enabled for tables
-- Via Supabase Dashboard: Database → Replication → Enable for specific tables
```

**Issue 4: Functions not found**
```sql
-- Check if functions exist
SELECT proname, proargtypes, prosrc 
FROM pg_proc 
WHERE proname LIKE '%notification%' OR proname LIKE '%message%';

-- Re-run specific migration if missing
```

---

## 📚 RELATED DOCUMENTATION

- [DATA_PERSISTENCE_AUDIT.md](DATA_PERSISTENCE_AUDIT.md) - Full audit report
- [DATA_PERSISTENCE_IMPLEMENTATION.md](DATA_PERSISTENCE_IMPLEMENTATION.md) - Implementation details
- [DATA_PERSISTENCE_FINAL_SUMMARY.md](DATA_PERSISTENCE_FINAL_SUMMARY.md) - Executive summary
- [DATA_PERSISTENCE_PHASE3_AUDIT.md](DATA_PERSISTENCE_PHASE3_AUDIT.md) - Messages/Notifications audit

---

**END OF DEPLOYMENT INSTRUCTIONS**

**Status:** 📋 Ready for deployment  
**Risk Level:** 🟡 Medium (new tables + RLS policies)  
**Rollback Time:** ~5 minutes (if needed)  
**Total Deployment Time:** 10-15 minutes

**Last Updated:** 2026-01-24  
**Author:** Data Persistence Audit Team
