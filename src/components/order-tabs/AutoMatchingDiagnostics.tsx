import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  AlertTriangle, 
  Calendar,
  MapPin,
  DollarSign,
  Users,
  Settings,
  CheckCircle,
  XCircle,
  Info,
  Star,
  TrendingUp
} from 'lucide-react';
import { TalentMatchCheck } from '../../types/talentMatching';

type AutoMatchingDiagnosticsProps = {
  order: Order;
  onManualAssign?: () => void;
  onConfigureCalendar?: () => void;
};

export function AutoMatchingDiagnostics({ 
  order, 
  onManualAssign,
  onConfigureCalendar 
}: AutoMatchingDiagnosticsProps) {
  // Extract diagnostic information from autoMatchingErrors
  const diagnostics = extractDiagnostics(order);

  if (!diagnostics.hasIssues) {
    return null; // No diagnostics needed
  }

  // Check if we have detailed diagnostics from new matching system
  const hasDetailedDiagnostics = order.talentMatchingDiagnostics && 
    order.talentMatchingDiagnostics.allTalentsChecked.length > 0;

  // Get top 10 talents sorted by score (even if they didn't pass)
  const top10Talents = hasDetailedDiagnostics
    ? [...order.talentMatchingDiagnostics!.allTalentsChecked]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10)
    : [];

  return (
    <Card className="p-6 bg-red-50 border-2 border-red-200">
      <div className="flex items-start gap-4 mb-4">
        <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
        <div className="flex-1">
          <h4 className="text-xl text-red-900 mb-2">Diagnostyka: Dlaczego nie znaleziono talentów?</h4>
          <p className="text-sm text-red-800 mb-4">
            Poniżej znajduje się szczegółowa analiza przyczyn nieudanego automatycznego dopasowania.
            Te informacje są widoczne TYLKO dla admina.
          </p>

          {/* Diagnostic Issues */}
          <div className="space-y-3 mb-6">
            {diagnostics.issues.map((issue, idx) => {
              const Icon = issue.icon;
              return (
                <div key={idx} className="flex items-start gap-3 bg-white rounded-lg p-4 border border-red-200">
                  <Icon className={`w-5 h-5 ${issue.severity === 'critical' ? 'text-red-600' : 'text-orange-600'} flex-shrink-0 mt-0.5`} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h5 className="text-gray-900">{issue.title}</h5>
                      <Badge className={
                        issue.severity === 'critical' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                      }>
                        {issue.severity === 'critical' ? 'Krytyczny' : 'Ostrzeżenie'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-700">{issue.description}</p>
                    {issue.solution && (
                      <p className="text-sm text-blue-700 mt-2">
                        <strong>Rozwiązanie:</strong> {issue.solution}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* TOP 10 TALENTS - New section showing why each was rejected */}
          {top10Talents.length > 0 && (
            <div className="mb-6">
              <div className="bg-white rounded-lg border-2 border-orange-300 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                  <h5 className="text-lg text-gray-900">
                    Top {top10Talents.length} najlepiej pasujących talentów
                  </h5>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  System sprawdził {order.talentMatchingDiagnostics?.allTalentsChecked.length || 0} talentów.
                  Poniżej znajdują się najlepsi kandydaci z wyjaśnieniem, dlaczego nie przeszli wszystkich warunków:
                </p>

                <div className="space-y-3">
                  {top10Talents.map((talentCheck, idx) => (
                    <TalentCheckSummaryCard key={talentCheck.talentId} check={talentCheck} rank={idx + 1} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            {onManualAssign && (
              <Button
                onClick={onManualAssign}
                className="bg-red-600 hover:bg-red-700"
              >
                <Users className="w-4 h-4 mr-2" />
                Przypisz talent ręcznie
              </Button>
            )}
            
            {diagnostics.hasCalendarIssue && onConfigureCalendar && (
              <Button
                onClick={onConfigureCalendar}
                variant="outline"
                className="border-red-300 text-red-700 hover:bg-red-50"
              >
                <Settings className="w-4 h-4 mr-2" />
                Skonfiguruj kalendarz talentów
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Technical Details (collapsible) */}
      {order.autoMatchingErrors && order.autoMatchingErrors.length > 0 && (
        <details className="mt-4 bg-white rounded-lg p-4 border border-red-200">
          <summary className="cursor-pointer text-sm text-gray-700 font-medium">
            Szczegóły techniczne (debug)
          </summary>
          <div className="mt-3 space-y-2">
            {order.autoMatchingErrors.map((error, idx) => (
              <div key={idx} className="text-xs font-mono bg-gray-100 p-2 rounded">
                <span className={
                  error.severity === 'critical' ? 'text-red-600' :
                  error.severity === 'warning' ? 'text-orange-600' :
                  'text-blue-600'
                }>
                  [{error.code}]
                </span>
                {' '}
                {error.message}
              </div>
            ))}
          </div>
        </details>
      )}
    </Card>
  );
}

// ============================================
// DIAGNOSTIC EXTRACTION LOGIC
// ============================================

type DiagnosticIssue = {
  icon: any;
  title: string;
  description: string;
  solution?: string;
  severity: 'critical' | 'warning';
};

type DiagnosticsResult = {
  hasIssues: boolean;
  hasCalendarIssue: boolean;
  issues: DiagnosticIssue[];
};

function extractDiagnostics(order: Order): DiagnosticsResult {
  const issues: DiagnosticIssue[] = [];
  let hasCalendarIssue = false;

  if (!order.autoMatchingErrors || order.autoMatchingErrors.length === 0) {
    // Check order status
    if (order.status === 'needs_admin_review' || order.status === 'failed') {
      issues.push({
        icon: XCircle,
        title: 'Brak automatycznego dopasowania',
        description: 'System nie znalazł odpowiednich talentów dla tego zamówienia.',
        solution: 'Przypisz talenty ręcznie lub skontaktuj się z zespołem technicznym.',
        severity: 'critical'
      });
    }
  }

  // Parse autoMatchingErrors
  order.autoMatchingErrors?.forEach(error => {
    if (error.code === 'NO_CALENDAR_CONFIGURED') {
      hasCalendarIssue = true;
      issues.push({
        icon: Calendar,
        title: 'Brak skonfigurowanego kalendarza',
        description: 'Talenci w systemie nie mają ustawionego kalendarza dostępności. System nie może sprawdzić, czy są dostępni w wybranych dniach.',
        solution: 'Skonfiguruj kalendarze talentów w panelu administracyjnym lub przypisz talenty ręcznie.',
        severity: 'critical'
      });
    }

    if (error.code === 'NO_AVAILABLE_SLOTS') {
      issues.push({
        icon: Calendar,
        title: 'Brak dostępnych slotów',
        description: `Żaden talent nie jest dostępny w wybranym terminie (${order.date}, ${order.timeSlot}).`,
        solution: 'Zmień termin zamówienia lub przypisz talenty ręcznie z rozszerzonym wyszukiwaniem.',
        severity: 'critical'
      });
    }

    if (error.code === 'NO_TALENTS_IN_SYSTEM') {
      issues.push({
        icon: Users,
        title: 'Brak talentów w systemie',
        description: 'W systemie nie ma zarejestrowanych talentów pasujących do wymaganych ról.',
        solution: 'Dodaj nowych talentów do systemu lub zmień wymagania projektu.',
        severity: 'critical'
      });
    }

    if (error.code === 'LOCATION_TOO_FAR') {
      issues.push({
        icon: MapPin,
        title: 'Lokalizacja poza zasięgiem',
        description: `Lokalizacja projektu (${order.locationName}) znajduje się poza maksymalnym zasięgiem dostępnych talentów.`,
        solution: 'Rozważ zmianę lokalizacji lub zwiększ budżet na pokrycie kosztów podróży.',
        severity: 'warning'
      });
    }

    if (error.code === 'BUDGET_TOO_LOW') {
      issues.push({
        icon: DollarSign,
        title: 'Zbyt niski budżet',
        description: 'Budżet projektu jest niewystarczający do pokrycia kosztów dostępnych talentów.',
        solution: 'Zwiększ budżet lub wybierz tańszy pakiet.',
        severity: 'critical'
      });
    }

    if (error.code === 'MISSING_REQUIRED_ROLES') {
      issues.push({
        icon: Users,
        title: 'Brak talentów z wymaganymi rolami',
        description: error.message || 'W systemie brakuje talentów z niektórymi wymaganymi rolami dla tego pakietu.',
        solution: 'Dodaj talentów z brakującymi rolami lub zmień pakiet.',
        severity: 'critical'
      });
    }

    if (error.code === 'TECHNICAL_ERROR') {
      issues.push({
        icon: AlertTriangle,
        title: 'Błąd techniczny',
        description: error.message || 'Wystąpił nieoczekiwany błąd podczas automatycznego dopasowania.',
        solution: 'Sprawdź konfigurację systemu lub skontaktuj się z działem IT.',
        severity: 'critical'
      });
    }

    // Generic error
    if (!['NO_CALENDAR_CONFIGURED', 'NO_AVAILABLE_SLOTS', 'NO_TALENTS_IN_SYSTEM', 'LOCATION_TOO_FAR', 'BUDGET_TOO_LOW', 'MISSING_REQUIRED_ROLES', 'TECHNICAL_ERROR'].includes(error.code)) {
      issues.push({
        icon: Info,
        title: error.code,
        description: error.message,
        severity: error.severity === 'critical' ? 'critical' : 'warning'
      });
    }
  });

  return {
    hasIssues: issues.length > 0,
    hasCalendarIssue,
    issues
  };
}

// ============================================
// TALENT CHECK SUMMARY CARD
// ============================================

type TalentCheckSummaryCardProps = {
  check: TalentMatchCheck;
  rank: number;
};

function TalentCheckSummaryCard({ check, rank }: TalentCheckSummaryCardProps) {
  const { talentName, talentEmail, passed, score, reasons, warnings, details } = check;
  
  return (
    <div className={`bg-gradient-to-r from-gray-50 to-white rounded-lg p-4 border-2 transition-all hover:border-orange-400 ${
      passed ? 'border-green-300' : 'border-gray-300'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-800 font-bold text-sm">
              #{rank}
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h6 className="font-semibold text-gray-900">{talentName}</h6>
              {passed ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
            </div>
            <p className="text-xs text-gray-500">{talentEmail}</p>
          </div>
        </div>
        <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
          score >= 80 ? 'bg-green-100 text-green-800' :
          score >= 60 ? 'bg-yellow-100 text-yellow-800' :
          score >= 40 ? 'bg-orange-100 text-orange-800' :
          'bg-red-100 text-red-800'
        }`}>
          Score: {score.toFixed(0)}/100
        </div>
      </div>

      {/* Criteria Checks Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
        {details.roleMatch !== undefined && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            details.roleMatch 
              ? 'bg-green-50 text-green-700' 
              : 'bg-red-50 text-red-700'
          }`}>
            {details.roleMatch ? (
              <CheckCircle className="w-3 h-3" />
            ) : (
              <XCircle className="w-3 h-3" />
            )}
            <span>Rola</span>
          </div>
        )}
        
        {details.availabilityMatch !== undefined && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            details.availabilityMatch 
              ? 'bg-green-50 text-green-700' 
              : 'bg-red-50 text-red-700'
          }`}>
            {details.availabilityMatch ? (
              <CheckCircle className="w-3 h-3" />
            ) : (
              <XCircle className="w-3 h-3" />
            )}
            <span>Dostępność</span>
          </div>
        )}
        
        {details.locationMatch !== undefined && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            details.locationMatch 
              ? 'bg-green-50 text-green-700' 
              : 'bg-red-50 text-red-700'
          }`}>
            {details.locationMatch ? (
              <CheckCircle className="w-3 h-3" />
            ) : (
              <XCircle className="w-3 h-3" />
            )}
            <span>
              Lokalizacja
              {details.distanceKm !== undefined && ` (${details.distanceKm.toFixed(0)}km)`}
            </span>
          </div>
        )}
        
        {details.budgetMatch !== undefined && (
          <div className={`flex items-center gap-1 text-xs px-2 py-1 rounded ${
            details.budgetMatch 
              ? 'bg-green-50 text-green-700' 
              : 'bg-red-50 text-red-700'
          }`}>
            {details.budgetMatch ? (
              <CheckCircle className="w-3 h-3" />
            ) : (
              <XCircle className="w-3 h-3" />
            )}
            <span>Budżet</span>
          </div>
        )}
      </div>

      {/* Reasons (why rejected) */}
      {reasons.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded p-3 mb-2">
          <div className="text-xs text-red-900 mb-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            <strong>Dlaczego odrzucony:</strong>
          </div>
          <ul className="text-xs text-red-800 space-y-0.5 pl-4">
            {reasons.map((reason, idx) => (
              <li key={idx} className="list-disc">{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-3">
          <div className="text-xs text-yellow-900 mb-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            <strong>Uwagi:</strong>
          </div>
          <ul className="text-xs text-yellow-800 space-y-0.5 pl-4">
            {warnings.map((warning, idx) => (
              <li key={idx} className="list-disc">{warning}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}