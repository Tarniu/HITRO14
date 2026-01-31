import { Package, PackageTask } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  ListChecks, 
  Clock, 
  MapPin, 
  Video, 
  Scissors, 
  Palette, 
  Package as PackageIcon,
  Users,
  CheckCircle
} from 'lucide-react';

import { useEffect, useState } from 'react';

type ProductionPlanStepProps = {
  selectedPackage: Package;
  startDate?: string | null;
};

import { compilePackage } from '../../services/packageCompiler';

type TaskPhase = {
  name: string;
  icon: React.ElementType;
  color: string;
  badgeColor: string;
  tasks: PackageTask[];
};

export function ProductionPlanStep({ selectedPackage }: ProductionPlanStepProps) {
  // Group tasks by phase. Prefer server-side compiled plan when startDate is provided.
  const [tasksSource, setTasksSource] = useState<PackageTask[]>(() => selectedPackage.defaultTasks || []);

  useEffect(() => {
    let cancelled = false;

    async function loadCompiled() {
      if (startDate && selectedPackage) {
        try {
          // Try server-side compile first
          const apiBase = (import.meta as any).env?.VITE_API_URL || '';
          if (apiBase) {
            const { compilePackageRemote } = await import('../../services/wizardService');
            const idempotencyKey = `${selectedPackage.id}:${startDate}`;
            const resp = await compilePackageRemote(apiBase, { packageId: selectedPackage.id, startDate, idempotencyKey });
            if (!cancelled && resp?.compiledSnapshot?.tasks) {
              setTasksSource(resp.compiledSnapshot.tasks as PackageTask[]);
              return;
            }
          }

          // Fallback to client compile
          const compiled = compilePackage(selectedPackage as any, startDate);
          if (!cancelled) setTasksSource(compiled.tasks);
        } catch (e) {
          console.warn('Failed to compile package for preview, falling back to defaultTasks', e);
          if (!cancelled) setTasksSource(selectedPackage.defaultTasks || []);
        }
      } else {
        setTasksSource(selectedPackage.defaultTasks || []);
      }
    }

    loadCompiled();

    return () => { cancelled = true; };
  }, [startDate, selectedPackage]);

  const groupTasksByPhase = (): TaskPhase[] => {
    const phases: TaskPhase[] = [
      {
        name: 'Przygotowanie (Pre-production)',
        icon: ListChecks,
        color: 'text-purple-600',
        badgeColor: 'bg-purple-100 text-purple-800',
        tasks: (tasksSource as any[]).filter(t => t.type === 'preproduction')
      },
      {
        name: 'Dni zdjęciowe (Production)',
        icon: Video,
        color: 'text-red-600',
        badgeColor: 'bg-red-100 text-red-800',
        tasks: (tasksSource as any[]).filter(t => t.type === 'shoot' || t.type === 'photo')
      },
      {
        name: 'Postprodukcja',
        icon: Scissors,
        color: 'text-blue-600',
        badgeColor: 'bg-blue-100 text-blue-800',
        tasks: (tasksSource as any[]).filter(t => 
          t.type === 'edit' || t.type === 'color' || t.type === 'sound' || t.type === 'motion' || t.type === 'review'
        )
      },
      {
        name: 'Dostawa (Delivery)',
        icon: PackageIcon,
        color: 'text-green-600',
        badgeColor: 'bg-green-100 text-green-800',
        tasks: (tasksSource as any[]).filter(t => t.type === 'delivery' || t.type === 'export')
      }
    ];

    // Filter out empty phases
    return phases.filter(phase => phase.tasks.length > 0);
  };

  const phases = groupTasksByPhase();

  const roleDisplayNames: Record<string, string> = {
    director: 'Reżyser',
    camera_operator: 'Operator kamery',
    editor: 'Montażysta',
    colorist: 'Kolorzysta',
    sound_engineer: 'Dźwiękowiec',
    photographer: 'Fotograf',
    motion_designer: 'Motion Designer',
    gaffer: 'Oświetleniowiec',
    grip: 'Grip',
    producer: 'Producent'
  };

  const formatDuration = (hours: number): string => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} minut`;
    } else if (hours === 1) {
      return '1 godzina';
    } else if (hours < 8) {
      return `${hours} godzin${hours > 4 ? '' : 'y'}`;
    } else {
      const days = Math.ceil(hours / 8);
      return `ok. ${days} ${days === 1 ? 'dzień' : 'dni'}`;
    }
  };

  const totalDuration = selectedPackage.defaultTasks.reduce((sum, task) => sum + task.durationEstimateHours, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
          <ListChecks className="w-8 h-8 text-indigo-600" />
        </div>
        <h3 className="text-2xl text-gray-900 mb-2">Plan produkcji</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Poniżej znajdziesz pełną rozpiskę etapów produkcji dla pakietu <strong>{selectedPackage.name}</strong>. 
          Każdy etap jest realizowany przez profesjonalną ekipę.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="p-4 text-center">
          <ListChecks className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{selectedPackage.defaultTasks.length}</p>
          <p className="text-xs text-gray-600">Zadań</p>
        </Card>
        <Card className="p-4 text-center">
          <Clock className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{Math.ceil(totalDuration)}</p>
          <p className="text-xs text-gray-600">Godzin pracy</p>
        </Card>
        <Card className="p-4 text-center">
          <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <p className="text-2xl text-gray-900">{phases.length}</p>
          <p className="text-xs text-gray-600">Fazy produkcji</p>
        </Card>
      </div>

      {/* Phases */}
      <div className="space-y-6">
        {phases.map((phase, phaseIndex) => {
          const PhaseIcon = phase.icon;
          
          return (
            <div key={phaseIndex}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`flex items-center justify-center w-10 h-10 rounded-lg bg-opacity-10 ${phase.color.replace('text-', 'bg-')}`}>
                  <PhaseIcon className={`w-6 h-6 ${phase.color}`} />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg text-gray-900">{phase.name}</h4>
                  <p className="text-sm text-gray-500">
                    {phase.tasks.length} {phase.tasks.length === 1 ? 'zadanie' : 'zadania'}
                  </p>
                </div>
                <Badge className={phase.badgeColor}>
                  Faza {phaseIndex + 1}
                </Badge>
              </div>

              <div className="space-y-3 ml-13">
                {phase.tasks.map((task, taskIndex) => (
                  <Card key={task.id} className="p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <h5 className="text-gray-900">{task.name}</h5>
                        </div>
                        
                        {task.description && (
                          <p className="text-sm text-gray-600 mb-3">
                            {task.description}
                          </p>
                        )}

                        <div className="flex flex-wrap gap-3 text-sm">
                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Clock className="w-4 h-4" />
                            <span>{formatDuration(task.durationEstimateHours)}</span>
                          </div>

                          <div className="flex items-center gap-1.5 text-gray-600">
                            <Users className="w-4 h-4" />
                            <span>
                              {roleDisplayNames[task.roleNeeded] || task.roleNeeded}
                              {task.additionalRoles && task.additionalRoles.length > 0 && (
                                <span className="text-gray-500">
                                  {' '}+ {task.additionalRoles.length} {task.additionalRoles.length === 1 ? 'osoba' : 'osoby'}
                                </span>
                              )}
                            </span>
                          </div>

                          {(task.type === 'shoot' || task.type === 'photo') && (
                            <div className="flex items-center gap-1.5 text-orange-600">
                              <MapPin className="w-4 h-4" />
                              <span>Na planie</span>
                            </div>
                          )}
                        </div>

                        {task.additionalRoles && task.additionalRoles.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {task.additionalRoles.map((role, idx) => (
                              <Badge key={idx} variant="outline" className="text-xs">
                                {roleDisplayNames[role] || role}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="ml-4">
                        <Badge 
                          className={
                            task.priority === 'critical' ? 'bg-red-100 text-red-800' :
                            task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                            task.priority === 'medium' ? 'bg-blue-100 text-blue-800' :
                            'bg-gray-100 text-gray-800'
                          }
                        >
                          {task.priority === 'critical' ? 'Krytyczne' :
                           task.priority === 'high' ? 'Wysokie' :
                           task.priority === 'medium' ? 'Średnie' : 'Niskie'}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Box */}
      <Card className="p-5 bg-blue-50 border-2 border-blue-200">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <ListChecks className="w-5 h-5 text-blue-600" />
            </div>
          </div>
          <div className="flex-1">
            <h5 className="text-blue-900 mb-1">Co to oznacza dla Ciebie?</h5>
            <p className="text-sm text-blue-800">
              Każdy z powyższych etapów jest realizowany przez specjalistów z odpowiednimi kompetencjami. 
              W kolejnym kroku zobaczyisz <strong>dokładny harmonogram</strong> – kiedy zaczynamy, 
              kiedy są dni zdjęciowe i kiedy otrzymasz gotowy materiał. 
              Wszystkie daty są estymowane i mogą się nieznacznie zmienić po dopasowaniu ekipy przez producenta.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}