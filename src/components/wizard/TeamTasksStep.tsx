import { useState } from 'react';
import { 
  User as UserIcon, 
  Users, 
  MapPin, 
  Briefcase, 
  Camera, 
  Lightbulb, 
  Mic, 
  Package as PackageIcon,
  Truck,
  AlertTriangle,
  MessageCircle,
  Edit3,
  ChevronRight,
  Info,
  Check,
  Clock,
  Star,
  Shield
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Separator } from '../ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import { Order, User, OrderTask } from '../../App';
import { mockTalents } from '../../data/mockData';

type TeamTasksStepProps = {
  order: Partial<Order>;
  user: User;
  onRequestChange: (request: string) => void;
  onOpenChat: () => void;
};

// Extended Talent type with gear info
type TalentWithGear = {
  id: string;
  name: string;
  nickname?: string;
  roles: string[];
  skills: string[];
  location: string;
  serviceRadiusKm: number;
  gearOwned: Array<{
    type: string;
    model: string;
  }>;
  portfolio?: string[];
  rating?: number;
  completedProjects?: number;
  avatar?: string;
};

// Mock data - in real app this would come from props or API
const getMockTalentsForOrder = (tasks: OrderTask[]): TalentWithGear[] => {
  // Find unique talent IDs from tasks
  const talentIds = new Set(tasks.map(t => t.ownerTalentId).filter(Boolean));
  
  // Mock talents with gear
  return Array.from(talentIds).map(id => ({
    id: id as string,
    name: id === 'talent-1' ? 'Kamil Tarnowski' : id === 'talent-2' ? 'Anna Kowalska' : 'Jan Nowak',
    nickname: id === 'talent-1' ? 'Maidan' : undefined,
    roles: id === 'talent-1' ? ['Director', 'Camera Operator', 'Editor'] : 
           id === 'talent-2' ? ['Cinematographer', 'Colorist'] : 
           ['Sound Designer', 'Sound Engineer'],
    skills: id === 'talent-1' ? ['High-end commercial cinematography', 'Dark trap music videos'] :
            id === 'talent-2' ? ['Cinematic grading', 'DaVinci Resolve expert'] :
            ['Spatial audio', 'Field recording'],
    location: 'Wrocław',
    serviceRadiusKm: 50,
    gearOwned: id === 'talent-1' ? [
      { type: 'Camera', model: 'RED Helium 8K' },
      { type: 'Lens', model: 'Anamorphic set' },
      { type: 'Light', model: '2× Aputure 600D' }
    ] : id === 'talent-2' ? [
      { type: 'Monitor', model: 'Eizo ColorEdge CG319X' },
      { type: 'Software', model: 'DaVinci Resolve Studio' }
    ] : [
      { type: 'Recorder', model: 'Sound Devices 833' },
      { type: 'Microphone', model: 'Sennheiser MKH 416' }
    ],
    rating: 4.9,
    completedProjects: id === 'talent-1' ? 127 : id === 'talent-2' ? 89 : 45,
    avatar: undefined
  }));
};

const PHASE_COLORS = {
  preproduction: 'bg-blue-100 text-blue-700 border-blue-300',
  shooting: 'bg-purple-100 text-purple-700 border-purple-300',
  postproduction: 'bg-green-100 text-green-700 border-green-300',
  delivery: 'bg-orange-100 text-orange-700 border-orange-300'
};

const PHASE_ICONS = {
  preproduction: Lightbulb,
  shooting: Camera,
  postproduction: Edit3,
  delivery: PackageIcon
};

export function TeamTasksStep({ order, user, onRequestChange, onOpenChat }: TeamTasksStepProps) {
  const [selectedTalent, setSelectedTalent] = useState<TalentWithGear | null>(null);
  const [showTalentProfile, setShowTalentProfile] = useState(false);
  const [showChangeRequest, setShowChangeRequest] = useState(false);
  const [changeRequestText, setChangeRequestText] = useState('');
  
  const tasks = order.tasks || [];
  const talents = getMockTalentsForOrder(tasks);
  const isRush = order.isRush || false;
  const projectStarted = order.status !== 'draft' && order.status !== 'awaiting_start_confirmation';

  // Get gear requirements
  const getGearForTask = (task: OrderTask) => {
    // For now, mock gear requirements - in production this would come from task
    const requiredGear: Array<{type: string; model: string}> = [];
    const assignedTalent = talents.find(t => t.id === task.ownerTalentId);
    
    return requiredGear.map(gear => {
      const ownedByTalent = assignedTalent?.gearOwned.find(
        g => g.type === gear.type && g.model === gear.model
      );
      
      return {
        ...gear,
        source: ownedByTalent ? 'talent' : 'rental',
        talentName: ownedByTalent ? assignedTalent.name : undefined,
        rentalName: !ownedByTalent ? 'Camera Service Wrocław' : undefined,
        responsibleTalent: assignedTalent?.name || 'TBD'
      };
    });
  };

  const handleTalentClick = (talent: TalentWithGear) => {
    setSelectedTalent(talent);
    setShowTalentProfile(true);
  };

  const handleRequestChange = () => {
    if (changeRequestText.trim()) {
      onRequestChange(changeRequestText);
      setChangeRequestText('');
      setShowChangeRequest(false);
    }
  };

  // Check if all critical tasks have talents assigned
  const missingTalents = tasks.filter(t => !t.ownerTalentId && t.criticalForTimeline);
  const canProceed = missingTalents.length === 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-gray-900 mb-2">Zespół i zadania</h2>
        <p className="text-gray-600">
          Poznaj zespół, który zrealizuje Twój projekt. Zobacz dokładny rozkład zadań i sprzętu.
        </p>
      </div>

      {/* Important Notice */}
      {!projectStarted && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-blue-900">
              <p className="mb-1">
                <strong>Możesz zgłaszać zmiany w zespole i zadaniach aż do oficjalnego startu projektu.</strong>
              </p>
              <p className="text-blue-800">
                Po starcie chronimy harmonogram i odpowiedzialność zespołu, aby zapewnić dowiezienie efektu.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Rush Project Warning */}
      {isRush && (
        <Card className="p-4 bg-orange-50 border-orange-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-orange-900">
              <p className="mb-1">
                <strong>Projekt jest ekspresowy</strong>
              </p>
              <p className="text-orange-800">
                Zmiany w zespole mogą wydłużyć termin lub zwiększyć koszty. W razie wątpliwości skontaktuj się z producentem.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* SECTION A: Proponowani wykonawcy */}
      <div>
        <h3 className="text-gray-900 mb-4">Proponowani wykonawcy Twojego projektu</h3>
        <p className="text-sm text-gray-600 mb-6">
          To są proponowani wykonawcy Twojego projektu. Możesz poprosić o zmiany aż do rozpoczęcia projektu. 
          Po starcie projektu zespół zostaje zablokowany, żeby dowieźć termin i jakość.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {talents.map(talent => {
            const tasksForTalent = tasks.filter(t => t.ownerTalentId === talent.id);
            const rolesInProject = [...new Set(tasksForTalent.map(t => t.requiredRoles).flat())];
            const isLogisticsLead = false; // Mock - in production check logistics assignment
            
            return (
              <Card
                key={talent.id}
                className="p-4 cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => handleTalentClick(talent)}
              >
                {/* Avatar & Name */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                      {talent.avatar ? (
                        <img src={talent.avatar} alt={talent.name} className="w-12 h-12 rounded-full object-cover" />
                      ) : (
                        <span className="text-lg">
                          {talent.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-gray-900">
                        {talent.name}
                        {talent.nickname && (
                          <span className="text-gray-600 ml-1">"{talent.nickname}"</span>
                        )}
                      </h4>
                      {talent.rating && (
                        <div className="flex items-center gap-1 text-sm text-gray-600">
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                          <span>{talent.rating}</span>
                          <span className="text-gray-400">•</span>
                          <span>{talent.completedProjects} projektów</span>
                        </div>
                      )}
                    </div>
                  </div>
                  {isLogisticsLead && (
                    <Badge variant="outline" className="text-purple-600 border-purple-300">
                      <Truck className="w-3 h-3 mr-1" />
                      Logistyka
                    </Badge>
                  )}
                </div>

                {/* Roles in this project */}
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">Role w projekcie:</p>
                  <div className="flex flex-wrap gap-1">
                    {rolesInProject.slice(0, 3).map(role => (
                      <Badge key={role} variant="outline" className="text-xs">
                        {role}
                      </Badge>
                    ))}
                    {rolesInProject.length > 3 && (
                      <Badge variant="outline" className="text-xs text-gray-500">
                        +{rolesInProject.length - 3}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-3">
                  <p className="text-xs text-gray-500 mb-1">Specjalizacja:</p>
                  <div className="flex flex-wrap gap-1">
                    {talent.skills.slice(0, 2).map(skill => (
                      <Badge key={skill} className="text-xs bg-indigo-100 text-indigo-700 border-indigo-300">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <MapPin className="w-4 h-4" />
                  <span>{talent.location} + {talent.serviceRadiusKm} km</span>
                </div>

                {/* Key Gear */}
                {talent.gearOwned.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500 mb-1">Sprzęt własny:</p>
                    <div className="text-xs text-gray-700">
                      {talent.gearOwned.slice(0, 2).map(gear => (
                        <div key={gear.model} className="flex items-center gap-1">
                          <Check className="w-3 h-3 text-green-600" />
                          <span>{gear.model}</span>
                        </div>
                      ))}
                      {talent.gearOwned.length > 2 && (
                        <span className="text-gray-500">+{talent.gearOwned.length - 2} więcej</span>
                      )}
                    </div>
                  </div>
                )}

                {/* Action */}
                <div className="flex items-center justify-between pt-3 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-indigo-600 hover:text-indigo-700"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTalentClick(talent);
                    }}
                  >
                    Zobacz profil
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* SECTION B: Zadania i przypisani wykonawcy */}
      <div>
        <h3 className="text-gray-900 mb-4">Zadania i przypisani wykonawcy</h3>
        
        <div className="space-y-3">
          {tasks.map(task => {
            const assignedTalent = talents.find(t => t.id === task.ownerTalentId);
            // Map task.type to phase for icon
            const phase = task.type === 'preproduction' || task.type === 'review' ? 'preproduction' :
                         task.type === 'shoot' || task.type === 'photo' ? 'shooting' :
                         task.type === 'edit' || task.type === 'color' || task.type === 'motion' || task.type === 'sound' ? 'postproduction' :
                         'delivery';
            const PhaseIcon = PHASE_ICONS[phase] || Briefcase;
            
            return (
              <Card key={task.id} className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Task Header */}
                    <div className="flex items-center gap-3 mb-2">
                      <PhaseIcon className="w-5 h-5 text-gray-500" />
                      <h4 className="text-gray-900">{task.name}</h4>
                      <Badge variant="outline" className={PHASE_COLORS[phase]}>
                        {phase}
                      </Badge>
                      {task.taskOwnerType === 'CLIENT' && (
                        <Badge variant="outline" className="text-blue-600 border-blue-300">
                          <UserIcon className="w-3 h-3 mr-1" />
                          Review & feedback
                        </Badge>
                      )}
                    </div>

                    {/* Task Details */}
                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{task.durationEstimate}h</span>
                      </div>
                      {task.expectedStartDate && (
                        <div className="flex items-center gap-1">
                          <span>Start: {new Date(task.expectedStartDate).toLocaleDateString('pl-PL')}</span>
                        </div>
                      )}
                    </div>

                    {/* Assigned Talent */}
                    {assignedTalent ? (
                      <div 
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                        onClick={() => handleTalentClick(assignedTalent)}
                      >
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm">
                          {assignedTalent.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-900">{assignedTalent.name}</p>
                          <p className="text-sm text-gray-600">
                            {task.requiredRoles.join(', ')}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowChangeRequest(true);
                          }}
                        >
                          Poproś o zmianę
                        </Button>
                      </div>
                    ) : (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <div className="flex items-center gap-2 text-sm text-yellow-800">
                          <AlertTriangle className="w-4 h-4" />
                          <span>Wykonawca dla tego zadania jest w trakcie przypisywania</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <Separator />

      {/* SECTION C: Sprzęt i logistyka */}
      <div>
        <h3 className="text-gray-900 mb-4">Sprzęt i logistyka</h3>
        
        <Card className="p-6 text-center">
          <PackageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">
            Ten projekt nie wymaga specjalnego sprzętu lub wszystkie potrzebne narzędzia są już w posiadaniu zespołu.
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Jeśli potrzebujesz dodatkowego sprzętu, skontaktuj się z producentem.
          </p>
        </Card>
      </div>

      {/* Validation Errors */}
      {!canProceed && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-red-900 mb-2">
                <strong>Aby przejść dalej, wszystkie kluczowe zadania muszą mieć przypisanych wykonawców:</strong>
              </p>
              <ul className="text-sm text-red-800 space-y-1">
                {missingTalents.map(task => (
                  <li key={task.id}>• {task.name}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={onOpenChat}
          className="flex-1"
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          Zadaj pytania producentowi
        </Button>
        <Button
          variant="outline"
          onClick={() => setShowChangeRequest(true)}
          className="flex-1"
        >
          <Edit3 className="w-4 h-4 mr-2" />
          Poproś o zmianę w zespole / zadaniach
        </Button>
      </div>

      {/* Talent Profile Modal */}
      {showTalentProfile && selectedTalent && (
        <Dialog open={showTalentProfile} onOpenChange={setShowTalentProfile}>
          <DialogContent className="sm:max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Profil wykonawcy</DialogTitle>
              <DialogDescription>
                Szczegółowe informacje o wykonawcy przypisanym do Twojego projektu
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-2xl">
                  {selectedTalent.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="flex-1">
                  <h3 className="text-gray-900 text-xl mb-1">
                    {selectedTalent.name}
                    {selectedTalent.nickname && (
                      <span className="text-gray-600 ml-2">"{selectedTalent.nickname}"</span>
                    )}
                  </h3>
                  {selectedTalent.rating && (
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        <span>{selectedTalent.rating}</span>
                      </div>
                      <span>•</span>
                      <span>{selectedTalent.completedProjects} ukończonych projektów</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{selectedTalent.location} + {selectedTalent.serviceRadiusKm} km</span>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Roles */}
              <div>
                <h4 className="text-gray-900 mb-2">Role</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTalent.roles.map(role => (
                    <Badge key={role} variant="outline">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Skills */}
              <div>
                <h4 className="text-gray-900 mb-2">Specjalizacja</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedTalent.skills.map(skill => (
                    <Badge key={skill} className="bg-indigo-100 text-indigo-700 border-indigo-300">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Gear */}
              <div>
                <h4 className="text-gray-900 mb-2">Sprzęt własny</h4>
                <div className="grid grid-cols-2 gap-2">
                  {selectedTalent.gearOwned.map((gear, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-600">{gear.type}</p>
                      <p className="text-gray-900">{gear.model}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Tasks in this project */}
              <div>
                <h4 className="text-gray-900 mb-2">Zadania w tym projekcie</h4>
                <div className="space-y-2">
                  {tasks.filter(t => t.ownerTalentId === selectedTalent.id).map(task => (
                    <div key={task.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-gray-900">{task.name}</p>
                      <p className="text-sm text-gray-600">{task.requiredRoles.join(', ')}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button onClick={() => setShowTalentProfile(false)}>
                Zamknij
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Change Request Modal */}
      {showChangeRequest && (
        <Dialog open={showChangeRequest} onOpenChange={setShowChangeRequest}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Poproś o zmianę w zespole / zadaniach</DialogTitle>
              <DialogDescription>
                Opisz co chciałbyś zmienić, a producent skontaktuje się z Tobą w celu omówienia szczegółów
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <p className="text-sm text-gray-600">
                Opisz, co chciałbyś zmienić w składzie zespołu lub zadaniach. Producent skontaktuje się z Tobą, aby omówić szczegóły.
              </p>

              <Textarea
                value={changeRequestText}
                onChange={(e) => setChangeRequestText(e.target.value)}
                placeholder="Np. 'Chciałbym, żeby reżyserem był ktoś z doświadczeniem w reklamach motoryzacyjnych' lub 'Czy możemy dodać zadanie dodatkowej korekty kolorystycznej?'"
                rows={5}
              />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowChangeRequest(false)}>
                Anuluj
              </Button>
              <Button 
                onClick={handleRequestChange}
                disabled={!changeRequestText.trim()}
              >
                Wyślij prośbę
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Bottom Info */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <h4 className="text-gray-900 mb-3">Możesz to jeszcze zmienić</h4>
        <p className="text-sm text-gray-700 mb-4">
          Do momentu oficjalnego startu projektu możesz:
        </p>
        <ul className="text-sm text-gray-700 space-y-2 mb-4">
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Poprosić o zmianę talentów</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Zmienić zakres zadań</span>
          </li>
          <li className="flex items-start gap-2">
            <Check className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
            <span>Doprecyzować sprzęt i lokalizacje</span>
          </li>
        </ul>
        <p className="text-sm text-gray-600">
          Po starcie projektu zespół, terminy i odpowiedzialności są zamrożone, żeby zapewnić dowiezienie efektu.
        </p>
      </Card>
    </div>
  );
}