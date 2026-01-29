import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { 
  Database, 
  Users, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowRight,
  TrendingUp,
  Shield,
  Code,
  Zap,
  Package
} from 'lucide-react';

export function DataModelEvolution() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <Card className="p-6 bg-gradient-to-r from-indigo-50 to-cyan-50 border-2 border-indigo-200">
        <h2 className="text-3xl font-bold mb-3 flex items-center gap-3">
          <Database className="w-8 h-8 text-indigo-600" />
          Ewolucja Modelu Danych: Od Pojedynczego Talentu do Wieloosobowych Pakietów
        </h2>
        <p className="text-lg text-gray-700">
          Jak przejść z prostego modelu "1 zamówienie = 1 talent" do rozbudowanego systemu zadań, ról i przypisań
        </p>
      </Card>

      {/* Obecne ograniczenia */}
      <Card className="p-6 border-2 border-red-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <AlertTriangle className="w-6 h-6 text-red-600" />
          Obecny Model: Ograniczenia
        </h3>
        
        <div className="space-y-4">
          <div className="bg-red-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Stan obecny: Order z pojedynczym assignedTalentId</h4>
            
            <div className="bg-white rounded-lg p-4 border-2 border-red-200">
              <p className="font-semibold mb-2 text-sm">Obecna struktura Order:</p>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
{`type Order = {
  id: string;
  clientId: string;
  packageId: string;
  date: string;
  locationId: string;
  status: string;
  
  // PROBLEM: Tylko JEDEN talent!
  assignedTalentId: string | null;
  assignedTalentName: string | null;
  
  totalPrice: number;
  // ...
}`}
              </pre>
            </div>
          </div>

          <div className="bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 text-red-900">Dlaczego to nie działa dla pakietów wieloosobowych?</h4>
            <div className="space-y-3">
              <LimitationCard
                number="1"
                title="Brak obsługi wielu ról"
                description="Pakiet 'Advanced' wymaga director + operator + editor + colorist + sound engineer + motion designer. Jedno pole assignedTalentId nie wystarczy."
                example="Przykład: Projekt reklamowy z 5 osobami w ekipie → niemożliwe do zapisania"
              />
              <LimitationCard
                number="2"
                title="Brak wielu tasków w czasie"
                description="Większe projekty mają wiele dni zdjęciowych, różne fazy (pre-prod, shoot, edit, color). Jedno pole date nie obsłuży harmonogramu."
                example="Przykład: 3 dni zdjęć + 5 dni montażu + 1 dzień color grading → niemożliwe do zaplanowania"
              />
              <LimitationCard
                number="3"
                title="Brak zasad unikalności ról owner"
                description="Nie ma mechanizmu który pilnuje, że na projekt jest JEDEN główny editor, JEDEN director, JEDEN colorist."
                example="Przykład: System może przez pomyłkę przypisać 2 editorów jako 'owner' → konflikt"
              />
              <LimitationCard
                number="4"
                title="Brak dependencies między zadaniami"
                description="Nie ma sposobu, aby określić że montaż musi czekać na zakończenie zdjęć."
                example="Przykład: System może zaplanować montaż PRZED zdjęciami → logiczny nonsens"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Docelowy Model */}
      <Card className="p-6 border-2 border-green-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <CheckCircle className="w-6 h-6 text-green-600" />
          Docelowy Model: Rozszerzony
        </h3>
        
        <div className="space-y-4">
          <div className="bg-green-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Nowa architektura: Order → Tasks → Assignments</h4>
            
            {/* Order */}
            <div className="bg-white rounded-lg p-4 border-2 border-green-200 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Package className="w-5 h-5 text-green-600" />
                <p className="font-semibold">Order (Rozszerzony)</p>
              </div>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
{`type Order = {
  id: string;
  clientId: string;
  packageType: 'Mini' | 'Standard' | 'Advanced' | 'custom';
  status: string;
  expectedDeliveryDate: string;
  currentETA: string; // dynamicznie przeliczane
  
  // LEGACY dla starych zamówień
  assignedTalentId?: string | null;
  
  // NOWE dla pakietów wieloosobowych
  tasks: OrderTask[];
  
  // Metadata
  totalBudget: number;
  currentCost: number;
  marginPercent: number;
  createdAt: string;
  // ...
}`}
              </pre>
            </div>

            {/* OrderTask */}
            <div className="bg-white rounded-lg p-4 border-2 border-blue-200 mb-4">
              <div className="flex items-center gap-2 mb-3">
                <Code className="w-5 h-5 text-blue-600" />
                <p className="font-semibold">OrderTask (Nowy)</p>
              </div>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
{`type OrderTask = {
  id: string;
  orderId: string;
  name: string; // "Zdjęcia dzień 1", "Montaż wstępny"
  type: 'preproduction' | 'shoot' | 'edit' | 'color' | 'export' | 'photo' | 'motion';
  
  // Czas
  durationEstimate: number; // w godzinach
  buffer: number; // zapas czasu
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string; // wypełniane w runtime
  actualEnd?: string;
  
  // Lokalizacja
  taskType: 'ON_SITE' | 'REMOTE';
  locationId?: string;
  
  // Dependencies
  dependencies: string[]; // lista taskIds, które muszą być DONE
  
  // Status
  status: 'PLANNED' | 'IN_PROGRESS' | 'DONE' | 'DELAYED' | 'BLOCKED';
  priority: 'low' | 'medium' | 'high' | 'critical';
  
  // Role i przypisania
  requiredRoles: Role[];
  assignments: TaskAssignment[];
  
  // Opcjonalnie
  deadlineInternal?: string;
  notes?: string;
}`}
              </pre>
            </div>

            {/* TaskAssignment */}
            <div className="bg-white rounded-lg p-4 border-2 border-purple-200">
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-5 h-5 text-purple-600" />
                <p className="font-semibold">TaskAssignment (Nowy)</p>
              </div>
              <pre className="bg-gray-50 p-3 rounded text-xs overflow-x-auto">
{`type TaskAssignment = {
  id: string;
  taskId: string;
  
  // Rola
  role: 'director' | 'camera_operator' | 'editor' | 'colorist' | 
        'sound_engineer' | 'photographer' | 'motion_designer' | 
        'gaffer' | 'grip' | 'producer';
  
  // Talent
  talentId: string;
  talentName: string;
  talentRate: number;
  
  // KLUCZOWE: Czy to rola "owner"?
  isOwnerRole: boolean; // true dla editor/director/colorist
  
  // Status
  status: 'PLANNED' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  
  // Matching metadata
  matchingScore?: number;
  autoAssigned: boolean;
  
  // Opcjonalnie
  confirmedAt?: string;
  notes?: string;
}`}
              </pre>
            </div>
          </div>

          {/* Typ Role */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Definicja ról (Role type):</h4>
            <pre className="bg-white p-3 rounded text-xs overflow-x-auto">
{`type Role = {
  id: string;
  name: 'director' | 'camera_operator' | 'editor' | 'colorist' | 
        'sound_engineer' | 'photographer' | 'motion_designer' | 
        'gaffer' | 'grip' | 'producer';
  
  // KLUCZOWE: Czy rola jest typu "owner"?
  isOwnerType: boolean; // true dla: editor, director, colorist
  
  // Metadata
  displayName: string;
  requiredForPackages: ('Mini' | 'Standard' | 'Advanced')[];
  averageDayRate: number;
}`}
            </pre>
            <p className="text-xs text-gray-600 mt-3">
              <strong>Zasada owner:</strong> Dla ról z <code>isOwnerType = true</code> może istnieć tylko JEDEN 
              talent z <code>isOwnerRole = true</code> na poziomie całego Order.
            </p>
          </div>
        </div>
      </Card>

      {/* Zasady Unikalności Ról Owner */}
      <Card className="p-6 border-2 border-yellow-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-yellow-600" />
          Zasady Unikalności Ról "Owner"
        </h3>
        
        <div className="space-y-4">
          <div className="bg-yellow-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Definicja roli "owner":</h4>
            <p className="text-sm text-gray-800 mb-3">
              Role typu <strong>owner</strong> to te, które definiują kreatywną wizję projektu i muszą być spójne przez całą produkcję:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <OwnerRoleCard role="EDITOR" rationale="Jedna osoba musi mieć spójną wizję montażu całego projektu" />
              <OwnerRoleCard role="DIRECTOR" rationale="Jedna wizja artystyczna dla całego projektu" />
              <OwnerRoleCard role="COLORIST" rationale="Spójny look kolorystyczny przez cały film" />
            </div>
          </div>

          {/* Walidacja */}
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Logika walidacji w systemie:
            </h4>
            
            <div className="space-y-3">
              <ValidationRule
                condition="Admin próbuje dodać TaskAssignment z isOwnerRole=true"
                check="System sprawdza: czy w tym Order już istnieje inny TaskAssignment dla tej samej roli z isOwnerRole=true?"
                result="Jeśli TAK → ERROR: 'Rola EDITOR jest już obsadzona przez Talent X w tym projekcie'"
              />
              <ValidationRule
                condition="Admin próbuje przypisać tego samego editora do 10 różnych tasków montażowych"
                check="Wszystkie assignments mają talentId='editor_123' i role='editor'"
                result="✓ DOZWOLONE - ten sam owner może być w wielu taskach"
              />
              <ValidationRule
                condition="Admin próbuje przypisać drugiego editora jako 'pomocnik' (isOwnerRole=false)"
                check="Czy isOwnerRole=false?"
                result="✓ DOZWOLONE - pomocniczy editor nie koliduje z głównym"
              />
            </div>
          </div>

          {/* Przykład błędu */}
          <div className="bg-white border-2 border-red-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 text-red-900">Przykład: Próba dodania drugiego owner editora</h4>
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded">
                <p className="text-sm font-semibold">Stan systemu:</p>
                <pre className="text-xs mt-2 bg-white p-2 rounded">
{`Order #12345:
  Task 1 (Montaż wstępny):
    - assignment: { role: 'editor', talentId: 'elena_park', isOwnerRole: true }
  Task 2 (Poprawki):
    - assignment: { role: 'editor', talentId: 'elena_park', isOwnerRole: true }
`}
                </pre>
              </div>
              
              <div className="flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-500" />
              </div>
              
              <div className="p-3 bg-red-50 rounded border-2 border-red-200">
                <p className="text-sm font-semibold text-red-900">Admin próbuje:</p>
                <pre className="text-xs mt-2 bg-white p-2 rounded">
{`Task 3 (Montaż finalny):
  - assignment: { role: 'editor', talentId: 'marcus_rodriguez', isOwnerRole: true }
                  ↑ KONFLIKT!
`}
                </pre>
              </div>
              
              <div className="p-3 bg-red-100 rounded border-2 border-red-300">
                <p className="text-sm font-semibold text-red-900">❌ System zwraca błąd:</p>
                <p className="text-xs mt-2 font-mono bg-white p-2 rounded">
                  ERROR: Rola EDITOR jest już obsadzona przez Elena Park w tym projekcie. <br/>
                  Nie możesz dodać kolejnego owner editora. <br/>
                  Sugestia: Zmień przypisaną osobę ALBO ustaw isOwnerRole=false dla pomocniczego editora.
                </p>
              </div>
            </div>
          </div>

          {/* Poprawny przykład */}
          <div className="bg-white border-2 border-green-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 text-green-900">✓ Poprawny przykład: Ten sam owner w wielu taskach</h4>
            <pre className="text-xs bg-gray-50 p-3 rounded">
{`Order #12345:
  Task 1 (Montaż wstępny - 3 dni):
    - assignment: { role: 'editor', talentId: 'elena_park', isOwnerRole: true }
  
  Task 2 (Montaż finalny - 2 dni):
    - assignment: { role: 'editor', talentId: 'elena_park', isOwnerRole: true }
  
  Task 3 (Poprawki - 1 dzień):
    - assignment: { role: 'editor', talentId: 'elena_park', isOwnerRole: true }

✓ DOZWOLONE - ten sam talent jako owner w wielu taskach montażowych
✓ Spójność wizji montażowej zachowana`}
            </pre>
          </div>
        </div>
      </Card>

      {/* Przejście ze starego na nowy model */}
      <Card className="p-6 border-2 border-blue-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Zap className="w-6 h-6 text-blue-600" />
          Przejście ze Starego Modelu na Nowy
        </h3>
        
        <div className="space-y-4">
          <div className="bg-blue-50 rounded-lg p-4">
            <h4 className="font-semibold mb-3">Strategia migracji (backward compatible):</h4>
            
            <div className="space-y-4">
              {/* Stara ścieżka */}
              <div className="bg-white rounded-lg p-4 border-2 border-gray-300">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className="bg-gray-100 text-gray-800">LEGACY PATH</Badge>
                  <p className="font-semibold">Stare zamówienia (prosty model)</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <span>Order z <code>assignedTalentId != null</code></span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <span>Pole <code>tasks[]</code> jest puste lub undefined</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                    <span>System używa starej logiki (1 talent = 1 zamówienie)</span>
                  </div>
                  <div className="p-2 bg-gray-50 rounded mt-2">
                    <p className="text-xs text-gray-600">
                      <strong>Przykład:</strong> Pakiet "Mini" z 1h nagrania → wystarczy assignedTalentId
                    </p>
                  </div>
                </div>
              </div>

              {/* Nowa ścieżka */}
              <div className="bg-white rounded-lg p-4 border-2 border-green-300">
                <div className="flex items-center gap-2 mb-3">
                  <Badge className="bg-green-100 text-green-800">NEW PATH</Badge>
                  <p className="font-semibold">Nowe zamówienia (rozszerzony model)</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-green-500" />
                    <span>Order z <code>tasks[]</code> zawierającym listę OrderTask</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-green-500" />
                    <span>Każdy task ma <code>assignments[]</code> z wieloma talentami</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <ArrowRight className="w-4 h-4 text-green-500" />
                    <span>System używa nowej logiki schedulingu</span>
                  </div>
                  <div className="p-2 bg-green-50 rounded mt-2">
                    <p className="text-xs text-gray-700">
                      <strong>Przykład:</strong> Pakiet "Advanced" → generuje 30 tasków z 5-10 różnymi rolami
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Diagram Transition */}
          <div className="bg-gradient-to-r from-blue-50 to-green-50 border-2 border-blue-300 rounded-lg p-4">
            <h4 className="font-semibold mb-4">Diagram: Który model kiedy używać?</h4>
            <div className="space-y-3">
              <TransitionPath
                packageType="Mini (1-3h)"
                model="LEGACY"
                reason="Prosty projekt, jeden talent wystarczy"
                techDetail="assignedTalentId != null, tasks[] = undefined"
              />
              <TransitionPath
                packageType="Standard (5-10 tasków)"
                model="NEW (zalecane)"
                reason="Wiele ról i faz, wymaga schedulingu"
                techDetail="tasks[] z 5 taskach, każdy z assignments[]"
              />
              <TransitionPath
                packageType="Advanced (30+ tasków)"
                model="NEW (wymagane)"
                reason="Złożona produkcja, wieloosobowa ekipa, dependencies"
                techDetail="tasks[] z 30+ taskach, 5-10 ról, owner validation"
              />
            </div>
          </div>

          {/* OrderWizard Update */}
          <div className="bg-white border-2 border-purple-300 rounded-lg p-4">
            <h4 className="font-semibold mb-3 text-purple-900">Zmiany w OrderWizard:</h4>
            <div className="space-y-3">
              <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <p className="font-semibold text-sm">Krok 1: Klient wybiera pakiet (Mini / Standard / Advanced)</p>
                <p className="text-xs text-gray-600 mt-1">
                  → OrderWizard na podstawie packageType generuje strukturę tasks[]
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <p className="font-semibold text-sm">Krok 2: Dla każdego taska definiuje requiredRoles[]</p>
                <p className="text-xs text-gray-600 mt-1">
                  → Przykład: Task "Zdjęcia" wymaga [director, camera, sound]
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <p className="font-semibold text-sm">Krok 3: Przekazuje do modułu auto-booking</p>
                <p className="text-xs text-gray-600 mt-1">
                  → Auto-booking planuje czas + przypisuje talenty (jak opisane w Scheduling Logic)
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <p className="font-semibold text-sm">Krok 4: Waliduje zasady owner dla ról</p>
                <p className="text-xs text-gray-600 mt-1">
                  → Sprawdza, że nie ma dwóch owner editorów/directorów/coloristów
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Podsumowanie */}
      <Card className="p-6 bg-gradient-to-r from-teal-50 to-blue-50 border-2 border-teal-300">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-teal-600" />
          Podsumowanie w 5 Punktach
        </h3>
        
        <div className="space-y-3">
          <SummaryPoint
            number="1"
            text="Dzisiaj: jeden Order = jeden talent (assignedTalentId)"
            color="gray"
          />
          <SummaryPoint
            number="2"
            text="Docelowo: jeden Order = wiele tasków + wiele talentów przypisanych do konkretnych ról"
            color="blue"
          />
          <SummaryPoint
            number="3"
            text="Role owner (editor/director/colorist) są unikalne na poziomie projektu - system blokuje duplikaty"
            color="yellow"
          />
          <SummaryPoint
            number="4"
            text="To pozwala obsłużyć zarówno małe (Mini), jak i bardzo rozbudowane pakiety produkcyjne (Advanced)"
            color="green"
          />
          <SummaryPoint
            number="5"
            text="Stary model jest zachowany dla backward compatibility - nowe zamówienia używają rozszerzonego modelu"
            color="purple"
          />
        </div>

        <div className="mt-6 p-4 bg-white rounded-lg border-2 border-teal-200">
          <p className="text-sm text-gray-800">
            <strong className="text-teal-900">Następny krok:</strong> Redesign modelu danych w <code>/App.tsx</code> i 
            aktualizacja <code>OrderWizard</code> aby generował tasks[] zamiast tylko assignedTalentId.
          </p>
        </div>
      </Card>
    </div>
  );
}

// Helper Components

function LimitationCard({ 
  number, 
  title, 
  description, 
  example 
}: { 
  number: string; 
  title: string; 
  description: string;
  example: string;
}) {
  return (
    <div className="bg-white p-4 rounded border-l-4 border-red-500">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-red-200 rounded-full flex items-center justify-center flex-shrink-0">
          <span className="font-bold text-red-900">{number}</span>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-red-900 mb-1">{title}</p>
          <p className="text-sm text-gray-700 mb-2">{description}</p>
          <div className="bg-red-50 p-2 rounded">
            <p className="text-xs text-red-800">{example}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function OwnerRoleCard({ role, rationale }: { role: string; rationale: string }) {
  return (
    <div className="bg-white p-3 rounded border-2 border-yellow-300">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="w-4 h-4 text-yellow-600" />
        <p className="font-semibold text-sm">{role}</p>
      </div>
      <p className="text-xs text-gray-600">{rationale}</p>
    </div>
  );
}

function ValidationRule({ 
  condition, 
  check, 
  result 
}: { 
  condition: string; 
  check: string; 
  result: string;
}) {
  return (
    <div className="bg-white p-3 rounded border-l-4 border-yellow-500">
      <p className="text-xs font-semibold text-yellow-900 mb-1">Warunek:</p>
      <p className="text-xs text-gray-700 mb-2">{condition}</p>
      <p className="text-xs font-semibold text-yellow-900 mb-1">Sprawdzenie:</p>
      <p className="text-xs text-gray-700 mb-2">{check}</p>
      <p className="text-xs font-semibold text-yellow-900 mb-1">Rezultat:</p>
      <p className="text-xs text-gray-700 font-mono">{result}</p>
    </div>
  );
}

function TransitionPath({ 
  packageType, 
  model, 
  reason, 
  techDetail 
}: { 
  packageType: string; 
  model: string; 
  reason: string;
  techDetail: string;
}) {
  const isLegacy = model.includes('LEGACY');
  const badgeColor = isLegacy ? 'bg-gray-100 text-gray-800' : 'bg-green-100 text-green-800';
  
  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded border-2 border-blue-200">
      <div className="w-32">
        <p className="text-sm font-semibold">{packageType}</p>
      </div>
      <ArrowRight className="w-4 h-4 text-blue-400 flex-shrink-0" />
      <div className="flex-1">
        <Badge className={badgeColor}>{model}</Badge>
        <p className="text-xs text-gray-600 mt-1">{reason}</p>
        <p className="text-xs text-gray-500 font-mono mt-1">{techDetail}</p>
      </div>
    </div>
  );
}

function SummaryPoint({ number, text, color }: { number: string; text: string; color: string }) {
  const colorClasses: Record<string, string> = {
    gray: 'bg-gray-100 border-gray-300',
    blue: 'bg-blue-50 border-blue-300',
    yellow: 'bg-yellow-50 border-yellow-300',
    green: 'bg-green-50 border-green-300',
    purple: 'bg-purple-50 border-purple-300',
  };
  
  return (
    <div className={`flex items-start gap-3 p-4 rounded border-2 ${colorClasses[color]}`}>
      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center flex-shrink-0 border-2 border-teal-300">
        <span className="font-bold text-teal-900">{number}</span>
      </div>
      <p className="text-sm text-gray-800 flex-1 pt-1">{text}</p>
    </div>
  );
}
