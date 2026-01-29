# Client Collaborators System - Dokumentacja

## Przegląd

System **Client Collaborators** umożliwia klientom zapraszanie dodatkowych osób po stronie klienta do projektu w celu współpracy, podglądu postępów, komentowania i zatwierdzania materiałów.

## Główne Funkcje

### 1. Role Użytkowników

System obsługuje 4 role po stronie klienta:

#### CLIENT_OWNER (Właściciel)
- **Uprawnienia:**
  - Pełna kontrola nad projektem
  - Zarządzanie zespołem (zapraszanie, usuwanie, zmiana ról)
  - Zatwierdzanie materiałów
  - Autoryzacja płatności
  - Rozwiązywanie konfliktów feedbacku

- **Zastosowanie:**
  - Główny kontakt biznesowy
  - Osoba odpowiedzialna za projekt
  - Zazwyczaj osoba która utworzyła zamówienie

#### CLIENT_APPROVER (Zatwierdzający)
- **Uprawnienia:**
  - Przeglądanie projektu
  - Dodawanie komentarzy
  - Zatwierdzanie kluczowych checkpointów:
    - Brief
    - Scenariusz
    - Shot list
    - Rough cut
    - Final cut
    - Final delivery
  - Opcjonalnie: autoryzacja płatności (jeśli włączone)

- **Zastosowanie:**
  - Creative Director
  - Brand Manager
  - Marketing Manager
  - Osoba z veto power nad decyzjami kreatywnymi

#### CLIENT_COMMENTER (Komentujący)
- **Uprawnienia:**
  - Przeglądanie projektu
  - Dodawanie komentarzy w czacie
  - Komentowanie materiałów w review (timecode notes)
  - Przeglądanie postępów

- **Zastosowanie:**
  - Członkowie zespołu marketingowego
  - Stakeholderzy którzy mają input ale nie podejmują ostatecznych decyzji
  - Junior team members

#### CLIENT_VIEWER (Przeglądający)
- **Uprawnienia:**
  - Tylko odczyt
  - Przeglądanie statusu projektu
  - Przeglądanie timeline
  - Dostęp do opublikowanych materiałów

- **Zastosowanie:**
  - Executive team (informacyjnie)
  - Team members którzy muszą być na bieżąco
  - External stakeholders (np. partner brands)

### 2. Zapraszanie Członków

#### Email Invitation Flow
1. CLIENT_OWNER klika "Invite people" w zakładce Team
2. Wpisuje email(e) osób (do 5 naraz)
3. Wybiera rolę dla każdej osoby
4. Dla APPROVER: opcjonalne ustawienie "Can authorize payments"
5. System wysyła email z linkiem zaproszenia
6. Zaproszenie ważne przez 7 dni
7. Osoba klikając link:
   - Jeśli ma konto: loguje się i dołącza
   - Jeśli nie ma konta: rejestruje się i dołącza

#### Resend Invitation
- Właściciel może wysłać ponownie zaproszenie
- Generuje nowy token z nową ważnością (7 dni)

### 3. Polityka Zatwierdzeń

#### Single Approver (domyślnie)
- Wystarczy że OWNER lub jeden z APPROVERS zatwierdzi
- Pierwszy zatwierdzający "wygrywa"
- Szybkie decyzje, minimalna biurokracja

#### Consensus (opcjonalnie)
- Wymaga X z Y approverów
- Np. "2 z 3 approverów muszą zatwierdzić"
- Dla większych organizacji i ważnych decyzji

### 4. Konflikt Feedbacku

Jeśli różni reviewerzy dają sprzeczne decyzje:

```typescript
type FeedbackConflict = {
  id: string;
  orderId: string;
  checkpointType: ApprovalCheckpoint;
  reviewers: {
    userId: string;
    decision: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES';
    feedback: string;
  }[];
  status: 'DETECTED' | 'RESOLVED';
  // Resolution by OWNER
}
```

#### Rozwiązywanie Konfliktów
1. System wykrywa sprzeczny feedback
2. Wyświetla alert: "Conflicting feedback detected"
3. OWNER dostaje notyfikację
4. OWNER wybiera final decision i lockuje
5. Wszyscy reviewerzy dostają info o decyzji

### 5. Bezpieczeństwo

#### Dane Wrażliwe (nigdy nie pokazujemy client-side)
- Stawki talentów (hourly rates)
- Koszty wewnętrzne produkcji
- Marże HITRO
- Wewnętrzne notatki PM/Admin

#### Dane Dostępne (pokazujemy client-side)
- Cena sprzedaży (total project cost)
- Status płatności (paid/unpaid)
- Dodatkowe koszty do zaakceptowania
- Timeline i milestones
- Brief i deliverables

#### Invite Tokens
- Jednorazowe (po aktywacji wygasają)
- Hashed w bazie danych
- 7-dniowa ważność
- Możliwość revoke przez OWNER

### 6. Team Activity Log

System loguje wszystkie akcje zarządzania zespołem:

```typescript
type TeamActivityLogEntry = {
  action: 'MEMBER_INVITED' | 'MEMBER_JOINED' | 'MEMBER_REMOVED' | 'ROLE_CHANGED' | 'INVITE_RESENT';
  actorUserId: string;
  actorName: string;
  targetEmail: string;
  timestamp: string;
}
```

## Komponenty UI

### TeamTab
**Lokalizacja:** `/components/order-tabs/TeamTab.tsx`

Główna zakładka zespołu w projekcie. Zawiera:
- Lista aktywnych członków
- Pending invitations
- Access requests (jeśli włączone share linki)
- Role descriptions
- Team activity log

### InvitePeopleModal
**Lokalizacja:** `/components/modals/InvitePeopleModal.tsx`

Modal do zapraszania nowych osób:
- Multi-email input (do 5 osób)
- Role selection per person
- Payment authorization toggle (dla approvers)
- Walidacja email
- Duplicate detection

### MemberCard
**Lokalizacja:** `/components/order-tabs/team/MemberCard.tsx`

Wyświetla pojedynczego członka zespołu:
- Avatar i informacje
- Status (Active/Invited/Expired)
- Role badge
- Last active timestamp
- Actions menu (tylko dla OWNER)

### InviteAcceptView
**Lokalizacja:** `/components/InviteAcceptView.tsx`

Strona akceptacji zaproszenia:
- Informacje o projekcie
- Opis roli i uprawnień
- Logowanie lub rejestracja
- Akceptacja zaproszenia

## Serwis

### projectMembersService
**Lokalizacja:** `/services/projectMembersService.ts`

Funkcje pomocnicze:
- `getPermissionsForRole()` - zwraca uprawnienia dla roli
- `checkPermission()` - sprawdza czy user ma uprawnienie
- `createInvitation()` - tworzy zaproszenie
- `acceptInvitation()` - akceptuje zaproszenie
- `changeMemberRole()` - zmienia rolę członka
- `removeMemberAccess()` - usuwa dostęp
- `createActivityLogEntry()` - loguje akcję

## Integracja z Backend (Supabase)

### Tabele

#### project_members
```sql
CREATE TABLE project_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id),
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('CLIENT_OWNER', 'CLIENT_APPROVER', 'CLIENT_COMMENTER', 'CLIENT_VIEWER')),
  status TEXT NOT NULL CHECK (status IN ('INVITED', 'ACTIVE', 'REMOVED')),
  permissions JSONB NOT NULL,
  invited_by_user_id UUID REFERENCES users(id),
  invite_token_hash TEXT,
  invite_expires_at TIMESTAMPTZ,
  invite_accepted_at TIMESTAMPTZ,
  last_active_at TIMESTAMPTZ,
  joined_project_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### team_activity_log
```sql
CREATE TABLE team_activity_log (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  actor_user_id UUID REFERENCES users(id),
  actor_name TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  target_email TEXT NOT NULL,
  target_user_id UUID REFERENCES users(id),
  old_role TEXT,
  new_role TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

#### access_requests
```sql
CREATE TABLE access_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  message TEXT,
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_by_user_id UUID REFERENCES users(id),
  approved_role TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### RLS Policies

```sql
-- Members can view their own membership
CREATE POLICY "Members can view own membership"
  ON project_members FOR SELECT
  USING (user_id = auth.uid() OR email = auth.email());

-- Owners can manage members
CREATE POLICY "Owners can manage members"
  ON project_members FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM project_members pm
      WHERE pm.order_id = project_members.order_id
        AND pm.user_id = auth.uid()
        AND pm.role = 'CLIENT_OWNER'
        AND pm.status = 'ACTIVE'
    )
  );
```

## Email Templates

### Invitation Email
```
Subject: You've been invited to project: {ProjectName}

Hi {InviteeName},

{InviterName} has invited you to collaborate on a HITRO project:

Project: {ProjectName}
Your role: {RoleName}

What you can do:
{RoleCapabilities}

Click here to join: {InviteLink}

This invitation expires in 7 days.

Questions? Reply to this email.

Best,
HITRO Team
```

## Powiadomienia

### Action Center Integration
- "Waiting for approval: {X} (Approvers: Anna, Tomek)"
- "Action required: Approve {checkpoint} by {date}"
- "You were mentioned in a comment"
- "Conflicting feedback - choose final direction"

### Email Notifications
- Invitation sent
- Invitation accepted
- Role changed
- Access removed
- Approval requested
- Conflict detected

## Najlepsze Praktyki

### Dla Klientów
1. **Przypisuj role świadomie**
   - VIEWER dla osób które tylko obserwują
   - COMMENTER dla feedback-givers
   - APPROVER tylko dla decision-makers

2. **Używaj APPROVER oszczędnie**
   - Za dużo approvers = chaos
   - Rekomendacja: 1-3 approvers max

3. **Konflikt feedback?**
   - Natychmiast rozwiąż jako OWNER
   - Nie zostawiaj PM "w zawieszeniu"

### Dla Production Managers
1. **Monitoruj approvals**
   - Kto już zatwierdził?
   - Kto jeszcze musi?
   - Czy są konflikty?

2. **Eskaluj konflikty**
   - Jeśli feedback jest sprzeczny
   - Wyślij notyfikację do OWNER
   - Proponuj "decision call"

3. **Nie pokazuj stawek**
   - Client-side nigdy nie widzi internal costs
   - Tylko final price i dopłaty

## Przyszłe Rozszerzenia

### V2 Features (opcjonalne)
- [ ] Public share links (z approval workflow)
- [ ] Guests (one-time access bez konta)
- [ ] Department-based permissions (Marketing team, Legal team)
- [ ] Approval workflows (sequential vs parallel)
- [ ] External approvers (brand partners, agencies)
- [ ] Integration z Slack/Teams dla notifications
- [ ] Audit exports (PDF reports)

### V3 Features (advanced)
- [ ] Custom approval chains
- [ ] Conditional approvals ("if budget > X then require CFO")
- [ ] Time-limited access (contractor na 30 dni)
- [ ] IP restrictions (tylko z office)
- [ ] Two-factor auth dla approvals

## Troubleshooting

### Zaproszenie nie działa
- Sprawdź czy email jest prawidłowy
- Sprawdź spam folder
- Sprawdź czy zaproszenie nie wygasło (7 dni)
- Wyślij ponownie zaproszenie

### Nie mogę zmienić roli
- Tylko OWNER może zmieniać role
- Nie można zmienić własnej roli
- Minimum 1 OWNER must remain

### Konflikt feedbacku
- OWNER musi rozwiązać
- System blokuje dalszy progress do rozwiązania
- Wszyscy reviewerzy dostają notyfikację o final decision

## Wsparcie

Dla pytań technicznych:
- Email: dev@hitro.pl
- Slack: #client-collaborators

Dla klientów:
- Email: support@hitro.pl
- W aplikacji: czat z PM
