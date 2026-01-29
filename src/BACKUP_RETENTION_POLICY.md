# HITRO - Backup & Data Retention Policy

**Version:** 1.0  
**Last Updated:** 2025-12-11  
**Status:** Active

---

## 1. OVERVIEW

This document defines HITRO's backup strategy, data retention periods, and security measures to protect user data while ensuring business continuity and compliance with GDPR regulations.

---

## 2. BACKUP STRATEGY

### 2.1 Database Backups

**Production Database (Supabase/PostgreSQL):**
- **Frequency:** Automated daily backups at 02:00 UTC
- **Retention Period:** 
  - Daily backups: 7 days
  - Weekly backups: 30 days
  - Monthly backups: 90 days
- **Encryption:** AES-256 encryption at rest
- **Storage Location:** Secure cloud storage (Supabase managed backups + S3 encrypted buckets)
- **Access Control:** 
  - Only Senior System Administrators (max 2-3 people)
  - MFA required for backup access
  - All access logged and audited

### 2.2 File Storage Backups

**User Uploads (Videos, Images, Documents):**
- **Frequency:** Real-time replication to secondary region
- **Retention Period:** 30 days post-deletion
- **Encryption:** Server-side encryption (SSE-S3 or equivalent)
- **Storage:** Geographically distributed (EU-only for GDPR compliance)

### 2.3 Application State Backups

**Configuration & Settings:**
- **Frequency:** On every deployment
- **Retention Period:** Last 10 deployments
- **Storage:** Version control (Git) + encrypted config storage

---

## 3. DATA RETENTION PERIODS

### 3.1 Active User Data

| Data Type | Retention | Notes |
|-----------|-----------|-------|
| User profiles (active) | Indefinite | While account is active |
| Project data | Indefinite | While project is active |
| Chat messages | 2 years | Auto-archived after 2 years |
| Activity logs | 1 year | Compressed after 90 days |
| Financial records | 7 years | Legal requirement (accounting) |
| Task assignments | Indefinite | Linked to projects |

### 3.2 Deleted User Data

| Data Type | Retention After Deletion | Action |
|-----------|--------------------------|--------|
| Personal identifiable info (PII) | Immediate anonymization | See section 4 |
| Project associations | Indefinite (anonymized) | User replaced with "Deleted User #ID" |
| Financial records | 7 years (pseudonymized) | Accounting/tax compliance |
| Chat messages | Anonymized | Author shown as "Deleted User" |
| Activity logs | Anonymized | Actor shown as "Deleted User" |
| Uploaded files (personal) | 30 days | Grace period for recovery |
| Uploaded files (project) | Indefinite | Ownership transferred to project |

### 3.3 Backup Data

| Backup Type | Retention | Secure Deletion |
|-------------|-----------|-----------------|
| Daily backups | 7 days | Secure erase after period |
| Weekly backups | 30 days | Secure erase after period |
| Monthly backups | 90 days | Secure erase after period |
| Disaster recovery | 90 days | Encrypted, air-gapped |

---

## 4. RIGHT TO BE FORGOTTEN (GDPR Article 17)

### 4.1 Personal Data Classification

**PII - Must Be Deleted/Anonymized:**
- First name, last name
- Email address
- Phone number
- Physical address
- IP addresses (in logs)
- Profile photo
- Payment details (beyond legal retention)
- Personal preferences (language, theme)

**Non-PII - Can Be Retained (Anonymized):**
- Project associations (anonymized user ID)
- Task completion records (anonymized)
- Financial transactions (pseudonymized for 7 years)
- Chat messages (author anonymized)
- Activity logs (actor anonymized)

### 4.2 Deletion Process

**When user requests account deletion:**

1. **Immediate Actions (< 1 hour):**
   - Flag account as `deleted: true, deletedAt: timestamp`
   - Invalidate all sessions and tokens
   - Remove from active user lists

2. **Personal Data Anonymization (< 24 hours):**
   ```sql
   UPDATE users SET
     first_name = NULL,
     last_name = NULL,
     email = 'deleted_user_' || id || '@anonymized.local',
     phone = NULL,
     address = NULL,
     profile_photo = NULL,
     bio = NULL,
     -- Keep anonymized ID for referential integrity
     display_name = 'Deleted User #' || id
   WHERE id = <user_id>;
   ```

3. **Project Data Handling:**
   - **Projects created by user:** Ownership transferred to Admin or archived
   - **Tasks assigned to user:** Marked as "Previously assigned to: Deleted User #123"
   - **Chat messages:** Author field updated to "Deleted User #123"
   - **Activity logs:** Actor field anonymized

4. **Financial Data (Legal Compliance):**
   - Invoices/receipts: Pseudonymized (keep for 7 years)
   - Transaction records: Client/Talent field replaced with "User #123 (deleted)"
   - VAT records: Minimum required data only, fully anonymized after 7 years

5. **File Cleanup (30-day grace period):**
   - Personal files: Moved to "pending deletion" (30 days)
   - Project files: Ownership transferred to project/admin
   - After 30 days: Permanent deletion with secure erase

### 4.3 User Communication

**Email sent to user upon deletion request:**
- Confirmation of deletion request
- Summary of what will be deleted/anonymized
- 30-day grace period for personal files
- Information about what data is retained (and why)
- Contact for questions/concerns

---

## 5. BACKUP SECURITY MEASURES

### 5.1 Encryption

**At Rest:**
- AES-256 encryption for all backups
- Separate encryption keys per backup type
- Key rotation every 90 days

**In Transit:**
- TLS 1.3 for all backup transfers
- VPN tunnels for cross-region replication

### 5.2 Access Control

**Principle of Least Privilege:**
- Only designated admins can access backups
- Multi-factor authentication (MFA) required
- Time-limited access tokens (max 1 hour)
- All access logged with IP, timestamp, action

**Audit Trail:**
```
{
  "timestamp": "2025-12-11T14:30:00Z",
  "admin_id": "admin_001",
  "action": "BACKUP_DOWNLOAD",
  "backup_id": "daily_2025-12-10",
  "ip_address": "192.168.1.100",
  "mfa_verified": true
}
```

### 5.3 Testing & Validation

**Backup Integrity:**
- Monthly automated restore tests
- Checksum validation on every backup
- Corruption detection alerts

**Disaster Recovery Drills:**
- Quarterly full system restore test
- RTO (Recovery Time Objective): 4 hours
- RPO (Recovery Point Objective): 24 hours

---

## 6. DATA EXPORT CONTROLS

### 6.1 User Data Exports

**Self-Service Exports (User Profile):**
- ✅ Own profile data (JSON format)
- ✅ Own project list (summary only)
- ✅ Own activity log (last 90 days)
- ❌ Other users' PII
- ❌ Financial details (beyond own invoices)

**Admin Exports:**
- ⚠️ Require elevated permissions
- ⚠️ Logged and audited
- ⚠️ Cannot include PII without explicit consent
- ⚠️ Maximum 1000 records per export (anti-scraping)

### 6.2 Bulk Data Restrictions

**Prohibited Exports:**
- Complete user database (PII)
- All email addresses
- Phone numbers list
- Cross-tenant data

**Allowed Exports (Anonymized):**
- Aggregated statistics
- Project performance metrics (no PII)
- Financial reports (pseudonymized)

---

## 7. INCIDENT RESPONSE

### 7.1 Backup Breach Protocol

**If backup is compromised:**
1. Immediate notification to DPA (Data Protection Authority) within 72 hours
2. User notification if PII is at risk
3. Revoke all backup access credentials
4. Rotate encryption keys
5. Forensic analysis and root cause investigation
6. Update security measures

### 7.2 Unauthorized Access

**Detection:**
- Automated alerts for unusual backup access patterns
- Real-time monitoring of download activities
- Failed authentication attempts tracking

**Response:**
- Lock affected backup immediately
- Invalidate admin sessions
- Mandatory security review before re-enabling access

---

## 8. COMPLIANCE CHECKLIST

### GDPR Compliance
- ✅ Right to be forgotten (Article 17)
- ✅ Data minimization (Article 5)
- ✅ Storage limitation (Article 5)
- ✅ Integrity and confidentiality (Article 5)
- ✅ Data breach notification (Article 33-34)
- ✅ Data protection by design (Article 25)

### Accounting/Tax Compliance
- ✅ Financial records retained for 7 years
- ✅ Invoice data pseudonymized but accessible
- ✅ VAT records compliant with local regulations

---

## 9. REVIEW & UPDATES

**Policy Review:**
- Quarterly review by Security Team
- Annual audit by external auditor
- Update within 30 days of regulation changes

**Version History:**
- v1.0 (2025-12-11): Initial policy creation

---

## 10. CONTACT

**Data Protection Officer (DPO):**
- Email: dpo@hitro.app
- Response time: < 48 hours

**Security Team:**
- Email: security@hitro.app
- Emergency: 24/7 on-call rotation

---

**END OF DOCUMENT**
