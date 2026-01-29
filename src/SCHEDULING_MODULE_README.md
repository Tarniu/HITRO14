# Constraint-Based Scheduling & Dependency Planner

## Przegląd

Moduł do planowania dni nagraniowych z automatycznym układaniem harmonogramu na podstawie ograniczeń uczestników.

## Funkcje

### 1. Planowanie dnia (PlanDayScreen)
- Tworzenie segmentów (podcast, wywiad, B-Roll, zdjęcia, przerwy)
- Drag & drop do zmiany kolejności
- Ustawienie czasu trwania i buforów setup/teardown
- Opcja fixed time dla segmentów o określonej godzinie

### 2. Zarządzanie uczestnikami
- Dodawanie gości, prowadzących, ekipy
- Wysyłanie linków do portalu
- Śledzenie statusu odpowiedzi

### 3. Participant Portal
- Publiczny link (bez logowania)
- Mobile-first design
- Proste pytania: przyjazd, wyjazd, max oczekiwanie
- Zapisuje constraints do systemu

### 4. Scheduling Engine
- Algorytm greedy z backtracking
- Generuje 2-3 opcje (A/B/C)
- Ocena każdej opcji (score 0-100)
- Wykrywanie konfliktów
- Sugestie rozwiązań

### 5. Cost Impact
- Wykrywanie kosztów dodatkowych:
  - Wcześniejsze rozpoczęcie (przed 7:00)
  - Późne zakończenie (po 20:00)
  - Nadgodziny (dzień >10h)
- Integracja z Change Orders

## Architektura

### Frontend
```
src/
├── components/scheduling/
│   ├── PlanDayScreen.tsx      # Główny ekran PM
│   ├── ParticipantPortal.tsx  # Portal dla gości
│   └── index.ts               # Eksporty
├── types/
│   ├── sessionPlanning.ts     # Typy TypeScript
│   └── segmentTemplates.ts    # Szablony segmentów
└── hooks/
    └── useSessionPlanning.ts  # Hooki API
```

### Backend (NestJS)
```
backend/src/modules/plans/
├── plans.module.ts           # Moduł NestJS
├── plans.controller.ts       # REST API
├── plans.service.ts          # CRUD + logika
├── scheduler.service.ts      # Silnik harmonogramowania
├── constraints.service.ts    # Walidacja constraints
└── dto/index.ts              # DTOs z walidacją
```

### Baza danych
```
supabase/migrations/
└── 20240120_session_plans.sql   # Tabele Postgres
```

## API Endpoints

### Session Plans
| Method | Endpoint | Opis |
|--------|----------|------|
| POST | /api/plans | Utwórz plan |
| GET | /api/plans | Lista planów |
| GET | /api/plans/:id | Pobierz plan |
| DELETE | /api/plans/:id | Usuń plan |

### Segments
| Method | Endpoint | Opis |
|--------|----------|------|
| POST | /api/plans/:id/segments | Dodaj segment |
| PUT | /api/plans/:id/segments/:segId | Aktualizuj segment |
| DELETE | /api/plans/:id/segments/:segId | Usuń segment |
| POST | /api/plans/:id/segments/reorder | Zmień kolejność |

### Participants
| Method | Endpoint | Opis |
|--------|----------|------|
| POST | /api/plans/:id/segments/:segId/participants | Zaproś uczestnika |
| DELETE | /api/plans/:id/segments/:segId/participants/:pId | Usuń uczestnika |

### Constraints
| Method | Endpoint | Opis |
|--------|----------|------|
| POST | /api/plans/:id/constraints | Dodaj constraint |
| DELETE | /api/plans/:id/constraints/:cId | Usuń constraint |
| GET | /api/plans/:id/constraints/analyze | Analiza konfliktów |

### Scheduling
| Method | Endpoint | Opis |
|--------|----------|------|
| POST | /api/plans/:id/schedule/compute | Wygeneruj opcje A/B/C |
| POST | /api/plans/:id/schedule/select | Wybierz opcję |
| GET | /api/plans/:id/schedule/drafts | Pobierz drafty |

### Portal (publiczny)
| Method | Endpoint | Opis |
|--------|----------|------|
| GET | /api/plans/portal/:token | Pobierz dane portalu |
| POST | /api/plans/portal/:token/constraints | Wyślij odpowiedzi |

## Typy Constraints

### Participant Constraints
- `ARRIVAL_TIME` - najwcześniejsza godzina przyjazdu
- `DEPARTURE_TIME` - najpóźniejsza godzina wyjazdu
- `MAX_IDLE_TIME` - max czas oczekiwania między segmentami

### Plan Constraints
- `FIXED_START` - segment o stałej godzinie
- `DEPENDENCY` - segment B po segmencie A
- `SEQUENTIAL` - segmenty w określonej kolejności
- `PARALLEL` - segmenty mogą być równolegle
- `BUFFER` - dodatkowy bufor przed/po

## Użycie

### 1. Import komponentów
```tsx
import { PlanDayScreen, ParticipantPortal } from '@/components/scheduling';
```

### 2. Użycie hooków
```tsx
import { useSessionPlan, useScheduler, useSegments } from '@/hooks/useSessionPlanning';

function MyComponent() {
  const { createPlan, loading } = useSessionPlan();
  const { computeSchedule, options } = useScheduler(planId);
  
  // ...
}
```

### 3. Routing dla portalu
```tsx
// React Router
<Route path="/portal/:token" element={<ParticipantPortal token={params.token} />} />
```

## Flow

1. **PM tworzy plan** → PlanDayScreen
2. **PM dodaje segmenty** → drag & drop, ustawia czasy
3. **PM zaprasza uczestników** → system generuje portal link
4. **Uczestnicy wypełniają portal** → ParticipantPortal
5. **PM generuje harmonogram** → scheduler.service.ts
6. **System pokazuje opcje A/B/C** → PM wybiera najlepszą
7. **PM potwierdza** → plan locked
8. **Change Order** → jeśli potrzebne zmiany po potwierdzeniu

## Cost Drivers

| Typ | Severity | Opis | Koszt |
|-----|----------|------|-------|
| EARLY_CALL_TIME | MEDIUM | Start przed 7:00 | +200 PLN |
| LATE_WRAP | MEDIUM | Koniec po 20:00 | +300 PLN |
| EXTENDED_DAY | HIGH | Dzień >10h | +500 PLN |
| EXTRA_DAY_REQUIRED | HIGH | Podział na 2 dni | +500 PLN |

## TODOs

- [ ] WebSocket dla real-time updates
- [ ] Email notifications
- [ ] Calendar export (ICS)
- [ ] Integration z Google Calendar
- [ ] Historyczne dane do ML sugestii
- [ ] Bulk invite via CSV
- [ ] SMS reminders
