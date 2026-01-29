# Test Manual Timer Extension

## Aby przetestować nowy przycisk "Przedłuż":

### Opcja 1: Stwórz nowy draft w wizardzie
1. Kliknij "Nowe zamówienie"
2. Wybierz pakiet → Wybierz talenty → Zamknij wizard (X)
3. Draft zapisze się z timerem 10 minut
4. Zobaczysz przycisk "Przedłuż" obok timera

### Opcja 2: Zresetuj localStorage (jeśli masz stary draft)
Otwórz Console i wklej:
```javascript
// Usuń stary draft
const userId = 'user-client-001';
localStorage.removeItem(`hitro_order_wizard_drafts_${userId}`);

// Odśwież stronę
location.reload();
```

### Opcja 3: Przedłuż ręcznie istniejący draft w localStorage
```javascript
const userId = 'user-client-001';
const key = `hitro_order_wizard_drafts_${userId}`;
const draftsJson = localStorage.getItem(key);

if (draftsJson) {
  const drafts = JSON.parse(draftsJson);
  
  // Ustaw nowy timer dla pierwszego draftu (5 minut od teraz)
  if (drafts[0]) {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000); // +5 min
    
    drafts[0].bookingsExpiresAt = expiresAt.toISOString();
    drafts[0].bookingExtensionsUsed = 0; // Reset extensions
    
    localStorage.setItem(key, JSON.stringify(drafts));
    
    console.log('✅ Timer reset do 5 minut');
    location.reload();
  }
}
```

## Co powinieneś zobaczyć:

### Gdy timer > 0 (np. 5m 30s):
```
┌─────────────────────────────────────────────────┐
│  🕐 5m 30s [live]  [Przedłuż] ← NOWY PRZYCISK  │
│  💡 Możesz przedłużyć 2 razy (x30 min) ⓘ       │
└─────────────────────────────────────────────────┘
```

### Po kliknięciu "Przedłuż":
Modal z tytułem: **"Przedłużyć timer?"**
```
💡 Przedłużenie manualne
Dodasz +30 minut do obecnego czasu...

Przykład: Masz 5m 30s → Po przedłużeniu: 35m 0s
```

### Gdy timer wygasł (0m 0s):
```
┌────────────────────────────────────┐
│  🕐 0m 0s                          │
│  ❌ Talenty zwolnione              │
│  Wróć do procesu → Wybierz ponownie│
└────────────────────────────────────┘
```
(Brak przycisku "Przedłuż")

## Debugowanie:

W konsoli sprawdź:
```javascript
const userId = 'user-client-001';
const key = `hitro_order_wizard_drafts_${userId}`;
const drafts = JSON.parse(localStorage.getItem(key) || '[]');
console.log('Drafts:', drafts);
console.log('Timer expires at:', drafts[0]?.bookingsExpiresAt);
console.log('Extensions used:', drafts[0]?.bookingExtensionsUsed);
```
