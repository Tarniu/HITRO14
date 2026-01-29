import { useState } from 'react';
import { Order, User } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Users, 
  MapPin, 
  CheckCircle, 
  AlertTriangle,
  Zap,
  TrendingUp,
  Star
} from 'lucide-react';
import { generateRushTalentSuggestions, RushTalentSuggestion } from '../../utils/rushTalentMatcher';
import { performAutoAssignment } from '../../utils/autoAssignmentEngine';
import { useOrders } from '../../contexts/OrderContext';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

type RushTalentSuggestionsPanelProps = {
  order: Order;
  allTalents: User[];
};

export function RushTalentSuggestionsPanel({ order, allTalents }: RushTalentSuggestionsPanelProps) {
  const { updateOrder } = useOrders();
  const { language } = useI18n();
  const [selectedTalents, setSelectedTalents] = useState<Set<string>>(new Set());

  // Generate suggestions
  const suggestions = generateRushTalentSuggestions(order, allTalents);

  const toggleTalentSelection = (talentId: string) => {
    const newSelection = new Set(selectedTalents);
    if (newSelection.has(talentId)) {
      newSelection.delete(talentId);
    } else {
      newSelection.add(talentId);
    }
    setSelectedTalents(newSelection);
  };

  const handleAutoAssignSelected = () => {
    if (selectedTalents.size === 0) {
      toast.error(language === 'pl' ? 'Wybierz talenty' : 'Select talents', {
        description: language === 'pl' 
          ? 'Musisz wybrać przynajmniej jednego talenta'
          : 'You must select at least one talent'
      });
      return;
    }

    // Get selected talent objects
    const selectedTalentObjects = allTalents.filter(t => selectedTalents.has(t.id));

    // Perform auto-assignment
    const result = performAutoAssignment(order, 'BEST_AVAILABLE', {
      availableTalents: selectedTalentObjects
    });

    if (result.success) {
      updateOrder(order.id, {
        tasks: result.updatedTasks
      });

      toast.success(
        language === 'pl' ? 'Talenty przypisane' : 'Talents assigned',
        {
          description: language === 'pl'
            ? `Przypisano ${result.assignmentSummary.uniqueTalents} talentów do ${result.updatedTasks.length} zadań`
            : `Assigned ${result.assignmentSummary.uniqueTalents} talents to ${result.updatedTasks.length} tasks`
        }
      );
    } else {
      toast.warning(
        language === 'pl' ? 'Częściowo ukończone' : 'Partially completed',
        {
          description: language === 'pl'
            ? `${result.unassignedTasks.length} zadań nie mogło zostać przypisanych`
            : `${result.unassignedTasks.length} tasks couldn't be assigned`
        }
      );
    }
  };

  const TalentCard = ({ talent, isLocal }: { talent: RushTalentSuggestion; isLocal: boolean }) => {
    const isSelected = selectedTalents.has(talent.talentId);

    return (
      <div 
        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
          isSelected 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-200 hover:border-gray-300 bg-white'
        }`}
        onClick={() => toggleTalentSelection(talent.talentId)}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-1 ${
            isSelected ? 'bg-blue-600 border-blue-600' : 'border-gray-300'
          }`}>
            {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
          </div>

          <div className="flex-1">
            {/* Name and Location */}
            <div className="flex items-start justify-between mb-2">
              <div>
                <h5 className="text-gray-900">{talent.talentName}</h5>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    <MapPin className="w-3 h-3 mr-1" />
                    {talent.city}
                  </Badge>
                  <Badge 
                    className={isLocal 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-orange-100 text-orange-800'
                    }>
                    {talent.distanceKm} km
                  </Badge>
                </div>
              </div>
            </div>

            {/* Roles */}
            <div className="mb-2">
              <p className="text-xs text-gray-600 mb-1">
                {language === 'pl' ? 'Dopasowane role:' : 'Matching roles:'}
              </p>
              <div className="flex flex-wrap gap-1">
                {talent.matchingRoles.map(role => (
                  <span key={role} className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs">
                    {role}
                  </span>
                ))}
              </div>
            </div>

            {/* Availability Score */}
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-500" />
              <div className="flex-1">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      talent.availabilityScore >= 80 ? 'bg-green-500' :
                      talent.availabilityScore >= 50 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${talent.availabilityScore}%` }}
                  />
                </div>
              </div>
              <span className="text-xs text-gray-600">{talent.availabilityScore}%</span>
            </div>

            {/* Availability Warning */}
            {!talent.isAvailable && (
              <div className="mt-2 p-2 bg-red-50 rounded border border-red-200">
                <p className="text-xs text-red-800">
                  {language === 'pl' 
                    ? `⚠️ Niedostępny w ${talent.unavailableDates.length} dni` 
                    : `⚠️ Unavailable on ${talent.unavailableDates.length} days`}
                </p>
              </div>
            )}

            {/* Day Rate */}
            <div className="mt-2 text-xs text-gray-600">
              {language === 'pl' ? 'Stawka dzienna:' : 'Day rate:'} <strong>${talent.estimatedDayRate}</strong>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="p-6 bg-gradient-to-br from-orange-50 to-yellow-50 border-2 border-orange-300">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
          <Zap className="w-6 h-6 text-orange-600" />
        </div>
        <div>
          <h4 className="text-xl text-orange-900">
            {language === 'pl' ? 'Sugestie Talentów (Rush Project)' : 'Rush Project Talent Suggestions'}
          </h4>
          <p className="text-sm text-orange-700">
            {language === 'pl' 
              ? 'Talenty które mogą fizycznie dowieźć ten projekt'
              : 'Talents who can physically deliver this rush project'}
          </p>
        </div>
      </div>

      {/* Coverage Info */}
      <div className="grid grid-cols-3 gap-4 mb-4">
        <div className="bg-white rounded-lg p-3 border border-orange-200">
          <p className="text-xs text-gray-600 mb-1">
            {language === 'pl' ? 'Wymagane role' : 'Required roles'}
          </p>
          <p className="text-2xl text-orange-600">{suggestions.totalRolesNeeded}</p>
        </div>
        <div className="bg-white rounded-lg p-3 border border-orange-200">
          <p className="text-xs text-gray-600 mb-1">
            {language === 'pl' ? 'Pokrycie' : 'Coverage'}
          </p>
          <p className="text-2xl text-orange-600">{suggestions.coverageScore}%</p>
        </div>
        <div className="bg-white rounded-lg p-3 border border-orange-200">
          <p className="text-xs text-gray-600 mb-1">
            {language === 'pl' ? 'Wybrano' : 'Selected'}
          </p>
          <p className="text-2xl text-orange-600">{selectedTalents.size}</p>
        </div>
      </div>

      {/* Local Talents (≤30km) */}
      {suggestions.local.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-green-600" />
            <h5 className="text-green-900">
              {language === 'pl' ? 'Lokalni talenty (≤30km)' : 'Local Talents (≤30km)'}
            </h5>
            <Badge className="bg-green-100 text-green-800">{suggestions.local.length}</Badge>
          </div>
          <div className="space-y-2">
            {suggestions.local.slice(0, 5).map(talent => (
              <TalentCard key={talent.talentId} talent={talent} isLocal={true} />
            ))}
          </div>
        </div>
      )}

      {/* Non-Local Talents (>30km) */}
      {suggestions.nonLocal.length > 0 && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-orange-600" />
            <h5 className="text-orange-900">
              {language === 'pl' ? 'Nielokalni talenty (>30km)' : 'Non-Local Talents (>30km)'}
            </h5>
            <Badge className="bg-orange-100 text-orange-800">{suggestions.nonLocal.length}</Badge>
          </div>
          <div className="bg-orange-100 rounded-lg p-3 mb-3 border border-orange-300">
            <p className="text-sm text-orange-900">
              {language === 'pl'
                ? '⚠️ Użycie talentów spoza lokalizacji może zwiększyć koszty (dojazd, zakwaterowanie)'
                : '⚠️ Using non-local talents may increase costs (travel, accommodation)'}
            </p>
          </div>
          <div className="space-y-2">
            {suggestions.nonLocal.slice(0, 5).map(talent => (
              <TalentCard key={talent.talentId} talent={talent} isLocal={false} />
            ))}
          </div>
        </div>
      )}

      {/* No suggestions */}
      {suggestions.local.length === 0 && suggestions.nonLocal.length === 0 && (
        <div className="bg-white rounded-lg p-6 border border-orange-200 text-center">
          <AlertTriangle className="w-12 h-12 mx-auto text-orange-400 mb-3" />
          <p className="text-gray-700">
            {language === 'pl'
              ? 'Brak dostępnych talentów dla tego projektu. Rozważ zmianę terminów lub ręczne przypisanie.'
              : 'No available talents for this project. Consider changing dates or manual assignment.'}
          </p>
        </div>
      )}

      {/* Action Button */}
      {selectedTalents.size > 0 && (
        <div className="mt-4 flex items-center gap-3">
          <Button
            onClick={handleAutoAssignSelected}
            className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white flex-1">
            <Zap className="w-4 h-4 mr-2" />
            {language === 'pl' 
              ? `Przypisz wybranych (${selectedTalents.size}) do ról i zadań`
              : `Auto-assign selected (${selectedTalents.size}) to roles & tasks`}
          </Button>
        </div>
      )}

      {/* Info */}
      <div className="mt-4 bg-blue-50 rounded-lg p-3 border border-blue-200">
        <p className="text-sm text-blue-900">
          <strong>{language === 'pl' ? '💡 Jak to działa:' : '💡 How it works:'}</strong>
        </p>
        <ul className="text-sm text-blue-800 mt-2 ml-4 space-y-1">
          <li>• {language === 'pl' 
            ? 'Wybierz talenty których chcesz użyć w projekcie' 
            : 'Select talents you want to use in this project'}</li>
          <li>• {language === 'pl' 
            ? 'Kliknij "Przypisz wybranych" - system automatycznie dopasuje ich do ról i zadań' 
            : 'Click "Auto-assign selected" - system will match them to roles and tasks'}</li>
          <li>• {language === 'pl' 
            ? 'Następnie możesz ręcznie dostosować przypisania w zakładce Talents / Crew' 
            : 'Then you can manually adjust assignments in the Talents / Crew tab'}</li>
        </ul>
      </div>
    </Card>
  );
}
