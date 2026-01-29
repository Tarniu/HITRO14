import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { AlertTriangle, XCircle, AlertCircleIcon } from 'lucide-react';

export function ErrorHandlingReference() {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-red-50 border-2 border-red-200">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          Szczegółowa obsługa błędów
        </h2>
        <p className="text-muted-foreground">
          Każdy typ błędu ma dedykowany komunikat, akcje systemowe i opcje dla admina
        </p>
      </Card>

      <div className="grid gap-6">
        {errors.map((error, idx) => (
          <ErrorCard key={idx} error={error} />
        ))}
      </div>

      {/* Admin Actions Reference */}
      <Card className="p-6 bg-blue-50 border-2 border-blue-200">
        <h3 className="font-semibold text-lg mb-4">Działania dostępne dla admina</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold mb-2 text-blue-700">Akcje natychmiastowe</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Akceptuj auto-booking</strong> - zatwierdza wszystkie proponowane Booking'i, zmienia status na ACCEPTED</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Edytuj ręcznie</strong> - przechodzi do trybu edycji, status → NEEDS_ADMIN_REVIEW</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Odrzuć zamówienie</strong> - status → REJECTED, wysyła notyfikację do klienta</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Ponów auto-matching</strong> - resetuje proces, ponownie uruchamia algorytm</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2 text-blue-700">Akcje w trybie edycji</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Zmień talent dla roli</strong> - wybór z listy dostępnych talentów</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Override konflikt</strong> - zatwierdzenie overbookingu z ostrzeżeniem</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Usuń wymaganie</strong> - opcjonalne pola mogą być usunięte (np. sprzęt)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Edytuj zamówienie</strong> - zmiana budżetu, daty, lokalizacji (z powiadomieniem klienta)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span><strong>Dodaj komentarz do klienta</strong> - komunikacja odnośnie zmian/problemów</span>
              </li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Status Transitions */}
      <Card className="p-6">
        <h3 className="font-semibold text-lg mb-4">Macierz przejść statusów Order</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2">
                <th className="text-left p-2">Z statusu</th>
                <th className="text-left p-2">Do statusu</th>
                <th className="text-left p-2">Warunek</th>
                <th className="text-left p-2">Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr>
                <td className="p-2"><Badge className="bg-blue-100">NEW</Badge></td>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2">Zawsze</td>
                <td className="p-2">Automatyczny (po zapisie zamówienia)</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2"><Badge className="bg-green-100">AUTO_MATCHED</Badge></td>
                <td className="p-2">Znaleziono talenty dla wszystkich ról + budżet OK</td>
                <td className="p-2">System</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2">Brak talentów / budżet za niski / konflikt</td>
                <td className="p-2">System</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2"><Badge className="bg-red-100">FAILED</Badge></td>
                <td className="p-2">Błąd systemowy / dane niekompletne</td>
                <td className="p-2">System</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-green-100">AUTO_MATCHED</Badge></td>
                <td className="p-2"><Badge className="bg-green-100">ACCEPTED</Badge></td>
                <td className="p-2">Admin zatwierdza auto-booking</td>
                <td className="p-2">Admin (klik "Akceptuj")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-green-100">AUTO_MATCHED</Badge></td>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2">Admin chce edytować ręcznie</td>
                <td className="p-2">Admin (klik "Edytuj ręcznie")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2"><Badge className="bg-green-100">ACCEPTED</Badge></td>
                <td className="p-2">Admin dobiera talenty i zatwierdza</td>
                <td className="p-2">Admin (klik "Zapisz i zatwierdź")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2"><Badge className="bg-red-100">REJECTED</Badge></td>
                <td className="p-2">Admin odrzuca zamówienie</td>
                <td className="p-2">Admin (klik "Odrzuć")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2">Admin ponawia auto-matching</td>
                <td className="p-2">Admin (klik "Spróbuj ponownie")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-red-100">FAILED</Badge></td>
                <td className="p-2"><Badge className="bg-yellow-100">AUTO_MATCHING</Badge></td>
                <td className="p-2">Admin ponawia proces</td>
                <td className="p-2">Admin (klik "Spróbuj ponownie")</td>
              </tr>
              <tr>
                <td className="p-2"><Badge className="bg-red-100">FAILED</Badge></td>
                <td className="p-2"><Badge className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge></td>
                <td className="p-2">Przejście do ręcznej edycji</td>
                <td className="p-2">Admin (klik "Edytuj ręcznie")</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

interface ErrorDefinition {
  code: string;
  name: string;
  severity: 'critical' | 'warning' | 'info';
  trigger: string;
  systemBehavior: string[];
  adminMessage: string;
  adminOptions: string[];
  technicalDetails: string;
  relatedStatus: string;
}

const errors: ErrorDefinition[] = [
  {
    code: 'NO_TALENT_FOUND',
    name: 'Brak dostępnych talentów',
    severity: 'critical',
    trigger: 'Auto-matching nie znalazł żadnego talentu spełniającego kryteria dla wymaganej roli',
    systemBehavior: [
      'Order.status → NEEDS_ADMIN_REVIEW',
      'Zapisz szczegóły: brakująca rola, zastosowane filtry',
      'Nie twórz żadnych Bookingów',
      'Zaloguj event w historii zamówienia'
    ],
    adminMessage: '⚠️ Brak dostępnych talentów dla roli "[ROLE_NAME]" w dacie [DATE] w mieście [CITY].',
    adminOptions: [
      'Rozszerz zasięg lokalizacji (zwiększ maxTravelDistanceKm)',
      'Zaproponuj klientowi inny termin (pokaż kalendarz dostępności)',
      'Dodaj nowych talentów do systemu (link do formularza)',
      'Zmień wymagania dotyczące roli (jeśli opcjonalne)',
      'Odrzuć zamówienie z komunikatem do klienta'
    ],
    technicalDetails: 'Algorytm wykonał filtrowanie: role match AND availability check AND location check. Result: 0 matches.',
    relatedStatus: 'NEEDS_ADMIN_REVIEW'
  },
  {
    code: 'BUDGET_EXCEEDED',
    name: 'Budżet za niski',
    severity: 'critical',
    trigger: 'Suma dayRate wszystkich dopasowanych talentów przekracza budżet zamówienia (budgetMax)',
    systemBehavior: [
      'Order.status → NEEDS_ADMIN_REVIEW',
      'Zapisz: requiredBudget = sum(dayRate), availableBudget = budgetMax',
      'Pokaż różnicę: deficit = requiredBudget - availableBudget',
      'Zasugeruj tańszych talentów (jeśli istnieją)'
    ],
    adminMessage: '⚠️ Budżet zamówienia: $[BUDGET_MAX], wymagane minimum: $[REQUIRED_BUDGET]. Brakuje: $[DEFICIT].',
    adminOptions: [
      'Zaproponuj klientowi wyższy budżet (+ $[DEFICIT])',
      'Dobierz tańszych talentów (pokaż listę junior/mid level)',
      'Zmniejsz zakres projektu (usuń opcjonalne role)',
      'Negocjuj stawki z talentami (kontakt bezpośredni)',
      'Odrzuć zamówienie'
    ],
    technicalDetails: 'Calculation: totalDayRate = talent1.dayRate + talent2.dayRate + ... Condition: totalDayRate > order.budgetMax',
    relatedStatus: 'NEEDS_ADMIN_REVIEW'
  },
  {
    code: 'OVERBOOKING_CONFLICT',
    name: 'Konflikt dat / overbooking',
    severity: 'warning',
    trigger: 'Talent jest już zabookowany na inny projekt w nakładającej się dacie/czasie',
    systemBehavior: [
      'Zaznacz konflikt w Booking (flagą: hasConflict = true)',
      'Kontynuuj matching dla pozostałych ról',
      'Jeśli wszystkie inne role OK → AUTO_MATCHED z ostrzeżeniem',
      'Jeśli krytyczne role → NEEDS_ADMIN_REVIEW'
    ],
    adminMessage: '⚠️ Talent "[TALENT_NAME]" jest już zabookowany w tym terminie (Order ID: [OTHER_ORDER_ID]).',
    adminOptions: [
      'Zaproponuj alternatywnego talentu (pokaż listę podobnych)',
      'Override konflikt i mimo to przypisz (czerwone ostrzeżenie + checkbox potwierdzenia)',
      'Skontaktuj się z talentem o zmianę terminu',
      'Zaproponuj klientowi inny termin',
      'Odrzuć zamówienie'
    ],
    technicalDetails: 'Check: existing Booking with (talentId = X AND status = CONFIRMED AND dateOverlap = true)',
    relatedStatus: 'AUTO_MATCHED lub NEEDS_ADMIN_REVIEW'
  },
  {
    code: 'EQUIPMENT_MISSING',
    name: 'Brak wymaganego sprzętu',
    severity: 'warning',
    trigger: 'Żaden z dostępnych talentów nie posiada wymaganego sprzętu z listy requiredEquipment',
    systemBehavior: [
      'Order.status → NEEDS_ADMIN_REVIEW',
      'Zapisz listę brakującego sprzętu',
      'Pokaż talenty, które spełniają inne kryteria (rola, data, lokalizacja)'
    ],
    adminMessage: '⚠️ Brak talentów posiadających wymagany sprzęt: [EQUIPMENT_LIST].',
    adminOptions: [
      'Usuń wymaganie sprzętu (jeśli opcjonalne)',
      'Zaproponuj wynajem sprzętu (zewnętrzny dostawca)',
      'Dobierz talent bez sprzętu + zarezerwuj wypożyczalnię',
      'Zmień wymagania projektu (klient może odstąpić od tego sprzętu)',
      'Odrzuć zamówienie'
    ],
    technicalDetails: 'Filter: talents WHERE equipment[] CONTAINS ALL order.requiredEquipment[]. Result: 0 matches.',
    relatedStatus: 'NEEDS_ADMIN_REVIEW'
  },
  {
    code: 'INCOMPLETE_ORDER_DATA',
    name: 'Niekompletne dane zamówienia',
    severity: 'critical',
    trigger: 'Zamówienie nie zawiera wszystkich wymaganych pól: date, city, requiredRoles[], budgetMax',
    systemBehavior: [
      'Order.status → FAILED',
      'Zapisz listę brakujących pól: missingFields[]',
      'Nie uruchamiaj auto-matching',
      'Powiadom admina natychmiast (notification)'
    ],
    adminMessage: '🔴 Zamówienie nie zawiera wszystkich wymaganych informacji. Brakujące pola: [MISSING_FIELDS].',
    adminOptions: [
      'Edytuj zamówienie i uzupełnij dane (przekierowanie do formularza)',
      'Skontaktuj się z klientem o uzupełnienie (email/SMS)',
      'Odrzuć zamówienie jako niekompletne',
      'Zapisz jako draft i poczekaj na uzupełnienie'
    ],
    technicalDetails: 'Validation failed: required fields check. Missing: [date, city, requiredRoles, budgetMax]',
    relatedStatus: 'FAILED'
  },
  {
    code: 'SYSTEM_ERROR_TIMEOUT',
    name: 'Timeout podczas auto-matching',
    severity: 'critical',
    trigger: 'Proces auto-matching przekroczył maksymalny czas wykonania (np. 30s)',
    systemBehavior: [
      'Order.status → FAILED',
      'Zapisz error log z timestampem',
      'Rollback wszystkich częściowych zmian',
      'Alert dla dev team (jeśli powtarzalny)'
    ],
    adminMessage: '🔴 Wystąpił błąd systemowy: timeout podczas auto-bookingu. Kod: TIMEOUT_30S.',
    adminOptions: [
      'Spróbuj ponownie auto-matching (przycisk "Retry")',
      'Przejdź do ręcznej edycji zamówienia',
      'Zgłoś problem do zespołu technicznego (jeśli się powtarza)',
      'Odłóż zamówienie i spróbuj później'
    ],
    technicalDetails: 'Process execution time: 30.5s. Timeout threshold: 30s. Stack trace: [...]',
    relatedStatus: 'FAILED'
  },
  {
    code: 'SYSTEM_ERROR_DB',
    name: 'Błąd bazy danych',
    severity: 'critical',
    trigger: 'Błąd połączenia z bazą danych lub błąd zapytania podczas auto-matching',
    systemBehavior: [
      'Order.status → FAILED',
      'Zapisz szczegóły błędu: error message, query, timestamp',
      'Rollback transakcji',
      'Auto-retry (1-2 próby) jeśli błąd przejściowy'
    ],
    adminMessage: '🔴 Wystąpił błąd systemowy: problem z bazą danych. Kod: DB_CONNECTION_ERROR.',
    adminOptions: [
      'Spróbuj ponownie (system może automatycznie naprawić)',
      'Poczekaj kilka minut i spróbuj ponownie',
      'Przejdź do ręcznej edycji',
      'Zgłoś problem do zespołu technicznego'
    ],
    technicalDetails: 'Database error: Connection timeout / Query failed. Error: [detailed message]',
    relatedStatus: 'FAILED'
  },
  {
    code: 'VIBE_MISMATCH',
    name: 'Słabe dopasowanie vibe/stylu',
    severity: 'info',
    trigger: 'Dopasowanie vibeTags poniżej progu minimalnego (np. {"<"} 30% match)',
    systemBehavior: [
      'Kontynuuj matching (nie blokujące)',
      'Zapisz score dopasowania dla każdego talentu',
      'Pokaż ostrzeżenie w AUTO_MATCHED',
      'Sortuj talenty po score (najlepsze dopasowanie na górze)'
    ],
    adminMessage: 'ℹ️ Dopasowanie stylu/vibe dla talentu "[TALENT_NAME]" jest niskie: [SCORE]%. Wymagane tagi: [REQUIRED], Talent ma: [ACTUAL].',
    adminOptions: [
      'Zaakceptuj mimo niskiego dopasowania (jeśli inne kryteria OK)',
      'Wybierz talent z lepszym dopasowaniem vibe',
      'Zmień wymagania vibe/stylu projektu',
      'Skonsultuj z klientem czy vibe jest krytyczny'
    ],
    technicalDetails: 'Vibe matching score: intersection(order.vibeTags, talent.vibeTags) / order.vibeTags.length * 100',
    relatedStatus: 'AUTO_MATCHED'
  },
  {
    code: 'LOCATION_DISTANCE_WARNING',
    name: 'Talent daleko od lokalizacji',
    severity: 'info',
    trigger: 'Odległość między miastem talentu a lokalizacją zdjęć {">"} 50km (ale {"<"} maxTravelDistanceKm)',
    systemBehavior: [
      'Talent jest wciąż dopasowany (spełnia maxTravelDistanceKm)',
      'Dodaj flagę: requiresTravel = true',
      'Pokaż odległość w km w panelu admina',
      'Może wpłynąć na koszty (dojazd)'
    ],
    adminMessage: 'ℹ️ Talent "[TALENT_NAME]" znajduje się [DISTANCE] km od lokalizacji. Wymagany dojazd.',
    adminOptions: [
      'Zaakceptuj (talent zadeklarował gotowość do podróży)',
      'Wybierz lokalnego talentu (jeśli dostępny)',
      'Uwzględnij dodatkowe koszty dojazdu w budżecie',
      'Skonsultuj z klientem czy lokalizacja może się zmienić'
    ],
    technicalDetails: 'Distance calculation: haversine(talent.city.coords, order.location.coords). Distance: [X] km',
    relatedStatus: 'AUTO_MATCHED'
  },
  {
    code: 'MULTIPLE_ROLES_MISSING',
    name: 'Brakuje talentów dla wielu ról',
    severity: 'critical',
    trigger: 'Auto-matching nie znalazł talentów dla więcej niż 50% wymaganych ról',
    systemBehavior: [
      'Order.status → NEEDS_ADMIN_REVIEW',
      'Zapisz listę wszystkich brakujących ról',
      'Pokaż listę ról, które UDAŁO się dopasować (jeśli są)',
      'Zasugeruj częściową realizację projektu'
    ],
    adminMessage: '🔴 Brakuje talentów dla wielu ról: [MISSING_ROLES_LIST]. Dopasowano tylko [MATCHED_COUNT]/[TOTAL_COUNT] ról.',
    adminOptions: [
      'Zaproponuj klientowi ograniczony zakres (tylko dopasowane role)',
      'Rozszerz kryteria wyszukiwania (lokalizacja, budżet)',
      'Dodaj nowych talentów do systemu dla brakujących ról',
      'Zaproponuj inny termin (większa dostępność)',
      'Odrzuć zamówienie jako nierealizowalnego'
    ],
    technicalDetails: 'Missing roles: [role1, role2, ...]. Matched roles: [role3, role4]. Coverage: [X]%',
    relatedStatus: 'NEEDS_ADMIN_REVIEW'
  }
];

function ErrorCard({ error }: { error: ErrorDefinition }) {
  const severityColors = {
    critical: 'bg-red-50 border-red-300',
    warning: 'bg-yellow-50 border-yellow-300',
    info: 'bg-blue-50 border-blue-300'
  };

  const severityBadges = {
    critical: 'bg-red-200 text-red-800',
    warning: 'bg-yellow-200 text-yellow-800',
    info: 'bg-blue-200 text-blue-800'
  };

  const severityIcons = {
    critical: <XCircle className="w-5 h-5 text-red-600" />,
    warning: <AlertTriangle className="w-5 h-5 text-yellow-600" />,
    info: <AlertCircleIcon className="w-5 h-5 text-blue-600" />
  };

  return (
    <Card className={`${severityColors[error.severity]} border-2 p-6`}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          {severityIcons[error.severity]}
          <div>
            <h3 className="font-bold text-lg">{error.name}</h3>
            <code className="text-xs bg-black/10 px-2 py-1 rounded">{error.code}</code>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className={severityBadges[error.severity]}>
            {error.severity.toUpperCase()}
          </Badge>
          <Badge variant="outline">{error.relatedStatus}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2 text-sm">🎯 Trigger / Warunek wystąpienia</h4>
            <p className="text-sm bg-white/50 p-3 rounded">{error.trigger}</p>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-sm">⚙️ Zachowanie systemu</h4>
            <ul className="text-sm bg-white/50 p-3 rounded space-y-1">
              {error.systemBehavior.map((behavior, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-gray-600">•</span>
                  <span>{behavior}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-sm">🔧 Szczegóły techniczne</h4>
            <code className="text-xs bg-black/10 p-2 rounded block">{error.technicalDetails}</code>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2 text-sm">💬 Komunikat dla admina</h4>
            <div className="bg-white border-2 border-gray-300 p-3 rounded text-sm">
              {error.adminMessage}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-sm">🎛️ Dostępne opcje dla admina</h4>
            <ul className="text-sm bg-white/50 p-3 rounded space-y-2">
              {error.adminOptions.map((option, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-green-600 font-bold">{idx + 1}.</span>
                  <span>{option}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </Card>
  );
}