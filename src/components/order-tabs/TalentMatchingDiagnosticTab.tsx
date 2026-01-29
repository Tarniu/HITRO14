import { AlertTriangle, CheckCircle, XCircle, AlertCircle, MapPin, Calendar, DollarSign, Star, Users } from 'lucide-react';
import { Order } from '../../App';
import { TalentMatchCheck } from '../../types/talentMatching';

type Props = {
  order: Order;
};

export function TalentMatchingDiagnosticTab({ order }: Props) {
  const diagnostics = order.talentMatchingDiagnostics;

  if (!diagnostics) {
    return (
      <div className="p-6">
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 mb-2">Brak danych diagnostycznych dla tego zamówienia</p>
          <p className="text-sm text-gray-500">
            Diagnostyka jest dostępna tylko dla zamówień utworzonych po wdrożeniu nowego systemu matchingu.
          </p>
        </div>
      </div>
    );
  }

  const { 
    requestedCriteria, 
    allTalentsChecked, 
    passedTalents, 
    bestMatch, 
    finalDecision, 
    overallMessage,
    timestamp 
  } = diagnostics;

  return (
    <div className="p-6 space-y-6">
      {/* Header with Overall Result */}
      <div className={`rounded-lg p-6 ${
        finalDecision === 'SUCCESS' 
          ? 'bg-green-50 border-2 border-green-200' 
          : 'bg-red-50 border-2 border-red-200'
      }`}>
        <div className="flex items-start gap-4">
          {finalDecision === 'SUCCESS' ? (
            <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0 mt-1" />
          ) : (
            <XCircle className="w-8 h-8 text-red-600 flex-shrink-0 mt-1" />
          )}
          <div className="flex-1">
            <h3 className="text-lg mb-2 text-gray-900">
              {finalDecision === 'SUCCESS' ? 'Auto-matching: Sukces ✓' : 'Auto-matching: Nie znaleziono talentów ✗'}
            </h3>
            <p className="text-gray-700 mb-3">{overallMessage}</p>
            <p className="text-sm text-gray-500">
              Analiza wykonana: {new Date(timestamp).toLocaleString('pl-PL')}
            </p>
          </div>
        </div>
      </div>

      {/* Requested Criteria */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg mb-4 text-gray-900 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-600" />
          Kryteria wyszukiwania
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requestedCriteria.role && (
            <div className="flex items-start gap-2">
              <Star className="w-4 h-4 text-gray-400 mt-1" />
              <div>
                <div className="text-sm text-gray-500">Wymagana rola</div>
                <div className="text-gray-900">{requestedCriteria.role}</div>
              </div>
            </div>
          )}
          {requestedCriteria.date && (
            <div className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 mt-1" />
              <div>
                <div className="text-sm text-gray-500">Data i czas</div>
                <div className="text-gray-900">
                  {new Date(requestedCriteria.date).toLocaleDateString('pl-PL')}
                  {requestedCriteria.timeSlot && ` (${requestedCriteria.timeSlot})`}
                </div>
              </div>
            </div>
          )}
          {requestedCriteria.location && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 mt-1" />
              <div>
                <div className="text-sm text-gray-500">Lokalizacja</div>
                <div className="text-gray-900">{requestedCriteria.location}</div>
              </div>
            </div>
          )}
          {requestedCriteria.budget && (
            <div className="flex items-start gap-2">
              <DollarSign className="w-4 h-4 text-gray-400 mt-1" />
              <div>
                <div className="text-sm text-gray-500">Budżet (max stawka)</div>
                <div className="text-gray-900">{requestedCriteria.budget} PLN/h</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Best Match (if found) */}
      {bestMatch && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-lg mb-4 text-gray-900 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            Najlepsze dopasowanie
          </h3>
          <TalentCheckCard check={bestMatch} isHighlighted={true} />
        </div>
      )}

      {/* All Talents Summary */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg mb-4 text-gray-900">
          Szczegółowa diagnostyka ({allTalentsChecked.length} {allTalentsChecked.length === 1 ? 'talent' : 'talentów'} sprawdzonych)
        </h3>
        
        <div className="mb-4 grid grid-cols-3 gap-4 text-center">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="text-2xl text-gray-900 mb-1">{allTalentsChecked.length}</div>
            <div className="text-sm text-gray-600">Sprawdzono</div>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="text-2xl text-green-700 mb-1">{passedTalents.length}</div>
            <div className="text-sm text-gray-600">Przeszło</div>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="text-2xl text-red-700 mb-1">{allTalentsChecked.length - passedTalents.length}</div>
            <div className="text-sm text-gray-600">Odrzucono</div>
          </div>
        </div>

        <div className="space-y-4">
          {allTalentsChecked.map(check => (
            <TalentCheckCard 
              key={check.talentId} 
              check={check} 
              isHighlighted={false}
            />
          ))}
        </div>
      </div>

      {/* Debug Info (collapsed by default) */}
      <details className="bg-gray-50 border border-gray-200 rounded-lg">
        <summary className="p-4 cursor-pointer hover:bg-gray-100 transition-colors">
          <span className="text-sm text-gray-700">🔧 Debug: Raw Diagnostics Data (dla developerów)</span>
        </summary>
        <div className="p-4 border-t border-gray-200">
          <pre className="text-xs bg-gray-900 text-green-400 p-4 rounded overflow-auto max-h-96">
            {JSON.stringify(diagnostics, null, 2)}
          </pre>
        </div>
      </details>
    </div>
  );
}

function TalentCheckCard({ check, isHighlighted }: { check: TalentMatchCheck; isHighlighted: boolean }) {
  const { talentName, talentEmail, passed, score, reasons, warnings, details } = check;

  return (
    <div className={`border rounded-lg p-4 ${
      isHighlighted 
        ? 'bg-green-50 border-green-300' 
        : passed 
          ? 'bg-white border-gray-200' 
          : 'bg-red-50 border-red-200'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          {passed ? (
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          )}
          <div>
            <div className="text-gray-900 mb-1">{talentName}</div>
            <div className="text-sm text-gray-500">{talentEmail}</div>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-sm ${
          passed 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          Score: {score}
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-3 text-sm">
        {details.roleMatch !== undefined && (
          <div className={`flex items-center gap-1 ${details.roleMatch ? 'text-green-700' : 'text-red-700'}`}>
            {details.roleMatch ? '✓' : '✗'} Rola
          </div>
        )}
        {details.availabilityMatch !== undefined && (
          <div className={`flex items-center gap-1 ${details.availabilityMatch ? 'text-green-700' : 'text-red-700'}`}>
            {details.availabilityMatch ? '✓' : '✗'} Dostępność
          </div>
        )}
        {details.locationMatch !== undefined && (
          <div className={`flex items-center gap-1 ${details.locationMatch ? 'text-green-700' : 'text-red-700'}`}>
            {details.locationMatch ? '✓' : '✗'} Lokalizacja
            {details.distanceKm !== undefined && ` (${details.distanceKm.toFixed(0)} km)`}
          </div>
        )}
        {details.budgetMatch !== undefined && (
          <div className={`flex items-center gap-1 ${details.budgetMatch ? 'text-green-700' : 'text-red-700'}`}>
            {details.budgetMatch ? '✓' : '✗'} Budżet
          </div>
        )}
        {details.skillsMatch !== undefined && (
          <div className={`flex items-center gap-1 ${details.skillsMatch ? 'text-green-700' : 'text-yellow-700'}`}>
            {details.skillsMatch ? '✓' : '⚠'} Umiejętności
          </div>
        )}
      </div>

      {/* Reasons (why rejected) */}
      {reasons.length > 0 && (
        <div className="bg-red-100 border border-red-200 rounded p-3 mb-2">
          <div className="text-sm text-red-900 mb-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4" />
            <strong>Powody odrzucenia:</strong>
          </div>
          <ul className="text-sm text-red-800 space-y-1 pl-6">
            {reasons.map((reason, idx) => (
              <li key={idx} className="list-disc">{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
          <div className="text-sm text-yellow-900 mb-2 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <strong>Ostrzeżenia:</strong>
          </div>
          <ul className="text-sm text-yellow-800 space-y-1 pl-6">
            {warnings.map((warning, idx) => (
              <li key={idx} className="list-disc">{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
