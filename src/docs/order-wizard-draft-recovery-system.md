# HITRO Order Wizard Draft & Recovery System

## Problem Statement

**Current State:**
```
User fills out 14/20 steps of Order Wizard
  ↓
Clicks X (accidentally) OR Refreshes page OR Browser crash
  ↓
ALL PROGRESS LOST ❌
  ↓
User frustration → Abandonment
```

**Impact:**
- High abandonment rate at later steps
- User frustration and support tickets
- Lost revenue (users don't complete orders)
- Poor brand perception ("unprofessional")

---

## Solution: Auto-Save + Recovery System

### Philosophy: "Never lose work, ever"

**Principles:**
1. **Auto-save silently** — Every 3 seconds, no interruption
2. **Warn before exit** — Gentle reminder, not scary
3. **Easy recovery** — One click to resume
4. **Smart cleanup** — Expire old drafts (30 days)
5. **No nagging** — Concierge-level elegance

---

## 1. Auto-Save System

### A) Auto-Save Trigger

**Triggers:**
```
Every 3 seconds (if state changed)
  OR
After completing a step (immediately)
  OR
Before closing wizard (on X click)
  OR
On page unload (beforeunload event)
```

**Save Location:**
```
Primary: localStorage (instant, offline)
Fallback: Backend API (for cross-device, future)
```

**Save Format:**
```typescript
{
  id: "draft-1737123456789-abc123",
  userId: "c1",
  userName: "John Doe",
  
  createdAt: "2026-01-15T10:30:00Z",
  lastSavedAt: "2026-01-15T12:45:00Z",
  expiresAt: "2026-02-14T10:30:00Z",  // +30 days
  
  currentStep: 14,
  totalSteps: 20,
  progressPercentage: 70,
  
  wizardState: {
    selectedPackageId: "pkg_standard",
    selectedPackageName: "Standard Video Package",
    projectName: "Nike Q1 Campaign",
    deliveryDate: "2026-02-15",
    // ... all form fields
  },
  
  preview: {
    packageName: "Standard Video Package",
    deliveryDate: "2026-02-15",
    budget: 3000,
    currency: "PLN",
    stepLabel: "Delivery Date & Timeline"
  },
  
  status: "IN_PROGRESS",
  version: 1
}
```

---

### B) Auto-Save Indicator (UI)

**Location:** Top-right corner of wizard modal

**States:**

**1. Saving (Active):**
```
┌──────────────────────┐
│ ⏳ Saving...         │
└──────────────────────┘

Color: Blue
Icon: Spinner
Duration: While saving (< 500ms)
```

**2. Saved (Success):**
```
┌──────────────────────┐
│ ✓ Saved 2 sec ago    │
└──────────────────────┘

Color: Green
Icon: Checkmark
Duration: 2 seconds, then fade out
```

**3. Error (Failure):**
```
┌──────────────────────┐
│ ⚠️ Save failed       │
│ [Retry]              │
└──────────────────────┘

Color: Red
Icon: Warning
Duration: Until dismissed or retry succeeds
```

**Variant: Compact (default):**
```
Just icon: ✓  (small, top-right)
```

**Variant: Detailed (on hover):**
```
┌────────────────────────────────┐
│ ✓ Draft saved                  │
│ Last saved: 2 seconds ago      │
│ Auto-save: ON (every 3s)       │
└────────────────────────────────┘
```

---

## 2. Exit Warning System

### A) When to Warn?

**Trigger:**
```
User clicks X (close button)
  OR
User clicks browser back
  OR
User refreshes page (F5 / Cmd+R)
  OR
User navigates away
```

**Condition:**
```
IF currentStep >= 3 (has meaningful progress)
  AND hasUnsavedChanges (state changed since last save)
  
THEN show warning modal
```

---

### B) Exit Warning Modal (Elegant Design)

**Scenario 1: Early Progress (Steps 1-5, < 30%)**

```
┌───────────────────────────────────────────────┐
│                                               │
│   💾 Zapisać postęp?                         │
│                                               │
│   Wypełniłeś już 3 kroki. Możemy zapisać     │
│   twoją pracę, żebyś mógł wrócić później.    │
│                                               │
│   Ostatni zapis: 5 sekund temu               │
│                                               │
│   ───────────────────────────────────────────│
│                                               │
│   [Zapisz i wyjdź] (Primary)                 │
│   [Wyjdź bez zapisywania] (Text)             │
│   [Kontynuuj edycję] (Secondary)             │
│                                               │
└───────────────────────────────────────────────┘

Tone: GENTLE
Color: Blue
Icon: 💾 (Save)
```

**Scenario 2: Significant Progress (Steps 6-15, 30-75%)**

```
┌───────────────────────────────────────────────┐
│                                               │
│   ⚠️ Nie chcesz stracić postępu?             │
│                                               │
│   Jesteś już na 14/20 kroku (70%).           │
│   Zapisz teraz, a wrócisz do tego miejsca    │
│   kiedy będziesz gotowy.                     │
│                                               │
│   📦 Standard Video Package                  │
│   📅 Delivery: 15 lutego 2026                │
│   💰 3,000 PLN                               │
│                                               │
│   Ostatni zapis: 10 sekund temu              │
│                                               │
│   ───────────────────────────────────────────│
│                                               │
│   [Zapisz i wyjdź] (Primary, Recommended)    │
│   [Wyjdź bez zapisywania] (Text, danger)     │
│   [Kontynuuj edycję] (Secondary)             │
│                                               │
└───────────────────────────────────────────────┘

Tone: URGENT but SUPPORTIVE
Color: Orange
Icon: ⚠️ (Warning)
Badge: "Polecamy zapisać" on primary button
```

**Scenario 3: Near Completion (Steps 16-20, > 75%)**

```
┌───────────────────────────────────────────────┐
│                                               │
│   🎯 Prawie gotowe!                          │
│                                               │
│   Jesteś zaledwie 4 kroki od końca.         │
│   Możesz wrócić za kilka minut i dokończyć.  │
│                                               │
│   Postęp: 80% (16/20 kroków) ██████████░░    │
│                                               │
│   📦 Standard Video Package                  │
│   📅 Delivery: 15 lutego 2026                │
│   💰 3,000 PLN                               │
│   ✓ Brief uploaded                           │
│   ✓ Assets ready                             │
│                                               │
│   Ostatni zapis: właśnie teraz               │
│                                               │
│   ───────────────────────────────────────────│
│                                               │
│   [Zapisz i wróć później] (Primary, green)   │
│   [Dokończ teraz (4 kroki)] (Secondary)      │
│   [Wyjdź bez zapisywania] (Text, small)      │
│                                               │
└───────────────────────────────────────────────┘

Tone: ENCOURAGING
Color: Green
Icon: 🎯 (Target)
Message: "You're so close!"
```

---

### C) Browser Unload Warning (Native)

**Code:**
```typescript
useEffect(() => {
  const handleBeforeUnload = (e: BeforeUnloadEvent) => {
    if (currentStep >= 3 && hasUnsavedChanges) {
      e.preventDefault();
      e.returnValue = ''; // Chrome requires returnValue to be set
      
      // Modern browsers show generic message:
      // "Changes you made may not be saved"
      
      // Auto-save silently before closing
      forceSave();
    }
  };
  
  window.addEventListener('beforeunload', handleBeforeUnload);
  
  return () => {
    window.removeEventListener('beforeunload', handleBeforeUnload);
  };
}, [currentStep, hasUnsavedChanges]);
```

**Browser Message (Generic):**
```
┌───────────────────────────────────────────────┐
│ Leave site?                                   │
│                                               │
│ Changes you made may not be saved.            │
│                                               │
│ [Leave] [Stay]                                │
└───────────────────────────────────────────────┘
```

Note: We can't customize this message (browser security), but we auto-save before user decides.

---

## 3. Draft Recovery System

### A) Recovery Banner (On Dashboard Load)

**Trigger:**
```
User loads ClientDashboard
  AND
Has active draft (status = IN_PROGRESS)
  AND
Draft is not expired
  AND
User hasn't dismissed banner in last 24h
```

**Banner Design:**

```
┌───────────────────────────────────────────────┐
│ 📝 Masz niezakończone zamówienie              │
├───────────────────────────────────────────────┤
│                                               │
│ Standard Video Package                        │
│ Krok 14/20: Delivery Date & Timeline          │
│ Ostatnia edycja: 2 godziny temu               │
│                                               │
│ [Wróć do procesu] (Primary)                   │
│ [Zobacz wszystkie] [Usuń]                     │
│                                               │
└───────────────────────────────────────────────┘

Position: Top of dashboard (above orders)
Color: Blue (info)
Icon: 📝
Dismissible: Yes (X button, top-right)
Auto-dismiss: No (stays until action)
```

**Multiple Drafts:**

```
┌───────────────────────────────────────────────┐
│ 📝 Masz 3 niezakończone zamówienia            │
├───────────────────────────────────────────────┤
│                                               │
│ Standard Video Package (14/20 - 70%)          │
│ Mini Package (3/10 - 30%)                     │
│ Advanced Package (18/25 - 72%)                │
│                                               │
│ [Zobacz wszystkie] (Primary)                  │
│ [Usuń wszystkie]                              │
│                                               │
└───────────────────────────────────────────────┘
```

---

### B) Auto-Resume (Optional, User Preference)

**Setting:**
```
Profile → Preferences → Order Wizard

☑️ Automatically resume unfinished orders
```

**Behavior:**
```
User clicks "New Order" button
  ↓
IF has active draft AND auto-resume enabled
  ↓
Show quick prompt:

┌───────────────────────────────────────────────┐
│ Kontynuować poprzednie zamówienie?            │
│                                               │
│ Standard Video Package (14/20 kroków)         │
│ Ostatnia edycja: 2 godziny temu               │
│                                               │
│ [Kontynuuj] (auto-selected, 3s countdown)     │
│ [Rozpocznij nowe]                             │
└───────────────────────────────────────────────┘

Auto-resume in 3 seconds if no action
User can cancel by clicking "Start new"
```

---

### C) Draft Manager (View All Drafts)

**Location:** ClientDashboard → Top menu → "Drafts" (or hamburger menu)

**UI:**

```
┌───────────────────────────────────────────────┐
│ Wersje robocze zamówień                       │
├──────────────────────────────────────────────┤
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ Standard Video Package                  │  │
│ │ 14/20 kroków (70%) ████████░░            │  │
│ │                                         │  │
│ │ 📅 Utworzone: 15 sty, 10:30             │  │
│ │ ⏰ Ostatnia edycja: 15 sty, 12:45       │  │
│ │ 🗓️ Wygasa: za 29 dni                    │  │
│ │                                         │  │
│ │ [Wróć do edycji] [Usuń] [Eksportuj]    │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ┌─────────────────────────────────────────┐  │
│ │ Mini Package                            │  │
│ │ 3/10 kroków (30%) ███░░░░░░░░            │  │
│ │                                         │  │
│ │ 📅 Utworzone: 12 sty, 15:00             │  │
│ │ ⏰ Ostatnia edycja: 12 sty, 15:20       │  │
│ │ 🗓️ Wygasa: za 26 dni                    │  │
│ │                                         │  │
│ │ [Wróć do edycji] [Usuń] [Eksportuj]    │  │
│ └─────────────────────────────────────────┘  │
│                                               │
│ ────────────────────────────────────────────  │
│                                               │
│ Bulk actions:                                 │
│ [Usuń wygasłe] [Usuń wszystkie]              │
│                                               │
└───────────────────────────────────────────────┘
```

**View Modes:**

**Grid View:**
```
┌──────┐ ┌──────┐ ┌─────┐
│ Pkg1 │ │ Pkg2 │ │ Pkg3 │
│ 70%  │ │ 30%  │ │ 90%  │
└──────┘ └──────┘ └──────┘
```

**List View:**
```
📦 Standard Video Package | 70% | 15 sty [Edit] [Delete]
📦 Mini Package          | 30% | 12 sty [Edit] [Delete]
📦 Advanced Package      | 90% | 10 sty [Edit] [Delete]
```

**Table View:**
```
┌────────────────┬──────┬──────────┬─────────────┬─────────┐
│ Package        │ %    │ Created  │ Last edited │ Actions │
├────────────────┼──────┼──────────┼─────────────┼─────────┤
│ Standard Video │ 70%  │ 15 sty   │ 2h ago      │ [E][D]  │
│ Mini Package   │ 30%  │ 12 sty   │ 3d ago      │ [E][D]  │
│ Advanced       │ 90%  │ 10 sty   │ 5d ago      │ [E][D]  │
└────────────────┴──────┴──────────┴─────────────┴─────────┘
```

---

## 4. Implementation Details

### A) localStorage Structure

**Key:**
```
hitro_order_wizard_drafts_{userId}
```

**Value (JSON Array):**
```json
[
  {
    "id": "draft-1737123456789-abc123",
    "userId": "c1",
    "userName": "John Doe",
    "createdAt": "2026-01-15T10:30:00Z",
    "lastSavedAt": "2026-01-15T12:45:00Z",
    "expiresAt": "2026-02-14T10:30:00Z",
    "currentStep": 14,
    "totalSteps": 20,
    "progressPercentage": 70,
    "wizardState": { /* ... */ },
    "preview": { /* ... */ },
    "status": "IN_PROGRESS",
    "version": 1
  },
  // ... more drafts
]
```

**Max Drafts Per User:** 5 (delete oldest when exceeded)

---

### B) Auto-Save Logic (useAutoSave Hook)

```typescript
import { useEffect, useRef, useState } from 'react';

export function useAutoSave(
  wizardState: any,
  currentStep: number,
  totalSteps: number,
  userId: string,
  config: DraftAutoSaveConfig
) {
  const [saveState, setSaveState] = useState<AutoSaveHookState>({
    isSaving: false,
    lastSavedAt: undefined,
    error: undefined,
    currentDraftId: undefined,
    saveIndicator: {
      show: false,
      message: '',
      icon: '',
      color: ''
    }
  });
  
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedStateRef = useRef<string>('');
  
  // Auto-save every 3 seconds (if state changed)
  useEffect(() => {
    if (!config.enabled) return;
    
    const currentStateStr = JSON.stringify(wizardState);
    
    // Check if state changed
    if (currentStateStr === lastSavedStateRef.current) {
      return; // No change, skip save
    }
    
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Schedule save
    saveTimeoutRef.current = setTimeout(async () => {
      await saveDraft();
    }, config.intervalMs);
    
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [wizardState, currentStep]);
  
  // Save function
  const saveDraft = async () => {
    setSaveState(prev => ({
      ...prev,
      isSaving: true,
      saveIndicator: {
        show: true,
        message: 'Saving...',
        icon: 'loader',
        color: 'blue'
      }
    }));
    
    try {
      const draft: OrderWizardDraft = {
        id: saveState.currentDraftId || `draft-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId,
        userName: 'User Name', // Get from context
        createdAt: new Date().toISOString(),
        lastSavedAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // +30 days
        currentStep,
        totalSteps,
        progressPercentage: Math.round((currentStep / totalSteps) * 100),
        wizardState,
        preview: {
          packageName: wizardState.selectedPackageName || 'Order',
          deliveryDate: wizardState.deliveryDate,
          budget: wizardState.budget,
          currency: wizardState.currency || 'PLN',
          stepLabel: getStepLabel(currentStep)
        },
        status: 'IN_PROGRESS',
        version: 1
      };
      
      // Save to localStorage
      const storageKey = `${config.storageKey}_${userId}`;
      const existingDrafts = JSON.parse(localStorage.getItem(storageKey) || '[]');
      
      // Update or add
      const draftIndex = existingDrafts.findIndex((d: OrderWizardDraft) => d.id === draft.id);
      if (draftIndex >= 0) {
        existingDrafts[draftIndex] = draft;
      } else {
        existingDrafts.push(draft);
      }
      
      // Limit to max drafts
      if (existingDrafts.length > config.maxDraftsPerUser) {
        existingDrafts.sort((a: OrderWizardDraft, b: OrderWizardDraft) => 
          new Date(b.lastSavedAt).getTime() - new Date(a.lastSavedAt).getTime()
        );
        existingDrafts.splice(config.maxDraftsPerUser);
      }
      
      localStorage.setItem(storageKey, JSON.stringify(existingDrafts));
      
      // Update state
      lastSavedStateRef.current = JSON.stringify(wizardState);
      
      setSaveState(prev => ({
        ...prev,
        isSaving: false,
        lastSavedAt: new Date().toISOString(),
        currentDraftId: draft.id,
        error: undefined,
        saveIndicator: {
          show: true,
          message: 'Saved',
          icon: 'check',
          color: 'green'
        }
      }));
      
      // Hide indicator after 2s
      setTimeout(() => {
        setSaveState(prev => ({
          ...prev,
          saveIndicator: { ...prev.saveIndicator, show: false }
        }));
      }, 2000);
      
    } catch (error) {
      console.error('Auto-save failed:', error);
      
      setSaveState(prev => ({
        ...prev,
        isSaving: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        saveIndicator: {
          show: true,
          message: 'Save failed',
          icon: 'alert',
          color: 'red'
        }
      }));
    }
  };
  
  // Force save (manual trigger)
  const forceSave = async () => {
    await saveDraft();
  };
  
  // Clear draft
  const clearDraft = async () => {
    if (!saveState.currentDraftId) return;
    
    const storageKey = `${config.storageKey}_${userId}`;
    const existingDrafts = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const filtered = existingDrafts.filter((d: OrderWizardDraft) => d.id !== saveState.currentDraftId);
    localStorage.setItem(storageKey, JSON.stringify(filtered));
    
    setSaveState(prev => ({
      ...prev,
      currentDraftId: undefined,
      lastSavedAt: undefined
    }));
  };
  
  return {
    ...saveState,
    forceSave,
    clearDraft
  };
}
```

---

### C) Exit Warning Hook (useExitWarning)

```typescript
export function useExitWarning(
  currentStep: number,
  totalSteps: number,
  wizardState: any,
  onSave: () => void
) {
  const [showWarning, setShowWarning] = useState(false);
  const [exitReason, setExitReason] = useState<'CLOSE_BUTTON' | 'BACK_BUTTON' | 'REFRESH' | 'NAVIGATION'>('CLOSE_BUTTON');
  
  // Handle close button
  const handleCloseAttempt = () => {
    if (currentStep >= 3) {
      setExitReason('CLOSE_BUTTON');
      setShowWarning(true);
      return false; // Prevent close
    }
    return true; // Allow close
  };
  
  // Handle browser back
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (currentStep >= 3) {
        e.preventDefault();
        setExitReason('BACK_BUTTON');
        setShowWarning(true);
      }
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentStep]);
  
  // Handle refresh/unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentStep >= 3) {
        e.preventDefault();
        e.returnValue = '';
        
        // Auto-save silently
        onSave();
      }
    };
    
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentStep, onSave]);
  
  return {
    showWarning,
    setShowWarning,
    exitReason,
    handleCloseAttempt
  };
}
```

---

## 5. User Flows

### Flow 1: User Starts Order, Exits Early

```
1. User clicks "New Order"
2. Selects package (Step 1)
3. Enters project name (Step 2)
4. Clicks X (close)

→ NO WARNING (too early, < 3 steps)
→ NO SAVE (minimal progress)
→ Clean exit
```

---

### Flow 2: User Progresses, Exits Mid-Way

```
1. User at Step 14/20 (70% done)
2. Clicks X (close)

→ WARNING MODAL appears:
   "⚠️ Nie chcesz stracić postępu? (14/20 kroków)"
   
3. User clicks "Zapisz i wyjdź"

→ Draft saved to localStorage
→ Modal closes
→ User returns to dashboard

4. User sees RECOVERY BANNER:
   "📝 Masz niezakończone zamówienie"
   "Standard Video Package (14/20 kroków)"
   
5. User clicks "Wróć do procesu"

→ Wizard opens at Step 14
→ All fields restored
→ Toast: "✅ Przywrócono postęp z 15 stycznia"
```

---

### Flow 3: User Refreshes Page Accidentally

```
1. User at Step 18/20 (90% done)
2. Presses F5 (refresh) accidentally

→ Browser shows native warning:
   "Leave site? Changes may not be saved."
   
→ BEFORE user decides, auto-save runs silently

3. User clicks "Leave" (refresh happens)

→ Page reloads
→ User sees RECOVERY BANNER immediately

4. User clicks "Wróć do procesu"

→ Wizard opens at Step 18
→ No progress lost ✅
```

---

### Flow 4: Multiple Drafts

```
1. User starts Order A (Step 5), saves and exits
2. User starts Order B (Step 10), saves and exits
3. User starts Order C (Step 3), saves and exits

→ User now has 3 active drafts

4. User loads dashboard

→ RECOVERY BANNER shows:
   "📝 Masz 3 niezakończone zamówienia"
   
5. User clicks "Zobacz wszystkie"

→ DRAFT MANAGER opens:

┌──────────────────────────────────────────┐
│ Standard Video (5/20 - 25%)              │
│ Created: 10 sty | Expires: in 27 days    │
│ [Edit] [Delete]                          │
├──────────────────────────────────────────┤
│ Mini Package (10/10 - 100%) ← Near done!│
│ Created: 12 sty | Expires: in 29 days    │
│ [Edit] [Delete]                          │
├──────────────────────────────────────────┤
│ Advanced (3/25 - 12%)                    │
│ Created: 15 sty | Expires: in 30 days    │
│ [Edit] [Delete]                          │
└──────────────────────────────────────────┘

6. User clicks "Edit" on Mini Package

→ Wizard opens at Step 10 (last step!)
→ User completes and submits

→ Draft automatically deleted (status: COMPLETED)
→ Order created ✅
```

---

## 6. Edge Cases & Solutions

### Edge Case 1: User Opens Multiple Tabs

**Problem:**
```
Tab 1: User at Step 10
Tab 2: User opens wizard again, loads draft → also Step 10
Tab 1: User edits, saves (Step 11)
Tab 2: User edits, saves (Step 10 data) → OVERWRITES Tab 1's changes!
```

**Solution: Conflict Detection**
```
On save, check lastSavedAt:

IF remoteDraft.lastSavedAt > localDraft.lastSavedAt:
  → Show conflict modal:
  
  ┌────────────────────────────────────────────┐
  │ ⚠️ Draft został zmieniony w innej karcie   │
  │                                            │
  │ Wybierz wersję:                            │
  │                                            │
  │ ○ Użyj nowszej wersji (Krok 11)           │
  │   Zapisana: 2 minuty temu                  │
  │                                            │
  │ ○ Użyj mojej wersji (Krok 10)             │
  │   Starsza, ale z moimi zmianami            │
  │                                            │
  │ [Wybierz]                                  │
  └────────────────────────────────────────────┘
```

---

### Edge Case 2: Draft Expires While User Is Editing

**Problem:**
```
User loads draft created 29 days ago
User edits for 2 hours
Draft expires (30 days passed)
User tries to save → ERROR
```

**Solution: Extend Expiry on Edit**
```
On any edit (state change):
  → Extend expiresAt by +30 days from now
  
Result: As long as user is actively editing, draft never expires
```

---

### Edge Case 3: localStorage Full

**Problem:**
```
localStorage quota exceeded (usually 5-10 MB)
Auto-save fails silently
```

**Solution: Cleanup + Fallback**
```
On save error:
1. Check if quota exceeded
2. Delete expired drafts
3. Delete oldest drafts (keep max 3 instead of 5)
4. Retry save
5. If still fails:
   → Show error:
   
   ┌────────────────────────────────────────────┐
   │ ⚠️ Nie można zapisać wersji roboczej       │
   │                                            │
   │ Twoja przeglądarka ma pełną pamięć.       │
   │                                            │
   │ [Eksportuj jako JSON] (download file)      │
   │ [Wyczyść stare wersje robocze]            │
   │ [Kontynuuj bez zapisywania]                │
   └────────────────────────────────────────────┘
```

---

### Edge Case 4: Schema Changes (Version Migration)

**Problem:**
```
Draft saved with version 1 schema
System updates to version 2 (new fields)
User loads old draft → INCOMPATIBLE
```

**Solution: Version Migration**
```typescript
function migrateDraft(draft: OrderWizardDraft): OrderWizardDraft {
  if (draft.version === 1) {
    // Migrate v1 → v2
    return {
      ...draft,
      version: 2,
      wizardState: {
        ...draft.wizardState,
        // Add new fields with defaults
        newFieldV2: 'default_value'
      }
    };
  }
  
  return draft;
}

// On load:
const rawDraft = loadDraft(draftId);
const migratedDraft = migrateDraft(rawDraft);
```

---

## 7. Analytics & Monitoring

### Events to Track:

```typescript
// Draft lifecycle
'draft_created'
'draft_saved'
'draft_resumed'
'draft_completed'      // Converted to order
'draft_abandoned'      // User deleted manually
'draft_expired'        // Auto-expired after 30 days

// Exit behavior
'exit_warning_shown'
'exit_warning_saved'
'exit_warning_ignored'
'exit_warning_continued'

// Recovery
'recovery_banner_shown'
'recovery_banner_resumed'
'recovery_banner_deleted'
'recovery_banner_dismissed'
```

### Key Metrics:

```
1. Draft Completion Rate
   = drafts_completed / drafts_created
   Target: > 60%

2. Average Time to Complete (from draft creation)
   Target: < 24 hours

3. Recovery Rate
   = drafts_resumed / recovery_banner_shown
   Target: > 40%

4. Save Success Rate
   = saves_succeeded / saves_attempted
   Target: > 99%

5. Exit Warning Effectiveness
   = exit_warning_saved / exit_warning_shown
   Target: > 70%
```

---

## 8. Booking Timer Auto-Extension System

### Problem Statement

**Scenario:**
```
User starts Order Wizard → selects talents (bookings created)
  ↓
User exits wizard (clicks X or closes tab)
  ↓
Bookings are put on "short hold" (10 minutes)
  ↓
If user doesn't return within 10 minutes → Bookings expire
  ↓
User loses talent selections ❌
```

**Why Short Hold?**
- Talents are limited resources
- We can't hold them indefinitely
- But we want to give user flexibility to return

**User Need:**
> "I need to check something with my team / look at budget / take a break, but I want to keep my selected talents. 10 minutes is too short!"

---

### Solution: Smart Auto-Extension System

#### Philosophy: "Be helpful, but fair to talents"

**Rules:**
1. **Initial hold:** 10 minutes (short, fair to talents)
2. **User can extend:** +30 minutes (2 times max)
3. **System detects activity:** Auto-prompts in last minute
4. **Max extensions:** 2 times = +60 minutes total
5. **Final limit:** 10 + 60 = 70 minutes max hold

**Why 2 extensions?**
- Enough time for user to coordinate with team
- Not so long that we block talents for hours
- Clear limit prevents abuse

---

### IMPORTANT: Timer Inheritance Logic

**Scenario: Main timer in Order Wizard has < 10 minutes**

```
User in Order Wizard: 3m 46s remaining (main timer)
  ↓
User exits wizard (clicks X)
  ↓
❌ OLD BEHAVIOR: Draft gets 10 minutes (WRONG - longer than main!)
✅ NEW BEHAVIOR: Draft inherits 3m 46s (CORRECT - matches main timer)
```

**Scenario: Main timer in Order Wizard has > 10 minutes**

```
User in Order Wizard: 29m 15s remaining (main timer)
  ↓
User exits wizard (clicks X)
  ↓
❌ WRONG: Draft gets 29m 15s (too generous - no penalty!)
✅ CORRECT: Draft gets 10m (shortened - penalty for exiting)
```

**Key Principle:**

> **Use `min(mainTimer, 10 minutes)` — whichever is SHORTER**

**Why?**
1. If main timer > 10 min → Shorten to 10 min (penalty for leaving process)
2. If main timer < 10 min → Keep it (don't extend beyond main timer)

**Implementation:**

```typescript
// In useAutoSave.ts when creating draft:
bookingsExpiresAt: orderData?.bookingsExpiresAt 
  ? (() => {
      const mainExpiresAt = new Date(orderData.bookingsExpiresAt);
      const tenMinutesFromNow = new Date(now.getTime() + 10 * 60 * 1000);
      
      // Use whichever is SHORTER (min of the two)
      const draftExpiresAt = mainExpiresAt < tenMinutesFromNow 
        ? mainExpiresAt   // Main timer is shorter → use it
        : tenMinutesFromNow;  // Main timer is longer → cap at 10 min
      
      return draftExpiresAt.toISOString();
    })()
  : undefined
```

**Examples:**

| Main Timer | Draft Timer | Explanation |
|------------|-------------|-------------|
| 29m 15s    | **10m 0s**  | Shortened (penalty) ✅ |
| 15m 30s    | **10m 0s**  | Shortened (penalty) ✅ |
| 10m 0s     | **10m 0s**  | Same (at threshold) ✅ |
| 8m 23s     | **8m 23s**  | Inherited (shorter) ✅ |
| 3m 46s     | **3m 46s**  | Inherited (shorter) ✅ |
| 0m 30s     | **0m 30s**  | Inherited (almost expired) ✅ |

**Flow Diagram:**
```
OrderWizard (Bookings created)
  ↓ bookingsExpiresAt = now + 30min (e.g., "14:40:00")
  ↓
User exits wizard at "14:10:00"
  ↓
useAutoSave calculates:
  mainExpiresAt = "14:40:00" (30 min remaining)
  tenMinutesFromNow = "14:20:00" (10 min from now)
  ↓
  MIN("14:40:00", "14:20:00") = "14:20:00" ✅
  ↓
draft.bookingsExpiresAt = "14:20:00" (10 minutes)
  ↓
useDraftRecovery() loads draft
  ↓
DraftRecoveryBanner shows: "10m 0s" ✅
```

**Alternative scenario:**
```
OrderWizard (Bookings created)
  ↓ bookingsExpiresAt = now + 30min (e.g., "14:40:00")
  ↓
User stays in wizard for 26 minutes (timer now: 4m 0s)
  ↓
User exits wizard at "14:36:00"
  ↓
useAutoSave calculates:
  mainExpiresAt = "14:40:00" (4 min remaining)
  tenMinutesFromNow = "14:46:00" (10 min from now)
  ↓
  MIN("14:40:00", "14:46:00") = "14:40:00" ✅
  ↓
draft.bookingsExpiresAt = "14:40:00" (4 minutes - inherited!)
  ↓
useDraftRecovery() loads draft
  ↓
DraftRecoveryBanner shows: "4m 0s" ✅
```

---

#### A) Data Structure

**New Fields in `OrderWizardDraft`:**

```typescript
export interface OrderWizardDraft {
  // ... existing fields
  
  bookingsExpiresAt?: string;        // ISO timestamp when bookings expire
  bookingExtensionsUsed?: number;    // How many extensions used (0-2)
}
```

**Example:**
```typescript
{
  id: "draft-abc123",
  bookingsExpiresAt: "2025-12-29T14:40:00Z",  // Expires in 8 minutes
  bookingExtensionsUsed: 1,                    // User extended once (1 left)
  // ... rest of draft data
}
```

---

#### B) Timer Display (Apple-Style Minimalist)

**Location:** Inside `DraftRecoveryBanner` component

**Design:**

```
┌───────────────────────────────────────────────────────────┐
│  ⏰ 8m 23s  🔴 LIVE                                       │
│  🛡️ Skrócony czas (10 min) – wyszedłeś z procesu.       │
│     Wróć by przedłużyć do 30 min.                        │
│     💡 Możesz przedłużyć 2 razy (x30 min).               │
└───────────────────────────────────────────────────────────┘

Colors:
- Background: Light orange (bg-orange-50/30)
- Border: Orange (border-orange-200/40)
- Timer text: Orange-red (text-orange-700)
- Pulsing dot: Red (bg-red-500, animate-pulse)
```

**States:**

**1. Normal (> 5 minutes remaining):**
```
🟠 8m 23s  LIVE
Background: Light orange
Message: Calm, informative
```

**2. Urgent (< 5 minutes remaining):**
```
🔴 3m 45s  URGENT
Background: Light red
Message: More prominent
Timer: Larger, red color
```

**3. Expired (0 minutes):**
```
❌ 0m 0s
Background: Gray
Message: "Bookings wygasły – wróć do procesu by zabookować ponownie"
```

---

#### C) Auto-Extension Modal (Last Minute Prompt)

**Trigger:**
```
When timer reaches < 60 seconds (between 50-60s)
  AND
User hasn't used all extensions (extensionsUsed < 2)
  AND
User is NOT currently in wizard (on dashboard)
```

**Modal Design:**

```
┌─────────────────────────────────────────────────────────────┐
│  🕐  Została 1 minuta!                                      │
│  Czy wciąż jesteś w procesie zamawiania?                    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  💡 System wykrył, że wciąż jesteś poza procesem           │
│     zamawiania. Jeśli potrzebujesz więcej czasu,           │
│     możesz przedłużyć timer o kolejne 30 minut.            │
│                                                             │
│  ⚠️  Możesz przedłużyć maksymalnie 2 razy.                 │
│      Użyłeś już: [1/2]                                     │
│                                                             │
│  ─────────────────────────────────────────────────────────  │
│                                                             │
│  [⏰ Tak, przedłuż o 30 min (1 pozostało)] (Primary)       │
│  [Nie, zamknij] (Secondary)                                │
│                                                             │
│  ⏱️ Jeśli nie przedłużysz, bookings wygasną za 48s         │
│                                                             │
└─────────────────────────────────────────────────────────────┘

Colors:
- Header: Gradient orange → red (urgent feeling)
- Info box: Light blue (bg-blue-50)
- Warning box: Light yellow (bg-yellow-50)
- Primary button: Orange-red gradient
- Timer countdown: Monospace font, live updating
```

---

#### D) Extension Logic (Flow)

**Step 1: User Exits Wizard**
```typescript
// When user exits wizard (closes modal)
const now = new Date();
const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // +10 minutes

draft.bookingsExpiresAt = expiresAt.toISOString();
draft.bookingExtensionsUsed = 0;

saveDraft(draft);
```

**Step 2: Timer Countdown (Live Updates)**
```typescript
// In DraftRecoveryBanner, update every second
useEffect(() => {
  if (!draft.bookingsExpiresAt) return;
  
  const updateTimer = () => {
    const now = new Date();
    const expiresAt = new Date(draft.bookingsExpiresAt);
    const remainingMs = expiresAt.getTime() - now.getTime();
    
    if (remainingMs > 0) {
      const minutes = Math.floor(remainingMs / (1000 * 60));
      const seconds = Math.floor((remainingMs % (1000 * 60)) / 1000);
      setBookingTime(`${minutes}m ${seconds}s`);
      
      // Show modal at 1 minute (between 50-60s)
      if (remainingMs < 60000 && remainingMs > 50000 && !modalShown) {
        setShowExtensionModal(true);
        setModalShown(true);
      }
    } else {
      setBookingTime('0m 0s');
    }
  };
  
  updateTimer();
  const interval = setInterval(updateTimer, 1000);
  
  return () => clearInterval(interval);
}, [draft.bookingsExpiresAt]);
```

**Step 3: User Clicks "Extend"**
```typescript
const handleExtendTimer = () => {
  const extensionsUsed = draft.bookingExtensionsUsed || 0;
  
  // Check limit
  if (extensionsUsed >= 2) {
    toast.error('❌ Osiągnięto maksymalną liczbę przedłużeń (2)');
    return false;
  }
  
  // ✅ FIX: Extend from CURRENT expiration (not from now!)
  // This preserves remaining time + adds 30 min
  const now = new Date();
  const currentExpiresAt = draft.bookingsExpiresAt 
    ? new Date(draft.bookingsExpiresAt) 
    : now;
  
  // If already expired, start from now; otherwise extend from current
  const baseTime = currentExpiresAt.getTime() > now.getTime()
    ? currentExpiresAt.getTime()
    : now.getTime();
    
  const newExpiresAt = new Date(baseTime + 30 * 60 * 1000);
  
  console.log('🔄 Extending booking timer:', {
    currentExpiresAt: draft.bookingsExpiresAt,
    newExpiresAt: newExpiresAt.toISOString(),
    extensionsUsed: extensionsUsed + 1
  });
  
  draft.bookingsExpiresAt = newExpiresAt.toISOString();
  draft.bookingExtensionsUsed = extensionsUsed + 1;
  
  saveDraft(draft);
  
  // ✅ IMPORTANT: Reload drafts to update UI immediately
  loadDrafts();
  
  // Reset warning refs
  warningShownRef.current = false;
  extensionModalShownRef.current = false;
  
  // Success feedback
  toast.success(`✅ Timer przedłużony o 30 minut!`, {
    description: `Możesz przedłużyć jeszcze ${2 - (extensionsUsed + 1)} ${
      2 - (extensionsUsed + 1) === 1 ? 'raz' : 'razy'
    }.`
  });
  
  return true;
};

// ✅ RESET REFS: When bookingsExpiresAt changes, reset warning refs
// This allows warnings/modals to trigger again for the new extended timer
useEffect(() => {
  if (draft.bookingsExpiresAt) {
    warningShownRef.current = false;
    extensionModalShownRef.current = false;
  }
}, [draft.bookingsExpiresAt]);
```

**Step 4: User Doesn't Extend (Timer Expires)**
```typescript
// When timer hits 0
if (remainingMs <= 0) {
  // Show expired state
  setBookingTime('0m 0s');
  
  // Update UI to show "Bookings expired" message
  // User must return to wizard to re-book talents
}
```

---

#### E) User Flows

**Flow 1: User Extends Once, Returns Before Expiry ✅**

```
1. User selects talents in wizard
2. User exits wizard
   → Timer starts: 10 minutes

3. User sees banner with timer: "8m 23s 🔴 LIVE"
4. User does other work (checking budget, emails, etc.)

5. Timer reaches 50 seconds
   → Modal appears: "Została 1 minuta! Przedłużyć?"

6. User clicks "Tak, przedłuż o 30 min (1 pozostało)"
   → Timer resets to 30 minutes
   → Toast: "✅ Timer przedłużony o 30 minut!"
   → Modal closes

7. User continues work, returns after 15 minutes
8. User clicks "Wróć do procesu"
   → Timer cancels (user back in wizard)
   → Timer extends to 30 minutes (full hold while in wizard)
   → All bookings preserved ✅
```

---

**Flow 2: User Extends Twice (Max), Then Expires ⚠️**

```
1. User selects talents, exits wizard
   → Timer: 10 minutes

2. At 50s remaining:
   → Modal: "Przedłużyć? (Użyłeś 0/2)"
   → User clicks "Tak"
   → Timer: 30 minutes (extension 1/2)

3. User continues work for 29 minutes

4. At 50s remaining again:
   → Modal: "Przedłużyć? (Użyłeś 1/2)"
   → User clicks "Tak"
   → Timer: 30 minutes (extension 2/2)

5. User continues work for another 30 minutes
   → Timer expires (0m 0s)
   → Banner shows: "❌ Bookings wygasły"
   → NO MORE EXTENSIONS (2/2 used)

6. User clicks "Wróć do procesu"
   → Wizard opens, but talents are UNSELECTED
   → User must re-select talents
   → Toast: "⚠️ Bookings wygasły. Wybierz talenty ponownie."
```

---

**Flow 3: User Ignores Modal, Timer Expires ❌**

```
1. User exits wizard
   → Timer: 10 minutes

2. At 50s remaining:
   → Modal appears: "Przedłużyć?"
   → User clicks "Nie, zamknij" OR ignores modal

3. Timer continues counting down
   → 30s... 20s... 10s... 0s

4. Timer expires
   → Banner shows: "❌ Bookings wygasły"
   → Bookings released (talents available for other users)

5. User returns after 15 minutes
6. User clicks "Wróć do procesu"
   → Wizard opens, talents UNSELECTED
   → User must re-book
```

---

**Flow 4: User Returns to Wizard Before Modal Appears ✅**

```
1. User exits wizard
   → Timer: 10 minutes

2. User works for 5 minutes (timer shows "5m 12s")

3. User clicks "Wróć do procesu" BEFORE modal appears
   → Wizard opens
   → Timer automatically extends to 30 minutes (full hold)
   → Modal NEVER appears (not needed - user is back)
   → All bookings preserved ✅
   → extensionsUsed: 0 (didn't use any)
```

---

#### F) Edge Cases

**Edge Case 1: User Has Multiple Drafts with Different Timers**

**Solution:**
- Each draft has independent `bookingsExpiresAt`
- Each draft tracks own `bookingExtensionsUsed`
- Banner shows timer for MOST RECENT draft (highest priority)

```
Draft A: 8m 23s remaining (0 extensions used)
Draft B: 25m 10s remaining (1 extension used)
Draft C: No bookings (no timer)

→ Banner shows: Draft A timer (most urgent)
```

---

**Edge Case 2: User Opens Wizard in Multiple Tabs**

**Problem:**
```
Tab 1: User exits wizard → Timer starts (10 min)
Tab 2: User opens same draft → Sees timer
Tab 1: User extends timer (+30 min)
Tab 2: Timer NOT updated (still shows old time)
```

**Solution: localStorage Sync**
```typescript
// Listen for storage changes from other tabs
useEffect(() => {
  const handleStorageChange = (e: StorageEvent) => {
    if (e.key === `hitro_order_wizard_drafts_${userId}`) {
      // Reload drafts from localStorage
      reloadDrafts();
    }
  };
  
  window.addEventListener('storage', handleStorageChange);
  return () => window.removeEventListener('storage', handleStorageChange);
}, [userId]);
```

---

**Edge Case 3: System Time Changes (User Travels / Daylight Saving)**

**Problem:**
```
User exits at 14:00 → Timer set to expire at 14:10
User's system clock jumps to 15:00 (travel to different timezone)
Timer calculates: 15:00 - 14:10 = EXPIRED (but should be 9 min remaining)
```

**Solution: Use Relative Time**
```typescript
// Instead of absolute timestamp, store both:
{
  bookingsExpiresAt: "2025-12-29T14:10:00Z",  // Absolute (for display)
  bookingDurationMs: 600000,                   // Relative (10 min in ms)
  bookingStartedAt: "2025-12-29T14:00:00Z"   // When timer started
}

// On load, check which is more accurate:
const absoluteRemaining = expiresAt - now;
const relativeRemaining = durationMs - (now - startedAt);

// Use the one that makes more sense (usually absolute)
// If they differ by > 5 minutes, show warning
if (Math.abs(absoluteRemaining - relativeRemaining) > 5 * 60 * 1000) {
  console.warn('Time discrepancy detected, using absolute time');
}
```

---

**Edge Case 4: User Refreshes Page While Modal Is Open**

**Problem:**
```
Modal appears: "Przedłużyć timer?"
User refreshes page (F5)
Modal disappears
Timer expires while user didn't see modal again
```

**Solution: Re-show Modal After Refresh**
```typescript
// On component mount, check if should show modal
useEffect(() => {
  if (!draft.bookingsExpiresAt) return;
  
  const now = new Date();
  const expiresAt = new Date(draft.bookingsExpiresAt);
  const remainingMs = expiresAt.getTime() - now.getTime();
  
  // If less than 60s and can still extend, show modal immediately
  if (remainingMs < 60000 && remainingMs > 0 && (draft.bookingExtensionsUsed || 0) < 2) {
    setShowExtensionModal(true);
  }
}, [draft]);
```

---

### G) UI Components

**1. Timer Badge (in Banner)**
```tsx
<div className="bg-orange-50/30 border border-orange-200/40 rounded-xl px-4 py-2.5">
  <div className="flex items-center justify-between">
    {/* Left: Timer with icon */}
    <div className="flex items-center gap-2.5">
      <div className="w-7 h-7 rounded-full bg-orange-100">
        <Clock className="w-3.5 h-3.5 text-orange-600" />
      </div>
      <span className="text-lg tabular-nums text-orange-700">
        {bookingTime}
      </span>
      <div className="flex items-center gap-1">
        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
        <span className="text-[9px] uppercase tracking-wide text-gray-400">
          LIVE
        </span>
      </div>
    </div>
    
    {/* Right: Message */}
    <div className="flex items-center gap-2">
      <Shield className="w-3.5 h-3.5 text-orange-500 opacity-60" />
      <p className="text-[11px] text-gray-600">
        Skrócony czas (10 min) – wyszedłeś z procesu. Wróć by przedłużyć do 30 min.
        <span className="block mt-0.5 text-blue-600">
          💡 Możesz przedłużyć {2 - extensionsUsed} {2 - extensionsUsed === 1 ? 'raz' : 'razy'} (x30 min).
        </span>
      </p>
    </div>
  </div>
</div>
```

**2. Extension Modal**
```tsx
<Modal>
  {/* Header: Gradient orange → red */}
  <div className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
    <div className="flex items-center gap-3">
      <Clock className="w-8 h-8" />
      <h3 className="text-2xl">Została 1 minuta!</h3>
    </div>
    <p className="text-white/90 text-sm mt-2">
      Czy wciąż jesteś w procesie zamawiania?
    </p>
  </div>
  
  {/* Content */}
  <div className="p-6 space-y-4">
    {/* Info box */}
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <p className="text-sm text-gray-700">
        System wykrył, że wciąż jesteś poza procesem zamawiania. 
        Jeśli potrzebujesz więcej czasu, możesz przedłużyć timer o kolejne <strong>30 minut</strong>.
      </p>
    </div>
    
    {/* Warning box */}
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <p className="text-sm text-gray-700">
        <strong>Możesz przedłużyć maksymalnie 2 razy.</strong><br />
        Użyłeś już: <span className="font-mono bg-yellow-100 px-2 py-0.5 rounded">{extensionsUsed}/2</span>
      </p>
    </div>
    
    {/* Actions */}
    <div className="flex flex-col gap-3">
      <button className="bg-gradient-to-r from-orange-600 to-red-600 text-white px-6 py-3 rounded-lg">
        ⏰ Tak, przedłuż o 30 min ({2 - extensionsUsed} pozostało)
      </button>
      <button className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg">
        Nie, zamknij
      </button>
    </div>
    
    {/* Countdown */}
    <p className="text-xs text-gray-500 text-center">
      Jeśli nie przedłużysz, bookings wygasną za <span className="font-mono">{bookingTime}</span>
    </p>
  </div>
</Modal>
```

---

### H) Toast Notifications

**Extension Success:**
```typescript
toast.success('✅ Timer przedłużony o 30 minut!', {
  description: `Możesz przedłużyć jeszcze ${2 - (extensionsUsed + 1)} ${
    2 - (extensionsUsed + 1) === 1 ? 'raz' : 'razy'
  }.`
});
```

**Extension Limit Reached:**
```typescript
toast.error('❌ Nie udało się przedłużyć timera', {
  description: 'Osiągnięto maksymalną liczbę przedłużeń (2).'
});
```

**3 Minute Warning:**
```typescript
toast.warning('⚠️ Zostało tylko 3 minuty!', {
  description: 'Twoje bookings wygasną za 3 minuty - wróć do procesu!',
  duration: 8000
});
```

**Bookings Expired:**
```typescript
toast.error('❌ Bookings wygasły', {
  description: 'Wróć do procesu by zabookować talenty ponownie.',
  duration: 10000
});
```

---

### I) Analytics Events

**Track for Optimization:**

```typescript
// Extension events
'booking_timer_started'           // User exits wizard with bookings
'booking_timer_extended'          // User extends timer
'booking_timer_extension_limit'   // User hits 2/2 limit
'booking_timer_expired'           // Timer reaches 0
'booking_timer_cancelled'         // User returns to wizard (timer stops)

// Modal events
'extension_modal_shown'           // Modal appeared
'extension_modal_accepted'        // User clicked "Extend"
'extension_modal_declined'        // User clicked "No"
'extension_modal_ignored'         // User didn't interact (expired)

// User behavior
'user_returned_before_expiry'     // User came back in time
'user_returned_after_expiry'      // User came back too late
'user_extended_1x'                // Used 1 extension
'user_extended_2x'                // Used both extensions
```

**Key Metrics:**
```
1. Average Extensions Per User
   = total_extensions / users_with_timer
   Target: 0.5-1.0 (most users extend once)

2. Timer Expiry Rate
   = timers_expired / timers_started
   Target: < 20% (most users return in time or extend)

3. Modal Acceptance Rate
   = modal_accepted / modal_shown
   Target: > 60% (users want more time)

4. Return Before Expiry Rate
   = returned_before_expiry / timers_started
   Target: > 70% (effective system)
```

---

### J) Future Enhancements

1. **Predictive Extension** — AI predicts if user will need extension based on past behavior
2. **Contextual Messages** — "Your client just replied - want more time to check?"
3. **Flexible Limits** — Premium users get 3 extensions instead of 2
4. **Smart Reminders** — SMS/Email: "Your booking expires in 5 minutes"
5. **Grace Period** — 30-second grace after expiry (soft deadline)
6. **Extension History** — Show user how often they extend (self-awareness)

---

*Smart Extensions — Daj sobie czas, ale bądź fair wobec talentów.* ⏰💼✨

---

## 9. Consultant CTA Banner

### Purpose

**Philosophy:** "Always give users an escape hatch"

Users may feel overwhelmed at any step in the Order Wizard. Instead of abandoning, they should have a visible, always-accessible option to talk to a producer.

**Position:** Always visible below the session timer on every step of Order Wizard

**Design:** Minimalist, non-intrusive, dismissible banner with CTA

---

### A) Banner Design

```
┌──────────────────────────────────────────────────────────┐
│ 💬 Wolisz pomoc producenta? Umów szybką rozmowę —       │
│    pomożemy ustawić projekt.    [Umów rozmowę]    [X]   │
└──────────────────────────────────────────────────���───────┘

Colors:
- Background: Light blue (bg-blue-50/50)
- Border: Blue (border-blue-200/60)
- Icon: Blue (MessageCircle, 14px)
- Text: Gray-700 (11.5px)
- CTA Button: Blue-600, hover:blue-700 (11px text)
- Close: Gray-400, hover:gray-600 (X icon)
```

**States:**

**1. Visible (Default):**
```
User sees banner on every step
Can click "Umów rozmowę" → Opens ScheduleCallModal
Can click X → Dismisses banner permanently
```

**2. Dismissed (Per Session):**
```
localStorage: hitro_consultant_cta_dismissed_{userId}_{draftId} = "true"
Banner is hidden for this specific order session
When user starts NEW order → Banner appears again ✅
```

**Why Per-Session Dismissal?**
- User may dismiss banner for ONE order (e.g., they know what they're doing)
- But for NEXT order → They might need help again
- Reappearing banner = non-annoying reminder without being permanent

---

### B) User Flows

**Flow 1: User Clicks "Umów rozmowę"**

```
1. User at any step in Order Wizard
2. User sees banner: "Wolisz pomoc producenta?"
3. User clicks "Umów rozmowę"
   → ScheduleCallModal opens (same as on Summary step)
   
4. User schedules call
   → Modal closes
   → Banner REMAINS visible (user might want to schedule another call later)
```

**Flow 2: User Dismisses Banner**

```
1. User at any step in Order Wizard
2. User sees banner
3. User clicks X (close button)
   → Banner disappears
   → localStorage: hitro_consultant_cta_dismissed_c1 = "true"
   
4. User navigates to other steps
   → Banner stays hidden
   
5. User returns later (new session)
   → Banner STILL hidden (dismissed permanently)
```

**Flow 3: User Ignores Banner**

```
1. User sees banner on every step
2. User ignores it (doesn't click anything)
   → Banner continues to show (non-intrusive reminder)
   → No nagging or auto-prompts
```

---

### C) Implementation

**Component:** `/components/order-wizard/ConsultantCTABanner.tsx`

**Key Features:**
- Reads dismissed state from localStorage on mount
- Saves dismissed state to localStorage on X click
- Calls `onScheduleCall` prop (same as Summary step)
- Fully responsive (mobile-friendly)
- Bilingual (PL/EN)

**Usage in OrderWizardV3:**
```tsx
<ConsultantCTABanner 
  onScheduleCall={handleScheduleCall}
  userId={user.id}
/>
```

**localStorage Key:**
```
hitro_consultant_cta_dismissed_{userId}_{draftId}
```

**Value:**
```
"true" = dismissed
null/undefined = visible
```

---

### D) Why This Works

**Benefits:**

1. **Reduce Abandonment** — Users have clear path to help instead of giving up
2. **Build Trust** — Shows we care, we're here to help (concierge service)
3. **Increase Conversions** — Scheduled calls often convert to orders
4. **Non-Intrusive** — User can dismiss if they don't need it
5. **Always Accessible** — Visible on every step (no hunting for help)

**Psychology:**

> "I'm stuck / confused / overwhelmed"  
> → Sees banner  
> → "Oh, I can just talk to someone"  
> → Relief, confidence  
> → Continues ordering OR schedules call  
> → Either way: user doesn't abandon ✅

---

### E) Analytics Events

**Track:**

```typescript
'consultant_cta_shown'        // Banner appeared
'consultant_cta_clicked'      // User clicked "Umów rozmowę"
'consultant_cta_dismissed'    // User clicked X
'consultant_cta_ignored'      // User saw but didn't interact
```

**Key Metrics:**

```
1. Click-Through Rate
   = cta_clicked / cta_shown
   Target: > 5% (some users will use it)

2. Dismissal Rate
   = cta_dismissed / cta_shown
   Target: < 30% (most users keep it visible)

3. Call Conversion Rate
   = calls_scheduled_from_cta / cta_clicked
   Target: > 40% (effective CTA)
```

---

### F) A/B Testing Ideas

**Variants to Test:**

1. **Message Variants:**
   - "Wolisz pomoc producenta?" (current)
   - "Potrzebujesz pomocy? Pogadajmy!"
   - "Nie wiesz co wybrać? Umów call!"

2. **CTA Button Text:**
   - "Umów rozmowę" (current)
   - "Porozmawiaj z nami"
   - "Zaplanuj call"

3. **Icon Variants:**
   - 💬 MessageCircle (current)
   - 📞 Phone
   - 🎯 Target
   - 🤝 Handshake

4. **Color Variants:**
   - Blue (current - calm, helpful)
   - Green (inviting, positive)
   - Orange (energetic, attention)

---

*Consultant CTA Banner — Zawsze pomagamy, nigdy nie naciskamy.* 💬✨🤝

---

## 10. Future Enhancements

1. **Cloud Sync** — Sync drafts across devices (backend API)