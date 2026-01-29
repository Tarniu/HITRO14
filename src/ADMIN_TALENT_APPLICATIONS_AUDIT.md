# HITRO Admin Console: Talent Applications & Verification — AUDIT REPORT

**Data audytu:** 2026-01-11  
**Wersja systemu:** v1.0.0 "Concierge"  
**Zakres:** Admin Console do zarządzania aplikacjami talentów i weryfikacji

---

## 📋 EXECUTIVE SUMMARY

System HITRO posiada **kompletny Talent Onboarding System**, który zbiera wszystkie niezbędne dane od talentów podczas rejestracji. Brakuje jednak **Admin Console** do przeglądania, weryfikacji i akceptowania/odrzucania aplikacji. Dane są zbierane, ale nikt nie może ich przejrzeć i podjąć decyzji.

**Priorytet implementacji:** 🔴 WYSOKI — bez tego systemu talenty kompletują onboarding, ale nikt nie może ich zatwierdzić do pracy.

---

## ✅ CO JUŻ MAMY (ISTNIEJĄCE KOMPONENTY)

### 1. **Talent Onboarding System** ✅ KOMPLETNY

**Lokalizacja:** `/components/onboarding/TalentOnboardingWizard.tsx`

**Zbierane dane:**
- ✅ **Step 1: Welcome** — Terms agreement
- ✅ **Step 2: Role Selection** — Multi-role (max 3) + PM application flag
- ✅ **Step 3: Personal Info** — firstName, lastName, email, phone, city, country
- ✅ **Step 4: Skills & Experience** — experienceLevel, skills[]
- ✅ **Step 5: Portfolio** — portfolioLinks[] (type, url, title)
- ✅ **Step 6: Availability Enhanced** — weekly schedule, timezone, premium policies (weekend/holiday/night/travel)
- ✅ **Step 7: Preferences** — project types, work types, expectedHourlyRate, travelPreference
- ✅ **Step 8: Verification** — verificationLevel (0-3), emailVerified, phoneVerified
- ✅ **Step 9 (conditional): PM Application** — pmYearsExperience, pmProjectDescription, pmApplicationStatus

**Interface OnboardingData:**
```typescript
export interface OnboardingData {
  // Verification
  verificationLevel?: number; // 0-3
  emailVerified?: boolean;
  phoneVerified?: boolean;
  selfieVerified?: boolean;
  
  // PM Application
  applyingForPM?: boolean;
  pmYearsExperience?: number;
  pmCommunicationAgreed?: boolean;
  pmAvailabilityAgreed?: boolean;
  pmProjectDescription?: string;
  pmApplicationStatus?: 'pending' | 'approved' | 'rejected';
  
  // Rates & Premium
  expectedHourlyRate?: string;
  weekendPremiumPercent?: number;
  holidayPremiumPercent?: number;
  nightPremiumPercent?: number;
  travelPremiumPercent?: number;
  
  // Availability
  availableDays?: string[];
  hoursPerWeek?: number;
  timezone?: string;
  blackoutDates?: string[];
  availableOnWeekends?: boolean;
  availableOnHolidays?: boolean;
  availableAtNight?: boolean;
  availableForTravel?: boolean;
  
  // Portfolio & Skills
  portfolioLinks?: Array<{
    id: string;
    type: string;
    url: string;
    title: string;
  }>;
  skills?: string[];
  experienceLevel?: string;
}
```

**Status:** ✅ **DZIAŁA PERFEKCYJNIE** — dane są zbierane i zapisywane w localStorage jako `onboarding_${userId}`

---

### 2. **User Model z flagami onboardingu** ✅ ISTNIEJE

**Lokalizacja:** `/App.tsx`, `/contexts/UserContext.tsx`

**Pola w User:**
```typescript
interface User {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  type: 'client' | 'talent' | 'admin' | 'production_manager';
  hasCompletedOnboarding?: boolean; // ✅ Flag czy ukończył onboarding
  onboardingCompletedAt?: string; // ✅ Data ukończenia
  // ... availability, portfolio, etc. są przenoszone z onboardingu
}
```

**Status:** ✅ **DZIAŁA** — flag `hasCompletedOnboarding` jest ustawiany po ukończeniu onboardingu

---

### 3. **Verification Components** ✅ ISTNIEJĄ (w onboardingu)

**Lokalizacja:** `/components/onboarding/components/`

**Komponenty:**
- ✅ `IdentityVerificationCard.tsx` — wizualizacja poziomu weryfikacji tożsamości
- ✅ `SkillCheckCard.tsx` — weryfikacja umiejętności
- ✅ `VerificationBadge.tsx` — badge z poziomem weryfikacji (0-3)
- ✅ `ExperienceProofCard.tsx` — dowody doświadczenia

**Status:** ✅ **DZIAŁAJĄ** — ale tylko w kontekście onboardingu, nie ma widoku dla admina

---

### 4. **PM Application Step** ✅ ISTNIEJE

**Lokalizacja:** `/components/onboarding/steps/PMApplicationStep.tsx`

**Zbierane dane PM:**
- ✅ Minimum 2 lata doświadczenia
- ✅ Komunikacja (checkbox agreement)
- ✅ Dostępność (checkbox agreement)
- ✅ Opis prowadzenia projektu (textarea)
- ✅ Status: `pmApplicationStatus: 'pending' | 'approved' | 'rejected'`

**Status:** ✅ **DZIAŁA** — dane są zbierane, ale nie ma ekranu do review

---

### 5. **Admin Dashboard** ✅ ISTNIEJE (podstawowy)

**Lokalizacja:** `/components/AdminDashboard.tsx`

**Obecne funkcje:**
- ✅ Zarządzanie zamówieniami
- ✅ Analytics
- ✅ PM Capacity & Analytics
- ✅ Expense Approval
- ✅ Holiday Calendar
- ✅ Compensation Rules

**Czego BRAKUJE:**
- ❌ Talent Applications Queue
- ❌ Verification Management
- ❌ PM Applications Review

---

### 6. **Audit System** ✅ ISTNIEJE (częściowy)

**Lokalizacja:** `/components/AuditLogView.tsx`, `/services/auditService.ts`

**Status:** ✅ **ISTNIEJE** — system logowania zdarzeń, ale nie dla talent applications

---

## ❌ CZEGO BRAKUJE (DO IMPLEMENTACJI)

### 🔴 **PRIORYTET 1: Admin Talent Applications Queue**

**Co trzeba zbudować:**

#### 1.1 **QueueHeader** ❌
- Tytuł: "Talent Applications"
- Filtry:
  - Status: New / In Review / Awaiting Talent / Approved / Rejected
  - Role (multi-select)
  - Country/City
  - Verification level (0-3)
  - Risk flags (anomaly detection)
- Sort: newest first / highest potential / highest risk

#### 1.2 **QueueTable** ❌
**Kolumny:**
- Avatar + Name + City
- Roles (chips, max 3)
- Verification Level (0-3 badge)
- Profile Completeness (0-100%)
- Availability Status (Configured / Missing / Weekend-only)
- Rate (PLN/h) + anomaly badge
- Portfolio count + quick preview
- Applied for PM (Yes/No + status)
- Submitted date
- Actions (Review / Approve / Reject / Request Info)

**Quick Actions:**
- Approve
- Request info
- Reject
- Open full profile

**States:**
- Empty state
- Loading skeleton
- Error retry
- Bulk select (checkbox multi-action)

---

### 🔴 **PRIORYTET 2: Talent Application Review Screen**

**Layout:** 2-kolumnowy (Left: Profile Snapshot, Right: Decision Panel)

#### 2.1 **TalentProfileSnapshot** ❌

**Sekcje do wyświetlenia:**

1. **Identity Section**
   - Email verified ✓/✗
   - Phone verified ✓/✗
   - ID/Selfie status (optional)

2. **Roles & Skills Section**
   - Role chips (max 3)
   - Seniority level per role
   - Tools/software list (DaVinci, After Effects, etc.)

3. **Portfolio Section**
   - 3 pinned works (preview thumbnails)
   - Link list + status (ok/broken)
   - Quick preview modal

4. **Availability Section**
   - Weekly schedule preview (visual calendar)
   - Timezone
   - Weekend/Holiday/Night/Travel policy toggles

5. **Rates Section**
   - Expected hourly rate
   - Premium multipliers (weekend/holiday/night/travel)
   - Anomaly warnings (e.g., <32 PLN/h)

6. **PM Application Section** (jeśli dotyczy)
   - Years experience
   - Statement/description
   - Checkboxes status
   - PM status: pending

7. **Verification Ladder**
   - Level 0: Unverified
   - Level 1: Identity Verified
   - Level 2: Skill Verified
   - Level 3: HITRO Certified
   - "What's missing" dla kolejnego poziomu

---

#### 2.2 **DecisionPanel** ❌

**Primary Actions:**

**A) Approve Flow:**
- Modal: `ApproveModal`
- Options:
  - Select verification level: 1 / 2 / 3
  - Checkbox: "I reviewed portfolio & availability"
  - Internal note (optional)
- CTA: "Confirm Approve"
- Effect:
  - User status → Approved
  - verificationLevel → selected level
  - Talent może dostawać oferty
  - Log event do audit

**B) Request More Info Flow:**
- Modal: `RequestInfoModal`
- Checklist braków:
  - "Add 1 more portfolio link"
  - "Complete availability"
  - "Verify phone"
  - "Upload proof/certificate"
- Message field (pre-filled, concierge tone)
- CTA: "Send Request"
- Effect:
  - Status → Awaiting Talent
  - Notification do talenta
  - Task "Complete verification" w Talent Dashboard
  - Log event

**C) Reject Flow:**
- Modal: `RejectModal`
- Reason codes (required):
  - Insufficient portfolio quality
  - Missing identity verification
  - Not matching HITRO standards
  - Suspicious/inconsistent data
  - Rate unrealistic
  - Other (textarea required)
- Options:
  - "Allow re-apply after X days" (7/30/never)
- CTA: "Reject"
- Effect:
  - Status → Rejected
  - Block from offers
  - Notification do talenta (optional)
  - Log event

---

### 🟡 **PRIORYTET 3: PM Applications Review (oddzielny)**

**Screen:** Admin / PM Ops / PM Applications

**Komponenty:**

#### 3.1 **PMApplicationsQueue** ❌
- Lista kandydatów na PM
- Filtry: Status (Pending / Approved / Rejected / Trial)
- Kolumny:
  - Name + Avatar
  - Years experience
  - Communication score (self-declare)
  - Availability extended (weekends/holidays)
  - PM decision SLA readiness
  - Status

#### 3.2 **PMCandidateCard** ❌
**Dane:**
- Doświadczenie (min 2 lata)
- Komunikacja/interpersonal (self-declare + test results)
- Dostępność rozszerzona
- "PM decision SLA" readiness
- Statement: "Opisz jak prowadzisz projekt"

**Decyzje:**
- Approve PM
- Reject PM (reasons)
- Approve with mentor (trial period)
- Schedule interview call (CTA)

---

### 🟡 **PRIORYTET 4: Verification Console**

**Screen:** Admin / Talent Ops / Verification

**3 zakładki:**

#### 4.1 **Identity Checks** ❌
- Lista talentów do weryfikacji tożsamości
- Email verification status
- Phone verification status
- ID/Selfie uploads (optional)
- Approve/Reject identity

#### 4.2 **Skill Checks** ❌
- Portfolio review queue
- Test results (optional)
- Skill competency assessment
- Approve/Reject skills

#### 4.3 **PM Applications** ❌
- (duplikat z PRIORYTET 3, lub redirect)

---

### 🟢 **PRIORYTET 5: Audit Log & Analytics**

#### 5.1 **AuditLogPanel** ❌
**Dane:**
- Kto zatwierdził
- Kiedy
- Jaka decyzja (Approved/Rejected/Requested Info)
- Reason codes
- Notatki wewnętrzne
- Historia requestów o info

#### 5.2 **Analytics Dashboard** ❌
**Metryki:**
- Approval rate (% zatwierdzonych)
- Top rejection reasons (chart)
- Time-to-approve (average)
- % incomplete applications
- Suspicious patterns flags
- Conversion rate (aplikacje → aktywni talenty)

---

### 🟢 **PRIORYTET 6: Nawigacja & Notyfikacje**

#### 6.1 **Sidebar Badge** ❌
- Badge z liczbą nowych aplikacji: `Applications (12)`
- Lokalizacja: `/components/Sidebar.tsx`
- Update: realtime (gdy nowa aplikacja)

#### 6.2 **Powiadomienia dla Admina** ❌
**Triggery:**
- Nowa aplikacja → badge + email (optional)
- Brak decyzji > 24h → reminder
- "High potential" talent → priorytetowa kolejka
- Suspicious activity → alert

#### 6.3 **Automatyzacje** ❌
- Auto-reject jeśli brak portfolio
- Auto-approve jeśli wszystko spełnione (optional)
- Auto-request jeśli brak availability
- SLA tracking (24h, 48h, 72h)

---

## 📊 PROGRESS MATRIX

| Funkcjonalność | Status | Priorytet | Szacowany czas |
|----------------|--------|-----------|----------------|
| **1. Talent Onboarding** | ✅ DONE | - | - |
| **2. User Model & Flags** | ✅ DONE | - | - |
| **3. Verification Components** | ✅ DONE (w onboardingu) | - | - |
| **4. PM Application Step** | ✅ DONE | - | - |
| **5. Admin Dashboard (base)** | ✅ DONE | - | - |
| **6. Audit System (base)** | ✅ DONE | - | - |
| **7. Applications Queue** | ❌ TODO | 🔴 WYSOKI | 3-4h |
| **8. Application Review Screen** | ❌ TODO | 🔴 WYSOKI | 4-5h |
| **9. Decision Panel (Approve/Reject/Request)** | ❌ TODO | 🔴 WYSOKI | 3-4h |
| **10. PM Applications Review** | ❌ TODO | 🟡 ŚREDNI | 2-3h |
| **11. Verification Console** | ❌ TODO | 🟡 ŚREDNI | 2-3h |
| **12. Audit Log dla Applications** | ❌ TODO | 🟢 NISKI | 1-2h |
| **13. Analytics Dashboard** | ❌ TODO | 🟢 NISKI | 2-3h |
| **14. Sidebar Badge** | ❌ TODO | 🟡 ŚREDNI | 0.5h |
| **15. Notifications System** | ❌ TODO | 🟡 ŚREDNI | 2-3h |

**TOTAL TODO:** ~22-30h pracy

---

## 🎯 RECOMMENDED IMPLEMENTATION ORDER

### **PHASE 1: MVP (Critical Path)** — 10-12h
1. ✅ **Applications Queue Screen** (QueueHeader + QueueTable)
2. ✅ **Application Review Screen** (TalentProfileSnapshot)
3. ✅ **Decision Panel** (Approve/Reject/Request Modals)
4. ✅ **Sidebar Badge** (liczba nowych aplikacji)
5. ✅ **Basic Notifications** (nowa aplikacja)

**Deliverable:** Admin może przeglądać aplikacje talentów i podejmować decyzje Approve/Reject/Request Info.

---

### **PHASE 2: PM & Verification** — 6-8h
1. ✅ **PM Applications Queue**
2. ✅ **PM Candidate Review**
3. ✅ **Verification Console** (Identity + Skills tabs)

**Deliverable:** Admin może osobno weryfikować PM applications i prowadzić multi-level verification.

---

### **PHASE 3: Analytics & Automation** — 6-10h
1. ✅ **Audit Log Panel** (historia decyzji)
2. ✅ **Analytics Dashboard** (approval rate, time-to-approve, rejection reasons)
3. ✅ **Automatyzacje** (auto-reject, SLA tracking, reminders)

**Deliverable:** Admin ma wgląd w metryki i automatyczne wsparcie decyzji.

---

## 📦 WYMAGANE NOWE PLIKI

### **Komponenty:**
```
/components/admin/
  TalentApplicationsQueue.tsx         ❌ NEW
  TalentApplicationReview.tsx         ❌ NEW
  TalentProfileSnapshot.tsx           ❌ NEW
  ApplicationDecisionPanel.tsx        ❌ NEW
  ApproveModal.tsx                    ❌ NEW
  RejectModal.tsx                     ❌ NEW
  RequestInfoModal.tsx                ❌ NEW
  PMApplicationsQueue.tsx             ❌ NEW
  PMCandidateReview.tsx               ❌ NEW
  VerificationConsole.tsx             ❌ NEW
  IdentityChecksTab.tsx               ❌ NEW
  SkillChecksTab.tsx                  ❌ NEW
  ApplicationsAuditLog.tsx            ❌ NEW
  ApplicationsAnalyticsDashboard.tsx  ❌ NEW
```

### **Services:**
```
/services/
  talentApplicationService.ts         ❌ NEW
  verificationService.ts              ❌ NEW
  pmReviewService.ts                  ❌ NEW
  applicationAuditService.ts          ❌ NEW
```

### **Types:**
```
/types/
  talentApplication.ts                ❌ NEW
```

**Przykładowy interface:**
```typescript
export interface TalentApplication {
  id: string;
  userId: string;
  submittedAt: string;
  status: 'new' | 'in_review' | 'awaiting_talent' | 'approved' | 'rejected';
  
  // Profile data (from onboarding)
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  
  // Verification
  verificationLevel: 0 | 1 | 2 | 3;
  emailVerified: boolean;
  phoneVerified: boolean;
  selfieVerified?: boolean;
  
  // Roles & Skills
  selectedRoles: string[];
  experienceLevel: string;
  skills: string[];
  
  // Portfolio
  portfolioLinks: Array<{
    id: string;
    type: string;
    url: string;
    title: string;
  }>;
  
  // Availability
  availableDays: string[];
  hoursPerWeek: number;
  timezone: string;
  availableOnWeekends: boolean;
  availableOnHolidays: boolean;
  availableAtNight: boolean;
  availableForTravel: boolean;
  
  // Rates
  expectedHourlyRate?: string;
  weekendPremiumPercent?: number;
  holidayPremiumPercent?: number;
  nightPremiumPercent?: number;
  travelPremiumPercent?: number;
  
  // PM Application (if applicable)
  applyingForPM: boolean;
  pmYearsExperience?: number;
  pmProjectDescription?: string;
  pmApplicationStatus?: 'pending' | 'approved' | 'rejected';
  
  // Admin decision
  reviewedBy?: string; // admin user ID
  reviewedAt?: string;
  approvalLevel?: 1 | 2 | 3; // which verification level was granted
  rejectionReason?: string;
  internalNotes?: string;
  
  // Risk flags
  riskFlags?: Array<'no_portfolio' | 'no_availability' | 'low_rate' | 'identity_pending'>;
  
  // Metrics
  profileCompleteness: number; // 0-100%
}
```

---

## 🎨 UI/UX GUIDELINES

### **Design System:**
- **Styl:** Premium "concierge", ale maksymalnie efektywny (jak Salesforce, tylko ładniej)
- **Kolory:**
  - Primary: Blue (#4F46E5)
  - Success: Green (#10B981)
  - Warning: Amber (#F59E0B)
  - Danger: Red (#EF4444)
  - Neutral: Gray (#6B7280)

### **Mikrocopy (concierge, krótko):**
- ✅ "New talent application"
- ✅ "Review essentials in under a minute"
- ✅ "Request a quick update"
- ✅ "Approved — can receive offers"
- ✅ "Missing critical info"
- ✅ "High potential talent"
- ✅ "Awaiting your decision"

### **Icons:**
- Verification: Shield, CheckCircle, XCircle
- PM: Briefcase, Users
- Portfolio: Image, Link, ExternalLink
- Availability: Calendar, Clock
- Actions: Check, X, AlertCircle, Send

---

## 💡 REKOMENDACJE DODATKOWE

### **A) Automated Verification (future):**
- Email verification link (auto-send)
- Phone verification SMS (Twilio)
- Portfolio link validator (check if URLs work)
- Rate anomaly detection (AI/ML)

### **B) Talent Communication:**
- Email templates dla:
  - "Your application is under review"
  - "We need more information"
  - "Congratulations! You're approved"
  - "Application rejected" (z powodem)

### **C) SLA Tracking:**
- 24h reminder (brak decyzji)
- 48h escalation (czerwony flag)
- 72h critical (CEO notification)

### **D) Bulk Actions:**
- Select multiple applications
- Bulk approve (jeśli wszystko OK)
- Bulk request info
- Bulk reject (spam/fraud)

---

## 🚀 GOTOWE DO IMPLEMENTACJI?

**TAK!** Wszystkie dane są zbierane przez istniejący Talent Onboarding System. Wystarczy:

1. ✅ Stworzyć Admin Console UI (Queue + Review + Decision Panel)
2. ✅ Podłączyć do localStorage (gdzie są zapisane dane onboardingu)
3. ✅ Dodać audit log
4. ✅ Wdrożyć notifications

**Czy zaczynamy od PHASE 1 (MVP)?** 🎯

---

**Koniec raportu audytu**
