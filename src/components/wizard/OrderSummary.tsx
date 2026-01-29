import { Calendar, MapPin, Palette, Target, User, DollarSign, AlertCircle, CheckCircle, Clock, Package as PackageIcon, ListChecks, ArrowRight, AlertTriangle, Shield, Zap } from 'lucide-react';
import { TalentProfile, Package, PackageTask } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { formatDateForDisplay, parseDateFromLocal } from '../../utils/dateUtils';
import { EstimatedSchedule } from './TimelineEstimationStep';
import { ClientBudgetSummary } from './ClientBudgetSummary';
import { useCurrency } from '../../contexts/CurrencyContext';

type OrderData = {
  packageId: string | null;
  selectedPackage: Package | null;
  selectedStyle: string | null;
  selectedVibe: string | null;
  date: string | null; // YYYY-MM-DD
  timeSlot: ('morning' | 'afternoon' | 'evening') | null;
  locationId: string | null;
  selectedLocation: any;
  locationPreference?: 'request_proposals' | 'trust_producer' | 'client_location' | null;
  locationProposalDetails?: { budget: string; style: string; requirements: string };
  functionality: string[];
  notes: string;
  estimatedSchedule?: EstimatedSchedule;
  isRushProject?: boolean;
  rushReason?: string;
};

type OrderSummaryProps = {
  orderData: OrderData;
  talents: TalentProfile[];
};

// Calculate distance and find talent (same logic as LocationSelection)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function findAvailableTalent(
  date: string,
  timeSlot: 'morning' | 'afternoon' | 'evening',
  location: any,
  packageType: 'photo' | 'video',
  talents: TalentProfile[]
): TalentProfile | null {
  const availableTalents = talents.filter(talent => {
    const hasRightSkills = packageType === 'video' 
      ? talent.role.toLowerCase().includes('video')
      : true;

    const availability = talent.availability.find(a => a.date === date);
    if (!availability || !availability.slots || !availability.slots.includes(timeSlot)) {
      return false;
    }

    const distance = calculateDistance(
      talent.location.lat,
      talent.location.lng,
      location.lat,
      location.lng
    );

    return hasRightSkills && distance <= talent.maxDistance;
  });

  return availableTalents.length > 0 ? availableTalents[0] : null;
}

export function OrderSummary({ orderData, talents }: OrderSummaryProps) {
  const { selectedPackage, selectedStyle, selectedVibe, date, timeSlot, selectedLocation, locationPreference, functionality, notes, estimatedSchedule, isRushProject, rushReason, compiledSnapshotId } = orderData;
  const { formatCurrency } = useCurrency();

  const timeSlotLabels = {
    morning: '9:00 AM - 12:00 PM',
    afternoon: '1:00 PM - 5:00 PM',
    evening: '6:00 PM - 9:00 PM',
  };

  const assignedTalent = date && timeSlot && selectedLocation && selectedPackage
    ? findAvailableTalent(date, timeSlot, selectedLocation, selectedPackage.type, talents)
    : null;

  const locationCost = selectedLocation && selectedPackage
    ? selectedLocation.pricePerHour * selectedPackage.duration
    : 0;

  const netPrice = selectedPackage ? selectedPackage.price + locationCost : 0;
  
  // Calculate VAT (23% for Poland) to get gross price
  const vatRate = 0.23;
  const vatAmount = netPrice * vatRate;
  const totalPrice = netPrice + vatAmount; // Gross price (brutto)
  
  return (
    <div className="space-y-6">
      {/* 🚨 RUSH PROJECT WARNING - Show at the top if this is a rush project */}
      {isRushProject && estimatedSchedule && (
        <Card className="p-5 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-orange-900 mb-2 flex items-center gap-2">
                <span>⚠️ Projekt ekspresowy - wymagana konsultacja z producentem</span>
                <Badge className="bg-red-600 text-white">RUSH</Badge>
              </h3>
              <div className="bg-white rounded-lg p-3 mb-3 border border-orange-200">
                <p className="text-sm text-orange-900 mb-2">
                  <strong>Wykryto następujące problemy z harmonogramem:</strong>
                </p>
                <ul className="space-y-1 ml-4">
                  {estimatedSchedule.warnings.map((warning, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-sm text-orange-800">
                      <span className="text-orange-600 mt-0.5">•</span>
                      <span>{warning.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <p className="text-sm text-blue-900">
                  <strong>Co to oznacza?</strong>
                </p>
                <p className="text-sm text-blue-800 mt-1">
                  Twoje zamówienie zostanie oznaczone jako ekspresowe i wymaga weryfikacji przez producenta. 
                  Skontaktujemy się z Tobą w ciągu kilku godzin w celu:
                </p>
                <ul className="text-sm text-blue-800 mt-2 ml-4 space-y-1">
                  <li>• Potwierdzenia możliwości realizacji w podanym terminie</li>
                  <li>• Przedstawienia ewentualnych dodatkowych kosztów za tryb ekspresowy</li>
                  <li>• Ustalenia szczegółów harmonogramu</li>
                </ul>
                <p className="text-sm text-blue-900 mt-3">
                  ✓ Możesz złożyć zamówienie - czekamy na Twoją decyzję!
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* NEW: Client Budget Summary - "What you're buying" + Price breakdown with VAT */}
      {selectedPackage && (
        <ClientBudgetSummary 
          selectedPackage={selectedPackage}
          locationCost={locationCost}
          language="pl"
        />
      )}

      {/* Server-compiled snapshot info (if exists) */}
      {compiledSnapshotId && (
        <Card className="p-4 bg-yellow-50 border-2 border-yellow-200">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="text-sm text-yellow-900 mb-1">Podgląd harmonogramu został zapisany (snapshot)</p>
              <p className="text-xs text-yellow-700">Snapshot ID: <code className="bg-white px-1 rounded">{compiledSnapshotId}</code></p>
              <p className="text-xs text-gray-600 mt-2">Ten snapshot zostanie użyty do materializacji zadań po złożeniu zamówienia.</p>
            </div>
          </div>
        </Card>
      )}

      {/* Production Tasks & Timeline Summary */}
      {selectedPackage && selectedPackage.defaultTasks && selectedPackage.defaultTasks.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <div className="flex items-center gap-3 mb-4">
            <ListChecks className="w-6 h-6 text-indigo-600" />
            <h3 className="text-xl text-gray-900">Plan produkcji</h3>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-3xl text-indigo-600">{selectedPackage.defaultTasks.length}</p>
              <p className="text-sm text-gray-600 mt-1">Zadań w pakiecie</p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-3xl text-purple-600">
                {estimatedSchedule && estimatedSchedule.totalDays 
                  ? estimatedSchedule.totalDays 
                  : Math.ceil(selectedPackage.defaultTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0) / 8)
                }
              </p>
              <p className="text-sm text-gray-600 mt-1">
                {estimatedSchedule && estimatedSchedule.totalDays 
                  ? 'Dni realizacji (kalendarzowe)' 
                  : 'Dni robocze (szacunkowe)'
                }
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 text-center">
              <p className="text-3xl text-blue-600">
                {selectedPackage.defaultTasks.filter(t => t.type === 'shoot' || t.type === 'photo').length}
              </p>
              <p className="text-sm text-gray-600 mt-1">Dni zdjęciowe</p>
            </div>
          </div>

          {/* Quick task breakdown */}
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-3">Etapy realizacji:</p>
            <div className="space-y-2">
              {selectedPackage.defaultTasks.filter(t => t.type === 'preproduction').length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  <span className="text-gray-700">
                    Preprodukcja ({selectedPackage.defaultTasks.filter(t => t.type === 'preproduction').length} {selectedPackage.defaultTasks.filter(t => t.type === 'preproduction').length === 1 ? 'zadanie' : 'zadania'})
                  </span>
                </div>
              )}
              {selectedPackage.defaultTasks.filter(t => t.type === 'shoot' || t.type === 'photo').length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-red-600" />
                  <span className="text-gray-700">
                    Zdjęcia ({selectedPackage.defaultTasks.filter(t => t.type === 'shoot' || t.type === 'photo').length} {selectedPackage.defaultTasks.filter(t => t.type === 'shoot' || t.type === 'photo').length === 1 ? 'dzień' : 'dni'})
                  </span>
                </div>
              )}
              {selectedPackage.defaultTasks.filter(t => ['edit', 'color', 'sound', 'motion', 'review'].includes(t.type)).length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">
                    Postprodukcja ({selectedPackage.defaultTasks.filter(t => ['edit', 'color', 'sound', 'motion', 'review'].includes(t.type)).length} {selectedPackage.defaultTasks.filter(t => ['edit', 'color', 'sound', 'motion', 'review'].includes(t.type)).length === 1 ? 'zadanie' : 'zadania'})
                  </span>
                </div>
              )}
              {selectedPackage.defaultTasks.filter(t => t.type === 'delivery' || t.type === 'export').length > 0 && (
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-gray-700">Dostawa gotowego materiału</span>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Estimated Timeline */}
      {estimatedSchedule && estimatedSchedule.phases && estimatedSchedule.phases.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-2 border-blue-200">
          <div className="flex items-center gap-3 mb-4">
            <Calendar className="w-6 h-6 text-blue-600" />
            <h3 className="text-xl text-gray-900">Estymowany harmonogram</h3>
            <Badge className="bg-blue-100 text-blue-800">
              {estimatedSchedule.totalDays} dni
            </Badge>
          </div>

          <div className="space-y-3">
            {estimatedSchedule.phases.map((phase, index) => {
              const isLast = index === estimatedSchedule.phases.length - 1;
              
              return (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex flex-col items-center">
                    <div className="w-8 h-8 rounded-full bg-white border-2 border-blue-400 flex items-center justify-center text-sm text-blue-600">
                      {index + 1}
                    </div>
                    {!isLast && <div className="w-0.5 h-12 bg-blue-200 my-1" />}
                  </div>
                  
                  <div className="flex-1 bg-white rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-gray-900">{phase.name}</p>
                      {phase.onSite && (
                        <Badge variant="outline" className="text-xs">
                          <MapPin className="w-3 h-3 mr-1" />
                          Na planie
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {formatDateForDisplay(phase.startDate, 'short')}
                        {phase.startDate !== phase.endDate && (
                          <> - {formatDateForDisplay(phase.endDate, 'short')}</>
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {phase.tasks.length} {phase.tasks.length === 1 ? 'zadanie' : 'zadania'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Final Delivery */}
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border-2 border-green-200">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                  <PackageIcon className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Przewidywana data dostarczenia</p>
                  <p className="text-lg text-gray-900">{formatDateForDisplay(estimatedSchedule.deliveryDate, 'medium')}</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>
      )}

      {assignedTalent ? (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-green-900">
                <strong>Talent dopasowany!</strong>
              </p>
              <p className="text-sm text-green-700 mt-1">
                {assignedTalent.name} jest dostępny i zostanie automatycznie przypisany do Twojego zamówienia.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-blue-900">
                <strong>Ekipa zostanie dobrana ręcznie</strong>
              </p>
              <p className="text-sm text-blue-700 mt-1">
                Na ten moment nie możemy automatycznie przypisać ekipy. Producent ręcznie dobierze odpowiednich talentów i potwierdzi terminy.
              </p>
              <p className="text-xs text-blue-600 mt-2">
                ✓ Możesz kontynuować zamówienie - otrzymasz potwierdzenie ekipy w ciągu 24h
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CONSOLIDATED ORDER SUMMARY - Combining Order Details + Price Breakdown */}
      <Card className="p-6 bg-white border-2 border-gray-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <h3 className="text-xl text-gray-900">
            Podsumowanie zamówienia i kosztów
          </h3>
        </div>

        <div className="space-y-4">
          {/* Package */}
          <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
            <Target className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Pakiet</p>
              <p className="text-gray-900">{selectedPackage?.name}</p>
              <p className="text-sm text-gray-500">{selectedPackage?.duration} godzin</p>
            </div>
            <p className="text-gray-900">{formatCurrency(selectedPackage?.price)}</p>
          </div>

          {/* Date & Time */}
          <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Data i czas</p>
              <p className="text-gray-900">
                {date && formatDateForDisplay(date, 'full')}
              </p>
              <p className="text-sm text-gray-500">
                {timeSlot && timeSlotLabels[timeSlot]}
              </p>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
            <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-gray-600">Lokacja</p>
              {selectedLocation ? (
                <>
                  <p className="text-gray-900">{selectedLocation.name}</p>
                  <p className="text-sm text-gray-500">{selectedLocation.address}</p>
                </>
              ) : orderData.locationPreference === 'request_proposals' ? (
                <div className="text-gray-900">
                  <p>✨ Zaproponuj mi 3 najlepsze lokacje</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Opiekun zaproponuje lokacje w ciągu 24h po złożeniu zamówienia
                  </p>
                </div>
              ) : orderData.locationPreference === 'trust_producer' ? (
                <div className="text-gray-900">
                  <p>🛡️ Zaufaj producentowi</p>
                  <p className="text-sm text-emerald-700 mt-1">
                    Opiekun dobierze lokację i poprosi o zatwierdzenie
                  </p>
                </div>
              ) : (
                <p className="text-gray-500 italic">Nie wybrano lokacji</p>
              )}
            </div>
            {locationCost > 0 && (
              <p className="text-gray-900">{formatCurrency(locationCost)}</p>
            )}
          </div>

          {/* Style & Vibe */}
          {(selectedStyle || selectedVibe) && (
            <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
              <Palette className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">Styl i charakter</p>
                <div className="flex gap-2 mt-1">
                  {selectedStyle && (
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-sm">
                      {selectedStyle}
                    </span>
                  )}
                  {selectedVibe && (
                    <span className="px-3 py-1 bg-purple-50 text-purple-700 rounded-full text-sm">
                      {selectedVibe}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Assigned Talent */}
          {assignedTalent && (
            <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
              <User className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-600">Przypisany talent</p>
                <div className="flex items-center gap-3 mt-2">
                  <img
                    src={assignedTalent.avatar}
                    alt={assignedTalent.name}
                    className="w-10 h-10 rounded-full"
                  />
                  <div>
                    <p className="text-gray-900">{assignedTalent.name}</p>
                    <p className="text-sm text-gray-500">{assignedTalent.role}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Functionality */}
          {functionality.length > 0 && (
            <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
              <Target className="w-5 h-5 text-gray-400 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-600 mb-2">Przeznaczenie materiału</p>
                <div className="flex flex-wrap gap-2">
                  {functionality.map((func, index) => (
                    <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">
                      {func}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {notes && (
            <div className="pb-4 border-b border-gray-200">
              <p className="text-sm text-gray-600 mb-1">Uwagi</p>
              <p className="text-sm text-gray-700">{notes}</p>
            </div>
          )}

          {/* PRICING SECTION - NET + VAT BREAKDOWN */}
          <div className="pt-4 border-t-2 border-gray-300 space-y-3">
            {/* Netto */}
            <div className="flex items-center justify-between py-2">
              <span className="text-gray-700">Netto</span>
              <span className="text-gray-900">{formatCurrency(netPrice)}</span>
            </div>
            
            {/* VAT */}
            <div className="flex items-center justify-between py-2">
              <span className="text-sm text-gray-600">VAT 23%</span>
              <span className="text-sm text-gray-600">{formatCurrency(vatAmount)}</span>
            </div>
            
            <div className="border-t-2 border-gray-400 my-3"></div>
            
            {/* Total */}
            <div className="flex items-center justify-between py-3 bg-indigo-50 -mx-3 px-3 rounded">
              <span className="text-xl text-gray-900">RAZEM DO ZAPŁATY</span>
              <span className="text-3xl text-indigo-600">{formatCurrency(totalPrice)}</span>
            </div>
            
            <p className="text-xs text-gray-500 text-center mt-3">
              * Wszystkie ceny zawierają VAT 23%
            </p>
          </div>
        </div>
      </Card>

      {/* NEW: HOW COSTS MAY CHANGE - Transparent communication */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg text-gray-900 mb-3">
              💡 Jak mogą zmieniać się koszty w trakcie projektu?
            </h3>
            
            <div className="bg-white rounded-lg p-4 mb-4 border border-blue-200">
              <p className="text-sm text-gray-900 mb-3">
                <strong>W projektach kreatywnych życie się zdarza:</strong>
              </p>
              
              <ul className="space-y-2 text-sm text-gray-700 mb-4">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>
                    <strong>Nieprzewidziane zdarzenia:</strong> zmiana lokacji, dodatkowy dzień zdjęciowy, nowe wymagania, które pojawiają się w trakcie
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>
                    <strong>Rzeczywisty nakład pracy:</strong> czasami montaż wymaga więcej czasu niż zakładano, więcej rund poprawek, trudniejsza kolorystyka
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>
                    <strong>Responsywność:</strong> tempo zależy od tego, jak szybko odpowiadasz, akceptujesz materiały i dostarczasz potrzebne informacje
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">•</span>
                  <span>
                    <strong>Realia produkcji:</strong> w dużych projektach kreatywnych niektóre elementy po prostu wymagają więcej pracy niż estymowaliśmy
                  </span>
                </li>
              </ul>
              
              <div className="border-t border-blue-200 pt-3 mt-3">
                <p className="text-sm text-blue-900 mb-2">
                  <strong>✓ Co robimy, żeby było fair:</strong>
                </p>
                <ul className="space-y-1.5 text-sm text-blue-800">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Komunikujemy wcześniej:</strong> każdą zmianę kosztu zgłaszamy przed wykonaniem – nic nie "wyskakuje" na fakturze
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Dowieziemy jak najbliżej założeń:</strong> robimy wszystko, żeby zmieścić się w czasie i budżecie
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>
                      <strong>Pełna transparentność:</strong> masz stały dostęp do harmonogramu, statusu każdego zadania i wpływu na budżet
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Progress tracking explanation */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200">
              <div className="flex items-center gap-2 mb-3">
                <ListChecks className="w-5 h-5 text-indigo-600" />
                <h4 className="text-gray-900">Jak śledzisz postępy?</h4>
              </div>
              
              <p className="text-sm text-gray-700 mb-3">
                <strong>Codzienne aktualizacje:</strong> które taski zostały wykonane, które są w toku, co czeka na Twoje akcje. 
                Możesz w każdej chwili wejść w projekt i zobaczyć dokładnie, co się dzieje.
              </p>

              {/* Mini progress visualization */}
              {estimatedSchedule && estimatedSchedule.phases && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-white rounded-full h-2 overflow-hidden border border-indigo-200">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-600 h-full" style={{ width: '0%' }}></div>
                    </div>
                    <span className="text-xs text-gray-600 whitespace-nowrap">0% ukończone</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-2 mt-3">
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                      <span className="text-gray-700">Preprod</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-2 h-2 rounded-full bg-red-500"></div>
                      <span className="text-gray-700">Zdjęcia</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                      <span className="text-gray-700">Postprod</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* NEW: GWARANCJA SECTION */}
      <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
              <Shield className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg text-gray-900 mb-3">
              ✅ Gwarancja efektu
            </h3>
            <div className="bg-white rounded-lg p-4 mb-3 border border-green-200">
              <p className="text-sm text-gray-900 mb-2">
                <strong>Jeśli film nie spełni uzgodnionych założeń:</strong>
              </p>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Poprawimy go zgodnie z Twoimi uwagami (w ramach briefu i scenariusza)</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>Masz prawo do 2 rund poprawek w ramach ceny pakietu</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <span>W skrajnym przypadku: jeśli nie dowieziemy - nie płacisz całości*</span>
                </li>
              </ul>
            </div>
            <p className="text-xs text-gray-600">
              * Szczegóły gwarancji i warunków określone w umowie. "Nie dowieziemy" = film nie spełnia 
              wymagań z zaakceptowanego briefu i scenariusza. Nie dotyczy zmian scope'u w trakcie projektu.
            </p>
          </div>
        </div>
      </Card>

      {/* Important Notice about timeline */}
      {estimatedSchedule && (
        <Card className="p-5 bg-amber-50 border-2 border-amber-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-900">
              <p className="mb-2">
                <strong>Ważne: Harmonogram jest estymacją</strong>
              </p>
              <p>
                Przedstawiony plan i daty mogą się minimalnie przesunąć po ręcznej akceptacji 
                i dopasowaniu ekipy przez producenta. Zawsze poinformujemy Cię o wszelkich zmianach 
                w harmonogramie przed rozpoczęciem pracy.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}