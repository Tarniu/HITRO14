import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  User, 
  Cpu, 
  ShieldCheck, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Clock,
  PlayCircle,
  Settings,
  UserCheck
} from 'lucide-react';

export function FlowDiagram() {
  return (
    <div className="space-y-6">
      {/* Legend */}
      <Card className="p-6">
        <h3 className="font-semibold mb-4">Legenda</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-blue-500 rounded"></div>
            <span className="text-sm">Stan początkowy</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-yellow-500 rounded"></div>
            <span className="text-sm">Przetwarzanie</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-green-500 rounded"></div>
            <span className="text-sm">Sukces</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-red-500 rounded"></div>
            <span className="text-sm">Błąd/Odrzucenie</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-purple-500 rounded"></div>
            <span className="text-sm">Wymaga admina</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 bg-orange-500 rounded"></div>
            <span className="text-sm">Decyzja</span>
          </div>
        </div>
      </Card>

      {/* Main Flow Diagram */}
      <Card className="p-6 overflow-x-auto">
        <div className="min-w-full overflow-x-auto">
          <div className="inline-block min-w-[1200px]">
          {/* Swimlane Headers */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <User className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-blue-900">Klient (User)</h3>
              </div>
              <p className="text-sm text-blue-700">Działania użytkownika</p>
            </div>
            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Cpu className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-purple-900">System (Auto-Logic)</h3>
              </div>
              <p className="text-sm text-purple-700">Automatyczne procesy</p>
            </div>
            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <ShieldCheck className="w-5 h-5 text-green-600" />
                <h3 className="font-semibold text-green-900">Admin Panel</h3>
              </div>
              <p className="text-sm text-green-700">Akcje administratora</p>
            </div>
          </div>

          {/* Flow Steps */}
          <div className="space-y-8">
            {/* Step 1: Order Creation */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <FlowNode
                color="blue"
                icon={<PlayCircle className="w-5 h-5" />}
                title="Utworzenie zamówienia"
                status="NEW"
                description="Klient wypełnia formularz zamówienia"
                details={[
                  'Data i godzina zdjęć',
                  'Lokalizacja (miasto)',
                  'Wymagane role ekipy',
                  'Wymagany sprzęt',
                  'Vibe/styl (vibeTags)',
                  'Maksymalny budżet'
                ]}
              />
              <div className="flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
              <div className="pt-4">
                <p className="text-sm text-muted-foreground text-center">
                  Order zapisany w bazie → status: NEW
                </p>
              </div>
            </div>

            {/* Arrow down */}
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-8 bg-gray-300"></div>
                <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
              </div>
            </div>

            {/* Step 2: Validation */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <div></div>
              <FlowNode
                color="yellow"
                icon={<Settings className="w-5 h-5" />}
                title="Walidacja danych"
                status="AUTO_MATCHING"
                description="System sprawdza kompletność danych"
                details={[
                  '✓ Data jest przyszła?',
                  '✓ Miasto jest prawidłowe?',
                  '✓ Role są zdefiniowane?',
                  '✓ Budżet {">"} 0?',
                  '✓ Wszystkie pola wymagane wypełnione?'
                ]}
              />
              <DecisionNode
                title="Dane kompletne?"
                yesPath="Kontynuuj auto-matching"
                noPath="FAILED - brak danych"
                errorMessage="Niewystarczające dane zamówienia"
              />
            </div>

            {/* Arrow down */}
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-8 bg-gray-300"></div>
                <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
              </div>
            </div>

            {/* Step 3: Talent Matching */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <div></div>
              <FlowNode
                color="yellow"
                icon={<UserCheck className="w-5 h-5" />}
                title="Wyszukiwanie talentów"
                status="AUTO_MATCHING"
                description="System filtruje dostępne talenty"
                details={[
                  '1. Filtr po roli (wymagana rola)',
                  '2. Filtr po dostępności (data)',
                  '3. Filtr po lokalizacji (miasto + zasięg)',
                  '4. Filtr po budżecie (dayRate ≤ budżet)',
                  '5. Filtr po sprzęcie (wymagany sprzęt)',
                  '6. Scoring po vibeTags (dopasowanie)',
                  '7. Sortowanie po score + stawka'
                ]}
              />
              <DecisionNode
                title="Znaleziono talenty?"
                yesPath="Dla wszystkich ról"
                noPath="Brak talentów dla roli X"
                errorMessage="NO_TALENT_FOUND"
              />
            </div>

            {/* Arrow down */}
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-8 bg-gray-300"></div>
                <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
              </div>
            </div>

            {/* Step 4: Budget Check */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <div></div>
              <FlowNode
                color="yellow"
                icon={<CheckCircle2 className="w-5 h-5" />}
                title="Walidacja budżetu"
                status="AUTO_MATCHING"
                description="System weryfikuje czy budżet wystarcza"
                details={[
                  'Suma dayRate wszystkich talentów',
                  'Porównanie z budżetem zamówienia',
                  'Kalkulacja: totalCost ≤ budgetMax'
                ]}
              />
              <DecisionNode
                title="Budżet OK?"
                yesPath="totalCost ≤ budgetMax"
                noPath="Budżet za niski"
                errorMessage="BUDGET_EXCEEDED"
              />
            </div>

            {/* Arrow down */}
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-8 bg-gray-300"></div>
                <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
              </div>
            </div>

            {/* Step 5: Create Bookings */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <div></div>
              <FlowNode
                color="green"
                icon={<CheckCircle2 className="w-5 h-5" />}
                title="Utworzenie booking'ów"
                status="AUTO_MATCHED"
                description="System tworzy wstępne rezerwacje"
                details={[
                  'Dla każdego talentu: utwórz Booking',
                  'Status booking: PENDING',
                  'Zapisz score dopasowania',
                  'Order status → AUTO_MATCHED'
                ]}
              />
              <FlowNode
                color="purple"
                icon={<AlertTriangle className="w-5 h-5" />}
                title="Widok w panelu admina"
                status="AUTO_MATCHED"
                description="Admin widzi propozycję systemu"
                details={[
                  '📋 Lista zamówień (zakładka AUTO_MATCHED)',
                  '✓ Sekcja "Proponowana ekipa"',
                  '✓ Score dopasowania dla każdego talentu',
                  '✓ Suma kosztów vs budżet',
                  '🔘 Przycisk "Akceptuj auto-booking"',
                  '🔘 Przycisk "Edytuj ręcznie"'
                ]}
              />
            </div>

            {/* Arrow down */}
            <div className="flex justify-center">
              <div className="flex flex-col items-center">
                <div className="w-0.5 h-8 bg-gray-300"></div>
                <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
              </div>
            </div>

            {/* Step 6: Admin Decision */}
            <div className="grid grid-cols-3 gap-4 items-start">
              <div></div>
              <div></div>
              <DecisionNode
                title="Decyzja admina"
                yesPath='Klik "Akceptuj"'
                noPath='Klik "Edytuj ręcznie"'
                errorMessage="lub zamknięcie bez akcji"
              />
            </div>

            {/* Split paths */}
            <div className="grid grid-cols-2 gap-8">
              {/* Left path: Accept */}
              <div className="space-y-6">
                <div className="text-center font-semibold text-green-600 mb-4">
                  ← Ścieżka akceptacji
                </div>
                
                <FlowNode
                  color="green"
                  icon={<CheckCircle2 className="w-5 h-5" />}
                  title="Zatwierdzenie bookingów"
                  status="ACCEPTED"
                  description="System finalizuje rezerwacje"
                  details={[
                    'Wszystkie Booking → status: CONFIRMED',
                    'Order → status: ACCEPTED',
                    'Wysłanie notyfikacji do talentów',
                    'Wysłanie potwierdzenia do klienta',
                    'Stan końcowy ✓'
                  ]}
                />
              </div>

              {/* Right path: Manual Review */}
              <div className="space-y-6">
                <div className="text-center font-semibold text-purple-600 mb-4">
                  Ścieżka ręcznej edycji →
                </div>
                
                <FlowNode
                  color="purple"
                  icon={<Settings className="w-5 h-5" />}
                  title="Tryb ręcznej edycji"
                  status="NEEDS_ADMIN_REVIEW"
                  description="Admin modyfikuje lub dobiera ekipę"
                  details={[
                    'Order → status: NEEDS_ADMIN_REVIEW',
                    'Panel edycji talentów',
                    'Możliwość zmiany przypisanych talentów',
                    'Ostrzeżenia o konfliktach (overbooking)',
                    'Możliwość override konfliktów',
                    '🔘 Zapisz i zatwierdź',
                    '🔘 Odrzuć zamówienie'
                  ]}
                />

                <div className="flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="w-0.5 h-8 bg-gray-300"></div>
                    <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
                  </div>
                </div>

                <DecisionNode
                  title="Admin wybiera"
                  yesPath='Zapisz → ACCEPTED'
                  noPath='Odrzuć → REJECTED'
                  errorMessage=""
                />
              </div>
            </div>

            {/* Error paths */}
            <div className="mt-12 pt-8 border-t-2 border-red-200">
              <h3 className="font-semibold text-lg mb-6 text-center text-red-700">
                Ścieżki błędów i wyjątków
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ErrorFlowNode
                  title="Brak talentów (NO_TALENT_FOUND)"
                  trigger="Auto-matching nie znalazł talentów dla wymaganej roli"
                  systemAction="Order → NEEDS_ADMIN_REVIEW"
                  adminView={[
                    '⚠️ "Brak dostępnych talentów dla roli X w dacie Y w mieście Z"',
                    'Sugestie systemu:',
                    '• Rozszerz zasięg lokalizacji',
                    '• Zaproponuj klientowi inny termin',
                    '• Dodaj nowych talentów do systemu'
                  ]}
                />

                <ErrorFlowNode
                  title="Konflikt dat (OVERBOOKING)"
                  trigger="Talent jest już zabookowany w tym terminie"
                  systemAction="Zaznacz konflikt, kontynuuj matching dla innych"
                  adminView={[
                    '⚠️ "Talent A jest już zabookowany w tym terminie"',
                    'Opcje:',
                    '• Zaproponuj alternatywnego talentu',
                    '• Override konflikt (czerwone ostrzeżenie)',
                    '• Odrzuć zamówienie'
                  ]}
                />

                <ErrorFlowNode
                  title="Budżet za niski (BUDGET_EXCEEDED)"
                  trigger="Suma stawek talentów przekracza budżet"
                  systemAction="Order → NEEDS_ADMIN_REVIEW"
                  adminView={[
                    '⚠️ "Budżet zamówienia: $X, wymagane minimum: $Y"',
                    'Sugestie:',
                    '• Zaproponuj klientowi wyższy budżet',
                    '• Dobierz tańszych talentów (junior)',
                    '• Zmniejsz zakres projektu (mniej ról)'
                  ]}
                />

                <ErrorFlowNode
                  title="Błąd systemowy (FAILED)"
                  trigger="Timeout, błąd API, błąd bazy danych"
                  systemAction="Order → FAILED, log szczegółów błędu"
                  adminView={[
                    '🔴 "Wystąpił błąd systemowy podczas auto-bookingu"',
                    'Kod błędu: [500 / TIMEOUT / DB_ERROR]',
                    'Akcje:',
                    '🔘 Spróbuj ponownie auto-matching',
                    '🔘 Przejdź do ręcznej edycji'
                  ]}
                />

                <ErrorFlowNode
                  title="Niewystarczające dane (INCOMPLETE_DATA)"
                  trigger="Brak wymaganych pól w zamówieniu"
                  systemAction="Order → FAILED, lista brakujących pól"
                  adminView={[
                    '🔴 "Zamówienie nie zawiera wszystkich wymaganych informacji"',
                    'Brakujące pola:',
                    '• [lista pól]',
                    'Admin przekierowany do edycji zamówienia'
                  ]}
                />

                <ErrorFlowNode
                  title="Brak sprzętu (EQUIPMENT_MISSING)"
                  trigger="Żaden talent nie ma wymaganego sprzętu"
                  systemAction="Order → NEEDS_ADMIN_REVIEW"
                  adminView={[
                    '⚠️ "Brak talentów z wymaganym sprzętem: [lista]"',
                    'Opcje:',
                    '• Usuń wymaganie sprzętu (jeśli opcjonalne)',
                    '• Zaproponuj wynajem sprzętu',
                    '• Odrzuć zamówienie'
                  ]}
                />
              </div>
            </div>
          </div>
          </div>
        </div>
      </Card>

      {/* Summary */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-blue-200">
        <h3 className="font-semibold text-lg mb-4">Podsumowanie flow</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-semibold mb-2 text-blue-700">Stany zamówienia</h4>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-blue-100">NEW</Badge>
                <span>Nowe zamówienie</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-yellow-100">AUTO_MATCHING</Badge>
                <span>Przetwarzanie</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-100">AUTO_MATCHED</Badge>
                <span>Dopasowano automatycznie</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-purple-100">NEEDS_ADMIN_REVIEW</Badge>
                <span>Wymaga admina</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-100">ACCEPTED</Badge>
                <span>Zaakceptowane</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-100">REJECTED</Badge>
                <span>Odrzucone</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-100">FAILED</Badge>
                <span>Błąd systemowy</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-purple-700">Stany booking'u</h4>
            <ul className="space-y-1 text-sm">
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-yellow-100">PENDING</Badge>
                <span>Oczekuje na akcję</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-green-100">CONFIRMED</Badge>
                <span>Potwierdzony</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-red-100">FAILED</Badge>
                <span>Nieudany</span>
              </li>
              <li className="flex items-center gap-2">
                <Badge variant="outline" className="bg-gray-100">CANCELLED</Badge>
                <span>Anulowany</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-2 text-green-700">Akcje admina</h4>
            <ul className="space-y-1 text-sm">
              <li>✓ Akceptuj auto-booking</li>
              <li>✓ Edytuj ręcznie talenty</li>
              <li>✓ Override konfliktów dat</li>
              <li>✓ Odrzuć zamówienie</li>
              <li>✓ Ponów auto-matching</li>
              <li>✓ Edytuj dane zamówienia</li>
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}

interface FlowNodeProps {
  color: 'blue' | 'yellow' | 'green' | 'red' | 'purple';
  icon: React.ReactNode;
  title: string;
  status: string;
  description: string;
  details: string[];
}

function FlowNode({ color, icon, title, status, description, details }: FlowNodeProps) {
  const colorClasses = {
    blue: 'bg-blue-50 border-blue-300 text-blue-900',
    yellow: 'bg-yellow-50 border-yellow-300 text-yellow-900',
    green: 'bg-green-50 border-green-300 text-green-900',
    red: 'bg-red-50 border-red-300 text-red-900',
    purple: 'bg-purple-50 border-purple-300 text-purple-900'
  };

  const badgeColors = {
    blue: 'bg-blue-200 text-blue-800',
    yellow: 'bg-yellow-200 text-yellow-800',
    green: 'bg-green-200 text-green-800',
    red: 'bg-red-200 text-red-800',
    purple: 'bg-purple-200 text-purple-800'
  };

  return (
    <Card className={`${colorClasses[color]} border-2 p-4`}>
      <div className="flex items-start gap-3 mb-3">
        <div className="mt-0.5">{icon}</div>
        <div className="flex-1">
          <h4 className="font-semibold mb-1">{title}</h4>
          <Badge className={badgeColors[color]}>{status}</Badge>
        </div>
      </div>
      <p className="text-sm mb-3">{description}</p>
      <div className="bg-white/50 rounded p-2 space-y-1">
        {details.map((detail, idx) => (
          <p key={idx} className="text-xs">{detail}</p>
        ))}
      </div>
    </Card>
  );
}

interface DecisionNodeProps {
  title: string;
  yesPath: string;
  noPath: string;
  errorMessage?: string;
}

function DecisionNode({ title, yesPath, noPath, errorMessage }: DecisionNodeProps) {
  return (
    <Card className="bg-orange-50 border-2 border-orange-300 p-4">
      <div className="flex items-start gap-2 mb-3">
        <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
        <h4 className="font-semibold text-orange-900">{title}</h4>
      </div>
      <div className="space-y-2">
        <div className="flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5" />
          <p className="text-sm text-green-700"><strong>TAK:</strong> {yesPath}</p>
        </div>
        <div className="flex items-start gap-2">
          <XCircle className="w-4 h-4 text-red-600 mt-0.5" />
          <p className="text-sm text-red-700"><strong>NIE:</strong> {noPath}</p>
        </div>
        {errorMessage && (
          <div className="mt-2 p-2 bg-red-100 rounded">
            <p className="text-xs text-red-800">Error: {errorMessage}</p>
          </div>
        )}
      </div>
    </Card>
  );
}

interface ErrorFlowNodeProps {
  title: string;
  trigger: string;
  systemAction: string;
  adminView: string[];
}

function ErrorFlowNode({ title, trigger, systemAction, adminView }: ErrorFlowNodeProps) {
  return (
    <Card className="bg-red-50 border-2 border-red-300 p-4">
      <div className="flex items-start gap-2 mb-3">
        <XCircle className="w-5 h-5 text-red-600" />
        <h4 className="font-semibold text-red-900">{title}</h4>
      </div>
      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-red-700 mb-1">Trigger:</p>
          <p className="text-xs bg-white/50 p-2 rounded">{trigger}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-700 mb-1">System Action:</p>
          <p className="text-xs bg-white/50 p-2 rounded">{systemAction}</p>
        </div>
        <div>
          <p className="text-xs font-semibold text-red-700 mb-1">Admin View:</p>
          <div className="bg-white/50 p-2 rounded space-y-1">
            {adminView.map((line, idx) => (
              <p key={idx} className="text-xs">{line}</p>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
