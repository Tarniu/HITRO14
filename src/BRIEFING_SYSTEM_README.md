# 📋 Dwupoziomowy System Briefowania - Kompletna Dokumentacja

## Overview

Zaawansowany system briefowania HITRO z dwoma etapami:
- **Etap 1:** Szybki brief (3-5 kroków) dla wszystkich
- **Etap 2:** Doprecyzowanie projektu (Advanced brief) dla wymagających klientów
- **Tryb Assistance:** "Nie znam się - doradźcie" z wolnym opisem
- **System odpowiedzialności:** Transparentne zarządzanie odpowiedzialnością za elementy projektu

---

## 📁 Nowe Pliki

```
/types/
  └── briefing.ts                        # Modele, typy, konfiguracja

/components/
  ├── QuickBriefWizard.tsx              # Etap 1: Szybki brief (5 kroków)
  ├── AssistanceModeWizard.tsx          # Tryb "Nie znam się"
  ├── PackageSelectionView.tsx          # Wybór sugerowanych pakietów
  ├── TaskResponsibilityOverlay.tsx     # Overlay przy usuwaniu tasków
  └── ResponsibilitySummaryView.tsx     # Podsumowanie odpowiedzialności
```

---

## 🎯 Etap 1: Szybki Brief

### Przepływ (5 kroków)

1. **Główny cel filmu** (Goal)
   - Sprzedaż
   - Edukacja
   - Rekrutacja
   - Świadomość marki
   - Relacja z eventu
   - Premiera produktu
   - Inne

2. **Gdzie będzie używany** (Platforms)
   - YouTube, LinkedIn, Facebook, Instagram, TikTok
   - Strona WWW, Reklamy, Event, TV, Użytek wewnętrzny
   - Możliwość wyboru wielu

3. **Jakość vs Budżet** (Quality vs Budget)
   - Slider 0-100
   - 0-33: Budżet najważniejszy (stock, prosta produkcja)
   - 33-66: Balans (dobra jakość w rozsądnej cenie)
   - 66-100: Jakość najważniejsza (high-end produkcja)

4. **Orientacyjny budżet** (Budget Range)
   - < 5k PLN
   - 5-10k PLN
   - 10-20k PLN
   - 20-50k PLN
   - > 50k PLN
   - Elastyczny

5. **Deadline** (When do you need it)
   - Jak najszybciej (< 2 tygodnie)
   - ~1 miesiąc
   - ~2 miesiące
   - > 3 miesiące
   - Elastyczny

### Użycie

```typescript
import { QuickBriefWizard } from './components/QuickBriefWizard';

<QuickBriefWizard
  language="pl"
  onComplete={(brief, suggestedPackages) => {
    console.log('Quick brief completed:', brief);
    console.log('Suggested packages:', suggestedPackages);
    // Show package selection view
  }}
  onAssistanceMode={() => {
    // Switch to assistance mode
  }}
/>
```

### AI/System Matching

Na podstawie quick brief system automatycznie generuje 1-3 sugerowane pakiety:

```typescript
import { generateSuggestedPackages } from './types/briefing';

const suggestedPackages = generateSuggestedPackages(quickBrief, 'pl');
// Returns array of SuggestedPackage with match scores
```

**Logika dopasowania:**
- **Cel edukacja + YouTube/LinkedIn** → Explainer Video 1:30
- **Social media platforms** → Social Media Pack (10x krótkie)
- **Wysoka jakość + budżet > 15k** → Premium Promo
- **Mały budżet + ASAP** → Quick Promo (stock footage)

---

## 🎨 Tryb "Nie znam się - doradźcie"

### Funkcje

- Minimalne pytania (tylko wolny opis)
- 2-3 zdania od klienta
- Przykładowe opisy do wyboru
- Producent kontaktuje się w ciągu 24h
- Proponuje 2-3 opcje dopasowane do budżetu

### Użycie

```typescript
import { AssistanceModeWizard } from './components/AssistanceModeWizard';

<AssistanceModeWizard
  language="pl"
  onComplete={(description) => {
    console.log('Free description:', description);
    // Save to database, notify producer
    // Show "We'll contact you in 24h" confirmation
  }}
  onBack={() => {
    // Return to quick brief
  }}
/>
```

### Przykładowe opisy

1. "Film rekrutacyjny pokazujący naszą kulturę pracy i korzyści dla pracowników"
2. "Seria krótkich filmów na Instagram o naszych produktach, coś chwytliwego"
3. "Relacja z konferencji firmowej - wywiad z prelegentami i najlepsze momenty"

---

## 📦 Wybór Pakietów

### PackageSelectionView

Pokazuje 1-3 sugerowane pakiety z:
- Match score (0-100%)
- Cena i długość
- Reasoning (dlaczego proponujemy)
- Zawarte taski
- "Best Match" badge dla najlepszego

```typescript
import { PackageSelectionView } from './components/PackageSelectionView';

<PackageSelectionView
  packages={suggestedPackages}
  language="pl"
  onSelect={(packageId) => {
    console.log('Selected package:', packageId);
    // Continue to advanced brief or finalize
  }}
  onAdvancedBrief={() => {
    // Go to advanced brief customization
  }}
/>
```

### "Chcę doprecyzować szczegóły"

Button prowadzący do Advanced Brief (Etap 2).

---

## 🔧 Etap 2: Advanced Brief (Doprecyzowanie)

### Zawiera

**Brand & Style:**
- Nazwa marki
- Kolory brand (hex)
- Ton komunikacji:
  - Profesjonalny 💼
  - Luźny 😊
  - Epicko 🎬
  - Zabawny 🎉
  - Poważny 🎯
  - Emocjonalny 💖
  - Energetyczny ⚡

**Referencje wizualne:**
- URL + opis
- Możliwość dodania wielu

**Struktura treści:**
- Product focused
- Case study
- Storytelling
- Testimonials
- Explainer
- Behind the scenes

**Grupa docelowa & Przekaz:**
- Target audience (tekst)
- Key message (tekst)
- Call to Action (tekst)

**Edycja tasków:**
- Usuwanie tasków z pakietu
- Dodawanie custom tasków

---

## ⚠️ System Odpowiedzialności

### Overlay przy usuwaniu taska

Gdy klient usuwa task (np. "Script writing"):

```typescript
import { 
  TaskResponsibilityOverlay, 
  generateTaskRemovalWarning 
} from './components/TaskResponsibilityOverlay';

const warning = generateTaskRemovalWarning(
  'script_writing',
  'Script Writing',
  'pl'
);

<TaskResponsibilityOverlay
  warning={warning}
  language="pl"
  onAccept={() => {
    // Mark task as client responsibility
    // Update ownerType to CLIENT
    // Continue
  }}
  onCancel={() => {
    // Don't remove task
    // Close overlay
  }}
/>
```

### Warning zawiera:

1. **Tytuł:** "Przejmujesz odpowiedzialność za: Script Writing"
2. **Komunikat:** Jasno wyjaśnia konsekwencje
3. **Implikacje** (lista):
   - Musisz dostarczyć gotowy scenariusz
   - Jakość scenariusza wpływa na jakość filmu
   - HITRO nie odpowiada za treść scenariusza
   - Zmiany mogą generować dodatkowe koszty

4. **WAŻNE:** Nasza gwarancja jakości dotyczy wykonania produkcji, nie treści materiałów klienta

### Predefiniowane warningi

```typescript
// Script Writing
generateTaskRemovalWarning('script_writing', 'Script Writing', 'pl')

// Storyboard
generateTaskRemovalWarning('storyboard', 'Storyboard', 'pl')

// Location Scouting
generateTaskRemovalWarning('location_scouting', 'Location Scouting', 'pl')

// Casting
generateTaskRemovalWarning('casting', 'Casting', 'pl')

// Add more as needed...
```

---

## 📊 Responsibility Summary

### ResponsibilitySummaryView

Wyświetla przejrzyste podsumowanie odpowiedzialności:

```typescript
import { ResponsibilitySummaryView } from './components/ResponsibilitySummaryView';

const summary: ResponsibilitySummary = {
  hitroResponsibilities: [
    {
      element: 'Script Writing',
      owner: 'HITRO',
      description: 'Profesjonalne pisanie scenariusza',
      assignedAt: new Date().toISOString(),
    },
    {
      element: 'Shooting Day',
      owner: 'HITRO',
      description: 'Dzień zdjęciowy z profesjonalną ekipą',
      assignedAt: new Date().toISOString(),
    },
    // ...
  ],
  clientResponsibilities: [
    {
      element: 'Location',
      owner: 'CLIENT',
      description: 'Zapewnienie odpowiedniej lokacji',
      assignedAt: new Date().toISOString(),
      reason: 'Klient zrezygnował z location scouting',
    },
    {
      element: 'Approvals',
      owner: 'CLIENT',
      description: 'Zatwierdzenia w terminie (24-48h)',
      assignedAt: new Date().toISOString(),
    },
  ],
};

<ResponsibilitySummaryView
  summary={summary}
  language="pl"
  compact={false} // Set true for compact view
/>
```

### Dwa tryby:

**Full View:**
- Dwie kolumny: HITRO | Client
- Szczegółowe opisy każdego elementu
- Powód przejęcia odpowiedzialności
- "WAŻNE" notice na dole

**Compact View:**
- Jedna kolumna
- Badges z nazwami elementów
- Idealne do Order Summary

---

## 🔄 Pełny przepływ

### Scenariusz 1: Standardowy klient

```
1. Quick Brief Wizard (5 kroków)
   ↓
2. AI generuje 3 sugerowane pakiety
   ↓
3. PackageSelectionView
   ↓
4. Klient wybiera pakiet
   ↓
5. [OPCJONALNIE] Advanced Brief
   ↓
6. Finalizacja z Responsibility Summary
```

### Scenariusz 2: "Nie znam się"

```
1. Quick Brief - Button "Nie znam się"
   ↓
2. AssistanceModeWizard
   ↓
3. Wolny opis (2-3 zdania)
   ↓
4. "Skontaktujemy się w 24h"
   ↓
5. Producent analizuje i proponuje pakiety
```

### Scenariusz 3: Zaawansowany klient

```
1. Quick Brief Wizard
   ↓
2. PackageSelectionView
   ↓
3. "Chcę doprecyzować" → Advanced Brief
   ↓
4. Edycja tasków (usuwanie/dodawanie)
   ↓  (przy usuwaniu)
5. TaskResponsibilityOverlay
   ↓  (akceptacja)
6. Update ownerType → CLIENT
   ↓
7. Finalizacja z Responsibility Summary
```

---

## 💾 Data Model Integration

### Saving Brief Data

```typescript
// After Quick Brief
const order = {
  ...orderData,
  brief: {
    quickBrief: completedQuickBrief,
    suggestedPackages: generatedPackages,
    selectedPackageId: selectedPackage,
    completedAt: new Date().toISOString(),
  },
};

// After Advanced Brief
order.brief.advancedBrief = {
  brandName: 'Acme Corp',
  brandTone: 'professional',
  contentStructure: 'product_focused',
  customizedTasks: {
    removed: ['script_writing', 'location_scouting'],
    added: [
      { name: 'Drone footage', description: 'Aerial shots', type: 'custom' },
    ],
  },
};

// Responsibilities
order.responsibilities = {
  hitroResponsibilities: [...],
  clientResponsibilities: [
    {
      element: 'Script Writing',
      owner: 'CLIENT',
      description: 'Dostarczenie gotowego scenariusza',
      assignedAt: new Date().toISOString(),
      reason: 'Klient zrezygnował z tego taska',
    },
  ],
};
```

### Updating Task Ownership

```typescript
// When client removes task
order.tasks.forEach(task => {
  if (task.id === 'script_writing' && removedTasks.includes('script_writing')) {
    task.ownerType = 'CLIENT';
    task.assignee = clientUserId;
    task.status = 'CLIENT_RESPONSIBLE';
  }
});
```

---

## 🎨 UI/UX Guidelines

### Visual Hierarchy

**Quick Brief:**
- Duże karty z ikonami
- Progress bar na górze
- Max 4 opcje na ekranie
- Clear CTAs

**Package Selection:**
- 3 kolumny (na desktop)
- "Best Match" badge na najlepszym
- Match score visualized (progress bar)
- Reasoning w zielonym boxie

**Responsibility Overlay:**
- Czerwony alert icon
- Yellow warning boxes dla implikacji
- Dual CTA: Cancel (outline) + Accept (red, bold)

**Responsibility Summary:**
- Dwukolorowy system: Indigo (HITRO) + Orange (Client)
- Icons: Users (HITRO) + User (Client)
- Green success state gdy brak client responsibilities

### Animacje

```typescript
// All components use Framer Motion
import { motion, AnimatePresence } from 'motion/react';

// Entry animations
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ delay: index * 0.1 }}

// Exit animations
exit={{ opacity: 0, y: -20 }}

// Overlay
initial={{ opacity: 0, scale: 0.9 }}
animate={{ opacity: 1, scale: 1 }}
```

---

## 🔍 Example Implementation

```typescript
// Main Wizard Component
import { useState } from 'react';
import { QuickBriefWizard } from './components/QuickBriefWizard';
import { AssistanceModeWizard } from './components/AssistanceModeWizard';
import { PackageSelectionView } from './components/PackageSelectionView';
import { ResponsibilitySummaryView } from './components/ResponsibilitySummaryView';
import { QuickBrief, SuggestedPackage, ResponsibilitySummary } from './types/briefing';

export function BriefingWizard() {
  const [mode, setMode] = useState<'quick' | 'assistance' | 'packages' | 'summary'>('quick');
  const [quickBrief, setQuickBrief] = useState<QuickBrief | null>(null);
  const [packages, setPackages] = useState<SuggestedPackage[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  if (mode === 'quick') {
    return (
      <QuickBriefWizard
        language="pl"
        onComplete={(brief, suggested) => {
          setQuickBrief(brief);
          setPackages(suggested);
          setMode('packages');
        }}
        onAssistanceMode={() => setMode('assistance')}
      />
    );
  }

  if (mode === 'assistance') {
    return (
      <AssistanceModeWizard
        language="pl"
        onComplete={(description) => {
          // Save to database, notify producer
          alert('Skontaktujemy się w ciągu 24h!');
        }}
        onBack={() => setMode('quick')}
      />
    );
  }

  if (mode === 'packages') {
    return (
      <PackageSelectionView
        packages={packages}
        language="pl"
        onSelect={(packageId) => {
          setSelectedPackage(packageId);
          setMode('summary');
        }}
        onAdvancedBrief={() => {
          // Go to advanced brief
          alert('Advanced brief coming soon!');
        }}
      />
    );
  }

  if (mode === 'summary') {
    const summary: ResponsibilitySummary = {
      hitroResponsibilities: [
        {
          element: 'Script Writing',
          owner: 'HITRO',
          description: 'Professional script writing',
          assignedAt: new Date().toISOString(),
        },
        // ...
      ],
      clientResponsibilities: [
        {
          element: 'Approvals',
          owner: 'CLIENT',
          description: 'Timely approvals (24-48h)',
          assignedAt: new Date().toISOString(),
        },
      ],
    };

    return (
      <div>
        <ResponsibilitySummaryView summary={summary} language="pl" />
        <Button onClick={() => alert('Order finalized!')}>
          Finalize Order
        </Button>
      </div>
    );
  }

  return null;
}
```

---

## 🚀 Production Checklist

### Backend Integration

1. **Save Brief Data:**

```sql
-- Add columns to orders table
ALTER TABLE orders ADD COLUMN brief JSONB;
ALTER TABLE orders ADD COLUMN responsibilities JSONB;
```

2. **Task Owner Tracking:**

```typescript
// When client removes task
await supabase
  .from('tasks')
  .update({
    owner_type: 'CLIENT',
    client_responsible: true,
    responsibility_accepted_at: new Date().toISOString(),
  })
  .eq('id', taskId);
```

3. **Producer Notification (Assistance Mode):**

```typescript
// Send email to producer
await sendEmail({
  to: 'producer@hitro.app',
  subject: 'New Assistance Mode Request',
  body: `Client: ${user.name}\nDescription: ${freeDescription}`,
});

// Create notification
await createNotification({
  type: 'ASSISTANCE_MODE_REQUEST',
  recipientUserId: producerId,
  message: `New client needs help: ${user.name}`,
});
```

### Analytics Tracking

```typescript
// Track brief completion
logEvent('brief_quick_completed', {
  userId,
  mainGoal: quickBrief.mainGoal,
  budgetRange: quickBrief.budgetRange,
  platforms: quickBrief.platforms,
});

// Track package selection
logEvent('package_selected', {
  userId,
  packageId: selectedPackage,
  matchScore: packages.find(p => p.id === selectedPackage)?.matchScore,
});

// Track responsibility transfer
logEvent('responsibility_transferred', {
  userId,
  taskId,
  taskName,
  reason: 'client_removed_task',
});
```

---

## 🎯 Best Practices

1. **Zawsze pokazuj overlay przy usuwaniu tasków** - transparentność jest kluczowa
2. **Generuj realistyczne match scores** - nie obiecuj 100% dopasowania
3. **Używaj przykładów w Assistance Mode** - ułatwia klientom opisanie potrzeb
4. **Track everything** - analytics pomogą ulepszyć matching algorithm
5. **Test z różnymi typami klientów** - osoby nieświadome vs pro
6. **Jasne CTA w każdym kroku** - klient zawsze wie co dalej
7. **Mobile responsive** - wiele osób wypełnia brief na telefonie

---

**System gotowy do produkcji! 🎉🚀**
