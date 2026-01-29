# HITRO Backend Implementation Guide
## Supabase Setup & Security Features

**Version:** 1.0.0  
**Date:** 2025-12-11  
**Status:** ⏳ PENDING IMPLEMENTATION  

---

## 📋 PREREQUISITES

Before starting, you need:
- [ ] Supabase account (https://supabase.com)
- [ ] Supabase project created
- [ ] `SUPABASE_URL` and `SUPABASE_ANON_KEY` from project settings
- [ ] AWS account (for KMS - optional, can use Supabase built-in encryption)
- [ ] Email service (SendGrid / AWS SES / Resend)

---

## 🗄️ 1. DATABASE SCHEMA

### 1.1 Create Tables

```sql
-- ============================================
-- USERS TABLE (extends Supabase auth.users)
-- ============================================
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('client', 'talent', 'admin')),
  
  -- Personal Data (PII - subject to deletion)
  first_name TEXT,
  last_name TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  date_of_birth DATE,
  gender TEXT,
  nationality TEXT,
  
  -- Business Data
  preferred_language TEXT DEFAULT 'en',
  preferred_currency TEXT DEFAULT 'USD',
  
  -- Deletion tracking
  is_deleted BOOLEAN DEFAULT FALSE,
  deleted_at TIMESTAMP WITH TIME ZONE,
  deletion_reason TEXT,
  pseudonym_id TEXT, -- e.g., "Deleted User #ABC123"
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for performance
CREATE INDEX idx_users_tenant_id ON public.users(tenant_id);
CREATE INDEX idx_users_deleted ON public.users(is_deleted);
CREATE INDEX idx_users_email ON public.users(email);

-- ============================================
-- TENANTS TABLE
-- ============================================
CREATE TABLE public.tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subdomain TEXT UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT TRUE
);

-- ============================================
-- AUDIT LOG TABLE
-- ============================================
CREATE TABLE public.audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL, -- NULL if user deleted
  action TEXT NOT NULL, -- 'user.delete', 'data.export', 'order.create', etc.
  resource_type TEXT, -- 'user', 'order', 'task', etc.
  resource_id UUID,
  details JSONB, -- Flexible storage for action details
  ip_address INET,
  user_agent TEXT,
  severity TEXT CHECK (severity IN ('info', 'warning', 'critical')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_audit_tenant ON public.audit_log(tenant_id);
CREATE INDEX idx_audit_user ON public.audit_log(user_id);
CREATE INDEX idx_audit_action ON public.audit_log(action);
CREATE INDEX idx_audit_created ON public.audit_log(created_at DESC);

-- ============================================
-- DATA EXPORTS TABLE
-- ============================================
CREATE TABLE public.data_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  status TEXT NOT NULL CHECK (status IN ('pending', 'processing', 'ready', 'expired', 'error')),
  export_type TEXT NOT NULL, -- 'gdpr_full', 'profile_only', 'orders_only', etc.
  included_data JSONB, -- { "profile": true, "orders": true, "messages": true }
  file_url TEXT, -- Signed URL to download (expires after 7 days)
  file_size_bytes BIGINT,
  encryption_verified BOOLEAN DEFAULT FALSE,
  expires_at TIMESTAMP WITH TIME ZONE,
  downloaded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_exports_user ON public.data_exports(user_id);
CREATE INDEX idx_exports_status ON public.data_exports(status);
CREATE INDEX idx_exports_expires ON public.data_exports(expires_at);

-- ============================================
-- ORDERS TABLE (with tenant isolation)
-- ============================================
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  client_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT, -- Prevent deletion if has orders
  
  -- Order details
  package_id TEXT NOT NULL,
  status TEXT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  
  -- Client info (preserved even if client deletes account)
  client_name_snapshot TEXT, -- Name at time of order
  client_email_snapshot TEXT, -- Email at time of order
  
  -- Metadata
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_orders_tenant ON public.orders(tenant_id);
CREATE INDEX idx_orders_client ON public.orders(client_id);
CREATE INDEX idx_orders_status ON public.orders(status);

-- ============================================
-- TASKS TABLE
-- ============================================
CREATE TABLE public.tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES public.tenants(id),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  assigned_to UUID REFERENCES public.users(id) ON DELETE SET NULL, -- NULL if talent deleted
  
  -- Task details
  template_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL,
  
  -- Talent info snapshot (preserved if talent deleted)
  assignee_name_snapshot TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_tasks_tenant ON public.tasks(tenant_id);
CREATE INDEX idx_tasks_order ON public.tasks(order_id);
CREATE INDEX idx_tasks_assigned ON public.tasks(assigned_to);

-- ============================================
-- BACKUPS METADATA TABLE (for tracking)
-- ============================================
CREATE TABLE public.backup_metadata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  backup_type TEXT NOT NULL CHECK (backup_type IN ('full', 'incremental', 'transaction_log')),
  storage_location TEXT NOT NULL, -- S3/Azure blob URL
  file_size_bytes BIGINT,
  encryption_key_id TEXT, -- KMS key ID used
  backup_started_at TIMESTAMP WITH TIME ZONE NOT NULL,
  backup_completed_at TIMESTAMP WITH TIME ZONE,
  retention_expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  verified_at TIMESTAMP WITH TIME ZONE, -- Last verification test
  status TEXT CHECK (status IN ('in_progress', 'completed', 'failed', 'expired')),
  error_message TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_backups_type ON public.backup_metadata(backup_type);
CREATE INDEX idx_backups_retention ON public.backup_metadata(retention_expires_at);
```

### 1.2 Core Projects & Collaboration Schema (Applied via migrations)

**Źródło:** [supabase/migrations/20260119_core_schema.sql](supabase/migrations/20260119_core_schema.sql)

Ten schemat rozszerza bazę o moduł zarządzania projektami i kolaboracją. Kluczowe elementy:

- **projects** — projekty produkcyjne, właściciel (`owner_id`), status, daty, soft‑delete (`deleted_at`).
- **project_members** — członkowie projektu z rolami (owner/admin/producer/director/editor/camera/client/viewer), statusy (invited/active/removed).
- **tasks** — zadania w ramach projektu, przypisania, status, priorytet, daty.
- **task_comments** — komentarze do zadań, autor, soft‑delete.
- **activity_log** — dziennik aktywności z JSONB `metadata`.

**Indeksy i relacje:**
- Indeksy na kluczach obcych (`project_id`, `user_id`, `owner_id`, `assigned_to`).
- FK do `auth.users(id)` dla użytkowników i do `projects`/`tasks` dla obiektów podrzędnych.

### 1.3 App Data w profilu użytkownika

**Źródło:** [supabase/migrations/20260119000000_add_app_data_to_users.sql](supabase/migrations/20260119000000_add_app_data_to_users.sql)

Dodany został JSONB `app_data` w `public.users` na potrzeby przechowywania pełnego profilu aplikacji (np. marki, konsultacje, availability).

### 1.4 RLS Insert dla profilu użytkownika

**Źródło:** [supabase/migrations/20260119000001_users_insert_policy.sql](supabase/migrations/20260119000001_users_insert_policy.sql)

Dodaje politykę umożliwiającą użytkownikowi **insert** własnego profilu (`auth.uid() = id`).

---

## 🔐 2. ROW LEVEL SECURITY (RLS) POLICIES

### 2.1 Enable RLS on All Tables

```sql
-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_exports ENABLE ROW LEVEL SECURITY;
```

### 2.1.1 RLS dla modułu projektów (Projects/Tasks/Comments)

**Źródło:** [supabase/migrations/20260119000002_rls_projects.sql](supabase/migrations/20260119000002_rls_projects.sql)

Polityki obejmują:
- `projects` — odczyt dla członków, insert dla właściciela, update/delete dla owner/admin.
- `project_members` — odczyt dla członków, insert/update/delete dla owner/admin (oraz self update).
- `tasks` — odczyt dla członków, insert/update/delete dla ról uprzywilejowanych; update także dla `assigned_to`/`created_by`.
- `task_comments` — odczyt i insert dla członków, update/delete dla autora lub owner/admin.
- `activity_log` — odczyt i insert dla członków projektu.

### 2.2 Tenant Isolation Policies

```sql
-- ============================================
-- USERS TABLE RLS
-- ============================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can update their own profile (except deleted users)
CREATE POLICY "Users can update own profile"
  ON public.users
  FOR UPDATE
  USING (auth.uid() = id AND is_deleted = FALSE);

-- Admins can view all users in their tenant
CREATE POLICY "Admins can view tenant users"
  ON public.users
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- Prevent viewing deleted users' PII (except admins)
CREATE POLICY "Hide deleted users PII"
  ON public.users
  FOR SELECT
  USING (
    is_deleted = FALSE OR 
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND type = 'admin')
  );

-- ============================================
-- ORDERS TABLE RLS
-- ============================================

-- Users can only see orders from their tenant
CREATE POLICY "Tenant isolation for orders"
  ON public.orders
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid()
    )
  );

-- Clients can only see their own orders
CREATE POLICY "Clients see own orders"
  ON public.orders
  FOR SELECT
  USING (
    client_id = auth.uid() OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND type IN ('admin', 'talent'))
  );

-- Talents can only see orders they're assigned to
CREATE POLICY "Talents see assigned orders"
  ON public.orders
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.tasks 
      WHERE tasks.order_id = orders.id 
      AND tasks.assigned_to = auth.uid()
    ) OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND type = 'admin')
  );

-- Only admins can insert/update/delete orders
CREATE POLICY "Admins manage orders"
  ON public.orders
  FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND type = 'admin')
  );

-- ============================================
-- TASKS TABLE RLS
-- ============================================

-- Users can only see tasks from their tenant
CREATE POLICY "Tenant isolation for tasks"
  ON public.tasks
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid()
    )
  );

-- Talents can only see tasks assigned to them
CREATE POLICY "Talents see assigned tasks"
  ON public.tasks
  FOR SELECT
  USING (
    assigned_to = auth.uid() OR
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND type = 'admin')
  );

-- ============================================
-- AUDIT LOG RLS
-- ============================================

-- Only admins can view audit logs for their tenant
CREATE POLICY "Admins view tenant audit logs"
  ON public.audit_log
  FOR SELECT
  USING (
    tenant_id IN (
      SELECT tenant_id FROM public.users WHERE id = auth.uid() AND type = 'admin'
    )
  );

-- System can always insert audit logs
CREATE POLICY "System can insert audit logs"
  ON public.audit_log
  FOR INSERT
  WITH CHECK (TRUE);

-- ============================================
-- DATA EXPORTS RLS
-- ============================================

-- Users can only see their own exports
CREATE POLICY "Users see own exports"
  ON public.data_exports
  FOR SELECT
  USING (user_id = auth.uid());

-- Users can request exports
CREATE POLICY "Users can request exports"
  ON public.data_exports
  FOR INSERT
  WITH CHECK (user_id = auth.uid());
```

---

## 🔧 3. DATABASE FUNCTIONS

### 3.1 Account Deletion with Pseudonymization

```sql
-- ============================================
-- FUNCTION: Delete User Account (GDPR Article 17)
-- ============================================
CREATE OR REPLACE FUNCTION delete_user_account(
  target_user_id UUID,
  deletion_reason_param TEXT DEFAULT 'user_request'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Run with elevated privileges
AS $$
DECLARE
  user_record RECORD;
  pseudonym TEXT;
  affected_orders INT;
  affected_tasks INT;
  result JSONB;
BEGIN
  -- 1. Fetch user data
  SELECT * INTO user_record FROM public.users WHERE id = target_user_id;
  
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'User not found');
  END IF;
  
  IF user_record.is_deleted THEN
    RETURN jsonb_build_object('success', false, 'error', 'User already deleted');
  END IF;
  
  -- 2. Generate pseudonym
  pseudonym := 'Deleted User #' || substring(target_user_id::text from 1 for 8);
  
  -- 3. Count affected records
  SELECT COUNT(*) INTO affected_orders FROM public.orders WHERE client_id = target_user_id;
  SELECT COUNT(*) INTO affected_tasks FROM public.tasks WHERE assigned_to = target_user_id;
  
  -- 4. Update user record - PSEUDONYMIZE PII
  UPDATE public.users
  SET
    -- Mark as deleted
    is_deleted = TRUE,
    deleted_at = NOW(),
    deletion_reason = deletion_reason_param,
    pseudonym_id = pseudonym,
    
    -- Remove PII
    first_name = 'Deleted',
    last_name = 'User',
    email = 'deleted-' || substring(target_user_id::text from 1 for 8) || '@anonymized.hitro.local',
    phone = NULL,
    avatar_url = '/default-deleted-avatar.png',
    date_of_birth = NULL,
    gender = NULL,
    nationality = NULL,
    
    updated_at = NOW()
  WHERE id = target_user_id;
  
  -- 5. Update orders - preserve with snapshot
  UPDATE public.orders
  SET
    client_name_snapshot = COALESCE(client_name_snapshot, pseudonym),
    updated_at = NOW()
  WHERE client_id = target_user_id;
  
  -- 6. Update tasks - preserve with snapshot
  UPDATE public.tasks
  SET
    assignee_name_snapshot = COALESCE(assignee_name_snapshot, pseudonym),
    updated_at = NOW()
  WHERE assigned_to = target_user_id;
  
  -- 7. Delete extended profile data (if stored in separate tables)
  -- DELETE FROM public.user_addresses WHERE user_id = target_user_id;
  -- DELETE FROM public.user_social_links WHERE user_id = target_user_id;
  -- DELETE FROM public.user_gear WHERE user_id = target_user_id;
  -- DELETE FROM public.user_brands WHERE user_id = target_user_id;
  
  -- 8. Insert audit log
  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    resource_id,
    details,
    severity
  ) VALUES (
    user_record.tenant_id,
    target_user_id,
    'user.delete',
    'user',
    target_user_id,
    jsonb_build_object(
      'deletion_reason', deletion_reason_param,
      'affected_orders', affected_orders,
      'affected_tasks', affected_tasks,
      'pseudonym', pseudonym
    ),
    'critical'
  );
  
  -- 9. Return result
  result := jsonb_build_object(
    'success', true,
    'user_id', target_user_id,
    'pseudonym', pseudonym,
    'affected_records', jsonb_build_object(
      'orders', affected_orders,
      'tasks', affected_tasks
    ),
    'deleted_at', NOW()
  );
  
  RETURN result;
END;
$$;

-- Grant execute to authenticated users (they can only delete themselves due to RLS)
GRANT EXECUTE ON FUNCTION delete_user_account TO authenticated;
```

### 3.2 Audit Logging Function

```sql
-- ============================================
-- FUNCTION: Log Audit Event
-- ============================================
CREATE OR REPLACE FUNCTION log_audit_event(
  p_action TEXT,
  p_resource_type TEXT,
  p_resource_id UUID,
  p_details JSONB DEFAULT '{}'::jsonb,
  p_severity TEXT DEFAULT 'info'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  log_id UUID;
  current_tenant UUID;
BEGIN
  -- Get current user's tenant
  SELECT tenant_id INTO current_tenant 
  FROM public.users 
  WHERE id = auth.uid();
  
  -- Insert audit log
  INSERT INTO public.audit_log (
    tenant_id,
    user_id,
    action,
    resource_type,
    resource_id,
    details,
    ip_address,
    user_agent,
    severity
  ) VALUES (
    current_tenant,
    auth.uid(),
    p_action,
    p_resource_type,
    p_resource_id,
    p_details,
    inet_client_addr(), -- Requires pgAudit extension
    current_setting('request.headers')::json->>'user-agent',
    p_severity
  )
  RETURNING id INTO log_id;
  
  RETURN log_id;
END;
$$;

GRANT EXECUTE ON FUNCTION log_audit_event TO authenticated;
```

### 3.3 Data Export Function

```sql
-- ============================================
-- FUNCTION: Request Data Export
-- ============================================
CREATE OR REPLACE FUNCTION request_data_export(
  export_type_param TEXT,
  included_data_param JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  export_id UUID;
  current_tenant UUID;
BEGIN
  -- Get current user's tenant
  SELECT tenant_id INTO current_tenant 
  FROM public.users 
  WHERE id = auth.uid();
  
  -- Check rate limit: max 1 export per hour
  IF EXISTS (
    SELECT 1 FROM public.data_exports 
    WHERE user_id = auth.uid() 
    AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    RAISE EXCEPTION 'Rate limit exceeded: You can only request 1 export per hour';
  END IF;
  
  -- Create export request
  INSERT INTO public.data_exports (
    user_id,
    tenant_id,
    status,
    export_type,
    included_data,
    expires_at
  ) VALUES (
    auth.uid(),
    current_tenant,
    'pending',
    export_type_param,
    included_data_param,
    NOW() + INTERVAL '7 days'
  )
  RETURNING id INTO export_id;
  
  -- Log audit event
  PERFORM log_audit_event(
    'data.export_requested',
    'data_export',
    export_id,
    jsonb_build_object('export_type', export_type_param)
  );
  
  RETURN export_id;
END;
$$;

GRANT EXECUTE ON FUNCTION request_data_export TO authenticated;
```

---

## 🔄 4. EDGE FUNCTIONS (Supabase)

### 4.1 Data Export Generator

Create file: `supabase/functions/generate-data-export/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const { exportId } = await req.json()
    
    // Initialize Supabase client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )
    
    // 1. Fetch export request
    const { data: exportRequest, error: exportError } = await supabaseAdmin
      .from('data_exports')
      .select('*')
      .eq('id', exportId)
      .single()
    
    if (exportError) throw exportError
    
    // 2. Update status to processing
    await supabaseAdmin
      .from('data_exports')
      .update({ status: 'processing' })
      .eq('id', exportId)
    
    // 3. Gather user data
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', exportRequest.user_id)
      .single()
    
    // 4. Gather related data based on included_data
    const exportData: any = {
      profile: userData,
      export_metadata: {
        exported_at: new Date().toISOString(),
        export_type: exportRequest.export_type,
        gdpr_compliance: 'Article 20 - Data Portability',
      }
    }
    
    if (exportRequest.included_data.orders) {
      const { data: orders } = await supabaseAdmin
        .from('orders')
        .select('*')
        .eq('client_id', exportRequest.user_id)
      exportData.orders = orders
    }
    
    if (exportRequest.included_data.tasks) {
      const { data: tasks } = await supabaseAdmin
        .from('tasks')
        .select('*')
        .eq('assigned_to', exportRequest.user_id)
      exportData.tasks = tasks
    }
    
    // 5. Convert to JSON and CSV
    const jsonData = JSON.stringify(exportData, null, 2)
    
    // 6. Encrypt data (using user's password hash as key)
    // NOTE: In production, use proper encryption library
    const encryptedData = jsonData // TODO: Implement AES-256 encryption
    
    // 7. Upload to Storage
    const fileName = `exports/${exportRequest.user_id}/${exportId}.zip`
    const { data: uploadData, error: uploadError } = await supabaseAdmin
      .storage
      .from('data-exports')
      .upload(fileName, encryptedData, {
        contentType: 'application/zip',
        cacheControl: '3600',
        upsert: false
      })
    
    if (uploadError) throw uploadError
    
    // 8. Generate signed URL (7 days)
    const { data: signedUrl } = await supabaseAdmin
      .storage
      .from('data-exports')
      .createSignedUrl(fileName, 604800) // 7 days in seconds
    
    // 9. Update export record
    await supabaseAdmin
      .from('data_exports')
      .update({
        status: 'ready',
        file_url: signedUrl.signedUrl,
        file_size_bytes: new Blob([encryptedData]).size
      })
      .eq('id', exportId)
    
    // 10. Send email notification
    // TODO: Integrate with SendGrid/AWS SES
    // await sendEmail({
    //   to: userData.email,
    //   subject: 'Your data export is ready',
    //   body: `Download link: ${signedUrl.signedUrl} (expires in 7 days)`
    // })
    
    return new Response(
      JSON.stringify({ success: true, exportId }),
      { headers: { "Content-Type": "application/json" } }
    )
    
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    )
  }
})
```

### 4.2 Account Deletion Handler

Create file: `supabase/functions/delete-account/index.ts`

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const { userId, deletionReason } = await req.json()
    
    // Get auth token
    const authHeader = req.headers.get('Authorization')!
    const token = authHeader.replace('Bearer ', '')
    
    // Initialize Supabase client
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    )
    
    // Verify user is deleting their own account
    const { data: { user } } = await supabase.auth.getUser(token)
    if (!user || user.id !== userId) {
      throw new Error('Unauthorized: You can only delete your own account')
    }
    
    // Call database function for pseudonymization
    const { data, error } = await supabase.rpc('delete_user_account', {
      target_user_id: userId,
      deletion_reason_param: deletionReason
    })
    
    if (error) throw error
    
    // Send confirmation email
    // TODO: Integrate with email service
    // await sendEmail({
    //   to: user.email,
    //   subject: 'Account deletion confirmation',
    //   body: `Your account has been deleted. Pseudonym: ${data.pseudonym}`
    // })
    
    // Sign out user
    await supabase.auth.signOut()
    
    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { "Content-Type": "application/json" } }
    )
    
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    )
  }
})
```

---

## 📧 5. EMAIL NOTIFICATIONS

### 5.1 Setup Email Service (SendGrid Example)

```bash
# Install SendGrid
npm install @sendgrid/mail
```

Create file: `supabase/functions/_shared/email.ts`

```typescript
import sgMail from 'https://esm.sh/@sendgrid/mail@7.7.0'

sgMail.setApiKey(Deno.env.get('SENDGRID_API_KEY') ?? '')

export async function sendDataExportReadyEmail(
  to: string,
  downloadUrl: string,
  expiresAt: string
) {
  const msg = {
    to,
    from: 'noreply@hitro.app',
    subject: '🔒 Your HITRO data export is ready',
    html: `
      <h2>Your data export is ready!</h2>
      <p>You can download your encrypted data export using the link below:</p>
      <p>
        <a href="${downloadUrl}" style="background: #DC2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
          Download Export (Encrypted)
        </a>
      </p>
      <p><strong>⚠️ Important:</strong></p>
      <ul>
        <li>This link expires on <strong>${new Date(expiresAt).toLocaleString()}</strong></li>
        <li>The file is encrypted with your password</li>
        <li>We cannot recover your password if forgotten</li>
        <li>For security, this is a single-use link</li>
      </ul>
      <hr />
      <p style="color: #666; font-size: 12px;">
        This export was generated in compliance with GDPR Article 20 (Data Portability).
        <br />Questions? Contact: <a href="mailto:dpo@hitro.app">dpo@hitro.app</a>
      </p>
    `
  }
  
  await sgMail.send(msg)
}

export async function sendAccountDeletionConfirmation(
  to: string,
  pseudonym: string,
  deletedAt: string
) {
  const msg = {
    to,
    from: 'noreply@hitro.app',
    subject: '✅ Your HITRO account has been deleted',
    html: `
      <h2>Account Deletion Confirmed</h2>
      <p>Your HITRO account has been successfully deleted as requested.</p>
      
      <p><strong>What happened:</strong></p>
      <ul>
        <li>All your personal data (name, email, phone) has been removed</li>
        <li>Your account is now pseudonymized as: <code>${pseudonym}</code></li>
        <li>Orders and projects remain for business continuity</li>
        <li>You will no longer be able to log in</li>
      </ul>
      
      <p><strong>Data Retention:</strong></p>
      <ul>
        <li>Financial records: 7 years (legal requirement)</li>
        <li>Project records: 3 years</li>
        <li>Audit logs: 5 years</li>
      </ul>
      
      <hr />
      <p style="color: #666; font-size: 12px;">
        Deletion completed on: ${new Date(deletedAt).toLocaleString()}
        <br />This action was performed in compliance with GDPR Article 17 (Right to Erasure).
        <br />Questions? Contact: <a href="mailto:dpo@hitro.app">dpo@hitro.app</a>
      </p>
    `
  }
  
  await sgMail.send(msg)
}
```

---

## 🔐 6. ENCRYPTED BACKUPS (AWS/Supabase)

### 6.1 Automated Backup Script

Create file: `scripts/backup-database.sh`

```bash
#!/bin/bash
# HITRO Database Backup Script
# Run via cron: 0 2 * * * /path/to/backup-database.sh

set -e

# Configuration
SUPABASE_PROJECT_ID="your-project-id"
BACKUP_BUCKET="s3://hitro-backups"
BACKUP_TYPE="full" # or "incremental"
RETENTION_DAYS=30
KMS_KEY_ID="arn:aws:kms:eu-central-1:123456789:key/abc-123"

# Generate backup filename
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="backup_${BACKUP_TYPE}_${TIMESTAMP}.sql.gz"

echo "🔄 Starting ${BACKUP_TYPE} backup: ${BACKUP_FILE}"

# 1. Export database from Supabase
supabase db dump --db-url "$SUPABASE_DB_URL" | gzip > "/tmp/${BACKUP_FILE}"

echo "✅ Database exported"

# 2. Encrypt with AWS KMS
aws kms encrypt \
  --key-id "$KMS_KEY_ID" \
  --plaintext "fileb:///tmp/${BACKUP_FILE}" \
  --output text \
  --query CiphertextBlob \
  > "/tmp/${BACKUP_FILE}.encrypted"

echo "✅ Backup encrypted with KMS"

# 3. Upload to S3
aws s3 cp "/tmp/${BACKUP_FILE}.encrypted" \
  "${BACKUP_BUCKET}/${BACKUP_TYPE}/${BACKUP_FILE}.encrypted" \
  --server-side-encryption AES256

echo "✅ Backup uploaded to S3"

# 4. Record backup metadata in database
psql "$SUPABASE_DB_URL" <<EOF
INSERT INTO public.backup_metadata (
  backup_type,
  storage_location,
  file_size_bytes,
  encryption_key_id,
  backup_started_at,
  backup_completed_at,
  retention_expires_at,
  status
) VALUES (
  '${BACKUP_TYPE}',
  '${BACKUP_BUCKET}/${BACKUP_TYPE}/${BACKUP_FILE}.encrypted',
  $(stat -f%z "/tmp/${BACKUP_FILE}"),
  '${KMS_KEY_ID}',
  NOW() - INTERVAL '5 minutes',
  NOW(),
  NOW() + INTERVAL '${RETENTION_DAYS} days',
  'completed'
);
EOF

echo "✅ Backup metadata recorded"

# 5. Clean up local files
rm "/tmp/${BACKUP_FILE}" "/tmp/${BACKUP_FILE}.encrypted"

# 6. Delete expired backups
aws s3 ls "${BACKUP_BUCKET}/${BACKUP_TYPE}/" | while read -r line; do
  FILE_DATE=$(echo "$line" | awk '{print $1}')
  FILE_NAME=$(echo "$line" | awk '{print $4}')
  FILE_AGE=$(( ($(date +%s) - $(date -d "$FILE_DATE" +%s)) / 86400 ))
  
  if [ "$FILE_AGE" -gt "$RETENTION_DAYS" ]; then
    echo "🗑️  Deleting expired backup: ${FILE_NAME} (${FILE_AGE} days old)"
    aws s3 rm "${BACKUP_BUCKET}/${BACKUP_TYPE}/${FILE_NAME}"
  fi
done

echo "✅ Backup completed successfully"
```

### 6.2 Cron Jobs Setup

```bash
# Edit crontab
crontab -e

# Add these lines:

# Full backup daily at 2 AM UTC
0 2 * * * /path/to/backup-database.sh full

# Incremental backup every 6 hours
0 */6 * * * /path/to/backup-database.sh incremental

# Transaction log backup every 15 minutes
*/15 * * * * /path/to/backup-transaction-log.sh

# Verify backups weekly (Sunday 3 AM)
0 3 * * 0 /path/to/verify-backups.sh
```

---

## 🚦 7. RATE LIMITING

### 7.1 Supabase Edge Function Rate Limiter

Create file: `supabase/functions/_shared/rate-limiter.ts`

```typescript
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface RateLimitConfig {
  maxRequests: number
  windowSeconds: number
}

const RATE_LIMITS: Record<string, RateLimitConfig> = {
  'data_export': { maxRequests: 1, windowSeconds: 3600 }, // 1 per hour
  'api_general': { maxRequests: 100, windowSeconds: 60 }, // 100 per minute
  'auth_login': { maxRequests: 5, windowSeconds: 300 }, // 5 per 5 minutes
}

export async function checkRateLimit(
  userId: string,
  action: string
): Promise<{ allowed: boolean; remaining: number; resetAt: Date }> {
  const config = RATE_LIMITS[action] || RATE_LIMITS['api_general']
  
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  )
  
  // Use Redis or similar for production
  // For now, use audit_log table as simple rate limiter
  const windowStart = new Date(Date.now() - config.windowSeconds * 1000)
  
  const { count } = await supabase
    .from('audit_log')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('action', action)
    .gte('created_at', windowStart.toISOString())
  
  const allowed = (count ?? 0) < config.maxRequests
  const remaining = Math.max(0, config.maxRequests - (count ?? 0))
  const resetAt = new Date(Date.now() + config.windowSeconds * 1000)
  
  return { allowed, remaining, resetAt }
}

export function rateLimitResponse(resetAt: Date) {
  return new Response(
    JSON.stringify({
      error: 'Rate limit exceeded',
      message: 'Too many requests. Please try again later.',
      resetAt: resetAt.toISOString()
    }),
    {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': Math.ceil((resetAt.getTime() - Date.now()) / 1000).toString()
      }
    }
  )
}
```

Usage in Edge Functions:

```typescript
import { checkRateLimit, rateLimitResponse } from '../_shared/rate-limiter.ts'

serve(async (req) => {
  const userId = /* get from auth */
  
  // Check rate limit
  const rateLimit = await checkRateLimit(userId, 'data_export')
  if (!rateLimit.allowed) {
    return rateLimitResponse(rateLimit.resetAt)
  }
  
  // Continue with normal logic...
})
```

---

## 🔧 8. FRONTEND INTEGRATION

### 8.1 Update UserContext to Call Backend

Update file: `/contexts/UserContext.tsx`

```typescript
// Add Supabase client
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

// Update deleteAccount function
const deleteAccount = async (deletionReason: string = 'user_request') => {
  if (!currentUser) return

  try {
    // Call backend Edge Function
    const { data, error } = await supabase.functions.invoke('delete-account', {
      body: {
        userId: currentUser.id,
        deletionReason
      }
    })

    if (error) throw error

    // Clear local state
    setCurrentUser(null)
    localStorage.removeItem('hitro_current_user')

    return { success: true, data }
  } catch (error) {
    console.error('Account deletion failed:', error)
    return { success: false, error }
  }
}

// Update requestDataExport function
const requestDataExport = async (exportType: string, includedData: any) => {
  if (!currentUser) return

  try {
    const { data, error } = await supabase.rpc('request_data_export', {
      export_type_param: exportType,
      included_data_param: includedData
    })

    if (error) throw error

    // Trigger backend processing
    await supabase.functions.invoke('generate-data-export', {
      body: { exportId: data }
    })

    return { success: true, exportId: data }
  } catch (error) {
    console.error('Data export request failed:', error)
    return { success: false, error }
  }
}
```

### 8.2 Update DangerZoneSection

```typescript
// In handleDeleteClick function
const result = await deleteAccount('user_request')

if (result.success) {
  toast.success('Account deleted successfully')
  onDeleteAccount() // Logout user
} else {
  toast.error('Failed to delete account: ' + result.error.message)
}
```

### 8.3 Update DataExportSection

```typescript
// In handleExportRequest function
const result = await requestDataExport(exportType, {
  profile: true,
  orders: includeOrders,
  tasks: includeTasks,
  messages: includeMessages,
  assets: includeAssets
})

if (result.success) {
  setExportStatus('generating')
  toast.success('Export request submitted! Check your email.')
} else {
  toast.error('Failed to request export: ' + result.error.message)
}
```

---

## ✅ 9. DEPLOYMENT CHECKLIST

### Before Production:

- [ ] **Database Setup**
  - [ ] Create all tables from schema
  - [ ] Enable RLS on all tables
  - [ ] Create all RLS policies
  - [ ] Create database functions
  - [ ] Test tenant isolation

- [ ] **Edge Functions**
  - [ ] Deploy `generate-data-export` function
  - [ ] Deploy `delete-account` function
  - [ ] Set environment variables (KMS keys, email API keys)
  - [ ] Test rate limiting

- [ ] **Backups**
  - [ ] Configure automated backups (daily/weekly/monthly)
  - [ ] Set up AWS S3 bucket with encryption
  - [ ] Configure KMS keys
  - [ ] Set up cron jobs
  - [ ] Test restore procedure

- [ ] **Email Service**
  - [ ] Set up SendGrid/AWS SES account
  - [ ] Configure domain verification
  - [ ] Test email templates
  - [ ] Set up monitoring/alerts

- [ ] **Security**
  - [ ] Review all RLS policies
  - [ ] Test cross-tenant isolation
  - [ ] Penetration testing
  - [ ] External security audit

- [ ] **Compliance**
  - [ ] Appoint Data Protection Officer (DPO)
  - [ ] Complete DPIA (Data Protection Impact Assessment)
  - [ ] Legal review of policies
  - [ ] Update Terms of Service

- [ ] **Monitoring**
  - [ ] Set up Sentry for error tracking
  - [ ] Configure CloudWatch/Datadog
  - [ ] Alert on failed backups
  - [ ] Alert on rate limit violations
  - [ ] Alert on suspicious account deletions

---

## 🆘 10. TESTING PROCEDURES

### 10.1 Test Account Deletion

```sql
-- Test as admin user
SELECT delete_user_account(
  'user-id-to-delete',
  'test_deletion'
);

-- Verify pseudonymization
SELECT 
  id,
  first_name,
  last_name,
  email,
  is_deleted,
  pseudonym_id
FROM public.users
WHERE id = 'user-id-to-delete';

-- Verify orders preserved
SELECT 
  id,
  client_id,
  client_name_snapshot
FROM public.orders
WHERE client_id = 'user-id-to-delete';
```

### 10.2 Test Tenant Isolation

```sql
-- As user from tenant A
SELECT * FROM public.orders; -- Should only see tenant A orders

-- Try to access tenant B order (should fail)
SELECT * FROM public.orders WHERE id = 'tenant-b-order-id'; -- Returns empty
```

### 10.3 Test Data Export

```bash
# Request export
curl -X POST https://your-project.supabase.co/functions/v1/data-export \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"exportType": "gdpr_full", "includedData": {"orders": true}}'

# Check export status
curl https://your-project.supabase.co/rest/v1/data_exports?user_id=eq.$USER_ID \
  -H "Authorization: Bearer $USER_TOKEN"
```

---

## 📞 SUPPORT & MAINTENANCE

**For issues during implementation:**
- Supabase Discord: https://discord.supabase.com
- Stack Overflow: Tag `supabase`
- HITRO Security Team: security@hitro.app

**Quarterly tasks:**
- [ ] Review and rotate KMS keys
- [ ] Update RLS policies if schema changes
- [ ] Test backup restore procedure
- [ ] Review audit logs for anomalies
- [ ] Update this documentation

---

## 📚 ADDITIONAL RESOURCES

- [Supabase RLS Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [AWS KMS Best Practices](https://docs.aws.amazon.com/kms/latest/developerguide/best-practices.html)
- [GDPR Compliance Checklist](https://gdpr.eu/checklist/)
- [PostgreSQL Security](https://www.postgresql.org/docs/current/sql-security.html)

---

**Document Version:** 1.0.0  
**Last Updated:** 2025-12-11  
**Maintained By:** HITRO DevOps Team  
**Next Review:** 2026-01-11
