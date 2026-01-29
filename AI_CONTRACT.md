# AI CONTRACT — HITRO (Figma Hitro 1.2)

Ten dokument to **kontrakt** dla każdego AI (Figma Make / Copilot / inne), który generuje lub edytuje kod w tym repo.
Cel: żeby nowe fragmenty **zawsze kompilowały się i sklejały** z istniejącą bazą, bez “phantom imports”, bez rozwalania architektury i bez stylu “wymyślę plik, którego nie ma”.

---

## 0) Najważniejsze zasady (TL;DR)

1. **Zero phantom imports**  
   Nie importuj komponentu/utility/typu, jeśli nie istnieje fizycznie plik. Jeśli czegoś brakuje:
   - stwórz plik w poprawnym miejscu **albo**
   - usuń/zmień import na istniejący odpowiednik **albo**
   - użyj “fallback”/stuba (z TODO), ale tylko jeśli to świadoma decyzja.

2. **Małe, spójne zmiany**  
   AI generuje zmiany w jednym “obszarze” naraz (1 feature = 1 obszar). Nie rób masowych refactorów bez potrzeby.

3. **Zgodność z repo**  
   UI budujemy w stylu istniejącej apki: shadcn/radix komponenty w `src/components/ui`, tailwindowe klasy w JSX, istniejące wzorce modali, toastów i kontekstów.

4. **Buduje się lokalnie i na CI/deploy**  
   Każda zmiana ma przechodzić:
   - `npm run dev` (runtime + brak błędów importów)
   - `npm run build` (produkcja; build output = `build/` wg `vite.config.ts`)

5. **Nie zakładaj Next.js / routera**  
   To jest Vite SPA. Routing jest **custom** (oparty o `window.location.pathname` w `src/App.tsx`).

---

## 1) Stack i runtime (fakty z repo)

### Frontend
- Vite + React (SWC) — `vite.config.ts`
- Entry:
  - `index.html` -> `src/main.tsx` -> `src/App.tsx`
- UI:
  - shadcn/radix komponenty w `src/components/ui/*`
  - ikony: `lucide-react`
  - toasty: `sonner` (w kodzie występują importy wersjonowane typu `sonner@2.0.3`, ale Vite ma aliasy które mapują je na zwykłe pakiety)

### Styling
- Tailwindowy styl klas w JSX jest używany powszechnie.
- `src/index.css` zawiera **wygenerowany output tailwind v4** (czyli nie jest to standardowy “tailwind pipeline z configiem”, tylko już “gotowy css”).

### Dane / backend
- Dane w wielu miejscach są “mockowane”:
  - `src/data/*` (mockUsers, mockOrders, mockTalents, itd.)
- Supabase:
  - `src/lib/supabase.ts` to **mock** client (nie realny)
  - `src/supabase/migrations/*` istnieją migracje i SQL, ale runtime jest mock.

---

## 2) Budowanie i deploy (jak to działa)

### Dev
- `npm run dev`
- Vite server odpala się na **porcie 3000** (wymuszone w `vite.config.ts`), i próbuje otworzyć przeglądarkę (`open: true`).

### Build produkcyjny
- `npm run build`
- Output folder: **`build/`** (ważne: `outDir: 'build'` w `vite.config.ts`)

### Deploy (Netlify / Vercel / Cloudflare Pages)
- Zasada ogólna: platforma bierze repo -> robi `npm ci`/`npm install` -> `npm run build` -> hostuje output folder.
- Dla tego repo:
  - Build command: `npm run build`
  - Publish directory: `build`
- SPA routes: jeśli chcesz, by wejścia typu `/help` działały po odświeżeniu:
  - dodaj `_redirects` (Netlify) lub equivalent rewrites:
    - `/*    /index.html   200`

---

## 3) Konwencje folderów (nie negocjuj)

### `src/components/*`
Struktura “feature-first”. Każdy folder = moduł domeny. Przykładowe kluczowe:
- `src/components/onboarding/*` — onboarding talenta + kroki + modale + UX
- `src/components/admin/*` — admin panele, QA
- `src/components/talent/*` — panel talentów
- `src/components/client/*` — panel klienta
- `src/components/pm/*` — production manager, autopilot, SLA, kompensacje
- `src/components/order-tabs/*` — zakładki projektu/orderu
- `src/components/modals/*` — modale globalne
- `src/components/ui/*` — komponenty bazowe shadcn/radix (button, dialog, tabs, itd.)

**Zasada:** nowe komponenty:
- domenowe: wrzucaj do folderu domeny (np. `src/components/talent/NewWidget.tsx`)
- prymitywy UI: do `src/components/ui`
- shared “widżety” używane w kilku dashboardach: zwykle `src/components/dashboard/*` lub `src/components/pages/*` (zależnie od kontekstu)

### `src/types/*`
Jest masa typów rozbita tematycznie (core, pricing, pm, risk, itd.).
**Nie dodawaj typów do losowych plików komponentów** — wrzucaj do `src/types`.

### `src/utils/*`
Funkcje “czyste”, helpery, silniki (pricingEngine, setupScoreHelpers, qaEngine, itd.)

### `src/services/*`
Warstwa “business logic” / orkiestracja (notificationService, pmAnalyticsService, itd.)

### `src/contexts/*`
Global state via React Context:
- `UserContext`, `OrderContext`, `I18nContext`, itd.

### `src/hooks/*`
Custom hooks spinające logikę z UI.

### `src/docs/*` i `src/guidelines/*`
Repo zawiera już mnóstwo dokumentacji systemów (pricing, risk, workshops, itd.).  
AI ma je traktować jako “źródło prawdy” przy dopisywaniu powiązanych elementów.

---

## 4) Konwencje importów (żeby nie strzelać sobie w kolano)

### 4.1 Importy typów
W repo zdarzają się importy typu:
```ts
import { User } from '../App';

To bywa mylące. Preferuj:

import type { User } from '@/types/core';

Reguła dla AI:
Jeśli coś jest typem — używaj import type i trzymaj typy w src/types/*.

4.2 Alias @

W vite.config.ts jest alias:
	•	@ -> ./src

Preferuj importy:

import { Button } from '@/components/ui/button';

zamiast wielopoziomowych ../../../.

4.3 Importy wersjonowane pkg@x.y.z

W projekcie są importy typu:

import { toast } from 'sonner@2.0.3';

Vite ma aliasy mapujące je na normalne paczki.
AI ma nie usuwać tych aliasów i nie “naprawiać” ich na siłę, jeśli build działa.

⸻

5) Konwencje UI / UX (żeby wyglądało jak reszta)

UI primitives

Używaj istniejących komponentów z src/components/ui/*:
	•	Button, Dialog, Sheet, Tabs, Card, Badge, Table, Tooltip, Select, itd.

Modale
	•	preferuj shadcn/radix dialog (src/components/ui/dialog.tsx)
	•	jeśli potrzebujesz większego “drawer”: src/components/ui/drawer.tsx lub sheet.tsx

Toasty i feedback
	•	sonner do toastów
	•	nie rób alert() w UI

I18n
	•	tłumaczenia są w src/translations/translations.ts
	•	używaj useI18n().t('key')
	•	dodając nowy tekst user-facing: dodaj key do translations (PL+EN)

Offline / network

W dashboardach jest wzorzec “offline mode” (nasłuch online/offline).
Nowe funkcje, które robią “symulację backendu”, powinny:
	•	degrade gracefully offline
	•	pokazywać sensowne stany puste/error

⸻

6) Zasady “sklejania” nowych modułów (to jest klucz)

AI ma generować kod tak, żeby był “mergeable” bez ręcznej walki.

6.1 Zawsze podaj 3 rzeczy przy nowym module
	1.	Plik(i) do utworzenia (pełna ścieżka)
	2.	Co zmienić w pliku integrującym (import + użycie)
	3.	Jak to odpalić (co zobaczę w UI, gdzie kliknąć)

6.2 Nie twórz “losowych” nazw

Jeśli istnieje TalentTasksViewV2.tsx, nie twórz TalentTasksViewV3.tsx bez powodu.
Najpierw sprawdź, czy istnieje już analogiczny komponent.

6.3 Jeżeli nie jesteś pewien gdzie to wpiąć — dodaj “feature flag”
	•	np. w dashboardzie: sekcja w nav “(beta)” i możliwość wyłączenia
	•	minimalny wpływ na istniejące flow

⸻

7) “Safety checklist” przed commitem (AI też ma to respektować)

Przed oddaniem zmiany jako “gotowe”:
	1.	Czy wszystkie importy wskazują na istniejące pliki?
	2.	Czy nie ma literówek w nazwach folderów (np. modals vs modal)?
	3.	Czy nowe komponenty nie duplikują istniejących?
	4.	Czy build output nadal jest build/ i deploy config tego nie łamie?
	5.	Czy nowe UI używa src/components/ui/* a nie własnych “dziwnych” prymitywów?
	6.	Czy user-facing teksty są w i18n?
	7.	Czy npm run build przechodzi?

⸻

8) Integracja z Figma Make AI — realny workflow (bo nie ma importu z GitHuba)

Figma Make AI nie importuje repo z GitHuba “wprost” (zwykle jest eksport, nie import).
Dlatego robimy workflow “patch-based”.

8.1 Minimalny “prompt pack” do Figma Make AI

Za każdym razem, gdy chcesz aby Figma AI coś edytowała/dodała:
	1.	wklejasz do Figma Make:

	•	AI_CONTRACT.md (ten plik) — skrótowo albo całość
	•	APP_MAP.md — przynajmniej sekcje o module, który ruszasz
	•	1–3 kluczowe pliki kontekstu (np. TalentDashboard.tsx, albo dany komponent)

	2.	prosisz Figma AI:

	•	“wygeneruj mi kod do pliku X oraz diff do pliku Y”
	•	“nie wymyślaj importów; jeśli czegoś brakuje, utwórz plik w konkretnej ścieżce”

8.2 Format odpowiedzi, który wymuszaj na AI

Wymagaj, żeby AI zwracała:
	•	FILE: src/components/.../NewThing.tsx

...pełna zawartość...


	•	PATCH: src/components/TalentDashboard.tsx
	•	line-based opis zmian albo gotowy snippet “wklej w to miejsce”

8.3 Złota zasada: AI generuje “komponent + integracja”

Nigdy: “oto komponent”, bez tego gdzie go wpiąć.

⸻

9) Standard “edytowania istniejących modułów”

Jeśli AI ma edytować istniejący moduł, musisz jej dać:
	•	aktualną zawartość pliku (albo fragment + nazwy importów)
	•	cel zmiany
	•	ograniczenia (np. “nie ruszaj API propsów”, “nie zmieniaj folderów”)

AI ma zwrócić:
	•	konkretny patch (co usunąć, co dodać)
	•	bez “rewrite całego pliku”, jeśli to nie jest konieczne

⸻

10) Uzgodnione “nazwy prawdy” w tym repo

Role (UserType)
	•	client / talent / admin

Główne entry UI
	•	LoginView
	•	ClientDashboard
	•	TalentDashboard
	•	AdminDashboard
	•	TalentOnboardingWizard
	•	DocumentationView / HelpCenterView

Build output
	•	build/ (Vite outDir)

I18n storage key
	•	hitro_language

User persistence
	•	hitro_users
	•	hitro_last_user_id

⸻

11) Co AI ma robić, gdy pojawiają się błędy “Failed to resolve import …”

Reguła jest zawsze ta sama:
	1.	znajdź czy plik istnieje i czy nazwa się zgadza 1:1 (case-sensitive w CI)
	2.	jeśli nie istnieje:
	•	albo utwórz go (najlepiej stub + TODO)
	•	albo zmień import na istniejący odpowiednik
	3.	jeśli istnieje, ale ścieżka jest zła:
	•	napraw ścieżkę
	4.	dopiero na końcu rozważ refactor

⸻

12) Co jest “out of scope” dla AI bez dodatkowych uzgodnień
	•	masowe przenoszenie plików między folderami
	•	zmiana systemu routingu na React Router/Next.js
	•	wymiana systemu UI (np. Material UI)
	•	podpinanie realnego Supabase bez env varów, polityk i testów migracji

⸻

13) 1-liner: definicja sukcesu

AI pracuje tak, że po wklejeniu jej zmian:
	•	projekt się uruchamia (npm run dev)
	•	buduje się (npm run build)
	•	nowe UI jest widoczne w logicznym miejscu
	•	a kod pasuje do istniejących folderów, typów i stylu.