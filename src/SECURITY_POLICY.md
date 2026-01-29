# HITRO Security & Privacy Policy

## Document Version
- **Version**: 1.0.0
- **Last Updated**: 2025-12-11
- **Owner**: Security & Compliance Team

---

## 1. RIGHT TO BE FORGOTTEN (GDPR Article 17)

### 1.1 Account Deletion Process

When a user requests account deletion, HITRO implements **pseudonymization** rather than complete deletion to maintain:
- Business continuity (ongoing projects)
- Financial records (invoicing, taxation)
- Legal compliance (contracts, audit trails)

### 1.2 Data Classification

#### Personal Identifiable Information (PII) - MUST BE DELETED/PSEUDONYMIZED:
```typescript
// User object fields:
- firstName
- lastName  
- email (replaced with: deleted-user-{userId}@anonymized.hitro.local)
- avatar / avatarUrl (replaced with default avatar)
- phone
- dateOfBirth
- gender
- nationality

// Profile object fields:
- address (UserAddress object - entire object cleared)
- company (UserCompany object - entire object cleared)
- socialLinks (UserSocialLinks object - entire object cleared)
- bio
- personalWebsite
- portfolioLinks
- emergencyContact
- taxId / vatNumber
- bankAccountDetails
```

#### Pseudonymized Display:
```typescript
// After deletion, user is displayed as:
{
  id: "original-user-id", // KEPT for FK relationships
  firstName: "Deleted",
  lastName: "User #ABC123",
  email: "deleted-user-abc123@anonymized.hitro.local",
  avatarUrl: "/default-deleted-user-avatar.png",
  deletedAt: "2025-12-11T10:00:00Z",
  deletionReason: "user_request" | "gdpr_compliance" | "admin_action"
}
```

#### Business Data - MUST BE PRESERVED:
```typescript
- userId (as FK in projects, orders, tasks)
- Order history (with pseudonymized user data)
- Task assignments (marked as "Deleted User #123")
- Chat messages (author shown as "Deleted User")
- Activity logs (actor shown as "Deleted User #123")
- Financial records (invoices, payments - anonymized but kept)
- Project deliverables (files remain, ownership transferred to admin)
```

### 1.3 Deletion Scope by User Type

#### Client Account Deletion:
- ✅ Personal data → pseudonymized
- ✅ Brands → ownership transferred to tenant admin OR deleted if no active orders
- ✅ Locations → deleted (not PII, but user-specific)
- ✅ Orders → preserved with pseudonymized client data
- ✅ Chat history → author marked as "Deleted User"
- ✅ Payment methods → deleted

#### Talent Account Deletion:
- ✅ Personal data → pseudonymized
- ✅ Gear inventory → deleted
- ✅ Portfolio → deleted
- ✅ Availability schedule → deleted
- ✅ Task assignments → preserved, shown as "Deleted User #123"
- ✅ Performance stats → aggregated (no longer linkable to person)
- ✅ Reward points → forfeited

#### Admin Account Deletion:
- ⚠️ **Special handling required**
- Requires transfer of responsibilities to another admin
- Audit logs must preserve original admin actions (pseudonymized)
- Cannot delete if sole admin of tenant

### 1.4 Retention After Deletion

**Pseudonymized data retention:**
- Financial records: **7 years** (legal requirement)
- Project records: **3 years** (business continuity)
- Audit logs: **5 years** (security compliance)

**Complete deletion:**
- After retention period expires, pseudonymized records can be completely purged
- Requires manual review and approval from Legal/Finance team

---

## 2. BACKUP & DATA RETENTION POLICY

### 2.1 Production Database Backups

#### Backup Strategy:
```yaml
Type: Automated full + incremental backups
Frequency: 
  - Full backup: Daily at 02:00 UTC
  - Incremental: Every 6 hours
  - Transaction log: Every 15 minutes (for point-in-time recovery)

Encryption:
  - At rest: AES-256
  - In transit: TLS 1.3
  - Key management: AWS KMS / Azure Key Vault (separate from data storage)

Storage Location:
  - Primary: Encrypted S3/Azure Blob (region: EU-Central-1)
  - Secondary: Cross-region replication (for DR)
  - Access: Restricted to Infrastructure team only (IAM policies)
```

#### Retention Schedule:
- **Daily backups**: 30 days
- **Weekly backups**: 90 days
- **Monthly backups**: 12 months
- **Yearly backups**: 7 years (financial compliance)

After retention period: **Automatic secure deletion** (shredding)

### 2.2 Backup Access Control

**Who can access backups:**
- Infrastructure Team Lead: Full access
- Database Administrators (2 people): Read access for restore operations
- Security Team: Audit logs only

**Who CANNOT access backups:**
- Regular admins (in-app admins)
- Developers (use anonymized staging data)
- Customer support
- External contractors

**Audit requirements:**
- All backup access logged with timestamp, user, reason
- Monthly review of access logs
- Alerts on unusual access patterns

### 2.3 Backup Testing

- **Monthly**: Test restore of random backup to staging environment
- **Quarterly**: Full disaster recovery drill
- **Annually**: Complete system restoration from backup

### 2.4 Point-in-Time Recovery

- RPO (Recovery Point Objective): **15 minutes**
- RTO (Recovery Time Objective): **4 hours** for critical systems
- Allows recovery to any point within last 30 days

---

## 3. DATA EXPORT POLICY

### 3.1 User Data Export (GDPR Article 20 - Data Portability)

**What users can export:**
```typescript
// Client exports:
- Personal profile data (JSON)
- Brands and locations
- Order history (without internal pricing details)
- Chat messages where they are participant
- Uploaded assets (video briefs, brand assets)

// Talent exports:
- Personal profile data (JSON)
- Gear inventory
- Portfolio items
- Task completion history
- Performance statistics (anonymized benchmarks)
- Earnings summary (without internal cost breakdowns)
```

**What users CANNOT export:**
- Internal pricing/margin data
- Other users' personal data
- System audit logs
- Admin-only financial reports
- Sensitive business intelligence

### 3.2 Admin Exports

**Requirements:**
- Require explicit permission flag: `canExportData: true`
- Logged in audit trail with reason
- Rate limited: Max 1 export per hour
- Email notification to user when their data is exported

**Allowed exports:**
- Talent directory (without PII - only business data)
- Order reports (aggregate data)
- Financial reports (for tenant only)
- Project timelines

**Restricted exports:**
- Full user database dump: ❌ FORBIDDEN
- Cross-tenant data: ❌ FORBIDDEN
- Unencrypted PII exports: ❌ FORBIDDEN

### 3.3 Export Format & Security

```typescript
// Export format:
{
  format: 'JSON' | 'CSV',
  encryption: {
    method: 'AES-256-GCM',
    password: 'user-provided-password',
    hint: 'Last 4 characters of password shown in UI'
  },
  metadata: {
    exportedAt: '2025-12-11T10:00:00Z',
    exportedBy: 'user-id',
    dataScope: 'personal_data' | 'business_data',
    expiresAt: '2025-12-18T10:00:00Z' // 7-day download link
  }
}
```

**Export delivery:**
- Generated asynchronously (if large)
- Download link sent via email
- Link expires after 7 days
- Single-use download token
- File auto-deleted from server after 7 days

---

## 4. SECURITY AUDIT CHECKLIST

### 4.1 Tenant Isolation Verification

**Every component MUST check:**
```typescript
// ✅ CORRECT - Tenant-aware filtering
const userOrders = orders.filter(o => 
  o.tenantId === currentUser.tenantId &&
  (currentUser.type === 'admin' || o.clientId === currentUser.id)
);

// ❌ WRONG - No tenant filtering
const userOrders = orders.filter(o => o.clientId === currentUser.id);
```

**Critical flows to audit:**

#### 4.1.1 Login/Logout
- ✅ Session invalidated on logout
- ✅ Tokens expire after 24h
- ✅ No PII in localStorage (only encrypted session token)
- ✅ Redirect to login on token expiry

#### 4.1.2 Profile View/Edit
- ✅ User can only view/edit own profile
- ✅ Admin can view others but with audit log
- ✅ Sensitive fields (taxId, bankAccount) hidden from non-owners

#### 4.1.3 Filmshop (Package Catalog)
- ✅ Packages visible to all users (public catalog)
- ✅ But user-specific pricing hidden
- ✅ No exposure of other clients' custom pricing

#### 4.1.4 Order Wizard
- ✅ Client sees only their own brands/locations
- ✅ Talent suggestions don't leak other clients' talent pools
- ✅ Financial details hidden from non-admin clients

#### 4.1.5 Order Detail View
**12 tabs to audit:**

| Tab | Client View | Talent View | Admin View |
|-----|------------|-------------|------------|
| Overview | Own order only | Assigned tasks only | All orders in tenant |
| Status | ✅ Full | ✅ Task status only | ✅ Full |
| Tasks | ✅ High-level | ✅ Own tasks only | ✅ Full breakdown |
| Talents | ❌ Names only | ❌ Can't see others | ✅ Full roster + contact |
| Financials | ⚠️ Total price only | ❌ Hidden | ✅ Full cost breakdown |
| Brand | ✅ Own brand | ✅ Read-only | ✅ Full |
| Locations | ✅ Full | ✅ Read-only | ✅ Full |
| Assets | ✅ Own uploads | ✅ Can download | ✅ Full + metadata |
| Deliverables | ✅ Final files | ❌ Hidden until approved | ✅ All versions |
| Chat | ✅ Participant | ✅ Participant | ✅ All messages |
| Activity | ✅ High-level | ✅ Own actions | ✅ Full audit log |
| Settings | ❌ Hidden | ❌ Hidden | ✅ Full |

#### 4.1.6 Talent Dashboard
- ✅ "My Tasks" filtered by `assignedTo === currentUser.id`
- ✅ "My Projects" filtered by talent assignment
- ✅ Can't see other talents' tasks
- ✅ Can't see internal cost/margin data

#### 4.1.7 Admin Dashboard
- ✅ Can only see own tenant data (`tenantId` filter)
- ✅ Global admin sees all tenants (with clear indicator)
- ✅ Export limited to own tenant
- ✅ No cross-tenant data leakage in search

#### 4.1.8 Chat System
- ✅ User can only see conversations they're participant in
- ✅ No access to other users' private chats
- ✅ Group chats filtered by project membership

#### 4.1.9 Search & Autocomplete
- ⚠️ **HIGH RISK** - Ensure search results respect tenant boundaries
- ✅ Talent search: Only talents available to current tenant
- ✅ Client search (admin only): Only clients in same tenant
- ✅ Project search: Only projects user has access to

### 4.2 Data Exposure Prevention

**Frontend validation is NOT security:**
- All authorization MUST happen on backend/Supabase RLS
- UI hiding is for UX, not security
- Always assume malicious user can bypass frontend

**Common vulnerabilities:**
```typescript
// ❌ VULNERABLE - Data sent to frontend, just hidden in UI
const allOrders = await fetchAllOrders(); // Fetches ALL orders
const visibleOrders = allOrders.filter(o => o.clientId === user.id);

// ✅ SECURE - Backend filters before sending
const visibleOrders = await fetchOrdersForUser(user.id, user.tenantId);
```

### 4.3 API Security Requirements

**When connecting external services (if using real APIs):**

1. **API Keys:**
   - Store in environment variables (NEVER in code)
   - Rotate every 90 days
   - Use separate keys for dev/staging/prod
   - Revoke immediately if leaked

2. **Rate Limiting:**
   - Per user: 100 req/min
   - Per tenant: 1000 req/min
   - Per IP: 500 req/min

3. **Logging:**
   - Log all API calls with: timestamp, user, endpoint, response code
   - DON'T log: request/response bodies with PII, API keys, passwords

4. **External API Data:**
   - Assume any data sent to external API could be leaked
   - Don't send PII unless necessary
   - Use data processing agreements (DPA) with vendors

---

## 5. COMPLIANCE CHECKLIST

### 5.1 GDPR Requirements

- [x] Right to access (user can view all their data)
- [x] Right to rectification (user can edit profile)
- [x] Right to erasure (account deletion with pseudonymization)
- [x] Right to data portability (JSON/CSV export)
- [x] Right to restriction of processing (account deactivation)
- [x] Privacy by design (tenant isolation, encryption)
- [x] Data breach notification (< 72h via email)
- [x] Consent management (clear ToS acceptance)
- [ ] DPO appointed (TODO: assign Data Protection Officer)
- [ ] DPIA completed (Data Protection Impact Assessment)

### 5.2 Financial Compliance

**Invoicing & Tax Records:**
- Retention: 7 years (Poland & EU requirement)
- Even deleted users: preserve anonymized financial data
- Audit trail: who created, modified, approved invoices

**VAT Compliance:**
- Store VAT rate at time of transaction (not current rate)
- Preserve invoice PDFs immutably
- Backup financial data separately from user data

---

## 6. INCIDENT RESPONSE

### 6.1 Data Breach Protocol

**If unauthorized access detected:**

1. **Immediate (< 1 hour):**
   - Isolate affected systems
   - Revoke compromised credentials
   - Enable extra logging

2. **Within 24 hours:**
   - Assess scope: how many users affected
   - Identify what data was accessed
   - Contain the breach

3. **Within 72 hours:**
   - Notify supervisory authority (GDPR requirement)
   - Notify affected users via email
   - Prepare public statement (if severe)

4. **Post-incident:**
   - Root cause analysis
   - Update security measures
   - Security training for team

### 6.2 Unauthorized Data Export

**If admin exports data improperly:**
- Immediately revoke admin access
- Audit log review: what was exported
- Notify affected users
- Legal review for GDPR violation

---

## 7. IMPLEMENTATION NOTES

### 7.1 Current State (Mock Data)

**IMPORTANT:** HITRO currently uses **mock data in frontend state**.

- No real backend/database yet
- Account deletion is **simulated** (just removes from state)
- No real encryption/backups yet
- All policies in this document are **preparation for production**

### 7.2 Before Production Launch

**Must implement:**
- [ ] Supabase Row Level Security (RLS) policies
- [ ] Real account deletion backend endpoint
- [ ] Encrypted backup system
- [ ] Audit logging to database
- [ ] API rate limiting
- [ ] Session management with secure tokens
- [ ] Email notification system
- [ ] Legal review of ToS/Privacy Policy
- [ ] Penetration testing by security firm
- [ ] GDPR compliance audit by external DPO

---

## 8. CONTACT & RESPONSIBILITY

**Security Issues:**
- Email: security@hitro.app
- Report vulnerabilities via: security.hitro.app/report

**Data Protection Officer (DPO):**
- Email: dpo@hitro.app  
- Required for GDPR Article 37

**Compliance Team:**
- Reviews access logs monthly
- Updates this policy quarterly
- Coordinates with Legal/Finance

---

## Document History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 1.0.0 | 2025-12-11 | Initial security policy created | Security Team |

---

**Next Review Date:** 2026-03-11 (quarterly review)
