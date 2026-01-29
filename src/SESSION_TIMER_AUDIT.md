# 🔍 HITRO Session Timer & Hold - Audit & Gap Analysis

**Data:** 2026-01-04  
**Zakres:** Order Wizard V3 - Session Timer, Booking Hold, Extend Logic

---

## ✅ CO JUŻ MAMY (Implemented)

### 1. **Podstawowy Timer UI** ✅
**Lokalizacja:** `/components/order-wizard/SessionTimerCards.tsx`

- ✅ Wyświetlanie czasu pozostałego w formacie `Xm Ys`
- ✅ Ikona `Clock` z kolorem zależnym od stanu
- ✅ Stany kolorystyczne:
  - Niebieski: > 5 min (normalny)
  - Czerwony: < 5 min (URGENT)
  - Szary: wygasły (0m 0s)
- ✅ Badge "URGENT" / "LIVE"
- ✅ Auto-save indicator "Zapisywane automatycznie"
- ✅ Toast warning przy 5 minutach

**Stan:** Działa poprawnie, ładny UI w stylu Apple.

---

### 2. **Mechanizm Extend** ✅ (z problemami)
**Lokalizacja:** `/hooks/useDraftRecovery.ts` + `/components/order-wizard/DraftRecoveryBanner.tsx`

- ✅ Funkcja `extendBookingTimer(draftId)`
- ✅ Maksymalnie 2 przedłużenia (`extensionsUsed < 2`)
- ✅ Dodaje +30 minut
- ✅ Modal automatyczny przy 1 minucie pozostałej
- ✅ Modal manualny (przycisk "Przedłuż")
- ✅ Toast success/error feedback

**⚠️ PROBLEM KRYTYCZNY:**
```typescript
// useDraftRecovery.ts:167-169
const baseTime = currentExpiresAt.getTime() > now.getTime() 
  ? currentExpiresAt.getTime() 
  : now.getTime(); // ❌ Pozwala przedłużać PO wygaśnięciu!
```

**Efekt:**  
Jeśli użytkownik wróci po 3 godzinach uśpienia komputera, może kliknąć "Przedłuż" i dostanie +30 minut OD TERAZ, zamiast komunikatu "Sesja wygasła".

---

### 3. **Draft Storage & Recovery** ✅
**Lokalizacja:** `/hooks/useDraftRecovery.ts`

- ✅ Przechowywanie drafts w localStorage
- ✅ Pole `bookingsExpiresAt` (ISO timestamp)
- ✅ Pole `bookingExtensionsUsed` (0, 1, 2)
- ✅ Filtrowanie wygasłych drafts (nie pokazuje w bannerze)
- ✅ Recovery banner z informacją o czasie

---

### 4. **Partial Toast/Warning System** ✅
- ✅ Toast przy 5 minutach: "⚠️ Zostało tylko 5 minut!"
- ✅ Toast przy extend success
- ✅ Toast przy extend failure (limit reached)

---

## ❌ CZEGO BRAKUJE (Missing / Broken)

### 1. **Backend Sync / Server Time** ❌ KRYTYCZNE

**Problem:**  
Timer opiera się tylko o lokalny czas (`Date.now()`). Jeśli użytkownik zmieni zegar systemowy lub komputer zaśnie, timer będzie błędny.

**Brakuje:**
- ❌ Endpointy backend: `GET /api/session/sync`
- ❌ Porównanie `server_now` vs `expires_at`
- ❌ Komponent `SessionSyncBadge` ("Synced" / "Syncing...")
- ❌ Periodic sync co 30s

**Priorytet:** 🔴 HIGH

---

### 2. **Stan RECOVERING (Sleep/Wake Detection)** ❌ KRYTYCZNE

**Problem:**  
Jeśli użytkownik uśpi laptop na 2h i wróci, timer nadal będzie "tickał" od miejsca gdzie był, a nie wykryje że upłynął czas.

**Brakuje:**
- ❌ Listener `document.addEventListener('visibilitychange')`
- ❌ Listener `window.addEventListener('focus')`
- ❌ Stan `RECOVERING` w UI (pokazuje "Odświeżamy..." przez 2s)
- ❌ Force sync po wake-up
- ❌ Auto-detect expired i przekierowanie do HoldExpired modal

**Kod do dodania:**
```typescript
useEffect(() => {
  const handleVisibilityChange = () => {
    if (!document.hidden) {
      // User wrócił do zakładki
      setRecoveringState(true);
      syncWithBackend(); // Fetch latest expires_at
      setTimeout(() => setRecoveringState(false), 2000);
    }
  };
  
  document.addEventListener('visibilitychange', handleVisibilityChange);
  return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
}, []);
```

**Priorytet:** 🔴 HIGH

---

### 3. **Modal "HoldExpired" (po wygaśnięciu)** ❌ KRYTYCZNE

**Problem:**  
Gdy timer wygaśnie (np. po powrocie z długiego sleep), system powinien pokazać dedykowany modal "Sesja wygasła", a NIE pozwolić na extend.

**Obecnie:**  
Użytkownik może kliknąć "Przedłuż" nawet 3h po wygaśnięciu i dostanie +30 min od "teraz".

**Brakuje:**
Modal `HoldExpiredModal.tsx`:
```tsx
<Dialog>
  <DialogHeader>
    <DialogTitle>⏰ Sesja wygasła</DialogTitle>
  </DialogHeader>
  <DialogContent>
    <p>
      Żeby było fair dla innych, rezerwacje są czasowe. 
      Odświeżymy dostępność i wybierzesz termin ponownie.
    </p>
  </DialogContent>
  <DialogActions>
    <Button primary>Wybierz nowe terminy</Button>
    <Button secondary>Pokaż najszybsze propozycje</Button>
    <Link tertiary>Porozmawiaj z opiekunem</Link>
  </DialogActions>
</Dialog>
```

**Logika:**
```typescript
// W extendBookingTimer:
if (currentExpiresAt.getTime() < now.getTime()) {
  // EXPIRED - nie pozwalaj extend
  return { success: false, reason: 'HOLD_EXPIRED' };
}
```

**Priorytet:** 🔴 HIGH

---

### 4. **Walidacja "Extend only BEFORE expiration"** ❌ KRYTYCZNE

**Gdzie naprawić:** `/hooks/useDraftRecovery.ts:142-196`

**Obecnie:**
```typescript
// ❌ ZŁE
const baseTime = currentExpiresAt.getTime() > now.getTime() 
  ? currentExpiresAt.getTime() 
  : now.getTime(); // Extend od "teraz" nawet jeśli wygasło
```

**Powinno być:**
```typescript
// ✅ DOBRE
const now = new Date();
const currentExpiresAt = draft.bookingsExpiresAt ? new Date(draft.bookingsExpiresAt) : now;

// STRICT VALIDATION: Nie pozwalaj extend po expiration
if (currentExpiresAt.getTime() <= now.getTime()) {
  console.warn('🚫 Cannot extend: booking already expired');
  return { success: false, reason: 'HOLD_EXPIRED' };
}

// Extend ONLY from current expiration (not from now)
const newExpiresAt = new Date(currentExpiresAt.getTime() + 30 * 60 * 1000);
```

**Priorytet:** 🔴 CRITICAL

---

### 5. **InlineBlocker dla wygasłych sesji** ❌ ŚREDNI

**Problem:**  
Jeśli booking wygasł, użytkownik może dalej klikać "Next" w wizardzie i próbować finalizować zamówienie.

**Brakuje:**
Komponent `InlineBlocker.tsx` na krokach wymagających aktywnej sesji:
```tsx
{isBookingExpired && (
  <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded">
    <p className="text-red-700">
      ⏰ Twoja rezerwacja wygasła — wybierz termin ponownie, żeby kontynuować.
    </p>
    <Button onClick={goBackToDateSelection}>Wybierz nowe terminy</Button>
  </div>
)}
```

**Priorytet:** 🟠 MEDIUM

---

### 6. **Edge Cases - Obsługa błędów** ❌

#### a) Użytkownik offline
- ❌ Brak detekcji `navigator.onLine`
- ❌ Brak UI: "Brak połączenia — nie możemy zarezerwować terminu"
- ❌ Brak przycisku "Retry"

#### b) Race condition (ktoś zabrał termin)
- ❌ Backend odpowiada `409 Conflict` → brak obsługi
- ❌ Modal "Ten termin zniknął" + auto-proposals

#### c) Deduplikacja modalów
- ❌ Możliwe pokazanie jednocześnie `ExtensionModal` + `ExpiredModal`
- Powinien być globalny state `activeModal` z priorytetami

**Priorytet:** 🟡 LOW-MEDIUM

---

### 7. **Mikrocopy Premium Concierge** ⚠️ CZĘŚCIOWO

**Co jest:**
- ✅ "Najlepsi specjaliści zabezpieczeni. Anuluj w każdej chwili bez zobowiązań."
- ✅ "Zapisywane automatycznie"

**Czego brakuje:**
- ❌ "Odświeżamy dostępność..." (przy RECOVERING)
- ❌ "Sesja wygasła — wybierz termin ponownie." (HoldExpired modal)
- ❌ "Możesz przedłużyć jednorazowo o 30 minut." (lepsze sformułowanie)

**Priorytet:** 🟢 LOW

---

## 🎯 CHECKLIST QA (do weryfikacji po fixach)

Po zaimplementowaniu brakujących części, sprawdź:

- [ ] Przedłużenie działa TYLKO przed `expires_at` (nie po)
- [ ] Po powrocie po godzinach NIE MA opcji extend
- [ ] Focus/sleep ZAWSZE resyncuje stan (visibilitychange)
- [ ] Brak przypadków "przedłużyło się, a potem 0 min"
- [ ] Modal "HoldExpired" pokazuje się gdy `now > expires_at`
- [ ] Extend disabled gdy `extensionsUsed >= 2`
- [ ] Przycisk "Przedłuż" UKRYTY gdy expired
- [ ] Backend sync co 30s (gdy zaimplementowany)
- [ ] SessionSyncBadge pokazuje "Synced" / "Syncing..." (gdy backend gotowy)
- [ ] InlineBlocker blokuje kroki gdy booking wygasł
- [ ] Offline detection + Retry button
- [ ] Race condition: 409 → auto-proposals
- [ ] Tylko JEDEN modal jednocześnie

---

## 📋 PRIORYTETYZACJA IMPLEMENTACJI

### 🔴 **CRITICAL (Do zrobienia TERAZ)**
1. **Fix extend logic** - nie pozwalaj extend po expiration  
   → `/hooks/useDraftRecovery.ts:142-196`
   
2. **HoldExpired Modal** - zamiast extend gdy za późno  
   → Nowy komponent `/components/order-wizard/HoldExpiredModal.tsx`
   
3. **Sleep/Wake Detection** - RECOVERING state  
   → Dodać listener w `SessionTimerCards.tsx`

### 🟠 **HIGH (Następne)**
4. Backend sync (wymaga API)
5. SessionSyncBadge
6. InlineBlocker na krokach

### 🟡 **MEDIUM**
7. Edge cases (offline, race, deduplikacja)
8. Mikrocopy improvements

---

## 🛠️ PRZYKŁADOWY KOD DO IMPLEMENTACJI

### 1. Fix Extend Logic (CRITICAL)

**Plik:** `/hooks/useDraftRecovery.ts`

```typescript
const extendBookingTimer = (draftId: string): { success: boolean; reason?: string } => {
  try {
    const storageKey = `hitro_order_wizard_drafts_${userId}`;
    const draftsJson = localStorage.getItem(storageKey);
    
    if (!draftsJson) return { success: false, reason: 'NO_DRAFTS' };
    
    const drafts: OrderWizardDraft[] = JSON.parse(draftsJson);
    const draftIndex = drafts.findIndex(d => d.id === draftId);
    
    if (draftIndex === -1) return { success: false, reason: 'DRAFT_NOT_FOUND' };
    
    const draft = drafts[draftIndex];
    const extensionsUsed = draft.bookingExtensionsUsed || 0;
    
    // Check if can extend (max 2 times)
    if (extensionsUsed >= 2) {
      return { success: false, reason: 'MAX_EXTENSIONS_REACHED' };
    }
    
    const now = new Date();
    const currentExpiresAt = draft.bookingsExpiresAt ? new Date(draft.bookingsExpiresAt) : now;
    
    // ✅ FIX: STRICT VALIDATION - cannot extend after expiration
    if (currentExpiresAt.getTime() <= now.getTime()) {
      console.warn('🚫 Cannot extend: booking already expired');
      return { success: false, reason: 'HOLD_EXPIRED' };
    }
    
    // Extend from CURRENT expiration (not from now)
    const newExpiresAt = new Date(currentExpiresAt.getTime() + 30 * 60 * 1000);
    
    console.log('🔄 Extending booking timer:', {
      draftId,
      currentExpiresAt: currentExpiresAt.toISOString(),
      newExpiresAt: newExpiresAt.toISOString(),
      extensionsUsed: extensionsUsed + 1
    });
    
    draft.bookingsExpiresAt = newExpiresAt.toISOString();
    draft.bookingExtensionsUsed = extensionsUsed + 1;
    draft.lastSavedAt = now.toISOString();
    
    drafts[draftIndex] = draft;
    localStorage.setItem(storageKey, JSON.stringify(drafts));
    
    loadDrafts();
    
    return { success: true };
  } catch (error) {
    console.error('Error extending booking timer:', error);
    return { success: false, reason: 'ERROR' };
  }
};
```

### 2. Sleep/Wake Detection (CRITICAL)

**Plik:** `/components/order-wizard/SessionTimerCards.tsx`

```typescript
const [isRecovering, setIsRecovering] = useState(false);

useEffect(() => {
  const handleVisibilityChange = () => {
    if (!document.hidden && hasBookings) {
      // User wrócił do zakładki - force refresh
      setIsRecovering(true);
      
      // W produkcji: syncWithBackend()
      // Na razie: po prostu re-check timera
      setTimeout(() => {
        setIsRecovering(false);
      }, 2000);
    }
  };
  
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleVisibilityChange);
  
  return () => {
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleVisibilityChange);
  };
}, [hasBookings]);

// W renderze:
{isRecovering && (
  <div className="text-xs text-gray-500 animate-pulse">
    Odświeżamy dostępność...
  </div>
)}
```

### 3. HoldExpired Modal (CRITICAL)

**Plik:** `/components/order-wizard/HoldExpiredModal.tsx`

```tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { AlertCircle, Calendar, MessageCircle } from 'lucide-react';

type HoldExpiredModalProps = {
  show: boolean;
  onSelectNewDates: () => void;
  onShowAutoProposals: () => void;
  onContactProducer: () => void;
};

export function HoldExpiredModal({ 
  show, 
  onSelectNewDates, 
  onShowAutoProposals,
  onContactProducer 
}: HoldExpiredModalProps) {
  return (
    <Dialog open={show}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <DialogTitle>⏰ Sesja wygasła</DialogTitle>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Żeby było <strong>fair dla innych</strong>, rezerwacje są czasowe. 
            Odświeżymy dostępność i wybierzesz termin ponownie.
          </p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-900">
              💡 Twoje preferencje i brief są zapisane — wystarczy wybrać nowy termin.
            </p>
          </div>
        </div>
        
        <DialogFooter className="flex flex-col gap-2">
          <Button 
            onClick={onSelectNewDates}
            className="w-full bg-indigo-600 hover:bg-indigo-700"
          >
            <Calendar className="w-4 h-4 mr-2" />
            Wybierz nowe terminy
          </Button>
          
          <Button 
            onClick={onShowAutoProposals}
            variant="outline"
            className="w-full"
          >
            Pokaż najszybsze propozycje
          </Button>
          
          <button
            onClick={onContactProducer}
            className="text-sm text-gray-600 hover:text-indigo-600 underline"
          >
            <MessageCircle className="w-3 h-3 inline mr-1" />
            Porozmawiaj z opiekunem
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

---

## 🎯 PODSUMOWANIE

### ✅ Mamy już (60%)
- Timer UI z ładnym designem
- Podstawowy extend mechanism
- Toast warnings
- Draft storage

### ❌ Brakuje (40%)
- **KRYTYCZNE:** Walidacja extend (nie po expiration)
- **KRYTYCZNE:** Sleep/wake detection
- **KRYTYCZNE:** HoldExpired modal
- Backend sync
- Edge cases handling

### 🚀 Next Steps
1. **FIX** extend logic (1-2h)
2. **ADD** HoldExpired modal (2-3h)
3. **ADD** sleep/wake detection (1h)
4. **OPTIONAL** Backend sync (gdy API gotowe)

---

**Autor:** Analiza wykonana 2026-01-04  
**Status:** Draft - wymaga review i implementacji
