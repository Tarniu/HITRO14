import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Package, 
  Users, 
  Calendar, 
  DollarSign, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  Clock,
  Video,
  Camera,
  Film,
  Palette,
  Music,
  Briefcase,
  TrendingUp,
  ShieldAlert
} from 'lucide-react';

export function OrderLogicDocumentation() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
        <h2 className="text-3xl font-bold mb-3 flex items-center gap-3">
          <Briefcase className="w-8 h-8 text-indigo-600" />
          Logika Zamówień w Systemie Hitro
        </h2>
        <p className="text-lg text-gray-700">
          Szczegółowe wyjaśnienie dla founderów: jak działają pakiety, zadania, role, auto-booking i kalkulacja marży
        </p>
      </Card>

      {/* Dlaczego to jest skomplikowane */}
      <Card className="p-6 border-2 border-orange-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-orange-600" />
          Dlaczego logika zamówień jest złożona?
        </h3>
        
        <div className="space-y-4">
          <div className="bg-orange-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Kluczowe czynniki złożoności:</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="font-bold text-orange-900">1</span>
                </div>
                <div>
                  <p className="font-semibold">Zależności między zadaniami</p>
                  <p className="text-sm text-gray-700">Montaż nie może zacząć się przed nagraniem. Korekcja koloru wymaga zakończonego montażu. Każde zadanie musi czekać na poprzednie.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="font-bold text-orange-900">2</span>
                </div>
                <div>
                  <p className="font-semibold">Konflikty kalendarzowe</p>
                  <p className="text-sm text-gray-700">Jeden talent nie może być w dwóch miejscach jednocześnie. Sprzęt (kamera, światło) też nie. Lokacje mają ograniczoną dostępność.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="font-bold text-orange-900">3</span>
                </div>
                <div>
                  <p className="font-semibold">Wielokrotność ról i zadań</p>
                  <p className="text-sm text-gray-700">Większe projekty = więcej dni zdjęciowych, więcej montażystów, więcej formatów do wyeksportowania. Złożoność rośnie wykładniczo, nie liniowo.</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="font-bold text-orange-900">4</span>
                </div>
                <div>
                  <p className="font-semibold">Ukryte koszty i marża</p>
                  <p className="text-sm text-gray-700">Klient płaci cenę pakietu (np. 15 000 PLN). Ale wewnętrzny koszt to suma: talenty + sprzęt + lokacje + inne. Marża musi być pozytywna.</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-lg p-4">
            <p className="font-semibold text-red-900 mb-2">⚠️ Kluczowa zasada biznesowa:</p>
            <p className="text-sm text-gray-800">
              Im więcej zadań i ról w projekcie, tym większe prawdopodobieństwo, że auto-booking "wysypie się" 
              (brak dostępnych talentów, konflikty, przekroczenie budżetu). Dlatego większe projekty wymagają 
              większego nadzoru admina.
            </p>
          </div>
        </div>
      </Card>

      {/* Trzy pakiety przykładowe */}
      <Card className="p-6 border-2 border-blue-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Package className="w-6 h-6 text-blue-600" />
          Trzy typowe pakiety produkcyjne
        </h3>

        <div className="space-y-6">
          {/* MINI */}
          <div className="bg-green-50 border-2 border-green-300 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-green-900">Pakiet "Mini"</h4>
              <Badge className="bg-green-600 text-white">Najprostszy</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">📋 Zadania (1):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Nagranie 1h krótkiego video social media</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">👥 Role (1):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Camera Operator</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">📅 Timeline:</p>
                <p className="text-sm ml-4">1 dzień (wszystko w jednym dniu)</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">💰 Koszt i marża (przykład):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Koszt wewnętrzny: 800 PLN</li>
                  <li>• Cena dla klienta: 1 200 PLN</li>
                  <li className="text-green-700 font-semibold">• Marża: 400 PLN (33%)</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded p-3">
              <p className="text-sm text-green-900">
                <strong>Dlaczego to proste:</strong> 1 zadanie = 1 rola = 1 data. Auto-booking: 
                znajdź dostępnego Camera Operatora w danym dniu i lokalizacji. Brak zależności między zadaniami.
              </p>
            </div>
          </div>

          {/* STANDARD */}
          <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-blue-900">Pakiet "Standard"</h4>
              <Badge className="bg-blue-600 text-white">Średnia złożoność</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">📋 Zadania (5):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>1. Pre-production call (1h)</li>
                  <li>2. Zdjęcia video (1 dzień, 6h)</li>
                  <li>3. Montaż wersji roboczej (2 dni)</li>
                  <li>4. Jedna runda poprawek (1 dzień)</li>
                  <li>5. Finalny export i dostarczenie</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">👥 Role (3–4):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Director (opcjonalnie)</li>
                  <li>• Camera Operator</li>
                  <li>• Editor</li>
                  <li>• Sound Engineer (opcjonalnie)</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">📅 Timeline:</p>
                <p className="text-sm ml-4">7–10 dni (rozłożone w czasie)</p>
                <ul className="text-xs space-y-1 ml-4 mt-2 text-gray-600">
                  <li>Dzień 1: Pre-production</li>
                  <li>Dzień 2: Zdjęcia</li>
                  <li>Dzień 3–5: Montaż</li>
                  <li>Dzień 6–7: Poprawki</li>
                  <li>Dzień 8: Export</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">💰 Koszt i marża (przykład):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Talenty: 3 500 PLN</li>
                  <li>• Sprzęt: 800 PLN</li>
                  <li>• Lokacja: 500 PLN</li>
                  <li>• Inne: 200 PLN</li>
                  <li className="font-semibold">• Koszt całkowity: 5 000 PLN</li>
                  <li>• Cena dla klienta: 7 500 PLN</li>
                  <li className="text-blue-700 font-semibold">• Marża: 2 500 PLN (33%)</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded p-3">
              <p className="text-sm text-blue-900">
                <strong>Dlaczego to trudniejsze:</strong> Potrzeba koordynacji kilku osób w różnych dniach. 
                Zależności: montaż dopiero po zdjęciach. Auto-booking sprawdza dostępność Editora w Dzień 3–5, 
                Camera w Dzień 2. Ryzyko konfliktu kalendarza.
              </p>
            </div>
          </div>

          {/* ADVANCED/CAMPAIGN */}
          <div className="bg-purple-50 border-2 border-purple-300 rounded-lg p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-xl font-bold text-purple-900">Pakiet "Advanced / Campaign"</h4>
              <Badge className="bg-purple-600 text-white">Najwyższa złożoność</Badge>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">📋 Zadania (20–30):</p>
                <div className="text-sm space-y-2 ml-4">
                  <div>
                    <p className="font-semibold">Pre-production (3–5 zadań):</p>
                    <ul className="text-xs ml-4 space-y-1">
                      <li>• Scenariusz i concept</li>
                      <li>• Casting</li>
                      <li>• Location scouting</li>
                      <li>• Produkcja grafik/moodboardów</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold">Production (5–10 zadań):</p>
                    <ul className="text-xs ml-4 space-y-1">
                      <li>• Dzień zdjęciowy 1 (6–8h)</li>
                      <li>• Dzień zdjęciowy 2 (6–8h)</li>
                      <li>• Dzień zdjęciowy 3 (opcjonalnie)</li>
                      <li>• Sesja foto (2–4h)</li>
                      <li>• Nagrania dodatkowe (B-roll, drone)</li>
                    </ul>
                  </div>
                  <div>
                    <p className="font-semibold">Post-production (10–15 zadań):</p>
                    <ul className="text-xs ml-4 space-y-1">
                      <li>• Montaż wersji roboczej (główne video)</li>
                      <li>• Montaż wersji skróconych (4–5 formatów)</li>
                      <li>• Korekcja koloru (każda wersja)</li>
                      <li>• Motion graphics / napisy</li>
                      <li>• Mastering audio</li>
                      <li>• Eksport + backup + dostawa</li>
                    </ul>
                  </div>
                </div>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">👥 Role (7–10):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Director</li>
                  <li>• Camera Operator 1 (główny)</li>
                  <li>• Camera Operator 2 (drugi kąt)</li>
                  <li>• Gaffer / Oświetleniowiec</li>
                  <li>• Sound Engineer</li>
                  <li>• Editor (główny montażysta)</li>
                  <li>• Colorist</li>
                  <li>• Motion Designer</li>
                  <li>• Photographer (opcjonalnie)</li>
                  <li>• Producer / Coordinator</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">📅 Timeline:</p>
                <p className="text-sm ml-4">4–6 tygodni (rozłożone)</p>
                <ul className="text-xs space-y-1 ml-4 mt-2 text-gray-600">
                  <li>Tydzień 1: Pre-production</li>
                  <li>Tydzień 2: Dni zdjęciowe (3–5 dni)</li>
                  <li>Tydzień 3–4: Montaż główny</li>
                  <li>Tydzień 5: Color grading + motion</li>
                  <li>Tydzień 6: Poprawki + finalizacja</li>
                </ul>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 mb-2">💰 Koszt i marża (przykład):</p>
                <ul className="text-sm space-y-1 ml-4">
                  <li>• Talenty: 25 000 PLN</li>
                  <li>• Sprzęt: 8 000 PLN</li>
                  <li>• Lokacje: 5 000 PLN</li>
                  <li>• Inne (catering, transport): 2 000 PLN</li>
                  <li className="font-semibold">• Koszt całkowity: 40 000 PLN</li>
                  <li>• Cena dla klienta: 60 000 PLN</li>
                  <li className="text-purple-700 font-semibold">• Marża: 20 000 PLN (33%)</li>
                </ul>
              </div>
            </div>
            
            <div className="mt-4 bg-white rounded p-3">
              <p className="text-sm text-purple-900">
                <strong>Dlaczego to bardzo złożone:</strong> Dziesiątki zadań z wieloma zależnościami. 
                Kilka osób (7–10 ról) musi być koordynowanych w różnych dniach. Duże ryzyko konfliktów: 
                editor może być zajęty, colorist niedostępny, sprzęt zabookowany gdzie indziej. 
                Auto-booking prawdopodobnie wygeneruje błędy → potrzebna ręczna interwencja admina.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* System Flow Diagram */}
      <Card className="p-6 border-2 border-indigo-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <ArrowRight className="w-6 h-6 text-indigo-600" />
          Diagram przepływu: od pakietu do wykonania
        </h3>

        <div className="space-y-6">
          {/* Swimlanes */}
          <div className="grid grid-cols-1 gap-6">
            {/* KLIENT Swimlane */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-5">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-green-700" />
                TOR 1: KLIENT
              </h4>
              
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 min-w-[200px]">
                  <p className="text-sm font-semibold mb-2">1. Wybór pakietu</p>
                  <p className="text-xs text-gray-600">Klient przegląda pakiety (Mini / Standard / Advanced)</p>
                  <Badge className="mt-2 bg-green-100 text-green-800">Widzi: nazwę, opis, cenę końcową</Badge>
                </div>
                
                <ArrowRight className="w-6 h-6 text-green-600 flex-shrink-0" />
                
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 min-w-[200px]">
                  <p className="text-sm font-semibold mb-2">2. Wybór parametrów</p>
                  <p className="text-xs text-gray-600">Data, lokalizacja, style/vibe, funkcjonalność</p>
                </div>
                
                <ArrowRight className="w-6 h-6 text-green-600 flex-shrink-0" />
                
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 min-w-[200px]">
                  <p className="text-sm font-semibold mb-2">3. Złożenie zamówienia</p>
                  <p className="text-xs text-gray-600">System tworzy zamówienie i uruchamia auto-booking</p>
                  <Badge className="mt-2 bg-yellow-100 text-yellow-800">Status: Processing</Badge>
                </div>
                
                <ArrowRight className="w-6 h-6 text-green-600 flex-shrink-0" />
                
                <div className="bg-white rounded-lg p-4 border-2 border-green-300 min-w-[200px]">
                  <p className="text-sm font-semibold mb-2">4. Otrzymuje potwierdzenie</p>
                  <p className="text-xs text-gray-600">Ekipa przypisana, harmonogram gotowy</p>
                  <Badge className="mt-2 bg-green-100 text-green-800">Status: Confirmed</Badge>
                  <p className="text-xs text-gray-500 mt-2">⚠️ NIE widzi stawek talentów!</p>
                </div>
              </div>
            </div>

            {/* SYSTEM Swimlane */}
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-lg p-5">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-700" />
                TOR 2: SYSTEM (Auto-booking)
              </h4>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  <div className="bg-white rounded-lg p-4 border-2 border-blue-300 min-w-[220px]">
                    <p className="text-sm font-semibold mb-2">A. Generowanie zadań</p>
                    <p className="text-xs text-gray-600">Pakiet → lista predefiniowanych zadań</p>
                    <div className="mt-2 text-xs">
                      <p>Mini: 1 zadanie</p>
                      <p>Standard: 5 zadań</p>
                      <p>Advanced: 20–30 zadań</p>
                    </div>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-blue-300 min-w-[220px]">
                    <p className="text-sm font-semibold mb-2">B. Przypisanie ról</p>
                    <p className="text-xs text-gray-600">Każde zadanie → wymagane role</p>
                    <div className="mt-2 text-xs space-y-1">
                      <p>• Zdjęcia → Camera, Sound</p>
                      <p>• Montaż → Editor</p>
                      <p>• Color → Colorist</p>
                    </div>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-blue-300 min-w-[220px]">
                    <p className="text-sm font-semibold mb-2">C. Matching talentów</p>
                    <p className="text-xs text-gray-600">Dla każdej roli:</p>
                    <div className="mt-2 text-xs space-y-1">
                      <CheckCircle className="w-3 h-3 inline text-green-600" /> Sprawdź rolę
                      <br />
                      <CheckCircle className="w-3 h-3 inline text-green-600" /> Sprawdź dostępność
                      <br />
                      <CheckCircle className="w-3 h-3 inline text-green-600" /> Sprawdź lokalizację
                      <br />
                      <CheckCircle className="w-3 h-3 inline text-green-600" /> Sprawdź budżet
                    </div>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-blue-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-blue-300 min-w-[220px]">
                    <p className="text-sm font-semibold mb-2">D. Walidacja</p>
                    <p className="text-xs text-gray-600 mb-2">Sprawdzenie:</p>
                    <div className="text-xs space-y-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Brak konfliktów kalendarza?</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Budżet OK?</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span>Wszyscy dostępni?</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Rozgałęzienie: sukces vs błąd */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-100 border-2 border-green-400 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="w-5 h-5 text-green-700" />
                      <p className="font-semibold text-green-900">✅ Sukces</p>
                    </div>
                    <p className="text-xs text-gray-700">
                      Wszystkie role przypisane, brak konfliktów, budżet OK → Status: AUTO_MATCHED
                    </p>
                  </div>
                  
                  <div className="bg-red-100 border-2 border-red-400 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <XCircle className="w-5 h-5 text-red-700" />
                      <p className="font-semibold text-red-900">❌ Błąd</p>
                    </div>
                    <p className="text-xs text-gray-700 mb-2">
                      Brak talentu / konflikt / przekroczony budżet → Status: NEEDS_ADMIN_REVIEW
                    </p>
                    <p className="text-xs text-red-800">Przekazuje do admina ↓</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ADMIN Swimlane */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 border-2 border-orange-300 rounded-lg p-5">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-orange-700" />
                TOR 3: ADMIN (Ręczne zarządzanie)
              </h4>
              
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-4 border-2 border-orange-300">
                  <p className="text-sm font-semibold mb-3">Widok admina: Szczegóły zamówienia</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-2">📋 Lista zadań z przypisanymi rolami</p>
                      <div className="text-xs space-y-1 text-gray-600">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-3 h-3 text-green-600" />
                          <span>Zadanie 1: Zdjęcia → Camera OK</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <XCircle className="w-3 h-3 text-red-600" />
                          <span>Zadanie 2: Montaż → Editor BRAK</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-3 h-3 text-yellow-600" />
                          <span>Zadanie 3: Color → Colorist KONFLIKT</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-xs font-semibold text-gray-700 mb-2">💰 Kalkulacja kosztów i marży</p>
                      <div className="text-xs space-y-1">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Talenty:</span>
                          <span className="font-mono">3 500 PLN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Sprzęt:</span>
                          <span className="font-mono">800 PLN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Lokacja:</span>
                          <span className="font-mono">500 PLN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Inne:</span>
                          <span className="font-mono">200 PLN</span>
                        </div>
                        <div className="border-t pt-1 flex justify-between font-semibold">
                          <span>Koszt całkowity:</span>
                          <span className="font-mono">5 000 PLN</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Cena dla klienta:</span>
                          <span className="font-mono">7 500 PLN</span>
                        </div>
                        <div className="border-t pt-1 flex justify-between font-bold text-green-700">
                          <span>Marża brutto:</span>
                          <span className="font-mono">2 500 PLN (33%)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-300 min-w-[200px]">
                    <p className="text-sm font-semibold mb-2">1. Przegląd problemu</p>
                    <p className="text-xs text-gray-600">Zobacz błędy auto-bookingu</p>
                    <Badge className="mt-2 bg-red-100 text-red-800">Brak Editor</Badge>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-orange-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-300 min-w-[200px]">
                    <p className="text-sm font-semibold mb-2">2. Ręczne przypisanie</p>
                    <p className="text-xs text-gray-600">Wybierz talent z listy dostępnych</p>
                    <p className="text-xs text-orange-700 mt-1">lub zmień parametry (data, budżet)</p>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-orange-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-300 min-w-[200px]">
                    <p className="text-sm font-semibold mb-2">3. Walidacja marży</p>
                    <p className="text-xs text-gray-600">Sprawdź czy marża jest OK</p>
                    <div className="mt-2 text-xs">
                      <p className="text-green-700">✓ Marża: 2 500 PLN (33%)</p>
                    </div>
                  </div>
                  
                  <ArrowRight className="w-6 h-6 text-orange-600 flex-shrink-0" />
                  
                  <div className="bg-white rounded-lg p-4 border-2 border-orange-300 min-w-[200px]">
                    <p className="text-sm font-semibold mb-2">4. Akceptacja</p>
                    <p className="text-xs text-gray-600">Zatwierdź zamówienie</p>
                    <Badge className="mt-2 bg-green-100 text-green-800">Status: Accepted</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Zasada owner roles */}
      <Card className="p-6 border-2 border-red-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-red-600" />
          Zasada "Owner Roles" – jeden talent per rola w projekcie
        </h3>
        
        <div className="space-y-4">
          <div className="bg-red-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3 text-red-900">Kluczowa reguła biznesowa:</h4>
            <p className="text-sm text-gray-800 mb-3">
              Dla ról typu "owner" (Editor, Director, Colorist, Producer) obowiązuje zasada:
              <strong> jeden projekt = jeden talent w danej roli</strong>.
            </p>
            
            <div className="bg-white rounded p-3 mb-3">
              <p className="text-sm font-semibold mb-2">Dlaczego?</p>
              <ul className="text-sm space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <span className="text-red-600">•</span>
                  <span><strong>Spójność kreatywna:</strong> Editor A ma określoną wizję montażu. Jeśli nagle pojawi się Editor B, to będzie chaos (różne style, różne podejścia).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600">•</span>
                  <span><strong>Odpowiedzialność:</strong> Klient ma jednego głównego kontaktu dla danej fazy (np. jeden Director odpowiada za całość realizacji).</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600">•</span>
                  <span><strong>Unikanie konfliktów:</strong> Dwa talenty na tej samej roli mogą mieć różne pomysły i tworzyć konflikty decyzyjne.</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-300 rounded p-3">
              <p className="text-sm font-semibold mb-2">⚠️ Wyjątek:</p>
              <p className="text-sm text-gray-700">
                Jeśli projekt jest podzielony na <strong>subprojekty</strong> (np. kampania składa się z 5 oddzielnych video, 
                każde z osobnym budżetem i harmonogramem), wtedy każdy subprojekt może mieć swojego Editora.
              </p>
            </div>
          </div>

          <div className="bg-white border-2 border-red-200 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Diagram walidacji przy przypisywaniu talentów:</h4>
            
            <div className="flex items-start gap-4">
              <div className="flex-1 space-y-3">
                <div className="bg-blue-50 rounded p-3">
                  <p className="text-sm font-semibold mb-1">Krok 1: Admin próbuje przypisać talent</p>
                  <p className="text-xs text-gray-600">Np. przypisuję "Editor B" do zadania montażowego w projekcie X</p>
                </div>
                
                <div className="flex justify-center">
                  <ArrowRight className="w-6 h-6 text-gray-400 rotate-90" />
                </div>
                
                <div className="bg-purple-50 rounded p-3">
                  <p className="text-sm font-semibold mb-1">Krok 2: System sprawdza</p>
                  <p className="text-xs text-gray-600 mb-2">"Czy rola Editor jest już obsadzona w tym projekcie?"</p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="bg-green-100 border border-green-300 rounded p-2">
                      <p className="text-xs font-semibold text-green-900">NIE</p>
                      <p className="text-xs text-gray-700 mt-1">Przypisz talent → OK</p>
                    </div>
                    <div className="bg-red-100 border border-red-300 rounded p-2">
                      <p className="text-xs font-semibold text-red-900">TAK</p>
                      <p className="text-xs text-gray-700 mt-1">Blokuj przypisanie</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex justify-center">
                  <ArrowRight className="w-6 h-6 text-red-600 rotate-90" />
                </div>
                
                <div className="bg-red-100 border-2 border-red-400 rounded p-3">
                  <p className="text-sm font-semibold mb-1 text-red-900">Krok 3: Komunikat dla admina</p>
                  <div className="bg-white rounded p-2 mt-2">
                    <p className="text-xs text-red-800">
                      <AlertTriangle className="w-4 h-4 inline mr-1" />
                      <strong>Błąd:</strong> Rola "Editor" jest już obsadzona w tym projekcie przez "Editor A". 
                      Nie możesz dodać kolejnego talentu w tej samej roli. 
                      <br />
                      <span className="text-blue-700 underline cursor-pointer">Zmień przypisaną osobę</span> zamiast dodawać nową.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded p-4">
            <h4 className="font-semibold mb-2">Role z ograniczeniem "owner" (jeden per projekt):</h4>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-purple-100 text-purple-800">Editor</Badge>
              <Badge className="bg-purple-100 text-purple-800">Director</Badge>
              <Badge className="bg-purple-100 text-purple-800">Colorist</Badge>
              <Badge className="bg-purple-100 text-purple-800">Producer</Badge>
              <Badge className="bg-purple-100 text-purple-800">Motion Designer</Badge>
            </div>
            
            <h4 className="font-semibold mb-2 mt-4">Role bez ograniczenia (można mieć wielu):</h4>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-800">Camera Operator</Badge>
              <Badge className="bg-blue-100 text-blue-800">Sound Engineer</Badge>
              <Badge className="bg-blue-100 text-blue-800">Gaffer</Badge>
              <Badge className="bg-blue-100 text-blue-800">Photographer</Badge>
            </div>
            <p className="text-xs text-gray-600 mt-2">
              (Można mieć 2 operatorów kamery, kilku fotografów, itd. – bo to role wykonawcze, nie decyzyjne)
            </p>
          </div>
        </div>
      </Card>

      {/* Timeline visualization */}
      <Card className="p-6 border-2 border-purple-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-6 h-6 text-purple-600" />
          Rozłożenie zadań w czasie – przykład pakietu Standard
        </h3>
        
        <div className="bg-purple-50 rounded-lg p-4">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-24 text-sm font-semibold text-gray-700">Dzień 1</div>
              <div className="flex-1 bg-blue-200 rounded p-2 text-sm">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4" />
                  <span>Pre-production call (1h)</span>
                </div>
                <p className="text-xs text-gray-700 mt-1">Role: Director, Producer</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-24 text-sm font-semibold text-gray-700">Dzień 2</div>
              <div className="flex-1 bg-green-200 rounded p-2 text-sm">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4" />
                  <span>Zdjęcia video (6h)</span>
                </div>
                <p className="text-xs text-gray-700 mt-1">Role: Director, Camera Operator, Sound Engineer</p>
                <p className="text-xs text-yellow-700 mt-1">⚠️ Wymaga: sprzęt (kamera, światło, mikrofon), lokacja</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-24 text-sm font-semibold text-gray-700">Dzień 3–5</div>
              <div className="flex-1 bg-orange-200 rounded p-2 text-sm">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  <span>Montaż wersji roboczej (2 dni)</span>
                </div>
                <p className="text-xs text-gray-700 mt-1">Role: Editor</p>
                <p className="text-xs text-blue-700 mt-1">📌 Zależność: może zacząć dopiero po zakończeniu Dnia 2 (zdjęcia)</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-24 text-sm font-semibold text-gray-700">Dzień 6–7</div>
              <div className="flex-1 bg-yellow-200 rounded p-2 text-sm">
                <div className="flex items-center gap-2">
                  <Film className="w-4 h-4" />
                  <span>Jedna runda poprawek (1 dzień)</span>
                </div>
                <p className="text-xs text-gray-700 mt-1">Role: Editor</p>
                <p className="text-xs text-blue-700 mt-1">📌 Zależność: może zacząć dopiero po akceptacji wersji roboczej (Dzień 5)</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="w-24 text-sm font-semibold text-gray-700">Dzień 8</div>
              <div className="flex-1 bg-purple-200 rounded p-2 text-sm">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4" />
                  <span>Finalny export i dostarczenie</span>
                </div>
                <p className="text-xs text-gray-700 mt-1">Role: Editor</p>
                <p className="text-xs text-blue-700 mt-1">📌 Zależność: dopiero po zakończeniu poprawek (Dzień 7)</p>
              </div>
            </div>
          </div>
          
          <div className="mt-4 bg-white rounded p-3">
            <p className="text-sm font-semibold mb-2">System automatycznie dba o:</p>
            <ul className="text-sm space-y-1 text-gray-700">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Nie nakładanie się zadań dla tego samego talentu</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Nie nakładanie się użycia tego samego sprzętu</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Zachowanie zależności między zadaniami (montaż po zdjęciach)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span>Bufor czasowy między fazami (np. 1 dzień przerwy przed montażem)</span>
              </li>
            </ul>
          </div>
        </div>
      </Card>

      {/* Widok Admin vs Klient */}
      <Card className="p-6 border-2 border-teal-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-600" />
          Różnice: Widok KLIENTA vs Widok ADMINA
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Widok klienta */}
          <div className="bg-green-50 border-2 border-green-300 rounded-lg p-5">
            <h4 className="text-lg font-bold mb-4 text-green-900">👤 WIDOK KLIENTA</h4>
            
            <div className="bg-white rounded-lg p-4 space-y-3">
              <div>
                <p className="text-sm font-semibold mb-2">Pakiet "Standard"</p>
                <p className="text-xs text-gray-600 mb-2">
                  Profesjonalna produkcja video dla Twojej firmy. Obejmuje: pre-production, zdjęcia, montaż, poprawki i finalizację.
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Czas realizacji:</span>
                  <span className="text-sm font-semibold">7–10 dni</span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-sm text-gray-600">Cena:</span>
                  <span className="text-2xl font-bold text-green-700">7 500 PLN</span>
                </div>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-sm font-semibold mb-2">Co dostajesz:</p>
                <ul className="text-xs space-y-1 text-gray-700">
                  <li>✓ Konsultacja pre-production</li>
                  <li>✓ 1 dzień zdjęciowy (6h)</li>
                  <li>✓ Montaż wersji roboczej</li>
                  <li>✓ Jedna runda poprawek</li>
                  <li>✓ Finalizacja i dostarczenie plików</li>
                </ul>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-sm font-semibold mb-2">Ekipa:</p>
                <p className="text-xs text-gray-700">
                  Doświadczeni profesjonaliści: reżyser, operator kamery, montażysta
                </p>
                <Badge className="mt-2 bg-green-100 text-green-800">Automatyczny dobór ekipy</Badge>
              </div>
            </div>
            
            <div className="mt-4 bg-yellow-50 border border-yellow-300 rounded p-3">
              <p className="text-xs text-yellow-900">
                <strong>⚠️ Klient NIE widzi:</strong>
                <br />• Stawek godzinowych/dziennych talentów
                <br />• Kosztów wewnętrznych produkcji
                <br />• Marży
                <br />• Szczegółów przypisania talentów do zadań
              </p>
            </div>
          </div>

          {/* Widok admina */}
          <div className="bg-orange-50 border-2 border-orange-300 rounded-lg p-5">
            <h4 className="text-lg font-bold mb-4 text-orange-900">🛡️ WIDOK ADMINA</h4>
            
            <div className="bg-white rounded-lg p-4 space-y-3">
              <div>
                <p className="text-sm font-semibold mb-2">Zamówienie #ord_1234567890</p>
                <p className="text-xs text-gray-600 mb-2">
                  Klient: Jan Kowalski • Pakiet: Standard • Data: 15.12.2024
                </p>
                <Badge className="bg-green-100 text-green-800">Status: AUTO_MATCHED</Badge>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-sm font-semibold mb-2">📋 Zadania i przypisania:</p>
                <div className="text-xs space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-semibold">Pre-production (Dzień 1)</p>
                      <p className="text-gray-600">Director: Maria Nowak</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-semibold">Zdjęcia (Dzień 2)</p>
                      <p className="text-gray-600">Camera: Piotr Kowalczyk • Sound: Anna Zielińska</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="font-semibold">Montaż (Dzień 3–7)</p>
                      <p className="text-gray-600">Editor: Tomasz Lewandowski</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="border-t pt-3">
                <p className="text-sm font-semibold mb-2">💰 Kalkulacja kosztów:</p>
                <div className="text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Talenty (3 osoby):</span>
                    <span className="font-mono">3 500 PLN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Sprzęt (kamera, światło):</span>
                    <span className="font-mono">800 PLN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Lokacja (1 dzień):</span>
                    <span className="font-mono">500 PLN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Inne (transport, catering):</span>
                    <span className="font-mono">200 PLN</span>
                  </div>
                  <div className="border-t pt-1 flex justify-between font-semibold">
                    <span>Koszt całkowity:</span>
                    <span className="font-mono text-red-700">5 000 PLN</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cena dla klienta:</span>
                    <span className="font-mono">7 500 PLN</span>
                  </div>
                  <div className="border-t pt-1 flex justify-between font-bold text-green-700 bg-green-50 p-2 rounded">
                    <span>💎 Marża brutto:</span>
                    <span className="font-mono">2 500 PLN (33%)</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 bg-green-50 border border-green-300 rounded p-3">
              <p className="text-xs text-green-900">
                <strong>✅ Admin widzi wszystko:</strong>
                <br />• Szczegółowe przypisania talentów do zadań
                <br />• Stawki dzienne każdego talentu
                <br />• Pełen breakdown kosztów
                <br />• Marżę brutto i procent marży
                <br />• Status każdego zadania (OK / konflikt / brak talentu)
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Podsumowanie */}
      <Card className="p-6 bg-gradient-to-r from-gray-50 to-slate-100 border-2 border-gray-300">
        <h3 className="text-2xl font-bold mb-4">📝 Podsumowanie – jak myśleć o zamówieniu</h3>
        
        <div className="space-y-4">
          <div className="bg-white rounded-lg p-4">
            <h4 className="font-semibold mb-3">Łańcuch logiczny:</h4>
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              <div className="bg-indigo-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                1. Pakiet
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="bg-blue-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                2. Zadania
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="bg-purple-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                3. Role
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="bg-green-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                4. Auto-booking
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="bg-orange-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                5. Koszty
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <div className="bg-yellow-100 rounded px-3 py-2 text-sm font-semibold whitespace-nowrap">
                6. Marża
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold mb-2">Kluczowe punkty do zapamiętania:</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">1.</span>
                <span>
                  <strong>Pakiet to szablon:</strong> Każdy pakiet (Mini / Standard / Advanced) ma predefiniowaną 
                  listę zadań i ról. Klient wybiera pakiet, system generuje zadania automatycznie.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">2.</span>
                <span>
                  <strong>Auto-booking próbuje dopasować talenty:</strong> System filtruje po roli, dostępności, 
                  lokalizacji i budżecie. Jeśli się uda → AUTO_MATCHED. Jeśli nie → NEEDS_ADMIN_REVIEW.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">3.</span>
                <span>
                  <strong>Im większy projekt, tym większa złożoność:</strong> Więcej zadań = więcej zależności = 
                  większe ryzyko konfliktów. Projekty Advanced (20–30 zadań) prawie zawsze wymagają ręcznej interwencji.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">4.</span>
                <span>
                  <strong>Klient NIE widzi stawek talentów:</strong> Klient płaci cenę pakietu (np. 7 500 PLN). 
                  Admin widzi pełny breakdown kosztów i marżę.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">5.</span>
                <span>
                  <strong>Role "owner" są unikalne:</strong> Jeden projekt może mieć tylko jednego Editora, 
                  jednego Directora, jednego Colorista. System blokuje przypisanie drugiego talentu w tej samej roli.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-600 font-bold">6.</span>
                <span>
                  <strong>Marża brutto to kluczowy wskaźnik decyzyjny:</strong> Admin musi widzieć czy projekt jest 
                  rentowny (czy cena klienta pokrywa koszty + zapewnia sensowną marżę).
                </span>
              </li>
            </ul>
          </div>

          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4">
            <h4 className="font-semibold mb-2 text-green-900">✅ Cel systemu:</h4>
            <p className="text-sm text-gray-800">
              Zautomatyzować maksymalnie proces bookingu (zwłaszcza dla prostych projektów Mini), 
              ale dać adminowi pełną kontrolę i transparentność kosztów dla większych projektów, 
              gdzie auto-booking może nie wystarczyć.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
