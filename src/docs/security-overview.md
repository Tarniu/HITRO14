# HITRO Security Architecture Overview

## EXECUTIVE SUMMARY

This document defines the complete security architecture for HITRO, a film production management platform handling:
- Personal data (clients, talents, admins)
- Business data (companies, addresses, phone numbers, social media)
- Financial information (prices, costs, margins)
- Files (briefs, screenplays, reference materials)
- Communication (chat, activity logs)
- Availability and location data

**Security Objective**: Zero data leakage between users, tenants, or to external services without explicit consent.

---

## 1. DATA ACCESS MODEL (RBAC + Tenant Isolation)

### 1.1 Role-Based Access Control (RBAC)

#### CLIENT Role - Can Access:
✅ **Own data only:**
- Own user profile and settings
- Own brands, locations
- Own orders, tasks, chat messages
- Selected talent data (firstName, role, city ONLY - NO private addresses)

❌ **Cannot access:**
- Other clients' data
- Internal costs, margins, talent rates
- Tasks/orders not belonging to them
- Admin features
- Talent private contact details

#### TALENT Role - Can Access:
✅ **Assigned projects only:**
- Orders where they are assigned via tasks
- Minimal client data needed for work:
  - Company name or first name
  - Work email/phone (NOT personal)
  - Production location (NOT home address)
- Own performance stats and rewards
- Chat for assigned orders

❌ **Cannot access:**
- Orders they're not assigned to
- Financial data (margins, other talent rates)
- Client private data (home address, personal phone)
- Admin features
- Other talents' performance details

#### ADMIN Role - Can Access:
✅ **Everything (God Mode):**
- All users, orders, tasks, brands
- Full financial data
- All chat messages and activity
- Audit logs
- System diagnostics

⚠️ **Requirements:**
- Must be clearly marked in UI ("ADMIN VIEW" badge)
- All admin actions logged in audit trail
- Sensitive exports require additional confirmation

### 1.2 Tenant Isolation (Multi-Tenant Architecture)

**Principle**: Each client company = one tenant. NO cross-tenant data visibility except for admins.

#### Tenant ID Assignment:
All models include `tenantId`:
- `User` (if client/talent is tenant-specific)
- `Order`
- `Brand`
- `Location`
- `ChatMessage`
- `File`
- `Task`

#### Global vs Tenant-Specific Resources:
- **Global talents**: `tenantId = null` (work for multiple clients)
- **Tenant-specific talents**: `tenantId = clientTenantId` (exclusive)
- **Admin users**: `tenantId = 'system'` (can access all tenants)

#### Query Filtering Rules:
```typescript
// EVERY data query MUST include tenant filter
// Example pseudo-code:
const orders = await db.orders.findMany({
  where: {
    tenantId: currentUser.tenantId, // MANDATORY
    // ... other filters
  }
});

// Exception: Admin with explicit "view all tenants" permission
if (currentUser.role === 'admin' && hasPermission('VIEW_ALL_TENANTS')) {
  // Can omit tenantId filter
}
```

### 1.3 Data Ownership Model

Every resource has an owner:

```typescript
interface OwnedResource {
  id: string;
  tenantId: string; // Which tenant owns this
  ownerUserId: string; // Which user created/owns this
  createdBy: string;
  createdAt: string;
  lastModifiedBy?: string;
  lastModifiedAt?: string;
}
```

**Access rules:**
1. Owner can read/write (within their permissions)
2. Admins can read/write all
3. Collaborators (e.g., assigned talents) can read only what's necessary
4. Everyone else: DENIED

---

## 2. AUTHENTICATION & AUTHORIZATION

### 2.1 Session Management

**Token-based authentication** (JWT or session tokens):

- **Session lifetime**: 8 hours active, 24 hours absolute
- **Refresh tokens**: 30 days, rotating on use
- **Auto-logout**: After 30 minutes of inactivity
- **Concurrent sessions**: Max 3 per user, oldest auto-terminated
- **Session invalidation**: On password change, email change, or manual logout

### 2.2 Two-Factor Authentication (2FA)

**Status**: Prepared for implementation

**UI Components**:
- Profile > Security Settings > Enable 2FA
- Options: Email OTP, Authenticator App (TOTP)
- Backup codes (10 single-use codes)

**Login Flow with 2FA**:
1. Username + password → success
2. Request 2FA code
3. Verify code → create session
4. Remember device (optional, 30 days)

### 2.3 Password Security

**Requirements**:
- Minimum 12 characters
- At least 1 uppercase, 1 lowercase, 1 number, 1 special character
- Not in common password list (top 10,000)
- Not same as username or email

**Storage**:
- Hashed with **bcrypt** (cost factor 12) or **Argon2id**
- Never stored in plaintext
- Never transmitted except over HTTPS

**Password reset**:
- Time-limited tokens (1 hour expiry)
- One-time use
- Invalidated after password change

---

## 3. ENCRYPTION & SECRET MANAGEMENT

### 3.1 Transport Security

**HTTPS Everywhere**:
- ✅ All client-server communication over TLS 1.3+
- ✅ Certificate pinning for mobile apps (future)
- ✅ No mixed content (all resources HTTPS)
- ✅ Strict-Transport-Security header enabled

### 3.2 Data at Rest

**Sensitive fields** (marked in models):
```typescript
interface SensitiveData {
  // Encrypted in database
  phoneNumber?: string; // @encrypted
  personalAddress?: string; // @encrypted
  taxId?: string; // @encrypted (NIP/VAT)
  bankAccount?: string; // @encrypted
  privateNotes?: string; // @encrypted
  
  // Hashed
  password: string; // @hashed (bcrypt/argon2)
}
```

**Encryption method**: AES-256-GCM
- Unique IV per record
- Key rotation every 90 days
- Keys stored in secure key management service (AWS KMS, Azure Key Vault, etc.)

### 3.3 Secret Management

**Secrets NEVER in code**:
❌ API keys in source files
❌ Database passwords in config files
❌ Third-party tokens in frontend code

**Secrets stored in**:
✅ Environment variables (`.env` files, gitignored)
✅ Secret management service (AWS Secrets Manager, HashiCorp Vault)
✅ Secure backend configuration

**Frontend**:
- Only public keys (if any)
- All API calls proxied through backend
- Backend validates and injects secrets

### 3.4 Audit Logging

**Security events logged**:
- User login/logout (timestamp, IP, device)
- Failed login attempts (username, IP, reason)
- Password changes
- 2FA enable/disable
- Access denied events (user, resource, reason)
- Data exports (user, data type, record count)
- Admin actions in "god mode"

**Audit log retention**: 2 years minimum (compliance requirement)

**Audit log model**:
```typescript
interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  tenantId: string;
  eventType: 'LOGIN' | 'LOGOUT' | 'ACCESS_DENIED' | 'DATA_EXPORT' | 'PASSWORD_CHANGE' | 'ADMIN_ACTION';
  resourceType?: 'ORDER' | 'USER' | 'FILE' | 'CHAT';
  resourceId?: string;
  action: string; // 'view', 'edit', 'delete', 'export'
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  metadata?: Record<string, any>;
}
```

---

## 4. DATA MINIMIZATION & UI ACCESS CONTROL

### 4.1 Talent Views - Data Minimization

When a talent views an order, they see:

✅ **Allowed**:
- Client company name / brand name
- Client work email (project contact)
- Client work phone (project contact)
- Production location (address of shoot)
- Order brief, screenplay, shot list (work-related)

❌ **Hidden**:
- Client's home address
- Client's personal phone/email
- Client's financial data (pricing they paid)
- Margins, internal costs
- Other talents' rates
- Other orders (unless assigned)

**Implementation**: `sanitizeOrderForTalent(order)` utility function

### 4.2 Client Views - Data Minimization

When a client views their order, they see:

✅ **Allowed**:
- Talent first name + role
- Talent city (general location)
- Talent rating/reviews (public)
- Final price breakdown (what they pay)
- Order status, timeline, deliverables

❌ **Hidden**:
- Talent home address
- Talent personal contact (unless talent shares explicitly)
- Talent hourly rate (internal)
- Internal costs, margins
- Other clients' orders
- Admin notes

**Implementation**: `sanitizeOrderForClient(order)` utility function

### 4.3 Admin Views - Full Access with Warnings

Admin sees everything, but:
- ⚠️ "ADMIN VIEW" badge always visible
- Sensitive data in separate tabs (not mixed with general info)
- Export functions require confirmation: "You're about to export 247 user records. Confirm?"

---

## 5. FEATURE-SPECIFIC SECURITY

### 5.1 Chat & Messages

**Access rules**:
- `ChatMessage.orderId` links to specific order
- Participants: client + assigned talents + admins
- No one else can view messages

**Data protection**:
- Don't auto-fill sensitive data in system messages (no NIP, tax ID, home addresses)
- File attachments: same ownership rules as order files

**Implementation**:
```typescript
function canAccessChat(user: User, orderId: string): boolean {
  if (user.type === 'admin') return true;
  
  const order = getOrder(orderId);
  if (!order) return false;
  
  // Client owner
  if (user.type === 'client' && order.clientId === user.id) return true;
  
  // Assigned talent
  if (user.type === 'talent' && order.tasks?.some(t => t.ownerTalentId === user.id)) return true;
  
  return false;
}
```

### 5.2 File Uploads & Storage

**File metadata**:
```typescript
interface File {
  id: string;
  tenantId: string;
  ownerUserId: string;
  orderId?: string; // If order-specific
  fileName: string;
  fileType: string;
  uploadedAt: string;
  accessLevel: 'private' | 'order_members' | 'public'; // Default: order_members
}
```

**Download authorization**:
- No public URLs
- Every download requires auth token
- Backend verifies: user has permission → generates signed URL (1 hour expiry)

**Storage**:
- Files encrypted at rest (S3 SSE-KMS or equivalent)
- File names hashed to prevent guessing
- Virus scanning on upload

### 5.3 AI Assistant / Producer

**Data sent to AI**:
⚠️ **Minimize personal data!**

**What AI gets**:
- Order ID, status, package type
- Task names, statuses, deadlines (no personal notes)
- Timeline data
- Generic project description

**What AI DOES NOT get**:
- Full user names (use "Client" / "Talent A")
- Phone numbers, emails, addresses
- Financial data (prices, costs)
- Private chat messages
- Unrelated orders

**UI warning**:
- Info icon in AI chat: "AI assistant receives minimal project data. Don't share sensitive personal information."
- Toggle: "Anonymize data before sending" (future feature)

**Implementation**: `sanitizeContextForAI(context)` utility

---

## 6. ENVIRONMENT SEPARATION

### 6.1 Environments

**Three environments**:
1. **Development** (local)
2. **Staging** (pre-production)
3. **Production** (live)

**Rules**:
- ❌ **NEVER** use production data in dev/staging
- ✅ Use generated mock data for testing
- ✅ If debugging production issue: anonymize data first

**Anonymization process**:
```typescript
function anonymizeUser(user: User): User {
  return {
    ...user,
    email: `user${user.id}@example.com`,
    firstName: `User${user.id.substring(0, 4)}`,
    lastName: 'Test',
    phoneNumber: '+48000000000',
    address: undefined,
    taxId: undefined,
  };
}
```

### 6.2 UI Environment Badge

**Visible in header** (all pages):
- DEV: Yellow badge "🔧 DEVELOPMENT"
- STAGING: Orange badge "🚧 STAGING"
- PROD: Green badge "✅ PRODUCTION" (or hidden)

**Purpose**: Prevent accidental actions in wrong environment

---

## 7. GDPR & DATA SUBJECT RIGHTS

### 7.1 Right to Access

**User can request**:
- Full export of their data (JSON/PDF)
- Includes: profile, orders, messages, files

**Implementation**:
- Profile > Security > Download My Data
- Backend generates ZIP, sends download link via email
- Link expires in 24 hours

### 7.2 Right to Erasure (Delete Account)

**Profile > Danger Zone > Delete Account**

**What happens**:
1. User confirms with password + 2FA
2. Personal data deleted:
   - email → `deleted_user_<id>@deleted.local`
   - firstName → `Deleted`
   - lastName → `User`
   - phoneNumber → `null`
   - address → `null`
   - socialMedia → `null`
3. Historical data preserved (GDPR allows for business records):
   - Orders remain (with pseudonymized user)
   - Tasks remain (assigned to "Deleted User")
   - Chat messages remain (from "Deleted User")
4. User cannot log in (account locked)

**Admin notification**: Email sent to admin when user deletes account (for review)

### 7.3 Right to Portability

**Export format**: JSON + CSV
**Includes**: All user-generated content
**Process**: Same as "Download My Data"

### 7.4 Right to Rectification

**User can edit**:
- Profile data anytime
- Audit log records who changed what

---

## 8. BACKUP & DISASTER RECOVERY

### 8.1 Backup Security

**Production backups**:
- ✅ Encrypted at rest (AES-256)
- ✅ Encrypted in transit
- ✅ Stored in separate region (geo-redundancy)
- ✅ Access restricted to DevOps team only (max 3 people)

**Backup retention**:
- Daily backups: 30 days
- Weekly backups: 90 days
- Monthly backups: 2 years
- After retention: secure deletion (GDPR-compliant)

**Backup testing**:
- Monthly restore test to staging environment
- Annual full disaster recovery drill

### 8.2 Access to Backups

**Who can access**:
- DevOps lead (primary)
- CTO (secondary)
- Requires: 2FA + approval from both

**Audit**: All backup access logged

---

## 9. SECURITY CHECKLIST (QA)

### Pre-Launch Security Audit

- [ ] All API endpoints require authentication
- [ ] All queries filter by `tenantId` (except admin "view all")
- [ ] No sensitive data in frontend code (API keys, secrets)
- [ ] All passwords hashed (bcrypt/argon2)
- [ ] HTTPS enforced on all routes
- [ ] File downloads require auth + signed URLs
- [ ] Chat messages filtered by order participation
- [ ] Admin actions clearly marked in UI
- [ ] Audit log captures all security events
- [ ] 2FA UI ready (even if not enforced yet)
- [ ] "Delete Account" flow works correctly
- [ ] Data export includes all user data
- [ ] No cross-tenant data leakage in any view
- [ ] AI assistant receives minimal data (no PII)
- [ ] Environment badge visible in non-prod

### Post-Launch Monitoring

- [ ] Monitor failed login attempts (alert on >10 in 5 min)
- [ ] Monitor access denied events (alert on >50 in 1 hour)
- [ ] Review audit logs weekly
- [ ] Quarterly security review of new features
- [ ] Annual penetration test by third party

---

## 10. INCIDENT RESPONSE PLAN

### Security Incident Levels

**P1 - Critical**:
- Data breach (user data exposed)
- Admin account compromised
- **Action**: Immediate lockdown, notify all users within 24h

**P2 - High**:
- Unauthorized access to orders/files
- Failed login spike (potential brute force)
- **Action**: Lock affected accounts, investigate within 4h

**P3 - Medium**:
- Suspicious admin activity
- Repeated access denied for single user
- **Action**: Review logs within 24h

**P4 - Low**:
- Single failed login
- User forgot password
- **Action**: Normal support flow

### Breach Notification

**GDPR requirement**: Notify within 72 hours of discovery

**Process**:
1. Identify affected users
2. Assess data exposed
3. Notify data protection officer (DPO)
4. Notify users via email
5. Offer mitigation (e.g., password reset, credit monitoring)
6. Document incident in audit log
7. Post-mortem within 1 week

---

## 11. IMPLEMENTATION ROADMAP

### Phase 1: Foundation (Week 1-2)
- [x] Add `tenantId` to all models
- [ ] Implement `authorization.ts` utility
- [ ] Implement `dataMinimization.ts` utility
- [ ] Update all queries to filter by tenant

### Phase 2: UI Data Minimization (Week 3)
- [ ] Sanitize OrderDetailView for talents
- [ ] Sanitize OrderDetailView for clients
- [ ] Sanitize TalentProfileView for clients
- [ ] Sanitize ClientProfileView for talents

### Phase 3: Audit & Security Settings (Week 4)
- [ ] Add SecuritySettings component
- [ ] Add AuditLogView for admins
- [ ] Log all security events
- [ ] Add "Delete Account" flow

### Phase 4: Advanced Features (Week 5-6)
- [ ] Implement 2FA (email OTP)
- [ ] Add file download authorization
- [ ] Add AI data sanitization
- [ ] Add environment badge

### Phase 5: Testing & Audit (Week 7)
- [ ] Complete security checklist
- [ ] Penetration testing
- [ ] Load testing auth flows
- [ ] Documentation review

---

## CONCLUSION

This security architecture ensures:
✅ **Zero cross-tenant leakage** (tenant isolation)
✅ **Minimal data exposure** (RBAC + data minimization)
✅ **Audit trail** (who accessed what, when)
✅ **GDPR compliance** (right to erasure, portability)
✅ **Encryption** (in transit + at rest)
✅ **Prepared for growth** (multi-tenant from day 1)

**Next steps**: Implement Phase 1-5 according to roadmap.

---

**Document version**: 1.0  
**Last updated**: December 11, 2025  
**Owner**: Security Team / CTO  
**Review frequency**: Quarterly
