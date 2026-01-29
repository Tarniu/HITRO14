# HITRO Supabase Deployment Guide

## 🚀 Quick Start Deployment

### Prerequisites
- [ ] Supabase account created
- [ ] Supabase CLI installed (`npm install -g supabase`)
- [ ] Git repository set up
- [ ] Email service provider account (SendGrid/Resend)

---

## Step 1: Create Supabase Project

```bash
# Login to Supabase
supabase login

# Initialize Supabase in your project
cd /path/to/hitro
supabase init

# Link to your Supabase project
supabase link --project-ref your-project-id
```

Get your project ID from: https://app.supabase.com/project/_/settings/general

---

## Step 2: Set Up Database Schema

```bash
# Apply database migrations
supabase db push

# Or manually run the SQL from BACKEND_IMPLEMENTATION_GUIDE.md
# Copy SQL sections 1.1 (Create Tables) and paste in Supabase SQL Editor
```

**SQL Files to Run (in order):**

1. **Create Tables** (`/sql/01_create_tables.sql`)
   - Users, Tenants, Orders, Tasks, Audit Log, Data Exports, Backup Metadata

2. **Enable RLS** (`/sql/02_enable_rls.sql`)
   - Enable Row Level Security on all tables

3. **Create RLS Policies** (`/sql/03_rls_policies.sql`)
   - Tenant isolation policies
   - User access policies

4. **Create Functions** (`/sql/04_database_functions.sql`)
   - `delete_user_account()`
   - `log_audit_event()`
   - `request_data_export()`

---

## Step 3: Deploy Edge Functions

```bash
# Deploy generate-data-export function
supabase functions deploy generate-data-export

# Deploy delete-account function
supabase functions deploy delete-account

# Set secrets for Edge Functions
supabase secrets set SENDGRID_API_KEY=your-sendgrid-key
supabase secrets set EMAIL_PROVIDER=sendgrid
supabase secrets set AWS_ACCESS_KEY_ID=your-aws-key
supabase secrets set AWS_SECRET_ACCESS_KEY=your-aws-secret
supabase secrets set KMS_KEY_ID=your-kms-key-id
```

---

## Step 4: Configure Storage Buckets

```bash
# Create storage buckets
supabase storage create data-exports --public false
supabase storage create user-uploads --public false
supabase storage create backups --public false

# Set bucket policies (RLS for storage)
# Run in Supabase SQL Editor:
```

```sql
-- Storage RLS for data-exports bucket
CREATE POLICY "Users can download own exports"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'data-exports' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Storage RLS for user-uploads bucket
CREATE POLICY "Users can upload own files"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'user-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users can view own files"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'user-uploads' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

-- Admins can access all files
CREATE POLICY "Admins can access all files"
  ON storage.objects FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND type = 'admin'
    )
  );
```

---

## Step 5: Configure Email Service

### Option A: SendGrid

1. Create SendGrid account: https://sendgrid.com
2. Verify your domain
3. Create API key with "Mail Send" permissions
4. Add to Supabase secrets:
   ```bash
   supabase secrets set SENDGRID_API_KEY=SG.xxxxx
   supabase secrets set EMAIL_PROVIDER=sendgrid
   ```

### Option B: Resend

1. Create Resend account: https://resend.com
2. Verify your domain
3. Create API key
4. Add to Supabase secrets:
   ```bash
   supabase secrets set RESEND_API_KEY=re_xxxxx
   supabase secrets set EMAIL_PROVIDER=resend
   ```

---

## Step 6: Set Up Automated Backups

### Using AWS S3 + KMS

1. **Create S3 Bucket:**
   ```bash
   aws s3 mb s3://hitro-backups --region eu-central-1
   
   # Enable encryption
   aws s3api put-bucket-encryption \
     --bucket hitro-backups \
     --server-side-encryption-configuration '{
       "Rules": [{
         "ApplyServerSideEncryptionByDefault": {
           "SSEAlgorithm": "aws:kms",
           "KMSMasterKeyID": "your-kms-key-id"
         }
       }]
     }'
   ```

2. **Create KMS Key:**
   ```bash
   aws kms create-key --description "HITRO Database Backup Encryption"
   
   # Note the KeyId from output
   ```

3. **Set Up Cron Job (on backup server):**
   ```bash
   # Copy backup script
   cp scripts/backup-database.sh /usr/local/bin/
   chmod +x /usr/local/bin/backup-database.sh
   
   # Edit crontab
   crontab -e
   
   # Add:
   # Daily full backup at 2 AM UTC
   0 2 * * * /usr/local/bin/backup-database.sh full
   
   # Incremental every 6 hours
   0 */6 * * * /usr/local/bin/backup-database.sh incremental
   ```

4. **Configure Environment:**
   ```bash
   export SUPABASE_DB_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
   export BACKUP_BUCKET="s3://hitro-backups"
   export KMS_KEY_ID="your-kms-key-id"
   ```

---

## Step 7: Frontend Integration

### Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### Create Supabase Client

Create file: `/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Get these from: https://app.supabase.com/project/_/settings/api

### Update UserContext

See section 8.1 in `/BACKEND_IMPLEMENTATION_GUIDE.md`

---

## Step 8: Testing

### Test Account Deletion

```bash
# Call Edge Function
curl -X POST \
  https://your-project-id.supabase.co/functions/v1/delete-account \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "test-user-id",
    "deletionReason": "user_request"
  }'
```

### Test Data Export

```bash
# Request export
curl -X POST \
  https://your-project-id.supabase.co/functions/v1/generate-data-export \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "exportId": "export-id-from-database"
  }'
```

### Test RLS Policies

```sql
-- Set user context (simulate logged-in user)
SET request.jwt.claim.sub = 'user-id';

-- Try to access other tenant's data (should return empty)
SELECT * FROM orders WHERE tenant_id != (
  SELECT tenant_id FROM users WHERE id = 'user-id'
);

-- Should return 0 rows
```

---

## Step 9: Monitoring & Alerts

### Set Up Sentry

1. Create Sentry project: https://sentry.io
2. Add to Edge Functions:
   ```bash
   supabase secrets set SENTRY_DSN=https://xxx@sentry.io/xxx
   ```

3. Add Sentry to Edge Functions:
   ```typescript
   import * as Sentry from 'https://deno.land/x/sentry/index.ts'
   
   Sentry.init({ dsn: Deno.env.get('SENTRY_DSN') })
   ```

### CloudWatch Alarms (for backups)

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name hitro-backup-failed \
  --alarm-description "Alert when backup fails" \
  --metric-name BackupFailed \
  --namespace HITRO \
  --statistic Sum \
  --period 3600 \
  --threshold 1 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

---

## Step 10: Production Checklist

Before launching to production:

- [ ] **Database**
  - [ ] All tables created
  - [ ] RLS enabled on all tables
  - [ ] All policies created and tested
  - [ ] Database functions deployed
  - [ ] Connection pooling configured

- [ ] **Edge Functions**
  - [ ] `generate-data-export` deployed
  - [ ] `delete-account` deployed
  - [ ] All secrets set
  - [ ] Rate limiting tested
  - [ ] Error handling verified

- [ ] **Storage**
  - [ ] Buckets created
  - [ ] RLS policies set
  - [ ] CORS configured
  - [ ] File size limits set

- [ ] **Email**
  - [ ] Domain verified
  - [ ] Email templates tested
  - [ ] Unsubscribe links added
  - [ ] Bounce handling configured

- [ ] **Backups**
  - [ ] Automated backups running
  - [ ] Restore procedure tested
  - [ ] Encryption verified
  - [ ] Retention policy configured

- [ ] **Security**
  - [ ] RLS policies audited
  - [ ] Tenant isolation verified
  - [ ] API keys rotated
  - [ ] Rate limiting active

- [ ] **Compliance**
  - [ ] GDPR compliance verified
  - [ ] Privacy policy updated
  - [ ] DPO appointed
  - [ ] DPIA completed

- [ ] **Monitoring**
  - [ ] Sentry error tracking
  - [ ] CloudWatch alarms
  - [ ] Backup monitoring
  - [ ] Audit log review scheduled

---

## Troubleshooting

### Edge Functions Not Working

```bash
# Check function logs
supabase functions logs generate-data-export

# Test locally
supabase functions serve

# Deploy again
supabase functions deploy generate-data-export --no-verify-jwt
```

### RLS Policies Blocking Requests

```sql
-- Check policies
SELECT * FROM pg_policies WHERE tablename = 'orders';

-- Test as specific user
SET request.jwt.claim.sub = 'user-id';
SELECT * FROM orders;
```

### Email Not Sending

```bash
# Check Edge Function logs
supabase functions logs generate-data-export --tail

# Verify secrets
supabase secrets list

# Test SendGrid API directly
curl -X POST https://api.sendgrid.com/v3/mail/send \
  -H "Authorization: Bearer $SENDGRID_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"personalizations":[{"to":[{"email":"test@example.com"}]}],"from":{"email":"noreply@hitro.app"},"subject":"Test","content":[{"type":"text/plain","value":"Test"}]}'
```

---

## Support

**Supabase Documentation:** https://supabase.com/docs
**HITRO Security Policy:** `/SECURITY_POLICY.md`
**Backend Implementation Guide:** `/BACKEND_IMPLEMENTATION_GUIDE.md`

**Questions?**
- Email: support@hitro.app
- Security: security@hitro.app
- DPO: dpo@hitro.app

---

**Last Updated:** 2025-12-11
**Version:** 1.0.0
