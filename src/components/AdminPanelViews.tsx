import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { 
  LayoutDashboard, 
  ListOrdered, 
  CheckCircle2, 
  AlertTriangle,
  XCircle,
  Clock,
  Eye,
  Edit,
  RefreshCw,
  UserCheck,
  MapPin,
  DollarSign,
  Calendar
} from 'lucide-react';

export function AdminPanelViews() {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-green-50 border-2 border-green-200">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <LayoutDashboard className="w-6 h-6 text-green-600" />
          Widoki panelu administratora
        </h2>
        <p className="text-muted-foreground">
          Szczegółowe mockupy i opisy interfejsów dla różnych stanów zamówienia
        </p>
      </Card>

      {/* Orders List View */}
      <Card className="p-6 border-2 border-blue-300">
        <div className="flex items-center gap-2 mb-4">
          <ListOrdered className="w-6 h-6 text-blue-600" />
          <h3 className="text-xl font-bold">Widok: Lista zamówień</h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold mb-2">Layout i grupowanie</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Zakładki (tabs) dla każdego statusu z licznikiem zamówień</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Sortowanie: najnowsze na górze, priorytet dla NEEDS_ADMIN_REVIEW</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Filtry: data, klient, budżet, status</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600">•</span>
                <span>Wyszukiwarka: po ID zamówienia, nazwie klienta, mieście</span>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
            <h4 className="font-semibold mb-3">Mockup widoku listy</h4>
            
            <div className="space-y-3">
              {/* Tabs mockup */}
              <div className="flex gap-2 border-b pb-2">
                <TabMockup label="New" count={3} color="blue" />
                <TabMockup label="Auto Matched" count={5} color="green" />
                <TabMockup label="Needs Review" count={7} color="purple" active />
                <TabMockup label="Accepted" count={42} color="gray" />
                <TabMockup label="Rejected" count={2} color="gray" />
                <TabMockup label="Failed" count={1} color="red" />
              </div>

              {/* Order cards mockup */}
              <OrderCardMockup
                orderId="ord_1234567890"
                client="Anna Nowak"
                date="2024-12-15"
                city="Warsaw"
                status="NEEDS_ADMIN_REVIEW"
                issue="Brak talentów dla roli: Sound Engineer"
                budget={2500}
                urgency="high"
              />

              <OrderCardMockup
                orderId="ord_0987654321"
                client="Marek Wiśniewski"
                date="2024-12-18"
                city="Krakow"
                status="NEEDS_ADMIN_REVIEW"
                issue="Budżet za niski: $3200 wymagane, $2000 dostępne"
                budget={2000}
                urgency="medium"
              />

              <OrderCardMockup
                orderId="ord_1122334455"
                client="Ewa Kowalczyk"
                date="2024-12-20"
                city="Gdansk"
                status="NEEDS_ADMIN_REVIEW"
                issue="Konflikt dat dla 2 talentów"
                budget={3500}
                urgency="low"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Order Details - AUTO_MATCHED */}
      <Card className="p-6 border-2 border-green-300">
        <div className="flex items-center gap-2 mb-4">
          <CheckCircle2 className="w-6 h-6 text-green-600" />
          <h3 className="text-xl font-bold">Widok: Szczegóły zamówienia (AUTO_MATCHED)</h3>
        </div>

        <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
          <h4 className="font-semibold mb-4">Mockup widoku szczegółów - Auto Matched</h4>
          
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b">
              <div>
                <h3 className="text-lg font-bold">Zamówienie #ord_1234567890</h3>
                <p className="text-sm text-muted-foreground">Klient: Anna Nowak • Utworzone: 2024-12-09 10:30</p>
              </div>
              <Badge className="bg-green-100 text-green-800">AUTO_MATCHED</Badge>
            </div>

            {/* Success banner */}
            <div className="bg-green-50 border-2 border-green-300 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-green-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-green-900 mb-1">Auto-matching zakończony sukcesem!</h4>
                  <p className="text-sm text-green-700">System znalazł pełną ekipę spełniającą wszystkie wymagania. Dopasowanie: 92%</p>
                </div>
              </div>
            </div>

            {/* Order details */}
            <div className="grid grid-cols-2 gap-4">
              <InfoBox icon={<Calendar />} label="Data zdjęć" value="15 grudnia 2024, 14:00" />
              <InfoBox icon={<MapPin />} label="Lokalizacja" value="Warsaw, Studio Premium" />
              <InfoBox icon={<DollarSign />} label="Budżet" value="$2,500" />
              <InfoBox icon={<UserCheck />} label="Wymagane role" value="3 osoby (Director, Camera, Sound)" />
            </div>

            {/* Proposed team */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Proponowana ekipa
              </h4>
              <div className="space-y-2">
                <TalentMatchCard
                  name="Jan Kowalski"
                  role="Director"
                  score={95}
                  dayRate={800}
                  reasons={['Idealny vibe match', 'Lokalny talent', 'Dostępny sprzęt']}
                />
                <TalentMatchCard
                  name="Maria Lewandowska"
                  role="Camera Operator"
                  score={92}
                  dayRate={700}
                  reasons={['Doświadczenie w corporate', 'Posiada 4K camera', 'Dostępność OK']}
                />
                <TalentMatchCard
                  name="Piotr Zieliński"
                  role="Sound Engineer"
                  score={88}
                  dayRate={600}
                  reasons={['Wireless mic system', 'Blisko lokalizacji', 'Dobre recenzje']}
                />
              </div>
            </div>

            {/* Budget summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="font-semibold">Suma kosztów ekipy:</span>
                <span className="font-bold text-lg">$2,100</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Budżet zamówienia:</span>
                <span className="text-sm">$2,500</span>
              </div>
              <div className="mt-2 pt-2 border-t">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-green-700">Zapas budżetu:</span>
                  <span className="text-sm font-semibold text-green-700">$400 (16%)</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button className="flex-1 bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Akceptuj auto-booking
              </Button>
              <Button variant="outline" className="flex-1">
                <Edit className="w-4 h-4 mr-2" />
                Edytuj ręcznie
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Order Details - NEEDS_ADMIN_REVIEW */}
      <Card className="p-6 border-2 border-purple-300">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-6 h-6 text-purple-600" />
          <h3 className="text-xl font-bold">Widok: Szczegóły zamówienia (NEEDS_ADMIN_REVIEW)</h3>
        </div>

        <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
          <h4 className="font-semibold mb-4">Mockup widoku szczegółów - Needs Admin Review</h4>
          
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b">
              <div>
                <h3 className="text-lg font-bold">Zamówienie #ord_0987654321</h3>
                <p className="text-sm text-muted-foreground">Klient: Marek Wiśniewski • Utworzone: 2024-12-09 11:15</p>
              </div>
              <Badge className="bg-purple-100 text-purple-800">NEEDS_ADMIN_REVIEW</Badge>
            </div>

            {/* Error/Warning banner */}
            <div className="bg-red-50 border-2 border-red-300 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-6 h-6 text-red-600 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 mb-2">Auto-matching nie powiódł się</h4>
                  <div className="space-y-2">
                    <div className="text-sm text-red-700 bg-white/50 p-2 rounded">
                      <strong>Problem:</strong> Brak dostępnych talentów dla roli: Sound Engineer
                    </div>
                    <div className="text-sm text-red-700 bg-white/50 p-2 rounded">
                      <strong>Szczegóły:</strong> Wykonano wyszukiwanie w promieniu 100km od Warsaw. Znaleziono 0 talentów spełniających kryteria.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-blue-600" />
                Sugerowane działania
              </h4>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">1.</span>
                  <span>Rozszerz zasięg lokalizacji (zwiększ maxTravelDistanceKm do 150km)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">2.</span>
                  <span>Zaproponuj klientowi inny termin (zobacz kalendarz dostępności)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">3.</span>
                  <span>Dodaj nowych talentów do systemu dla tej roli</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">4.</span>
                  <span>Zmień wymagania dotyczące roli (jeśli opcjonalne)</span>
                </li>
              </ul>
            </div>

            {/* Partial matches */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <UserCheck className="w-5 h-5" />
                Częściowo dopasowana ekipa (2/3)
              </h4>
              <div className="space-y-2">
                <TalentMatchCard
                  name="Jan Kowalski"
                  role="Director"
                  score={95}
                  dayRate={800}
                  reasons={['Idealny vibe match', 'Lokalny talent']}
                  confirmed
                />
                <TalentMatchCard
                  name="Maria Lewandowska"
                  role="Camera Operator"
                  score={92}
                  dayRate={700}
                  reasons={['Doświadczenie w corporate', 'Posiada 4K camera']}
                  confirmed
                />
                <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-red-900">Sound Engineer</p>
                      <p className="text-sm text-red-700">Brak dostępnych talentów</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <UserCheck className="w-4 h-4 mr-2" />
                      Przypisz ręcznie
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button className="flex-1 bg-purple-600 hover:bg-purple-700">
                <Edit className="w-4 h-4 mr-2" />
                Edytuj zamówienie
              </Button>
              <Button variant="outline">
                <RefreshCw className="w-4 h-4 mr-2" />
                Ponów auto-matching
              </Button>
              <Button variant="destructive">
                <XCircle className="w-4 h-4 mr-2" />
                Odrzuć
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Order Details - FAILED */}
      <Card className="p-6 border-2 border-red-300">
        <div className="flex items-center gap-2 mb-4">
          <XCircle className="w-6 h-6 text-red-600" />
          <h3 className="text-xl font-bold">Widok: Szczegóły zamówienia (FAILED)</h3>
        </div>

        <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
          <h4 className="font-semibold mb-4">Mockup widoku szczegółów - Failed</h4>
          
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b">
              <div>
                <h3 className="text-lg font-bold">Zamówienie #ord_1122334455</h3>
                <p className="text-sm text-muted-foreground">Klient: Ewa Kowalczyk • Utworzone: 2024-12-09 12:00</p>
              </div>
              <Badge className="bg-red-100 text-red-800">FAILED</Badge>
            </div>

            {/* Critical error banner */}
            <div className="bg-red-100 border-2 border-red-400 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <XCircle className="w-6 h-6 text-red-700 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-semibold text-red-900 mb-2">Błąd systemowy</h4>
                  <div className="space-y-2">
                    <div className="text-sm text-red-800 bg-white/50 p-2 rounded">
                      <strong>Typ błędu:</strong> TIMEOUT podczas auto-matching
                    </div>
                    <div className="text-sm text-red-800 bg-white/50 p-2 rounded">
                      <strong>Kod:</strong> SYSTEM_ERROR_TIMEOUT
                    </div>
                    <div className="text-sm text-red-800 bg-white/50 p-2 rounded">
                      <strong>Timestamp:</strong> 2024-12-09 12:00:45
                    </div>
                    <div className="text-sm text-red-800 bg-white/50 p-2 rounded font-mono text-xs">
                      <strong>Details:</strong> Process execution time: 30.5s exceeded timeout threshold of 30s
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recovery options */}
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
              <h4 className="font-semibold mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                Opcje naprawy
              </h4>
              <p className="text-sm text-muted-foreground mb-3">
                Wybierz jedną z poniższych opcji aby kontynuować przetwarzanie zamówienia:
              </p>
              <div className="space-y-2">
                <Button className="w-full justify-start" variant="outline">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Spróbuj ponownie auto-matching (rekomendowane)
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Edit className="w-4 h-4 mr-2" />
                  Przejdź do ręcznej edycji zamówienia
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Clock className="w-4 h-4 mr-2" />
                  Odłóż zamówienie i spróbuj później
                </Button>
              </div>
            </div>

            {/* Technical details (collapsible) */}
            <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
              <h4 className="font-semibold mb-2 text-sm">Szczegóły techniczne (dla developerów)</h4>
              <pre className="text-xs bg-white p-3 rounded overflow-x-auto font-mono">
{`Error Stack Trace:
  at AutoMatchingService.matchTalents() line 145
  at OrderProcessor.processNew() line 67
  Timeout after 30500ms
  Last successful step: Validation completed
  Failed step: Talent filtering query`}
              </pre>
              <Button size="sm" variant="ghost" className="mt-2 text-xs">
                Zgłoś problem do zespołu technicznego
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Manual Edit Mode */}
      <Card className="p-6 border-2 border-orange-300">
        <div className="flex items-center gap-2 mb-4">
          <Edit className="w-6 h-6 text-orange-600" />
          <h3 className="text-xl font-bold">Widok: Tryb ręcznej edycji</h3>
        </div>

        <div className="p-4 bg-white border-2 border-gray-200 rounded-lg">
          <h4 className="font-semibold mb-4">Mockup interfejsu ręcznego przypisywania talentów</h4>
          
          <div className="space-y-6">
            {/* Info banner */}
            <div className="bg-orange-50 border border-orange-300 rounded-lg p-4">
              <p className="text-sm">
                <strong>Tryb ręcznej edycji:</strong> Możesz samodzielnie dobrać talenty do każdej roli. 
                System pokaże ostrzeżenia jeśli wystąpią konflikty.
              </p>
            </div>

            {/* Role assignment */}
            <div className="space-y-4">
              <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Director</h4>
                  <Badge className="bg-green-100 text-green-800">Przypisany</Badge>
                </div>
                <div className="flex items-center justify-between bg-white p-3 rounded">
                  <div>
                    <p className="font-semibold">Jan Kowalski</p>
                    <p className="text-sm text-muted-foreground">$800/dzień • Score: 95%</p>
                  </div>
                  <Button size="sm" variant="outline">Zmień</Button>
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">Camera Operator</h4>
                  <Badge className="bg-yellow-100 text-yellow-800">Wybierz talent</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white p-3 rounded cursor-pointer hover:bg-blue-50">
                    <div>
                      <p className="font-semibold">Maria Lewandowska</p>
                      <p className="text-sm text-muted-foreground">$700/dzień • Score: 92%</p>
                      <p className="text-xs text-green-600">✓ Dostępna • ✓ Ma sprzęt • ✓ Vibe match</p>
                    </div>
                    <Button size="sm">Wybierz</Button>
                  </div>
                  <div className="flex items-center justify-between bg-white p-3 rounded cursor-pointer hover:bg-blue-50 border-2 border-yellow-300">
                    <div>
                      <p className="font-semibold">Tomasz Nowak</p>
                      <p className="text-sm text-muted-foreground">$650/dzień • Score: 78%</p>
                      <p className="text-xs text-yellow-600">⚠️ Konflikt dat z innym projektem</p>
                    </div>
                    <Button size="sm" variant="outline">Wybierz mimo konfliktu</Button>
                  </div>
                  <div className="flex items-center justify-between bg-white p-3 rounded opacity-50">
                    <div>
                      <p className="font-semibold">Paweł Wiśniewski</p>
                      <p className="text-sm text-muted-foreground">$900/dzień • Score: 65%</p>
                      <p className="text-xs text-red-600">✗ Przekracza budżet</p>
                    </div>
                    <Button size="sm" disabled>Niedostępny</Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Budget warning */}
            <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">Aktualny koszt: $1,500 / $2,500 budżetu</p>
                  <p className="text-sm text-muted-foreground">Zapas: $1,000 (jeszcze 1 rola do przypisania)</p>
                </div>
                <Badge className="bg-green-100 text-green-800">Budżet OK</Badge>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button className="flex-1 bg-green-600 hover:bg-green-700">
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Zapisz i zatwierdź zamówienie
              </Button>
              <Button variant="outline">Anuluj</Button>
            </div>
          </div>
        </div>
      </Card>

      {/* UI Components Reference */}
      <Card className="p-6 border-2 border-gray-300">
        <h3 className="text-xl font-bold mb-4">Referencja komponentów UI</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-3">Statusy zamówień - kolory</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Badge className="bg-blue-100 text-blue-800">NEW</Badge>
                <span className="text-sm">Niebieskie - nowe zamówienie</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-100 text-yellow-800">AUTO_MATCHING</Badge>
                <span className="text-sm">Żółte - przetwarzanie</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-800">AUTO_MATCHED</Badge>
                <span className="text-sm">Zielone - sukces dopasowania</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-purple-100 text-purple-800">NEEDS_ADMIN_REVIEW</Badge>
                <span className="text-sm">Fioletowe - wymaga akcji admina</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-green-100 text-green-800">ACCEPTED</Badge>
                <span className="text-sm">Zielone - zaakceptowane</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-red-100 text-red-800">REJECTED</Badge>
                <span className="text-sm">Czerwone - odrzucone</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-red-100 text-red-800">FAILED</Badge>
                <span className="text-sm">Czerwone - błąd systemowy</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Poziomy pilności</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-sm">Wysoka - zdjęcia za {"<"} 3 dni</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-sm">Średnia - zdjęcia za 3-7 dni</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span className="text-sm">Niska - zdjęcia za {">"} 7 dni</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-semibold mb-3">Kluczowe akcje - przyciski</h4>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" className="bg-green-600">
              <CheckCircle2 className="w-4 h-4 mr-2" />
              Akceptuj
            </Button>
            <Button size="sm" variant="outline">
              <Edit className="w-4 h-4 mr-2" />
              Edytuj
            </Button>
            <Button size="sm" variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              Zobacz szczegóły
            </Button>
            <Button size="sm" variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Ponów
            </Button>
            <Button size="sm" variant="destructive">
              <XCircle className="w-4 h-4 mr-2" />
              Odrzuć
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

function TabMockup({ label, count, color, active }: { label: string; count: number; color: string; active?: boolean }) {
  const baseClasses = "px-4 py-2 rounded-t-lg cursor-pointer transition-colors";
  const activeClasses = active 
    ? `bg-${color}-100 border-b-2 border-${color}-600 font-semibold` 
    : "bg-gray-100 hover:bg-gray-200";
  
  return (
    <div className={`${baseClasses} ${active ? 'bg-purple-100 border-b-2 border-purple-600 font-semibold' : 'bg-gray-100'}`}>
      <span>{label}</span>
      <Badge className="ml-2" variant="secondary">{count}</Badge>
    </div>
  );
}

function OrderCardMockup({ 
  orderId, 
  client, 
  date, 
  city, 
  status, 
  issue, 
  budget,
  urgency 
}: { 
  orderId: string;
  client: string;
  date: string;
  city: string;
  status: string;
  issue: string;
  budget: number;
  urgency: 'high' | 'medium' | 'low';
}) {
  const urgencyColors = {
    high: 'bg-red-500',
    medium: 'bg-orange-500',
    low: 'bg-blue-500'
  };

  return (
    <div className="bg-white border-2 border-purple-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <div className={`w-2 h-2 ${urgencyColors[urgency]} rounded-full mt-2`}></div>
          <div>
            <h4 className="font-semibold">{orderId}</h4>
            <p className="text-sm text-muted-foreground">{client}</p>
          </div>
        </div>
        <Badge className="bg-purple-100 text-purple-800">{status}</Badge>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-3 text-sm">
        <div className="flex items-center gap-1">
          <Calendar className="w-3 h-3 text-gray-500" />
          <span>{date}</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="w-3 h-3 text-gray-500" />
          <span>{city}</span>
        </div>
        <div className="flex items-center gap-1">
          <DollarSign className="w-3 h-3 text-gray-500" />
          <span>${budget}</span>
        </div>
      </div>

      <div className="bg-red-50 border border-red-200 rounded p-2 mb-3">
        <p className="text-sm text-red-700">
          <AlertTriangle className="w-3 h-3 inline mr-1" />
          {issue}
        </p>
      </div>

      <div className="flex gap-2">
        <Button size="sm" className="flex-1">
          <Eye className="w-3 h-3 mr-1" />
          Zobacz szczegóły
        </Button>
        <Button size="sm" variant="outline">
          <Edit className="w-3 h-3 mr-1" />
          Edytuj
        </Button>
      </div>
    </div>
  );
}

function InfoBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
      <div className="flex items-center gap-2 mb-1">
        <div className="text-gray-500">{icon}</div>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function TalentMatchCard({ 
  name, 
  role, 
  score, 
  dayRate, 
  reasons,
  confirmed 
}: { 
  name: string;
  role: string;
  score: number;
  dayRate: number;
  reasons: string[];
  confirmed?: boolean;
}) {
  return (
    <div className={`bg-white border-2 rounded-lg p-4 ${confirmed ? 'border-green-300' : 'border-gray-200'}`}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h4 className="font-semibold">{name}</h4>
          <p className="text-sm text-muted-foreground">{role}</p>
        </div>
        <div className="text-right">
          <Badge className="bg-green-100 text-green-800 mb-1">Score: {score}%</Badge>
          <p className="text-sm font-semibold">${dayRate}/dzień</p>
        </div>
      </div>
      <div className="bg-green-50 rounded p-2">
        <p className="text-xs font-semibold text-green-800 mb-1">Powody dopasowania:</p>
        <ul className="space-y-0.5">
          {reasons.map((reason, idx) => (
            <li key={idx} className="text-xs text-green-700 flex items-start gap-1">
              <CheckCircle2 className="w-3 h-3 mt-0.5 flex-shrink-0" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
