import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Clock, 
  Calendar, 
  Users, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  RefreshCw,
  Eye,
  TrendingUp,
  Pause,
  Play,
  AlertCircle,
  Network,
  Layers,
  Timer,
  Target
} from 'lucide-react';

export function SchedulingLogicDocumentation() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200">
        <h2 className="text-3xl font-bold mb-3 flex items-center gap-3">
          <Clock className="w-8 h-8 text-purple-600" />
          System Planowania Czasu Realizacji Zamówień
        </h2>
        <p className="text-lg text-gray-700">
          Kompleksowy system zarządzania harmonogramem projektów: dependencies, dostępność talentów, auto-scheduling i tracking w czasie rzeczywistym
        </p>
      </Card>

      {/* 1. Wprowadzenie - Parametry Taska */}
      <Card className="p-6 border-2 border-blue-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Layers className="w-6 h-6 text-blue-600" />
          1. Parametry Każdego Taska w Projekcie
        </h3>
        
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Każdy task definiujemy przez:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded border-2 border-blue-200">
                <p className="font-semibold text-blue-900 mb-2">📋 Identyfikacja</p>
                <ul className="space-y-1 text-sm">
                  <li>• <strong>id</strong>: unikalny identyfikator</li>
                  <li>• <strong>nazwa</strong>: np. "Zdjęcia dzień 1", "Montaż wstępny"</li>
                  <li>• <strong>orderId</strong>: powiązanie z zamówieniem</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border-2 border-blue-200">
                <p className="font-semibold text-blue-900 mb-2">👥 Role i czas</p>
                <ul className="space-y-1 text-sm">
                  <li>• <strong>requiredRoles</strong>: np. [director, camera, sound]</li>
                  <li>• <strong>durationEstimate</strong>: w godzinach (np. 8h)</li>
                  <li>• <strong>buffer</strong>: zapas czasu (np. +2h)</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border-2 border-blue-200">
                <p className="font-semibold text-blue-900 mb-2">📍 Typ i lokalizacja</p>
                <ul className="space-y-1 text-sm">
                  <li>• <strong>type</strong>: ON_SITE / REMOTE</li>
                  <li>• <strong>locationId</strong>: jeśli ON_SITE</li>
                  <li>• <strong>canBeRemote</strong>: czy można zdalnie</li>
                </ul>
              </div>
              
              <div className="bg-white p-4 rounded border-2 border-blue-200">
                <p className="font-semibold text-blue-900 mb-2">🔗 Zależności</p>
                <ul className="space-y-1 text-sm">
                  <li>• <strong>dependencies</strong>: lista tasków, które muszą być zakończone</li>
                  <li>• <strong>deadlineInternal</strong>: wewnętrzny deadline</li>
                  <li>• <strong>priority</strong>: low / medium / high / critical</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Przykład Taska */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Przykład: Task "Zdjęcia dzień 1"</h4>
            <pre className="bg-white p-4 rounded-lg text-sm overflow-x-auto">
{`{
  id: "task_001",
  orderId: "ord_12345",
  name: "Zdjęcia dzień 1",
  type: "ON_SITE",
  locationId: "loc_studio_warsaw",
  requiredRoles: ["director", "camera_operator", "sound_engineer"],
  durationEstimate: 8, // godziny
  buffer: 2, // zapas +2h
  dependencies: ["task_000_preproduction"],
  scheduledStart: "2025-12-15T09:00:00Z",
  scheduledEnd: "2025-12-15T19:00:00Z",
  status: "PLANNED",
  priority: "high",
  assignments: [
    { role: "director", talentId: "t1", isOwnerRole: true },
    { role: "camera_operator", talentId: "t2", isOwnerRole: false },
    { role: "sound_engineer", talentId: "t3", isOwnerRole: false }
  ]
}`}
            </pre>
          </div>
        </div>
      </Card>

      {/* 2. Dependencies - Kolejność Tasków */}
      <Card className="p-6 border-2 border-green-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Network className="w-6 h-6 text-green-600" />
          2. Kolejność Tasków (Dependencies)
        </h3>
        
        <div className="space-y-4">
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-sm text-gray-800 mb-4">
              <strong>Kluczowa zasada:</strong> Taski NIE są niezależne. Istnieje naturalna kolejność produkcji filmowej.
            </p>
            
            {/* Typowy Flow Produkcji */}
            <div className="bg-white rounded-lg p-4 border-2 border-green-200">
              <h4 className="font-semibold mb-3">Typowy flow produkcji video:</h4>
              <div className="flex flex-wrap items-center gap-2">
                <TaskFlowBadge label="Pre-production" color="blue" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Zdjęcia dzień 1" color="purple" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Zdjęcia dzień 2" color="purple" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Montaż wstępny" color="orange" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Poprawki" color="yellow" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Color grading" color="pink" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Export" color="green" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <TaskFlowBadge label="Dostarczenie" color="green" />
              </div>
            </div>
          </div>

          {/* Reguły Dependencies */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-green-600" />
              Reguły systemowe dla dependencies:
            </h4>
            <div className="space-y-3">
              <div className="bg-white p-3 rounded border-l-4 border-green-500">
                <p className="font-semibold text-sm">Blokada startu przed zakończeniem dependencies</p>
                <p className="text-xs text-gray-600 mt-1">
                  System NIE pozwala na start taska, dopóki wszystkie taski w polu <code>dependencies[]</code> nie mają statusu DONE
                </p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-green-500">
                <p className="font-semibold text-sm">Automatyczne przeliczanie harmonogramu</p>
                <p className="text-xs text-gray-600 mt-1">
                  Jeśli task A jest opóźniony, system automatycznie przesuwa wszystkie taski zależne od A
                </p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-green-500">
                <p className="font-semibold text-sm">Walidacja cyklicznych zależności</p>
                <p className="text-xs text-gray-600 mt-1">
                  System wykrywa i blokuje cykliczne dependencies (A → B → C → A) podczas tworzenia projektu
                </p>
              </div>
            </div>
          </div>

          {/* Diagram Dependencies */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Przykład: Dependencies w pakiecie "Standard"</h4>
            <div className="space-y-3">
              <DependencyRow
                taskName="Task 1: Pre-production Call"
                dependencies={[]}
                status="DONE"
              />
              <DependencyRow
                taskName="Task 2: Zdjęcia (6h)"
                dependencies={["Task 1"]}
                status="IN_PROGRESS"
              />
              <DependencyRow
                taskName="Task 3: Montaż"
                dependencies={["Task 2"]}
                status="BLOCKED"
                blockedReason="Czeka na zakończenie Task 2"
              />
              <DependencyRow
                taskName="Task 4: Korekcja koloru"
                dependencies={["Task 3"]}
                status="PLANNED"
              />
              <DependencyRow
                taskName="Task 5: Poprawki klienta"
                dependencies={["Task 4"]}
                status="PLANNED"
              />
              <DependencyRow
                taskName="Task 6: Export i dostarczenie"
                dependencies={["Task 5"]}
                status="PLANNED"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* 3. Auto-Scheduling */}
      <Card className="p-6 border-2 border-purple-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Timer className="w-6 h-6 text-purple-600" />
          3. Planowanie w Czasie (Auto-Scheduling)
        </h3>
        
        <div className="space-y-4">
          <div className="bg-purple-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Proces krok po kroku:</h4>
            <div className="space-y-4">
              
              {/* Krok 1 */}
              <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-purple-900">1</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Generowanie listy tasków z pakietu</p>
                    <p className="text-sm text-gray-600 mb-2">
                      Gdy klient wybiera pakiet (Mini / Standard / Advanced), system automatycznie generuje strukturę tasków.
                    </p>
                    <div className="bg-purple-50 p-3 rounded text-xs space-y-1">
                      <p>• Pakiet "Mini" → 1 task (1h nagrania)</p>
                      <p>• Pakiet "Standard" → 5 tasków (pre-prod, zdjęcia, montaż, korekcja, poprawki)</p>
                      <p>• Pakiet "Advanced" → 30+ tasków (wielodniowa produkcja)</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Krok 2 */}
              <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-purple-900">2</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Przypisanie wymaganych ról do każdego taska</p>
                    <p className="text-sm text-gray-600 mb-2">
                      Każdy task ma zdefiniowane <code>requiredRoles[]</code>
                    </p>
                    <div className="bg-purple-50 p-3 rounded text-xs">
                      <p className="font-semibold mb-1">Przykład dla taska "Zdjęcia dzień 1":</p>
                      <p>requiredRoles: ["director", "camera_operator", "sound_engineer"]</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Krok 3 */}
              <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-purple-900">3</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Wyszukiwanie dostępnych talentów</p>
                    <p className="text-sm text-gray-600 mb-2">
                      Dla każdego taska system sprawdza:
                    </p>
                    <div className="space-y-2">
                      <div className="bg-green-50 p-2 rounded text-xs border-l-2 border-green-400">
                        ✓ Kalendarz talentów (dni/godziny dostępności)
                      </div>
                      <div className="bg-green-50 p-2 rounded text-xs border-l-2 border-green-400">
                        ✓ Czy talent jest dostępny na pełen czas trwania taska
                      </div>
                      <div className="bg-green-50 p-2 rounded text-xs border-l-2 border-green-400">
                        ✓ Czy talent nie ma innego projektu w tym samym czasie
                      </div>
                      <div className="bg-green-50 p-2 rounded text-xs border-l-2 border-green-400">
                        ✓ Dystans od lokalizacji (jeśli ON_SITE)
                      </div>
                      <div className="bg-green-50 p-2 rounded text-xs border-l-2 border-green-400">
                        ✓ Czy talent pasuje do vibe/style projektu
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Krok 4 */}
              <div className="bg-white rounded-lg p-4 border-l-4 border-purple-500">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-purple-900">4</span>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Układanie tasków na osi czasu</p>
                    <p className="text-sm text-gray-600 mb-2">
                      System tworzy harmonogram respektując:
                    </p>
                    <div className="space-y-2">
                      <div className="bg-blue-50 p-2 rounded text-xs">
                        <strong>Dependencies:</strong> Montaż nie może zacząć się przed zdjęciami
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-xs">
                        <strong>Dostępność talentów:</strong> Jeśli editor jest zajęty 15-17 grudnia, montaż zaczyna się 18 grudnia
                      </div>
                      <div className="bg-blue-50 p-2 rounded text-xs">
                        <strong>Deadline:</strong> Cały harmonogram musi zmieścić się przed expectedDeliveryDate
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Krok 5 - Gałąź błędu */}
              <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
                <div className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-red-600 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="font-semibold mb-1 text-red-900">Gałąź błędu: Brak dostępnych talentów</p>
                    <p className="text-sm text-gray-700 mb-2">
                      Jeśli przy danym tasku NIE da się znaleźć talentu w wymaganym oknie czasowym:
                    </p>
                    <div className="space-y-2">
                      <div className="bg-white p-2 rounded text-xs border-l-2 border-red-400">
                        1. Task otrzymuje status <Badge className="bg-red-100 text-red-800 text-xs">UNASSIGNED</Badge>
                      </div>
                      <div className="bg-white p-2 rounded text-xs border-l-2 border-red-400">
                        2. Projekt otrzymuje status <Badge className="bg-purple-100 text-purple-800 text-xs">NEEDS_ADMIN_REVIEW</Badge>
                      </div>
                      <div className="bg-white p-2 rounded text-xs border-l-2 border-red-400">
                        3. Admin widzi szczegółowe info: która rola, który task, dlaczego nie udało się
                      </div>
                      <div className="bg-white p-2 rounded text-xs border-l-2 border-red-400">
                        4. System sugeruje rozwiązania: rozszerz zasięg, zmień datę, dodaj nowych talentów
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Diagram */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Przykład: Auto-scheduled timeline dla pakietu "Standard"</h4>
            <div className="space-y-2">
              <TimelineTask 
                date="15 gru, 10:00-11:00"
                name="Pre-production Call"
                roles={["director"]}
                status="scheduled"
              />
              <TimelineTask 
                date="18 gru, 09:00-17:00"
                name="Zdjęcia (6h)"
                roles={["director", "camera", "sound"]}
                status="scheduled"
              />
              <TimelineTask 
                date="19-21 gru"
                name="Montaż (3 dni)"
                roles={["editor"]}
                status="scheduled"
              />
              <TimelineTask 
                date="22 gru, 14:00-18:00"
                name="Color grading"
                roles={["colorist"]}
                status="scheduled"
              />
              <TimelineTask 
                date="23 gru"
                name="Poprawki klienta"
                roles={["editor"]}
                status="scheduled"
              />
              <TimelineTask 
                date="24 gru, 10:00"
                name="Export i dostarczenie"
                roles={["editor"]}
                status="scheduled"
              />
            </div>
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
              <p className="text-sm">
                <strong className="text-green-900">✓ Harmonogram mieści się w deadline:</strong> 
                <span className="ml-2 text-gray-700">Planowane dostarczenie: 24 grudnia | Deadline klienta: 30 grudnia</span>
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* 4. Tracking w Czasie Rzeczywistym */}
      <Card className="p-6 border-2 border-orange-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Eye className="w-6 h-6 text-orange-600" />
          4. Tracking Wykonania Tasków w Czasie Rzeczywistym
        </h3>
        
        <div className="space-y-4">
          {/* Stany Taska */}
          <div className="bg-orange-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Stany taska:</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <StatusCard status="PLANNED" icon={<Calendar />} color="blue" />
              <StatusCard status="IN_PROGRESS" icon={<Play />} color="green" />
              <StatusCard status="DONE" icon={<CheckCircle />} color="emerald" />
              <StatusCard status="DELAYED" icon={<AlertTriangle />} color="red" />
              <StatusCard status="BLOCKED" icon={<Pause />} color="yellow" />
            </div>
          </div>

          {/* Logika Zmian Statusów */}
          <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-orange-600" />
              Logika automatycznego update'u statusów:
            </h4>
            <div className="space-y-3">
              <div className="bg-white p-3 rounded border-l-4 border-orange-500">
                <p className="font-semibold text-sm">Task nie rozpoczęty o planowanej godzinie</p>
                <p className="text-xs text-gray-600 mt-1">
                  Jeśli <code>scheduledStart</code> minął, a status nadal PLANNED → zmiana na <Badge className="bg-red-100 text-red-800 text-xs">DELAYED</Badge>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  → System przelicza terminy wszystkich tasków zależnych
                </p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-orange-500">
                <p className="font-semibold text-sm">Task trwa dłużej niż planowany czas</p>
                <p className="text-xs text-gray-600 mt-1">
                  Jeśli <code>scheduledEnd</code> minął, a status IN_PROGRESS → zmiana na <Badge className="bg-red-100 text-red-800 text-xs">DELAYED</Badge>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  → Aktualizacja ETA całego projektu
                </p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-orange-500">
                <p className="font-semibold text-sm">Task BLOCKED czeka na inny task/decyzję</p>
                <p className="text-xs text-gray-600 mt-1">
                  Może być ustawiony ręcznie przez admina lub automatycznie gdy dependencies nie są DONE
                </p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-green-500">
                <p className="font-semibold text-sm">Task zakończony</p>
                <p className="text-xs text-gray-600 mt-1">
                  Gdy talent raportuje zakończenie → status zmienia się na <Badge className="bg-green-100 text-green-800 text-xs">DONE</Badge>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  → Taski zależne mogą teraz przejść ze stanu BLOCKED do PLANNED/IN_PROGRESS
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 5. Dynamiczne Przeliczanie ETA */}
      <Card className="p-6 border-2 border-pink-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-pink-600" />
          5. Dynamiczne Przeliczanie ETA (Estimated Time of Arrival)
        </h3>
        
        <div className="space-y-4">
          <div className="bg-pink-50 rounded-lg p-4">
            <p className="text-sm text-gray-800 mb-4">
              <strong>Kluczowa zasada:</strong> ETA projektu jest przeliczane za każdym razem, gdy zmienia się status jakiegokolwiek taska.
            </p>
            
            {/* Pętla Event → Recalculate */}
            <div className="bg-white rounded-lg p-4 border-2 border-pink-200">
              <h4 className="font-semibold mb-3">Pętla: Event → Recalculate Schedule → Update ETA</h4>
              <div className="flex flex-wrap items-center gap-2">
                <EventBadge label="Task zmienia status" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <EventBadge label="System wykrywa event" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <EventBadge label="Przelicza harmonogram" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <EventBadge label="Aktualizuje ETA projektu" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <EventBadge label="Sprawdza SLA" />
                <ArrowRight className="w-4 h-4 text-gray-400" />
                <EventBadge label="Powiadomienie admina/klienta" />
              </div>
            </div>
          </div>

          {/* Eventy Triggerujące Przeliczenie */}
          <div className="bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-pink-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Eventy triggerujące przeliczenie ETA:</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="bg-white p-3 rounded border-l-4 border-pink-500">
                <p className="font-semibold text-sm">Task PLANNED → IN_PROGRESS</p>
                <p className="text-xs text-gray-600 mt-1">Przelicz ETA na podstawie rzeczywistego czasu rozpoczęcia</p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-pink-500">
                <p className="font-semibold text-sm">Task IN_PROGRESS → DONE</p>
                <p className="text-xs text-gray-600 mt-1">Przelicz ETA na podstawie rzeczywistego czasu zakończenia</p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-pink-500">
                <p className="font-semibold text-sm">Task → DELAYED</p>
                <p className="text-xs text-gray-600 mt-1">Przesuń wszystkie taski zależne, przelicz nowe ETA</p>
              </div>
              <div className="bg-white p-3 rounded border-l-4 border-pink-500">
                <p className="font-semibold text-sm">Admin zmienia assignment</p>
                <p className="text-xs text-gray-600 mt-1">Nowy talent może mieć inną dostępność → przelicz harmonogram</p>
              </div>
            </div>
          </div>

          {/* Przykład Przeliczenia */}
          <div className="bg-white border-2 border-gray-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Przykład: Opóźnienie taska "Montaż" o 2 dni</h4>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm font-semibold">Stan PRZED opóźnieniem:</p>
                <div className="mt-2 space-y-1 text-xs">
                  <p>• Montaż: 19-21 grudnia (PLANNED)</p>
                  <p>• Color grading: 22 grudnia (PLANNED, depends on Montaż)</p>
                  <p>• ETA projektu: <span className="font-semibold text-green-600">24 grudnia</span></p>
                  <p>• Deadline klienta: <span className="font-semibold">30 grudnia</span></p>
                  <p>• Status: <Badge className="bg-green-100 text-green-800 text-xs">ON TRACK</Badge></p>
                </div>
              </div>
              
              <div className="flex items-center justify-center">
                <ArrowRight className="w-6 h-6 text-red-500" />
              </div>
              
              <div className="p-3 bg-red-50 rounded border-2 border-red-200">
                <p className="text-sm font-semibold text-red-900">EVENT: Montażysta raportuje opóźnienie +2 dni</p>
                <div className="mt-2 space-y-1 text-xs">
                  <p>• Montaż: zmiana na 19-23 grudnia (DELAYED)</p>
                  <p>• System automatycznie przesuwa:</p>
                  <p className="ml-4">→ Color grading: 24 grudnia (było 22 grudnia)</p>
                  <p className="ml-4">→ Poprawki: 25 grudnia (było 23 grudnia)</p>
                  <p className="ml-4">→ Export: 26 grudnia (było 24 grudnia)</p>
                  <p className="mt-2">• <strong>Nowe ETA projektu:</strong> <span className="font-semibold text-red-600">26 grudnia</span></p>
                  <p>• Deadline klienta: <span className="font-semibold">30 grudnia</span></p>
                  <p>• Status: <Badge className="bg-yellow-100 text-yellow-800 text-xs">AT RISK (ale nadal w SLA)</Badge></p>
                </div>
              </div>
              
              <div className="p-3 bg-blue-50 rounded border-2 border-blue-200">
                <p className="text-sm font-semibold text-blue-900">Akcje systemu:</p>
                <div className="mt-2 space-y-1 text-xs">
                  <p>✓ Powiadomienie admina: "Projekt #12345 opóźniony o 2 dni"</p>
                  <p>✓ Sugestie: "Rozważ dodatkowego editora aby przyspieszyć montaż"</p>
                  <p>✓ Status dla klienta: "Projekt w trakcie montażu, dostarczenie 26 grudnia"</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 6. Widok Admina */}
      <Card className="p-6 border-2 border-indigo-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Users className="w-6 h-6 text-indigo-600" />
          6. Widok ADMINA
        </h3>
        
        <div className="space-y-4">
          <div className="bg-indigo-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Admin widzi wszystko:</h4>
            <div className="space-y-3">
              <div className="bg-white p-4 rounded border-2 border-indigo-200">
                <p className="font-semibold mb-2">📋 Lista tasków w projekcie</p>
                <div className="space-y-2 text-sm">
                  <AdminTaskRow 
                    name="Zdjęcia dzień 1"
                    scheduled="18 gru, 09:00-17:00"
                    talent="Marcus Rodriguez (camera)"
                    status="IN_PROGRESS"
                  />
                  <AdminTaskRow 
                    name="Montaż wstępny"
                    scheduled="19-21 gru"
                    talent="Elena Park (editor)"
                    status="PLANNED"
                  />
                  <AdminTaskRow 
                    name="Color grading"
                    scheduled="22 gru, 14:00-18:00"
                    talent="Sarah Chen (colorist)"
                    status="BLOCKED"
                    blockedReason="Czeka na zakończenie montażu"
                  />
                </div>
              </div>

              <div className="bg-white p-4 rounded border-2 border-indigo-200">
                <p className="font-semibold mb-2">📊 Graficzny timeline (oś czasu)</p>
                <div className="bg-gradient-to-r from-blue-100 to-purple-100 p-4 rounded">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-32 text-xs">18 gru</div>
                      <div className="flex-1 h-8 bg-green-400 rounded flex items-center px-2 text-xs">
                        Zdjęcia (IN PROGRESS)
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 text-xs">19-21 gru</div>
                      <div className="flex-1 h-8 bg-blue-300 rounded flex items-center px-2 text-xs">
                        Montaż (PLANNED)
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-32 text-xs">22 gru</div>
                      <div className="flex-1 h-8 bg-yellow-300 rounded flex items-center px-2 text-xs">
                        Color (BLOCKED)
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-4 rounded border-2 border-indigo-200">
                <p className="font-semibold mb-2">🎯 Aktualne ETA projektu</p>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                  <div>
                    <p className="text-sm text-gray-600">Przewidywane dostarczenie:</p>
                    <p className="text-xl font-bold text-green-700">24 grudnia 2025</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">ON TRACK</Badge>
                </div>
              </div>

              <div className="bg-white p-4 rounded border-2 border-red-200">
                <p className="font-semibold mb-2 text-red-900">⚠️ Oznaczenia opóźnionych tasków</p>
                <div className="space-y-2 text-sm">
                  <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                    <p className="font-semibold text-red-900">Task: Montaż wstępny</p>
                    <p className="text-xs text-red-700 mt-1">Opóźnienie: +2 dni (planowane zakończenie: 21 gru, rzeczywiste: 23 gru)</p>
                    <p className="text-xs text-red-700">Nowe ETA projektu: 26 grudnia (było: 24 grudnia)</p>
                    <div className="mt-2 space-y-1">
                      <p className="text-xs font-semibold">Sugestie systemu:</p>
                      <p className="text-xs">→ Przypisz dodatkowego editora aby przyspieszyć</p>
                      <p className="text-xs">→ Przenieś color grading na inny dzień</p>
                      <p className="text-xs">→ Rozważ uproszczenie montażu</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* 7. Widok Klienta */}
      <Card className="p-6 border-2 border-teal-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Eye className="w-6 h-6 text-teal-600" />
          7. Widok KLIENTA
        </h3>
        
        <div className="space-y-4">
          <div className="bg-teal-50 rounded-lg p-4">
            <p className="text-sm text-gray-800 mb-4">
              <strong>Zasada:</strong> Klient widzi tylko high-level info bez szczegółów wewnętrznej siatki tasków.
            </p>
            
            <div className="space-y-3">
              <div className="bg-white p-4 rounded border-2 border-teal-200">
                <p className="font-semibold mb-3">Klient widzi:</p>
                
                <div className="space-y-3">
                  <div className="p-3 bg-teal-50 rounded">
                    <p className="text-sm font-semibold">📊 Ogólny status projektu</p>
                    <div className="mt-2 flex items-center gap-4">
                      <div className="flex-1 bg-gray-200 rounded-full h-3">
                        <div className="bg-teal-500 h-3 rounded-full" style={{width: '60%'}}></div>
                      </div>
                      <span className="text-sm font-semibold">60% ukończone</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-2">3 z 5 etapów zakończonych</p>
                  </div>

                  <div className="p-3 bg-green-50 rounded border-2 border-green-200">
                    <p className="text-sm font-semibold text-green-900">🎯 Przewidywana data dostarczenia (ETA)</p>
                    <p className="text-2xl font-bold text-green-700 mt-1">24 grudnia 2025</p>
                    <p className="text-xs text-gray-600 mt-1">Projekt on track ✓</p>
                  </div>

                  <div className="p-3 bg-blue-50 rounded">
                    <p className="text-sm font-semibold text-blue-900">📍 Aktualny etap</p>
                    <p className="text-lg font-bold text-blue-700 mt-1">Jesteśmy w trakcie montażu</p>
                    <p className="text-xs text-gray-600 mt-1">Twój projekt jest aktywnie realizowany przez naszą ekipę</p>
                  </div>

                  <div className="p-3 bg-gray-50 rounded border border-gray-200">
                    <p className="text-xs text-gray-500 italic">
                      Uwaga: Klient NIE widzi szczegółów typu: kto konkretnie pracuje, ile tasków zostało, wewnętrzne opóźnienia (o ile nie wpływają na finalny deadline)
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
                <p className="font-semibold mb-2 text-yellow-900">⚠️ Jeśli pojawi się opóźnienie wpływające na deadline:</p>
                <div className="bg-white p-3 rounded mt-2">
                  <p className="text-sm font-semibold text-red-900">Twój projekt wymaga więcej czasu</p>
                  <p className="text-xs text-gray-700 mt-1">
                    Nowa przewidywana data dostarczenia: <strong>28 grudnia</strong> (było: 24 grudnia)
                  </p>
                  <p className="text-xs text-gray-700 mt-2">
                    Powód: Montaż wymaga dodatkowego czasu aby zapewnić najwyższą jakość. Nasz zespół pracuje nad jak najszybszym zakończeniem.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Podsumowanie */}
      <Card className="p-6 bg-gradient-to-r from-green-50 to-teal-50 border-2 border-green-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          Podsumowanie: Kluczowe zasady systemu schedulingu
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded border-l-4 border-green-500">
            <p className="font-semibold mb-1">✓ Dependencies są sztywne</p>
            <p className="text-xs text-gray-600">Montaż NIE zacznie się przed zdjęciami. System egzekwuje kolejność.</p>
          </div>
          <div className="bg-white p-4 rounded border-l-4 border-green-500">
            <p className="font-semibold mb-1">✓ Dostępność talentów jest krytyczna</p>
            <p className="text-xs text-gray-600">Jeden talent nie może być w dwóch miejscach. System to waliduje.</p>
          </div>
          <div className="bg-white p-4 rounded border-l-4 border-green-500">
            <p className="font-semibold mb-1">✓ ETA jest dynamiczne</p>
            <p className="text-xs text-gray-600">Każda zmiana statusu taska → przeliczenie całego harmonogramu.</p>
          </div>
          <div className="bg-white p-4 rounded border-l-4 border-green-500">
            <p className="font-semibold mb-1">✓ Admin widzi wszystko, klient widzi high-level</p>
            <p className="text-xs text-gray-600">Różne poziomy szczegółowości dla różnych użytkowników.</p>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Helper Components

function TaskFlowBadge({ label, color }: { label: string; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-100 text-blue-800',
    purple: 'bg-purple-100 text-purple-800',
    orange: 'bg-orange-100 text-orange-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    pink: 'bg-pink-100 text-pink-800',
    green: 'bg-green-100 text-green-800',
  };
  
  return (
    <Badge className={colorClasses[color] || 'bg-gray-100 text-gray-800'}>
      {label}
    </Badge>
  );
}

function DependencyRow({ 
  taskName, 
  dependencies, 
  status, 
  blockedReason 
}: { 
  taskName: string; 
  dependencies: string[]; 
  status: string;
  blockedReason?: string;
}) {
  const statusColors: Record<string, string> = {
    DONE: 'bg-green-100 text-green-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    PLANNED: 'bg-gray-100 text-gray-800',
    BLOCKED: 'bg-yellow-100 text-yellow-800',
  };
  
  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
      <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
      <div className="flex-1">
        <p className="font-semibold text-sm">{taskName}</p>
        {dependencies.length > 0 ? (
          <p className="text-xs text-gray-600">Depends on: {dependencies.join(', ')}</p>
        ) : (
          <p className="text-xs text-gray-600">No dependencies</p>
        )}
        {blockedReason && (
          <p className="text-xs text-yellow-700 mt-1">⚠️ {blockedReason}</p>
        )}
      </div>
    </div>
  );
}

function StatusCard({ status, icon, color }: { status: string; icon: React.ReactNode; color: string }) {
  const colorClasses: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-300 text-blue-900',
    green: 'bg-green-50 border-green-300 text-green-900',
    emerald: 'bg-emerald-50 border-emerald-300 text-emerald-900',
    red: 'bg-red-50 border-red-300 text-red-900',
    yellow: 'bg-yellow-50 border-yellow-300 text-yellow-900',
  };
  
  return (
    <div className={`p-3 rounded border-2 ${colorClasses[color]} flex flex-col items-center gap-2`}>
      <div className="w-8 h-8">{icon}</div>
      <p className="text-xs font-semibold text-center">{status}</p>
    </div>
  );
}

function TimelineTask({ 
  date, 
  name, 
  roles, 
  status 
}: { 
  date: string; 
  name: string; 
  roles: string[]; 
  status: string;
}) {
  return (
    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded border-l-4 border-blue-500">
      <div className="w-32 text-sm font-semibold text-gray-700">{date}</div>
      <div className="flex-1">
        <p className="font-semibold text-sm">{name}</p>
        <p className="text-xs text-gray-600">Roles: {roles.join(', ')}</p>
      </div>
      <Badge className="bg-green-100 text-green-800 text-xs">{status}</Badge>
    </div>
  );
}

function EventBadge({ label }: { label: string }) {
  return (
    <div className="px-3 py-1 bg-pink-100 text-pink-800 rounded text-xs font-semibold">
      {label}
    </div>
  );
}

function AdminTaskRow({ 
  name, 
  scheduled, 
  talent, 
  status,
  blockedReason 
}: { 
  name: string; 
  scheduled: string; 
  talent: string; 
  status: string;
  blockedReason?: string;
}) {
  const statusColors: Record<string, string> = {
    IN_PROGRESS: 'bg-green-100 text-green-800',
    PLANNED: 'bg-blue-100 text-blue-800',
    BLOCKED: 'bg-yellow-100 text-yellow-800',
    DONE: 'bg-emerald-100 text-emerald-800',
  };
  
  return (
    <div className="flex items-center gap-3 p-2 bg-gray-50 rounded">
      <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
      <div className="flex-1">
        <p className="font-semibold text-xs">{name}</p>
        <p className="text-xs text-gray-600">{scheduled} • {talent}</p>
        {blockedReason && (
          <p className="text-xs text-yellow-700 mt-1">⚠️ {blockedReason}</p>
        )}
      </div>
    </div>
  );
}
