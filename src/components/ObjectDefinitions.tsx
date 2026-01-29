import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Database, FileJson } from 'lucide-react';

export function ObjectDefinitions() {
  return (
    <div className="space-y-6">
      <Card className="p-6 bg-purple-50 border-2 border-purple-200">
        <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Database className="w-6 h-6 text-purple-600" />
          Definicje obiektów systemu
        </h2>
        <p className="text-muted-foreground">
          Struktura danych wykorzystywana w procesie auto-bookingu
        </p>
      </Card>

      <div className="grid gap-6">
        {/* Order Object */}
        <Card className="p-6 border-2 border-blue-300">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileJson className="w-6 h-6 text-blue-600" />
              <h3 className="text-xl font-bold">Order (Zamówienie)</h3>
            </div>
            <Badge className="bg-blue-200 text-blue-800">Core Object</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Pola podstawowe</h4>
              <div className="space-y-2 text-sm">
                <Field name="id" type="string" required description="Unikalny identyfikator zamówienia" />
                <Field name="clientId" type="string" required description="ID klienta (User)" />
                <Field name="status" type="OrderStatus" required description="Aktualny status zamówienia" />
                <Field name="createdAt" type="timestamp" required description="Data utworzenia" />
                <Field name="updatedAt" type="timestamp" required description="Data ostatniej modyfikacji" />
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Wymagania projektu</h4>
              <div className="space-y-2 text-sm">
                <Field name="date" type="timestamp" required description="Data i godzina zdjęć" />
                <Field name="city" type="string" required description="Miasto lokalizacji" />
                <Field name="locationId" type="string" optional description="ID konkretnej lokalizacji (jeśli wybrana)" />
                <Field name="requiredRoles" type="string[]" required description='Lista wymaganych ról, np. ["Director", "Camera Operator"]' />
                <Field name="requiredEquipment" type="string[]" optional description='Wymagany sprzęt, np. ["4K Camera", "Drone"]' />
                <Field name="vibeTags" type="string[]" optional description='Styl/vibe, np. ["Cinematic", "Corporate"]' />
                <Field name="budgetMax" type="number" required description="Maksymalny budżet (USD)" />
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold mb-2">Status enum - OrderStatus</h4>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-blue-100 text-blue-800">NEW</Badge>
              <Badge className="bg-yellow-100 text-yellow-800">AUTO_MATCHING</Badge>
              <Badge className="bg-green-100 text-green-800">AUTO_MATCHED</Badge>
              <Badge className="bg-purple-100 text-purple-800">NEEDS_ADMIN_REVIEW</Badge>
              <Badge className="bg-green-100 text-green-800">ACCEPTED</Badge>
              <Badge className="bg-red-100 text-red-800">REJECTED</Badge>
              <Badge className="bg-red-100 text-red-800">FAILED</Badge>
            </div>
          </div>

          <div className="mt-4 p-4 bg-white border rounded-lg">
            <h4 className="font-semibold mb-2">Przykładowy JSON</h4>
            <pre className="text-xs overflow-x-auto">
{`{
  "id": "ord_1234567890",
  "clientId": "user_abc123",
  "status": "AUTO_MATCHED",
  "createdAt": "2024-12-09T10:30:00Z",
  "updatedAt": "2024-12-09T10:31:45Z",
  "date": "2024-12-15T14:00:00Z",
  "city": "Warsaw",
  "locationId": "loc_789",
  "requiredRoles": ["Director", "Camera Operator", "Sound Engineer"],
  "requiredEquipment": ["4K Camera", "Gimbal", "Wireless Mic"],
  "vibeTags": ["Cinematic", "Corporate", "Professional"],
  "budgetMax": 2500
}`}
            </pre>
          </div>
        </Card>

        {/* Talent Object */}
        <Card className="p-6 border-2 border-green-300">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileJson className="w-6 h-6 text-green-600" />
              <h3 className="text-xl font-bold">Talent (Wykonawca)</h3>
            </div>
            <Badge className="bg-green-200 text-green-800">Core Object</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Informacje podstawowe</h4>
              <div className="space-y-2 text-sm">
                <Field name="id" type="string" required description="Unikalny identyfikator talentu" />
                <Field name="name" type="string" required description="Imię i nazwisko" />
                <Field name="role" type="string" required description='Główna rola, np. "Director"' />
                <Field name="city" type="string" required description="Miasto bazowe" />
                <Field name="dayRate" type="number" required description="Stawka dzienna (USD)" />
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Dostępność i preferencje</h4>
              <div className="space-y-2 text-sm">
                <Field name="availability" type="DateRange[]" required description="Okresy dostępności" />
                <Field name="equipment" type="string[]" optional description='Posiadany sprzęt, np. ["4K Camera"]' />
                <Field name="vibeTags" type="string[]" optional description='Preferowane style, np. ["Cinematic"]' />
                <Field name="willingToTravel" type="boolean" required description="Czy gotowy do podróży" />
                <Field name="maxTravelDistanceKm" type="number" optional description="Maksymalny zasięg dojazdu (km)" />
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-green-50 rounded-lg">
            <h4 className="font-semibold mb-2">DateRange structure</h4>
            <code className="text-xs">
              {`{ startDate: timestamp, endDate: timestamp, isBooked: boolean }`}
            </code>
          </div>

          <div className="mt-4 p-4 bg-white border rounded-lg">
            <h4 className="font-semibold mb-2">Przykładowy JSON</h4>
            <pre className="text-xs overflow-x-auto">
{`{
  "id": "talent_xyz456",
  "name": "Jan Kowalski",
  "role": "Director",
  "city": "Warsaw",
  "dayRate": 800,
  "availability": [
    {
      "startDate": "2024-12-10T00:00:00Z",
      "endDate": "2024-12-20T23:59:59Z",
      "isBooked": false
    }
  ],
  "equipment": ["4K Camera", "Gimbal", "Lights Kit"],
  "vibeTags": ["Cinematic", "Documentary", "Corporate"],
  "willingToTravel": true,
  "maxTravelDistanceKm": 100
}`}
            </pre>
          </div>
        </Card>

        {/* Booking Object */}
        <Card className="p-6 border-2 border-purple-300">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-2">
              <FileJson className="w-6 h-6 text-purple-600" />
              <h3 className="text-xl font-bold">Booking (Rezerwacja)</h3>
            </div>
            <Badge className="bg-purple-200 text-purple-800">Relational Object</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold mb-3">Pola podstawowe</h4>
              <div className="space-y-2 text-sm">
                <Field name="id" type="string" required description="Unikalny identyfikator booking'u" />
                <Field name="orderId" type="string" required description="ID zamówienia (FK)" />
                <Field name="talentId" type="string" required description="ID talentu (FK)" />
                <Field name="status" type="BookingStatus" required description="Status rezerwacji" />
                <Field name="createdAt" type="timestamp" required description="Data utworzenia" />
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Szczegóły i metadane</h4>
              <div className="space-y-2 text-sm">
                <Field name="matchScore" type="number" optional description="Score dopasowania (0-100)" />
                <Field name="reason" type="string" optional description="Powód błędu/odrzucenia" />
                <Field name="hasConflict" type="boolean" optional description="Czy istnieje konflikt dat" />
                <Field name="conflictDetails" type="string" optional description="Szczegóły konfliktu" />
                <Field name="adminNotes" type="string" optional description="Notatki admina" />
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-purple-50 rounded-lg">
            <h4 className="font-semibold mb-2">Status enum - BookingStatus</h4>
            <div className="flex flex-wrap gap-2">
              <Badge className="bg-yellow-100 text-yellow-800">PENDING</Badge>
              <Badge className="bg-green-100 text-green-800">CONFIRMED</Badge>
              <Badge className="bg-red-100 text-red-800">FAILED</Badge>
              <Badge className="bg-gray-100 text-gray-800">CANCELLED</Badge>
            </div>
          </div>

          <div className="mt-4 p-4 bg-white border rounded-lg">
            <h4 className="font-semibold mb-2">Przykładowy JSON</h4>
            <pre className="text-xs overflow-x-auto">
{`{
  "id": "booking_111222",
  "orderId": "ord_1234567890",
  "talentId": "talent_xyz456",
  "status": "CONFIRMED",
  "createdAt": "2024-12-09T10:31:30Z",
  "matchScore": 95,
  "reason": null,
  "hasConflict": false,
  "conflictDetails": null,
  "adminNotes": "Perfect match, auto-approved"
}`}
            </pre>
          </div>
        </Card>

        {/* Relationships Diagram */}
        <Card className="p-6 border-2 border-orange-300">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Database className="w-6 h-6 text-orange-600" />
            Relacje między obiektami
          </h3>

          <div className="bg-white p-6 rounded-lg border-2 border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 border-2 border-blue-400 rounded-lg p-4 mb-2">
                  <p className="font-bold">Order</p>
                  <p className="text-xs text-muted-foreground">Zamówienie</p>
                </div>
                <p className="text-xs">1 Order</p>
              </div>

              <div className="flex items-center justify-center">
                <div className="text-center">
                  <p className="font-bold text-2xl">→</p>
                  <p className="text-xs text-muted-foreground">has many</p>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-purple-100 border-2 border-purple-400 rounded-lg p-4 mb-2">
                  <p className="font-bold">Booking</p>
                  <p className="text-xs text-muted-foreground">Rezerwacja</p>
                </div>
                <p className="text-xs">N Bookings</p>
              </div>
            </div>

            <div className="my-6 border-t-2 border-dashed border-gray-300"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-green-100 border-2 border-green-400 rounded-lg p-4 mb-2">
                  <p className="font-bold">Talent</p>
                  <p className="text-xs text-muted-foreground">Wykonawca</p>
                </div>
                <p className="text-xs">1 Talent</p>
              </div>

              <div className="flex items-center justify-center">
                <div className="text-center">
                  <p className="font-bold text-2xl">→</p>
                  <p className="text-xs text-muted-foreground">has many</p>
                </div>
              </div>

              <div className="text-center">
                <div className="bg-purple-100 border-2 border-purple-400 rounded-lg p-4 mb-2">
                  <p className="font-bold">Booking</p>
                  <p className="text-xs text-muted-foreground">Rezerwacja</p>
                </div>
                <p className="text-xs">N Bookings</p>
              </div>
            </div>
          </div>

          <div className="mt-6 p-4 bg-orange-50 rounded-lg">
            <h4 className="font-semibold mb-2">Kluczowe relacje</h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-orange-600">•</span>
                <span><strong>Order → Booking (1:N):</strong> Jedno zamówienie może mieć wiele booking'ów (po jednym dla każdej wymaganej roli)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600">•</span>
                <span><strong>Talent → Booking (1:N):</strong> Jeden talent może mieć wiele booking'ów (różne projekty)</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-600">•</span>
                <span><strong>Order → Client (N:1):</strong> Wiele zamówień może należeć do jednego klienta</span>
              </li>
            </ul>
          </div>
        </Card>

        {/* Additional Data Structures */}
        <Card className="p-6 border-2 border-gray-300">
          <h3 className="text-xl font-bold mb-4">Dodatkowe struktury danych</h3>

          <div className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">MatchingResult</h4>
              <p className="text-sm text-muted-foreground mb-2">Wynik procesu auto-matching dla jednej roli</p>
              <pre className="text-xs bg-white p-3 rounded overflow-x-auto">
{`{
  "role": "Director",
  "talents": [
    {
      "talentId": "talent_xyz456",
      "matchScore": 95,
      "reasons": ["Perfect vibe match", "Local talent", "Equipment match"]
    }
  ],
  "success": true,
  "errorCode": null
}`}
              </pre>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">AutoMatchingReport</h4>
              <p className="text-sm text-muted-foreground mb-2">Pełny raport z procesu auto-matching</p>
              <pre className="text-xs bg-white p-3 rounded overflow-x-auto">
{`{
  "orderId": "ord_1234567890",
  "timestamp": "2024-12-09T10:31:45Z",
  "overallSuccess": true,
  "roleResults": [MatchingResult[]],
  "totalCost": 2400,
  "budgetStatus": "OK",
  "warnings": ["LOCATION_DISTANCE_WARNING for talent_xyz456"],
  "errors": []
}`}
              </pre>
            </div>

            <div className="p-4 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-2">AdminAction</h4>
              <p className="text-sm text-muted-foreground mb-2">Log akcji wykonanych przez admina</p>
              <pre className="text-xs bg-white p-3 rounded overflow-x-auto">
{`{
  "id": "action_999",
  "orderId": "ord_1234567890",
  "adminId": "admin_abc",
  "action": "APPROVE_AUTO_BOOKING",
  "timestamp": "2024-12-09T10:35:00Z",
  "details": "Approved auto-matched team with 3 talents",
  "previousStatus": "AUTO_MATCHED",
  "newStatus": "ACCEPTED"
}`}
              </pre>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

interface FieldProps {
  name: string;
  type: string;
  required?: boolean;
  optional?: boolean;
  description: string;
}

function Field({ name, type, required, optional, description }: FieldProps) {
  return (
    <div className="flex items-start gap-2 p-2 bg-white/50 rounded">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <code className="text-xs font-mono font-semibold">{name}</code>
          <Badge variant="outline" className="text-xs">{type}</Badge>
          {required && <Badge className="bg-red-100 text-red-700 text-xs">required</Badge>}
          {optional && <Badge className="bg-gray-100 text-gray-700 text-xs">optional</Badge>}
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
