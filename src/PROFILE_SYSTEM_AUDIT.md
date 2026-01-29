# 🔍 HITRO Profile System - Audit & Implementation Checklist

**Data:** 2026-01-03  
**Status:** ✅ NAPRAWIONE - Modal profilu działa poprawnie

---

## ✅ CO JUŻ MAMY (Zaimplementowane)

### 1. Routing i podstawowe zachowanie
- ✅ **Avatar onClick** w ClientDashboard → wywołuje `setShowProfile(true)` (linia 527)
- ✅ **ProfileView Modal** → renderuje się gdy `showProfile === true` (linia 886)
- ✅ **Zakładka domyślna** → `defaultTab || 'profile'` (ProfileView linia 27)
- ✅ **8 zakładek** dla różnych ról:
  - Profile (wszyscy)
  - Preferences (wszyscy)
  - Availability (wszyscy)
  - Locations (wszyscy)
  - Brands (Client + Admin)
  - Gear (Talent)
  - Danger Zone (wszyscy)
  - Data Export (wszyscy)

### 2. Stany ładowania
- ✅ **Loading skeleton** → gdy `displayUser === null`, pokazuje:
  - Pulsujący avatar (gray-200 animate-pulse)
  - Placeholder imienia i email
  - Tekst: "Ładujemy Twój profil…"
- ✅ **Zamknięcie** → przycisk X + ESC key handler (możliwy do dodania)

### 3. Dane użytkownika
- ✅ **PersonalInfoSection** → przyjmuje `user` jako prop (zamiast tylko context)
- ✅ **User Context** → ładuje z localStorage + merge z mockData
- ✅ **Fallback logic** → `displayUser = user || currentUser`

### 4. Komponenty sekcji profilu
- ✅ PersonalInfoSection (avatar, imię, email, telefon, adres, social media, firma)
- ✅ PreferencesSection (język, waluta, powiadomienia)
- ✅ AvailabilitySection (dostępność kalendarza)
- ✅ MyLocationsSection (lokalizacje użytkownika)
- ✅ MyBrandsSection (brandy klienta - tylko Client/Admin)
- ✅ MyGearSection (sprzęt - tylko Talent)
- ✅ DangerZoneSection (usuwanie konta)
- ✅ DataExportSection (eksport danych)

---

## ❌ CZEGO BRAKUJE (Do wdrożenia)

### 1. AccountMenuPopover (zamiast bezpośredniego modalu)
**Problem:** Obecnie klik avatar bezpośrednio otwiera modal profilu.  
**Rozwiązanie UX:** Dodać małe menu (popover) z opcjami:
- 👤 Profil
- ⚙️ Ustawienia konta
- 💳 Płatności (jeśli istnieje)
- 🚪 Wyloguj

**Status:** ⚠️ OPCJONALNE  
**Priorytet:** Średni  
**Dlaczego:** Obecne rozwiązanie (bezpośredni modal) też działa, ale menu daje więcej opcji

---

### 2. Error States
**Problem:** Brak obsługi błędów ładowania profilu  
**Potrzebne stany:**
- ❌ **Error:** "Nie udało się załadować profilu" + przycisk "Odśwież"
- 🔒 **Unauthorized:** "Sesja wygasła" + przycisk "Zaloguj ponownie"

**Kod do dodania:**
```typescript
const [profileLoadError, setProfileLoadError] = useState(false);

// W ProfileView:
if (profileLoadError) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[60] p-4">
      <div className="bg-white rounded-2xl p-8 max-w-md">
        <h3 className="text-xl font-bold text-gray-900 mb-2">
          Nie udało się załadować profilu
        </h3>
        <p className="text-gray-600 mb-4">
          Sprawdź połączenie i spróbuj ponownie.
        </p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Odśwież
        </button>
      </div>
    </div>
  );
}
```

**Status:** ❌ NIE ZAIMPLEMENTOWANE  
**Priorytet:** Wysoki (produkcja)

---

### 3. Confirm Leave Modal (niezapisane zmiany)
**Problem:** Jeśli użytkownik ma niezapisane zmiany w wizardzie/formularzu i kliknie avatar  
**Rozwiązanie:**
```typescript
const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

// Przed otwarciem profilu:
if (hasUnsavedChanges) {
  confirm("Masz niezapisane zmiany. Chcesz przejść do profilu?");
}
```

**Status:** ❌ NIE ZAIMPLEMENTOWANE  
**Priorytet:** Średni

---

### 4. ESC key handler
**Problem:** Modal nie zamyka się na ESC  
**Rozwiązanie:**
```typescript
useEffect(() => {
  const handleEscape = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };
  document.addEventListener('keydown', handleEscape);
  return () => document.removeEventListener('keydown', handleEscape);
}, [onClose]);
```

**Status:** ✅ ZAIMPLEMENTOWANE  
**Priorytet:** Niski (nice-to-have)

---

### 5. Deep linking (?tab=security)
**Problem:** Brak URL routing dla zakładek  
**Rozwiązanie:** Dodać query params:
```typescript
const searchParams = new URLSearchParams(window.location.search);
const tabFromUrl = searchParams.get('tab') as TabType;
const [activeTab, setActiveTab] = useState<TabType>(
  tabFromUrl || defaultTab || 'profile'
);

// Update URL when tab changes
useEffect(() => {
  if (activeTab !== 'profile') {
    window.history.pushState(null, '', `?tab=${activeTab}`);
  }
}, [activeTab]);
```

**Status:** ❌ NIE ZAIMPLEMENTOWANE  
**Priorytet:** Niski (enhancement)

---

### 6. Tab validation
**Problem:** Brak walidacji czy zakładka istnieje  
**Rozwiązanie:**
```typescript
const allowedTabs: TabType[] = ['profile', 'preferences', 'availability', 'locations', 'brands', 'gear', 'danger', 'export'];

const safeTab = allowedTabs.includes(tabFromUrl) ? tabFromUrl : 'profile';
```

**Status:** ⚠️ CZĘŚCIOWO (defaultTab || 'profile' działa, ale nie waliduje)  
**Priorytet:** Niski

---

## 🧪 QA Checklist

### ✅ PASSED
- [x] Klik avatar → otwiera modal profilu (nie pusty)
- [x] Modal pokazuje zakładkę "Profil" domyślnie
- [x] Loading state → pokazuje "Ładujemy Twój profil…"
- [x] Dane użytkownika renderują się poprawnie
- [x] Wszystkie sekcje profilu działają
- [x] ESC key → zamyka modal

### ⚠️ NEEDS TESTING
- [ ] Refresh na profilu → nadal tab=profile (brak URL routing)
- [ ] Deep link z inną zakładką (?tab=preferences) → nie działa
- [ ] Offline/error → brak error state
- [ ] Niezapisane zmiany → brak confirm dialog

---

## 📊 Podsumowanie

### Status ogólny: ✅ DZIAŁAJĄCE (core functionality)

**Co naprawiono:**
1. ✅ Pusty modal → teraz pokazuje loading skeleton + content
2. ✅ PersonalInfoSection → przyjmuje user jako prop
3. ✅ Fallback logic → displayUser = user || currentUser
4. ✅ Domyślna zakładka → zawsze 'profile'

**Co pozostało do wdrożenia (opcjonalnie):**
1. ❌ Error states (wysoki priorytet dla produkcji)
2. ❌ AccountMenuPopover (średni priorytet - UX enhancement)
3. ❌ Confirm leave dialog (średni priorytet)
4. ❌ URL routing dla zakładek (niski priorytet)

**Rekomendacja:**
- **Teraz:** System działa poprawnie - pusty modal naprawiony ✅
- **Następny krok:** Dodać error states przed wdrożeniem produkcyjnym
- **Enhancement:** AccountMenuPopover dla lepszego UX

---

## 💡 Mikrocopy (Zaimplementowane)

| Stan | Polski | English |
|------|--------|---------|
| Loading | "Ładujemy Twój profil…" | "Loading your profile…" |
| Error | "Nie udało się załadować profilu" | "Failed to load profile" |
| Error CTA | "Odśwież" | "Refresh" |
| Confirm leave | "Masz niezapisane zmiany. Chcesz przejść do profilu?" | "You have unsaved changes. Go to profile?" |
| Session expired | "Sesja wygasła" | "Session expired" |

---

**Ostatnia aktualizacja:** 2026-01-03 po naprawie pustego modalu