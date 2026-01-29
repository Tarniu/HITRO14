# HITRO Rebrand - Quick Start Guide
## Szybki start dla developera implementującego zmiany

### 📦 Co już jest gotowe?

✅ **Model danych** (`/App.tsx`)
- Nowy typ `ServiceLevel = 'STANDARD' | 'CONCIERGE' | 'EXECUTIVE'`
- Usunięto 'PREMIUM' z `ClientLoyaltyTier`
- Dodano `serviceLevel` do typów `Order` i `Package`

✅ **UI Components** (`/components/ui/hitro-ui.tsx`)
- 6 nowych komponentów zgodnych z brand pillars
- Gotowe do użycia w całej aplikacji

✅ **Dokumentacja**
- `/REBRAND_IMPLEMENTATION_GUIDE.md` - Pełny plan
- `/REBRAND_EXAMPLES.tsx` - Przykłady kodu
- `/BRAND_VOICE_REFERENCE.md` - Przewodnik po tonie

---

## 🚀 Start tutaj - 30 minut do pierwszych wyników

### Krok 1: Import nowych komponentów (5 min)

Otwórz `/components/ClientDashboard.tsx`:

```tsx
// Dodaj na górze pliku:
import { NextBestActionCard, SectionHeading } from './ui/hitro-ui';
```

### Krok 2: Dodaj Next Best Action Card (10 min)

W `ClientDashboard.tsx`, znajdź miejsce gdzie renderujesz listę projektów i dodaj PRZED nią:

```tsx
{/* Next Best Action - NOWY BRANDING */}
{activeOrders.length > 0 && (
  <div className="mb-8">
    <NextBestActionCard
      title={language === 'pl' ? 'Projekt czeka na opłacenie' : 'Project awaiting payment'}
      description={language === 'pl' 
        ? `Aby rozpocząć produkcję, opłać projekt "${activeOrders[0].packageName}".`
        : `To start production, please pay for "${activeOrders[0].packageName}".`}
      reason={language === 'pl'
        ? 'Bez opłacenia nie możemy uruchomić ekipy.'
        : 'We cannot start the team without payment.'}
      ctaLabel={language === 'pl' ? 'Opłać projekt' : 'Pay now'}
      ctaAction={() => setView('payments')}
      variant="critical"
      language={language}
    />
  </div>
)}
```

**Rezultat:** Klient od razu widzi co ma zrobić w spokojnym, helpful tonie! 🎯

### Krok 3: Usuń "Premium" badge (5 min)

W `/components/client/UpsellServiceCard.tsx` (already done! ✅):

```tsx
// Zmieniono z:
<Badge>Premium</Badge>
// Na:
<Badge className="bg-gradient-to-r from-indigo-500 to-purple-600">
  Dedykowana pomoc
</Badge>
```

### Krok 4: Zaktualizuj Section Headings (10 min)

Zamień zwykłe nagłówki na nowy `SectionHeading`:

```tsx
// ❌ STARE:
<h2 className="text-2xl">Twoje projekty</h2>

// ✅ NOWE:
<SectionHeading
  title={language === 'pl' ? 'Twoje projekty' : 'Your projects'}
  subtitle={language === 'pl' 
    ? 'Aktywne produkcje i ich postęp'
    : 'Active productions and their progress'}
  action={{
    label: language === 'pl' ? 'Nowy projekt' : 'New project',
    onClick: () => setView('filmshop')
  }}
/>
```

**Rezultat:** Duży oddech, czytelność, profesjonalny wygląd! ✨

---

## 🎯 Priorytety - Co robić dalej?

### Poziom 1: CRITICAL (Must Have - 2-3 godziny)

1. **ClientDashboard.tsx**
   - ✅ Dodać NextBestActionCard
   - ✅ Zamienić headingi na SectionHeading
   - [ ] Usunąć wszelkie wzmianki o "Premium user"

2. **FilmshopPage.tsx**
   - [ ] Usunąć `{pkg.isPremium && <Badge>Premium</Badge>}`
   - [ ] Dodać ServiceLevelBadge (tylko jeśli serviceLevel !== 'STANDARD')
   - [ ] Zwiększyć padding kart do `p-8` (Apple-style)

3. **OrderWizardV3.tsx**
   - [ ] Usunąć `{isPremium && <Badge>Premium</Badge>}`
   - [ ] To samo co Filmshop

### Poziom 2: IMPORTANT (Should Have - 3-4 godziny)

4. **OrderDetailView.tsx**
   - [ ] Dodać ProductionManagerNote w sekcji Overview
   - [ ] Zmienić wszystkie AlertBanner na spokojny ton
   - [ ] Dodać ServiceLevelBadge jeśli order.serviceLevel

5. **rewardSystem.ts**
   - [ ] Usunąć case 'PREMIUM' z calculateClientTier (lines 156-164)
   - [ ] Usunąć case 'PREMIUM' z calculateClientBenefits (lines 189-194)
   - [ ] Usunąć case 'PREMIUM' z getClientTierBenefits (lines 234-244)

6. **mockData.ts**
   - [ ] Zmienić `clientTier: 'PREMIUM'` → `'VIP'` (line 127)
   - [ ] Zaktualizować reward history (lines 156-157)

### Poziom 3: NICE TO HAVE (Polish - 4-6 godzin)

7. **Copy Updates - Global Search & Replace**
   ```
   Szukaj: "Błąd:"
   Zamień: "Coś wymaga korekty:"
   
   Szukaj: "Musisz"
   Zamień: "Potrzebujemy" lub "Żeby ruszyć dalej"
   
   Szukaj: "Premium user"
   Zamień: (delete lub "Projekt z obsługą Concierge")
   ```

8. **Toast Messages**
   - Przejrzyj wszystkie `toast.error()`, `toast.success()`
   - Zmień na format: Stan + Powód + (optional) akcja

9. **Empty States**
   - Dodaj helpful descriptions
   - Zawsze z CTA prowadzącym do rozwiązania

---

## 🧪 Testowanie - Jak sprawdzić czy działa?

### Visual Test (3 min)

1. Login jako Client
2. Sprawdź Dashboard:
   - [x] Widzę Next Best Action Card u góry?
   - [x] Section headings mają duży oddech?
   - [x] Nie ma nigdzie badge "Premium" na mnie jako użytkowniku?

3. Otwórz Filmshop:
   - [x] Nie ma "Premium" badge na pakietach?
   - [x] Karty są większe (p-8), Apple-style?
   - [x] Jeśli pakiet ma Concierge - pokazuje ServiceLevelBadge?

### Tone Test (5 min)

Otwórz Chrome DevTools Console i search:

```
"Premium user" → should be 0 results
"Błąd:" → should be minimal, replaced with helpful messages
"Musisz" → should be minimal, replaced with "Potrzebujemy"
```

### Functionality Test (5 min)

1. Stwórz nowe zamówienie
2. Sprawdź czy:
   - [ ] Next Best Action pokazuje się poprawnie
   - [ ] Production Manager Note renderuje się
   - [ ] Service Level badge pokazuje się tylko na projektach
   - [ ] Wszystkie CTA działają

---

## 🐛 Troubleshooting

### Problem: "ServiceLevelBadge is not defined"
**Rozwiązanie:** Sprawdź import:
```tsx
import { ServiceLevelBadge } from './ui/hitro-ui';
```

### Problem: "Type error: serviceLevel does not exist on Order"
**Rozwiązanie:** Zrestartuj TypeScript server (CMD+Shift+P → "Restart TS Server")

### Problem: "Nie widzę zmian"
**Rozwiązanie:** Hard refresh (CMD+Shift+R) lub clear cache

---

## 📊 Progress Tracker

Śledź postęp implementacji:

```
PHASE 1: CRITICAL
[ ] ClientDashboard - NextBestAction ✅ (przykład ready)
[ ] ClientDashboard - SectionHeading
[ ] FilmshopPage - remove Premium
[ ] OrderWizard - remove Premium
[ ] UpsellServiceCard ✅ (done!)

PHASE 2: IMPORTANT  
[ ] OrderDetailView - ProductionManagerNote
[ ] rewardSystem.ts - remove PREMIUM tier
[ ] mockData.ts - update tiers

PHASE 3: POLISH
[ ] Global copy updates
[ ] Toast message updates
[ ] Empty states updates
```

---

## 💡 Pro Tips

### Tip 1: Użyj komponentów incremental
Nie musisz od razu zmieniać całego dashboardu. Dodaj NextBestActionCard w jednym miejscu, zobacz jak wygląda, iterate.

### Tip 2: Test na production-like data
Użyj mockData z różnymi statusami zamówień żeby zobaczyć jak NextBestAction reaguje.

### Tip 3: Ask for feedback early
Po implementacji Phase 1 pokaż stakeholderom - feedback loop!

### Tip 4: Document as you go
Jeśli znajdziesz edge case - dodaj do `/REBRAND_EXAMPLES.tsx`

---

## 🎓 Nauka z przykładów

Najlepszy sposób: Otwórz `/REBRAND_EXAMPLES.tsx` i skopiuj working code.

Każdy przykład ma:
- Pełny working component
- Komentarze gdzie go wkleić
- Before/After comparison

---

## ✅ Definition of Done

Wiesz że skończyłeś kiedy:

1. ✅ Słowo "Premium" nie pojawia się jako status użytkownika
2. ✅ Każdy dashboard ma Next Best Action lub clear status
3. ✅ Wszystkie alerty mają format: Stan + Powód + CTA
4. ✅ Service Level badges tylko na projektach
5. ✅ Tone jest spokojny nawet w krytycznych sytuacjach
6. ✅ Typography ma generous spacing
7. ✅ Stakeholder approval ✨

---

**Ready to start? Begin with ClientDashboard NextBestAction - 10 minutes to wow! 🚀**

Questions? Check:
- `/BRAND_VOICE_REFERENCE.md` - for copy questions
- `/REBRAND_EXAMPLES.tsx` - for code examples  
- `/REBRAND_IMPLEMENTATION_GUIDE.md` - for architecture

Happy coding! 💙
