# HITRO - Security Implementation Guide

**Purpose:** Step-by-step guide for implementing security measures from audit  
**Target Audience:** Development team  
**Priority:** High → Production blockers | Medium → Before v1.0 | Low → Nice to have

---

## 🚨 HIGH PRIORITY - PRODUCTION BLOCKERS

These MUST be implemented before deploying with real user data.

### 1. Supabase Row Level Security (RLS)

**Problem:** Currently using frontend filtering - data leakage risk.

**Solution:** Implement database-level RLS policies.

```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Users can only see/edit own profile
CREATE POLICY "Users view own profile" ON users
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users update own profile" ON users
  FOR UPDATE
  USING (auth.uid() = id);

-- Orders: Client sees own, Talent sees assigned, Admin sees all
CREATE POLICY "View orders" ON orders
  FOR SELECT
  USING (
    -- Client sees own orders
    (auth.jwt() ->> 'user_type' = 'client' AND client_id = auth.uid())
    OR
    -- Talent sees assigned orders
    (auth.jwt() ->> 'user_type' = 'talent' AND id IN (
      SELECT order_id FROM order_talents WHERE talent_id = auth.uid()
    ))
    OR
    -- Admin sees all
    (auth.jwt() ->> 'user_type' = 'admin')
  );

-- Tasks: Only assigned talent + order client + admin
CREATE POLICY "View tasks" ON tasks
  FOR SELECT
  USING (
    assigned_to = auth.uid()
    OR
    order_id IN (SELECT id FROM orders WHERE client_id = auth.uid())
    OR
    (auth.jwt() ->> 'user_type' = 'admin')
  );

-- Chat: Only order participants
CREATE POLICY "View messages" ON messages
  FOR SELECT
  USING (
    order_id IN (
      SELECT id FROM orders 
      WHERE client_id = auth.uid()
      OR id IN (
        SELECT order_id FROM order_talents WHERE talent_id = auth.uid()
      )
    )
    OR
    (auth.jwt() ->> 'user_type' = 'admin')
  );
```

**Testing:**
```typescript
// Test RLS policies in Supabase SQL editor
SET request.jwt.claims = '{"user_type": "client", "sub": "client-123"}';
SELECT * FROM orders; -- Should only return client-123's orders

SET request.jwt.claims = '{"user_type": "talent", "sub": "talent-456"}';
SELECT * FROM orders; -- Should only return orders where talent-456 is assigned
```

---

### 2. Backend Account Deletion Endpoint

**Problem:** Current deletion is frontend-only (just removes from state).

**Solution:** Create Supabase Edge Function for GDPR-compliant deletion.

```typescript
// supabase/functions/delete-account/index.ts

import { createClient } from '@supabase/supabase-js';

export async function deleteAccount(userId: string, reason: string) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')! // Service role bypasses RLS
  );

  // PHASE 1: Mark as deleted (immediate)
  await supabase
    .from('users')
    .update({
      deleted_at: new Date().toISOString(),
      deletion_reason: reason,
      // Flag for background job processing
      deletion_status: 'pending'
    })
    .eq('id', userId);

  // PHASE 2: Invalidate sessions (immediate)
  await supabase.auth.admin.deleteUser(userId);

  // PHASE 3: Trigger background job for anonymization
  await supabase
    .from('deletion_jobs')
    .insert({
      user_id: userId,
      scheduled_for: new Date(Date.now() + 3600000).toISOString(), // +1 hour
      status: 'scheduled'
    });

  return { success: true, message: 'Account deletion initiated' };
}

// Background job (runs via cron or trigger)
export async function processAccountDeletion(userId: string) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  // Step 1: Pseudonymize personal data
  await supabase
    .from('users')
    .update({
      first_name: 'Deleted',
      last_name: `User #${userId.slice(0, 8)}`,
      email: `deleted_user_${userId}@anonymized.local`,
      phone: null,
      address: null,
      avatar_url: '/default-deleted-user-avatar.png',
      bio: null,
      date_of_birth: null,
      deletion_status: 'anonymized'
    })
    .eq('id', userId);

  // Step 2: Update chat messages
  await supabase
    .from('messages')
    .update({
      author_name: `Deleted User #${userId.slice(0, 8)}`,
      author_avatar: '/default-deleted-user-avatar.png'
    })
    .eq('author_id', userId);

  // Step 3: Update activity logs
  await supabase
    .from('activity_logs')
    .update({
      actor_name: `Deleted User #${userId.slice(0, 8)}`
    })
    .eq('actor_id', userId);

  // Step 4: Mark personal files for deletion (30-day grace period)
  await supabase
    .from('files')
    .update({
      deletion_scheduled_at: new Date(Date.now() + 30 * 24 * 3600000).toISOString()
    })
    .eq('owner_id', userId)
    .eq('is_personal', true); // Don't delete project files

  // Step 5: Log completion
  await supabase
    .from('deletion_jobs')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString()
    })
    .eq('user_id', userId);

  console.log(`✅ Account deletion completed for user ${userId}`);
}
```

**Frontend integration:**
```typescript
// In DangerZoneSection.tsx
const handleDeleteAccount = async () => {
  try {
    const { data, error } = await supabase.functions.invoke('delete-account', {
      body: {
        userId: user.id,
        reason: 'user_request'
      }
    });

    if (error) throw error;

    // Log out immediately
    await supabase.auth.signOut();
    
    toast.success('Account deletion initiated. You will receive confirmation email.');
    navigate('/');
  } catch (error) {
    toast.error('Failed to delete account. Please contact support.');
    console.error(error);
  }
};
```

---

### 3. File Download Authorization

**Problem:** Direct file URLs bypass access control.

**Solution:** Generate signed URLs with expiration.

```typescript
// supabase/functions/generate-download-url/index.ts

export async function generateDownloadUrl(
  fileId: string, 
  userId: string, 
  userType: 'client' | 'talent' | 'admin'
) {
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  // Step 1: Get file metadata
  const { data: file, error } = await supabase
    .from('files')
    .select('*, order:orders(*)')
    .eq('id', fileId)
    .single();

  if (error || !file) {
    throw new Error('File not found');
  }

  // Step 2: Check authorization
  const hasAccess = (
    userType === 'admin' ||
    file.order.client_id === userId ||
    file.order.talents?.includes(userId)
  );

  if (!hasAccess) {
    throw new Error('Unauthorized access to file');
  }

  // Step 3: Generate signed URL (expires in 1 hour)
  const { data: signedUrl } = await supabase
    .storage
    .from('uploads')
    .createSignedUrl(file.storage_path, 3600);

  // Step 4: Log download
  await supabase
    .from('file_access_logs')
    .insert({
      file_id: fileId,
      user_id: userId,
      action: 'download',
      accessed_at: new Date().toISOString()
    });

  return signedUrl;
}
```

**Frontend integration:**
```typescript
// In UploadsTab.tsx
const handleDownload = async (file: File) => {
  try {
    const { data, error } = await supabase.functions.invoke('generate-download-url', {
      body: {
        fileId: file.id,
        userId: user.id,
        userType: user.type
      }
    });

    if (error) throw error;

    // Open signed URL
    window.location.href = data.signedUrl;
  } catch (error) {
    toast.error('Access denied or file not found');
  }
};
```

---

### 4. Rate Limiting & Anti-Abuse

**Problem:** No protection against brute-force or spam.

**Solution:** Implement rate limiting at multiple layers.

**Layer 1: Supabase Edge Function Rate Limiting**
```typescript
// supabase/functions/_shared/rate-limit.ts

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(
  key: string, 
  maxRequests: number, 
  windowMs: number
): boolean {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.resetAt) {
    // New window
    rateLimitStore.set(key, {
      count: 1,
      resetAt: now + windowMs
    });
    return true;
  }

  if (record.count >= maxRequests) {
    // Rate limit exceeded
    return false;
  }

  // Increment count
  record.count++;
  return true;
}

// Usage in auth functions:
export async function login(req: Request) {
  const { email, password } = await req.json();
  
  // Rate limit: 5 attempts per 15 minutes per email
  const rateLimitKey = `login:${email}`;
  if (!checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000)) {
    return new Response(
      JSON.stringify({ error: 'Too many login attempts. Try again in 15 minutes.' }),
      { status: 429 }
    );
  }

  // ... continue with login
}
```

**Layer 2: Cloudflare Rate Limiting (if using)**
```
# Cloudflare Dashboard → Security → WAF → Rate Limiting Rules

Rule: Login endpoint protection
- Path: /auth/v1/token
- Rate: 5 requests per 15 minutes per IP
- Action: Challenge (CAPTCHA)

Rule: API protection
- Path: /rest/v1/*
- Rate: 100 requests per minute per user
- Action: Block
```

**Layer 3: Frontend CAPTCHA (after failed attempts)**
```typescript
// In LoginView.tsx
const [failedAttempts, setFailedAttempts] = useState(0);
const [showCaptcha, setShowCaptcha] = useState(false);

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();

  // Show CAPTCHA after 3 failed attempts
  if (failedAttempts >= 3 && !showCaptcha) {
    setShowCaptcha(true);
    return;
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setFailedAttempts(prev => prev + 1);
      throw error;
    }

    // Success - reset counter
    setFailedAttempts(0);
    navigate('/dashboard');
  } catch (error) {
    toast.error('Login failed. Please check your credentials.');
  }
};

// Render CAPTCHA if needed
{showCaptcha && (
  <div className="mb-4">
    <ReCAPTCHA
      sitekey={process.env.REACT_APP_RECAPTCHA_SITE_KEY}
      onChange={(token) => {
        // Verify token on backend
        verifyCaptcha(token).then(() => {
          setShowCaptcha(false);
        });
      }}
    />
  </div>
)}
```

---

### 5. Admin Audit Logging

**Problem:** No tracking of admin actions on sensitive data.

**Solution:** Comprehensive audit logging system.

**Database schema:**
```sql
CREATE TABLE admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES users(id),
  action VARCHAR(100) NOT NULL, -- 'VIEW_PROFILE', 'EXPORT_DATA', etc.
  target_user_id UUID REFERENCES users(id),
  target_resource_type VARCHAR(50), -- 'user', 'order', 'financial_report'
  target_resource_id UUID,
  reason TEXT, -- Required for sensitive actions
  metadata JSONB, -- Additional context
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_admin_audit_admin_id ON admin_audit_logs(admin_id);
CREATE INDEX idx_admin_audit_created_at ON admin_audit_logs(created_at);
CREATE INDEX idx_admin_audit_target_user ON admin_audit_logs(target_user_id);
```

**Helper function:**
```typescript
// lib/audit-log.ts

export async function logAdminAction(
  adminId: string,
  action: string,
  targetUserId: string | null,
  reason?: string,
  metadata?: Record<string, any>
) {
  const { error } = await supabase
    .from('admin_audit_logs')
    .insert({
      admin_id: adminId,
      action,
      target_user_id: targetUserId,
      reason,
      metadata,
      ip_address: await getClientIP(),
      user_agent: navigator.userAgent
    });

  if (error) {
    console.error('Failed to log admin action:', error);
    // Don't throw - logging failure shouldn't break functionality
  }
}

// Usage in TalentProfileView.tsx
const viewSensitiveData = async (talentId: string) => {
  // Prompt for reason
  const reason = prompt('Reason for viewing sensitive data (required for audit):');
  if (!reason) {
    toast.error('Access cancelled - reason required for compliance');
    return;
  }

  // Log the access
  await logAdminAction(
    user.id,
    'VIEW_TALENT_PII',
    talentId,
    reason,
    { section: 'contact_info' }
  );

  // Show the data
  setShowContactInfo(true);
  
  toast.info('Access logged for compliance');
};
```

**Admin audit dashboard:**
```typescript
// components/AdminAuditLogView.tsx

export function AdminAuditLogView() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [filters, setFilters] = useState({
    adminId: null,
    action: null,
    dateRange: 'last_7_days'
  });

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const loadAuditLogs = async () => {
    let query = supabase
      .from('admin_audit_logs')
      .select('*, admin:users!admin_id(*), target_user:users!target_user_id(*)')
      .order('created_at', { ascending: false })
      .limit(100);

    if (filters.adminId) {
      query = query.eq('admin_id', filters.adminId);
    }

    if (filters.action) {
      query = query.eq('action', filters.action);
    }

    const { data, error } = await query;
    if (!error) setLogs(data);
  };

  return (
    <div className="space-y-4">
      <h2>Admin Activity Audit Log</h2>
      
      {/* Filters */}
      <div className="flex gap-4">
        <select onChange={(e) => setFilters({ ...filters, action: e.target.value })}>
          <option value="">All actions</option>
          <option value="VIEW_PROFILE">View Profile</option>
          <option value="EXPORT_DATA">Export Data</option>
          <option value="MODIFY_ORDER">Modify Order</option>
        </select>
      </div>

      {/* Log table */}
      <table className="w-full">
        <thead>
          <tr>
            <th>Timestamp</th>
            <th>Admin</th>
            <th>Action</th>
            <th>Target User</th>
            <th>Reason</th>
            <th>IP Address</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.id}>
              <td>{new Date(log.created_at).toLocaleString()}</td>
              <td>{log.admin.first_name} {log.admin.last_name}</td>
              <td><Badge>{log.action}</Badge></td>
              <td>{log.target_user?.first_name || 'N/A'}</td>
              <td>{log.reason || '-'}</td>
              <td className="font-mono text-sm">{log.ip_address}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Alert for suspicious patterns */}
      {logs.filter(l => l.action === 'VIEW_PROFILE' && !l.reason).length > 0 && (
        <div className="bg-red-50 border border-red-200 p-4 rounded">
          ⚠️ <strong>Warning:</strong> Some profile views lack justification reason.
          This may indicate policy violation.
        </div>
      )}
    </div>
  );
}
```

---

## ⚠️ MEDIUM PRIORITY - Before v1.0

### 6. Session Timeout Warning

```typescript
// hooks/useSessionTimeout.ts

export function useSessionTimeout(timeoutMs: number = 3600000) { // 1 hour
  const [showWarning, setShowWarning] = useState(false);
  const [lastActivity, setLastActivity] = useState(Date.now());

  useEffect(() => {
    // Track user activity
    const updateActivity = () => setLastActivity(Date.now());
    
    window.addEventListener('mousemove', updateActivity);
    window.addEventListener('keydown', updateActivity);
    window.addEventListener('click', updateActivity);

    return () => {
      window.removeEventListener('mousemove', updateActivity);
      window.removeEventListener('keydown', updateActivity);
      window.removeEventListener('click', updateActivity);
    };
  }, []);

  useEffect(() => {
    const checkTimeout = setInterval(() => {
      const timeSinceActivity = Date.now() - lastActivity;
      
      if (timeSinceActivity > timeoutMs - 300000) { // 5 min warning
        setShowWarning(true);
      }

      if (timeSinceActivity > timeoutMs) {
        // Auto-logout
        supabase.auth.signOut();
        toast.error('Session expired due to inactivity');
        navigate('/login');
      }
    }, 60000); // Check every minute

    return () => clearInterval(checkTimeout);
  }, [lastActivity, timeoutMs]);

  return { showWarning, setShowWarning };
}

// In App.tsx
const { showWarning, setShowWarning } = useSessionTimeout();

{showWarning && (
  <div className="fixed bottom-4 right-4 bg-yellow-50 border-2 border-yellow-500 p-4 rounded-lg shadow-lg z-50">
    <h3>⏰ Session Expiring Soon</h3>
    <p>You will be logged out in 5 minutes due to inactivity.</p>
    <button onClick={() => setShowWarning(false)}>I'm still here</button>
  </div>
)}
```

---

### 7. Two-Factor Authentication (2FA)

```typescript
// Enable in Supabase Dashboard → Authentication → Providers → Phone

// In ProfileView.tsx - Security section
const enable2FA = async () => {
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp'
  });

  if (!error) {
    // Show QR code for user to scan with authenticator app
    setQrCode(data.totp.qr_code);
    setMfaSecret(data.totp.secret);
  }
};

const verify2FA = async (code: string) => {
  const { error } = await supabase.auth.mfa.verify({
    factorId: mfaFactorId,
    code
  });

  if (!error) {
    toast.success('2FA enabled successfully!');
  }
};
```

---

### 8. Content Security Policy (CSP)

```html
<!-- In public/index.html -->
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: https: blob:;
  font-src 'self' data:;
  connect-src 'self' https://*.supabase.co;
  frame-ancestors 'none';
  base-uri 'self';
  form-action 'self';
">
```

**Or in Cloudflare:**
```
Security → Response Headers → Add Header

Content-Security-Policy: default-src 'self'; ...
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(), microphone=(), camera=()
```

---

## 📋 LOW PRIORITY - Nice to Have

### 9. IP-based Anomaly Detection

```sql
CREATE TABLE user_login_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id),
  ip_address INET NOT NULL,
  country VARCHAR(2), -- From IP geolocation
  city VARCHAR(100),
  user_agent TEXT,
  login_successful BOOLEAN,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Detect unusual login location
CREATE OR REPLACE FUNCTION check_login_anomaly(
  p_user_id UUID,
  p_ip_address INET
) RETURNS BOOLEAN AS $$
DECLARE
  usual_country VARCHAR(2);
  current_country VARCHAR(2);
BEGIN
  -- Get user's usual country (most frequent in last 30 days)
  SELECT country INTO usual_country
  FROM user_login_history
  WHERE user_id = p_user_id
    AND created_at > NOW() - INTERVAL '30 days'
  GROUP BY country
  ORDER BY COUNT(*) DESC
  LIMIT 1;

  -- Get country of current IP
  current_country := get_country_from_ip(p_ip_address);

  -- Alert if different country
  IF usual_country IS NOT NULL AND current_country != usual_country THEN
    -- Send email notification
    PERFORM send_security_alert(p_user_id, 'unusual_login_location', current_country);
    RETURN TRUE; -- Anomaly detected
  END IF;

  RETURN FALSE; -- No anomaly
END;
$$ LANGUAGE plpgsql;
```

---

### 10. Data Export Self-Service

```typescript
// components/profile/ExportDataSection.tsx

export function ExportDataSection({ user }: { user: User }) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);

    try {
      const { data, error } = await supabase.functions.invoke('export-user-data', {
        body: { userId: user.id }
      });

      if (error) throw error;

      // Data will be emailed when ready
      toast.success('Export started! You will receive an email with download link when ready.');
    } catch (error) {
      toast.error('Export failed. Please try again or contact support.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6">
      <h3>Export Your Data</h3>
      <p className="text-sm text-gray-600 mb-4">
        Download a copy of all your personal data in JSON format (GDPR Article 20).
      </p>
      <Button onClick={handleExport} disabled={exporting}>
        {exporting ? 'Exporting...' : 'Request Data Export'}
      </Button>
    </div>
  );
}
```

---

## 🧪 TESTING CHECKLIST

Before production deployment, manually test:

### Authentication
- [ ] Login with valid credentials
- [ ] Login with invalid credentials (check rate limiting)
- [ ] Logout clears session
- [ ] Session expires after timeout
- [ ] Password reset works
- [ ] 2FA enrollment and verification

### Authorization (for each role)
- [ ] Client can only see own orders
- [ ] Talent can only see assigned tasks
- [ ] Admin can see all data (with audit log)
- [ ] Direct URL access is blocked for unauthorized resources
- [ ] API requests without auth token are rejected

### Data Isolation
- [ ] Client A cannot see Client B's data
- [ ] Talent A cannot see Talent B's tasks (unless same order)
- [ ] Search results respect access boundaries
- [ ] Autocomplete doesn't leak user list

### File Security
- [ ] File downloads require authentication
- [ ] Signed URLs expire after 1 hour
- [ ] Unauthorized users cannot download files
- [ ] File uploads are virus-scanned (if implemented)

### Account Deletion
- [ ] Deletion marks account immediately
- [ ] Personal data is anonymized within 24h
- [ ] Projects remain but user is "Deleted User #123"
- [ ] Financial records are pseudonymized
- [ ] User receives confirmation email

### Audit Logging
- [ ] Admin profile views are logged
- [ ] Data exports are logged
- [ ] Sensitive actions require reason
- [ ] Logs are queryable in admin panel

### Rate Limiting
- [ ] Login attempts are limited (5 per 15 min)
- [ ] API calls are rate limited (100/min per user)
- [ ] CAPTCHA appears after failed attempts
- [ ] Blocked users see clear error message

### XSS Prevention
- [ ] User input is escaped in all views
- [ ] No `dangerouslySetInnerHTML` usage
- [ ] File names are sanitized
- [ ] No inline scripts in uploaded content

---

## 📞 SUPPORT & ESCALATION

**If you encounter issues implementing these:**

1. **Security questions:** security@hitro.app
2. **Technical blockers:** Create issue in repo
3. **Compliance questions:** dpo@hitro.app

**External resources:**
- Supabase RLS Docs: https://supabase.com/docs/guides/auth/row-level-security
- OWASP Security Guide: https://owasp.org/
- GDPR Official Text: https://gdpr-info.eu/

---

**Document Version:** 1.0  
**Last Updated:** 2025-12-11  
**Next Review:** Before production deployment

---

**END OF IMPLEMENTATION GUIDE**
