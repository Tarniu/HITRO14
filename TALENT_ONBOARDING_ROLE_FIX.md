# Fix: Usunięcie duplikatu wyboru roli z kroku 4

## Problem
Krok 2 (RoleSelectionStepEnhanced) i Krok 4 (SkillsExperienceStep) oba pytają o rolę użytkownika. To duplikat powodujący chaos.

## Rozwiązanie
Rola jest wybierana **tylko w kroku 2** - to jest single source of truth.
Krok 4 zawiera **tylko**: narzędzia, specjalizacje, doświadczenie - bez roli.

---

## Zmiany do wykonania

### 1. `src/components/onboarding/steps/SkillsExperienceStep.tsx`

**DO USUNIĘCIA:**
- Katalog `ALL_ROLES` (linijka ~17-39) - cały blok
- Katalog `EXPERIENCE_LEVELS` (linijka ~41-46) - cały blok  
- State `selectedRolesWithLevels` (linijka ~88)
- State `showMoreRoles` (linijka ~89)
- State `roleSearchQuery` (linijka ~90)
- State `showRoleRecommendations` (linijka ~107)
- useEffect ładujący `data.rolesWithLevels` (linijki ~115-117)
- Funkcja `handleRoleToggle()` (linijki ~177-197)
- Funkcja `handleLevelSelect()` (linijki ~201-207)
- Sekcja walidacji sprawdzająca role:
  ```typescript
  // Minimum 1 role
  if (selectedRolesWithLevels.length === 0) return false;
  // Maximum 3 roles
  if (selectedRolesWithLevels.length > 3) return false;
  // Each role must have level
  const allRolesHaveLevel = selectedRolesWithLevels.every(r => r.level !== '');
  if (!allRolesHaveLevel) return false;
  ```
- Cały UI blok "SECTION A: ROLES AND LEVELS" (~350-650 linijek)
- Sticky summary bar liczący role
- Filtered roles logic (~290-300)

**DO ZACHOWANIA:**
- Katalog `ALL_TOOLS`
- Katalog `ALL_SPECIALTIES`
- State `selectedTools`, `hardwareNotes`
- State `selectedSpecialties`, `skillProofLink`, `skillProofNote`
- Funkcje `handleToolToggle()`, `handleHardwareNotesChange()`
- Funkcje `handleSpecialtyToggle()`, `handleSkillProofUpdate()`
- UI: SECTION B (Tools), SECTION C (Specialties)
- Walidacja soft rules (tools, specialties - opcjonalne)

**NOWA WALIDACJA:**
```typescript
const hardRulesPass = () => {
  // Brak hard rules - wszystkie pola opcjonalne
  // Możemy wymagać tylko minimum 1 tool lub 1 specialty
  return true; // Lub: selectedTools.length > 0
};

const softRulesPass = () => {
  const hasTools = selectedTools.length > 0;
  const hasSpecialties = selectedSpecialties.length > 0;
  return { hasTools, hasSpecialties };
};
```

**OPCJONALNIE - READ-ONLY DISPLAY ROLI:**
Jeśli chcesz pokazać użytkownikowi wybraną rolę z kroku 2 (bez edycji):
```typescript
{/* Header - Selected Role from Step 2 (read-only) */}
{data.selectedRoles && data.selectedRoles.length > 0 && (
  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
    <p className="text-xs font-medium text-gray-700 mb-1">
      {language === 'pl' ? 'Twoja rola (z kroku 2):' : 'Your role (from step 2):'}
    </p>
    <div className="flex flex-wrap gap-2">
      {data.selectedRoles.map(roleId => (
        <span key={roleId} className="px-2 py-1 bg-blue-600 text-white text-sm rounded-full">
          {/* Wyświetl label roli na podstawie roleId */}
          {roleId}
        </span>
      ))}
    </div>
  </div>
)}
```

---

### 2. `src/components/onboarding/TalentOnboardingWizard.tsx`

**DO USUNIĘCIA z `OnboardingData` interface:**
```typescript
// Step 4: Skills, Roles & Services Catalog (NEW ENHANCED VERSION)
rolesWithLevels?: Array<{ roleId: string; level: string }>; // NEW: Roles with levels (max 3)
```

**DO ZACHOWANIA:**
```typescript
// Step 2: Role Selection (Enhanced)
selectedRole?: string; // Legacy - keep for compatibility
selectedRoles?: string[]; // NEW: Multiple roles (max 3)
applyingForPM?: boolean; // NEW: PM application flag
```

---

### 3. `src/services/supabase/talentProfileService.ts`

**SPRAWDŹ:**
- Funkcja `saveTalentOnboarding()` - nie powinna zapisywać `rolesWithLevels` do Supabase
- Powinna zapisywać tylko `selectedRoles` z kroku 2 do pola `roles_with_levels` w tabeli `talent_profiles`

**Przykład mapowania (powinno być):**
```typescript
// Map selectedRoles from step 2 to talent_profiles format
const profileData = {
  roles_with_levels: (data.selectedRoles || []).map(roleId => ({
    roleId,
    level: 'mid' // Domyślny poziom, albo prompt w kroku 2 o poziom
  })),
  selected_tools: data.selectedTools || [],
  selected_specialties: data.selectedSpecialties || [],
  skill_proof_link: data.skillProofLink,
  skill_proof_note: data.skillProofNote,
  // ...
};
```

**JEŚLI krok 2 nie zbiera poziomów (level):**
- Trzeba dodać poziom do kroku 2, albo
- Zapisywać domyślny poziom "mid", albo
- Usunąć pole `level` z tabeli `talent_profiles.roles_with_levels`

---

## Podsumowanie zmian

| Plik | Co zmienić | Dlaczego |
|------|------------|----------|
| `SkillsExperienceStep.tsx` | Usunąć wszystkie elementy UI i logikę wyboru roli | Krok 4 nie może pytać o rolę - to duplikat z kroku 2 |
| `TalentOnboardingWizard.tsx` | Usunąć typ `rolesWithLevels` z `OnboardingData` | To pole nie jest już używane |
| `talentProfileService.ts` | Mapować `selectedRoles` z kroku 2 (nie `rolesWithLevels` z kroku 4) | Źródło prawdy to krok 2 |

---

## Walidacja po zmianach

1. **Krok 2 działa:**
   - Użytkownik wybiera 1-3 role
   - (Opcjonalnie) Użytkownik wybiera poziom dla każdej roli
   
2. **Krok 4 działa:**
   - Użytkownik widzi (opcjonalnie) wybrane role jako read-only info
   - Użytkownik wybiera narzędzia (tools)
   - Użytkownik wybiera specjalizacje (specialties)
   - Użytkownik dodaje (opcjonalnie) skill proof
   - Walidacja nie wymaga roli (tylko soft rules dla tools/specialties)

3. **Zapis do Supabase:**
   - Do tabeli `talent_profiles` zapisuje się `roles_with_levels` **z kroku 2** (nie z kroku 4)
   - Zapisuje się `selected_tools`, `selected_specialties`, `skill_proof_link` z kroku 4

4. **Build i lint przechodzą:**
   ```bash
   npm run lint
   npm run build
   ```

---

## Co dalej?

Po wykonaniu zmian:
1. Przetestuj cały flow onboardingu
2. Sprawdź czy rola zapisuje się poprawnie do Supabase
3. Sprawdź czy krok 4 nie blokuje przejścia (walidacja nie wymaga roli)
4. Sprawdź czy dane z kroku 4 (tools, specialties) zapisują się poprawnie

