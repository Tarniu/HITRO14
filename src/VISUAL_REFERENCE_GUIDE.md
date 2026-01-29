# 🎨 HITRO Commerce Intelligence - Visual Reference Guide

## Design System Colors & Patterns

### **Consultation Card States - Color Coding**

```
STATE 1: SCHEDULED (Zaplanowana)
├─ Gradient: from-indigo-50 via-purple-50 to-pink-50
├─ Border: border-indigo-200 (2px)
├─ Badge: bg-green-100 text-green-800 "Zaplanowane"
├─ Icons: indigo-600, purple-600, green-600
└─ CTA: bg-white border-indigo-300 hover:bg-indigo-50

STATE 2: PAID_UNBOOKED (Opłacona, nie umówiona)
├─ Gradient: from-amber-50 to-orange-50
├─ Border: border-amber-300 (2px)
├─ Icon: bg-amber-100 text-amber-600
├─ Text: text-amber-800
└─ CTA: gradient from-amber-500 to-orange-500

STATE 3: COMPLETED (Zakończona)
├─ Gradient: from-green-50 to-emerald-50
├─ Border: border-green-200 (2px)
├─ Icon: bg-green-100 text-green-600
├─ Badge: green-100 text-green-800 "Zakończona"
└─ CTA: bg-white border-green-300

STATE 4: NO_SHOW (Nie przyszedł)
├─ Gradient: from-blue-50 to-indigo-50
├─ Border: border-blue-300 (2px)
├─ Icon: bg-blue-100 text-blue-600
├─ Text: text-blue-800
└─ CTA: gradient from-blue-500 to-indigo-500

STATE 5: NONE
└─ Shows BrandConsultationBanner instead
```

---

### **Smart Suggestion Card Types - Color Coding**

```
UPSELL (Ulepsz)
├─ Gradient: from-indigo-50 to-purple-50
├─ Border: border-indigo-200 (2px)
├─ Icon BG: bg-white with indigo-600 icon
├─ Badge: bg-white/60 text-gray-700
├─ CTA: gradient from-indigo-600 to-purple-600
└─ Example: "Rozmowa ze specjalistą", "Priority handling"

CROSS-SELL (Dodaj usługę)
├─ Gradient: from-green-50 to-emerald-50
├─ Border: border-green-200 (2px)
├─ Icon BG: bg-white with green-600 icon
├─ Badge: bg-white/60 text-gray-700
├─ CTA: gradient from-green-600 to-emerald-600
└─ Example: "Location scouting", "Warsztat całodniowy"

DOWN-SELL (Alternatywa)
├─ Gradient: from-amber-50 to-orange-50
├─ Border: border-amber-200 (2px)
├─ Icon BG: bg-white with amber-600 icon
├─ Badge: bg-white/60 text-gray-700
├─ CTA: gradient from-amber-600 to-orange-600
└─ Example: "Scope Cut Lean", "Scope freeze"
```

---

### **Consultation Card Layout Structure**

```
┌─────────────────────────────────────────────────────┐
│ ┌──────┐  [Badge: Zaplanowane]                      │
│ │Avatar│  Rozmowa ze specjalistą                    │
│ │ 64px │  Prowadzący: Kamil • Brand Specialist      │
│ └──────┘                                             │
├─────────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────────────┐                  │
│ │ 📅 TERMIN    │ │ ✨ CO BĘDZIE │                  │
│ │              │ │   OMÓWIONE   │                  │
│ │ Data: ...    │ │              │                  │
│ │ Czas: 10:00  │ │ • Punkt 1    │                  │
│ └──────────────┘ │ • Punkt 2    │                  │
│                  │ • Punkt 3    │                  │
│                  └──────────────┘                  │
├─────────────────────────────────────────────────────┤
│ ☑️ PRZYGOTUJ PRZED ROZMOWĄ:                        │
│ • Przejrzyj Brand Directory                        │
│ • Przygotuj pytania                                │
│ • Zbierz materiały                                 │
│ • Zdefiniuj 3 cele                                 │
├─────────────────────────────────────────────────────┤
│ [Zmień termin] [Dodaj materiały] [Wyślij pytania] │
│                                   Anuluj termin >  │
└─────────────────────────────────────────────────────┘
```

---

### **Smart Suggestion Card Layout**

```
┌─────────────────────────────────────────────────────┐
│                                              [✕]    │
│ ┌────┐  [Badge: Ulepsz projekt]                    │
│ │Icon│  Rozmowa ze specjalistą HITRO                │
│ │48px│  Przejdziemy przez assets, spójność...       │
│ └────┘                                               │
├─────────────────────────────────────────────────────┤
│ ℹ️  DLACZEGO TO WIDZISZ:                            │
│    Twój brand ma mało danych — to spowalnia         │
│    matching ekipy i zwiększa ryzyko poprawek        │
├─────────────────────────────────────────────────────┤
│ ✓ Oszczędź 3-7h chaosu w produkcji                 │
│                                                      │
│ 💵 299 PLN  ⏱️ do 1:30h                             │
├─────────────────────────────────────────────────────┤
│ [     Umów rozmowę →     ] [  Nie teraz  ]         │
└─────────────────────────────────────────────────────┘
```

---

### **Dismiss Options Dropdown**

```
┌─────────────────────────────┐
│ Nie interesuje mnie         │
├─────────────────────────────┤
│ Przypomnij jutro            │
├─────────────────────────────┤
│ Już mam / robię             │
├─────────────────────────────┤
│ Nie pokazuj ponownie ⚠️     │
└─────────────────────────────┘
```

---

## Component Hierarchy

```
App
└─ ClientDashboard
   ├─ NextBestActionCard (existing)
   └─ SmartSuggestionsList           <-- NEW
      ├─ SmartSuggestionCard (1)
      │  ├─ Header (icon + badge + title)
      │  ├─ Reason section (ℹ️)
      │  ├─ Benefit (✓)
      │  ├─ Price & Timeline (💵 ⏱️)
      │  ├─ Actions (CTA + Dismiss)
      │  └─ Dismiss dropdown
      └─ SmartSuggestionCard (2)       <-- MAX 2!

ProfileSettings
└─ MyBrandsSection
   └─ BrandDetailsModal
      └─ Overview Tab
         ├─ Brand Completeness
         ├─ Quick Stats
         ├─ ScheduledConsultationCard  <-- NEW (if booked)
         │  OR
         │  BrandConsultationBanner    <-- (if not booked)
         └─ Missing Items Alert
```

---

## Typography Hierarchy

### **Consultation Card**
```
Title: text-xl (20px) text-gray-900
Subtitle: text-sm (14px) text-gray-600
Badge: text-xs (12px) font-medium
Section Headers: text-sm (14px) font-medium
Body: text-sm (14px) text-gray-700
Buttons: text-sm (14px) font-medium
```

### **Suggestion Card**
```
Badge: text-xs (12px) font-medium
Title: text-lg (18px) text-gray-900
Description: text-sm (14px) text-gray-700
Reason: text-sm (14px) text-gray-800
Benefit: text-sm (14px) font-medium text-green-800
Price/Timeline: text-sm (14px) text-gray-700
CTA: text-sm (14px) font-medium
```

---

## Spacing System

```
Card Padding: p-8 (32px) - large cards
Card Padding: p-6 (24px) - medium cards
Card Padding: p-4 (16px) - small cards
Section Gap: gap-6 (24px) - between sections
Item Gap: gap-4 (16px) - between items
Icon Gap: gap-2 (8px) - icon + text
Button Gap: gap-3 (12px) - between buttons
```

---

## Border Radius

```
Modal: rounded-2xl (16px)
Card: rounded-xl (12px)
Button: rounded-lg (8px)
Badge: rounded-full (9999px)
Avatar: rounded-full (9999px)
Input: rounded-lg (8px)
```

---

## Icon Sizes

```
Large Icon (Avatar): 64x64px (w-16 h-16)
Medium Icon (Card Header): 48x48px (w-12 h-12)
Small Icon (Button): 40x40px (w-10 h-10)
Tiny Icon (Inline): 20x20px (w-5 h-5)
Mini Icon (Badge): 14x14px (w-3.5 h-3.5)
```

---

## Animation & Transitions

```
Card Hover: hover:shadow-lg transition-all
Button Hover: hover:bg-xxx-700 transition-colors
Icon Hover: hover:scale-110 transition-transform
Dismiss Dropdown: fade-in animation
Confirmation: animate-bounce (on success icon)
Loading: animate-pulse (skeleton)
```

---

## Z-Index Layers

```
z-[70] - Modals (top-most)
z-50   - Overlays
z-10   - Dropdowns
z-0    - Base content
```

---

## Responsive Breakpoints

```
Mobile: default (< 640px)
  - Stack vertically
  - Full-width buttons
  - Hide some secondary info

Tablet: md: (>= 768px)
  - 2-column grids
  - Side-by-side layouts
  - Show all info

Desktop: lg: (>= 1024px)
  - 3-4 column grids
  - Horizontal layouts
  - Full feature set
```

---

## Accessibility

```
✓ Color contrast: WCAG AA compliant
✓ Focus states: focus:ring-2 focus:ring-indigo-500
✓ Keyboard navigation: all buttons/links accessible
✓ Screen reader text: sr-only for icons
✓ ARIA labels: aria-label on icon buttons
✓ Semantic HTML: proper heading hierarchy
```

---

## States & Interactions

### **Button States**
```
Default: bg-indigo-600 text-white
Hover: bg-indigo-700
Focus: ring-2 ring-indigo-500
Disabled: bg-gray-300 cursor-not-allowed opacity-50
```

### **Input States**
```
Default: border-gray-300
Focus: ring-2 ring-indigo-500 border-transparent
Error: border-red-500 ring-red-500
Success: border-green-500
```

### **Card States**
```
Default: border-gray-200
Hover: border-indigo-300 shadow-lg
Selected: border-indigo-500 shadow-lg
Disabled: opacity-50 cursor-not-allowed
```

---

## Print-Friendly Class Names

All components use consistent, semantic class names:
```
.consultation-card-{state}
.suggestion-card-{type}
.suggestion-badge-{type}
.suggestion-cta-{type}
.dismiss-dropdown
.preparation-checklist
.benefit-badge
```

---

## Component Props Patterns

### **Consistent Patterns:**
```typescript
// Language support
language?: 'pl' | 'en'

// Callbacks use 'on' prefix
onAccept?: (id: string) => void
onDismiss?: (id: string, reason?: string) => void
onUpdate?: (data: T) => void

// Optional features use '?' suffix
enabled?: boolean
showXyz?: boolean
canEdit?: boolean
```

---

## File Organization

```
/components
  /brand
    ScheduledConsultationCard.tsx
    BrandConsultationBanner.tsx
  /suggestions
    SmartSuggestionCard.tsx      (includes SmartSuggestionsList)
  /modals
    BrandDetailsModal.tsx         (updated)

/services
  smartSuggestionsEngine.ts

/hooks
  useSmartSuggestions.ts

/types
  userProfile.ts                  (updated with ConsultationStatus)

/utils
  mockDataHelpers.ts

/docs
  COMMERCE_INTELLIGENCE_IMPLEMENTATION.md
  COMMERCE_QUICK_INTEGRATION_EXAMPLES.tsx
  COMMERCE_INTELLIGENCE_SUMMARY.md
  VISUAL_REFERENCE_GUIDE.md      (this file)

/demo
  DEMO_CONSULTATION_STATES.tsx
```

---

**🎨 Visual Design System - Complete and Ready! ✨**
