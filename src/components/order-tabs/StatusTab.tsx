import { Order, OrderTask } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  CheckCircle,
  Circle,
  Clock,
  Calendar,
  Zap,
  AlertCircle,
  ChevronRight,
  Package,
  Film,
  Palette,
  Truck,
  User,
  Users
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { ProductionManagerCard } from '../client/ProductionManagerCard';

type StatusTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent' | 'production_manager';
  onNavigateToTab?: (tab: string) => void;
};

type ProjectPhase = 'preproduction' | 'shoot' | 'postproduction' | 'delivery';

type Milestone = {
  id: string;
  label: string;
  labelPl: string;
  completed: boolean;
  phase: ProjectPhase;
  icon: React.ReactNode;
};

export function StatusTab({ order, viewMode, onNavigateToTab }: StatusTabProps) {
  const { language } = useI18n();

  // Handler to open chat with production manager
  const handleContactManager = () => {
    // Navigate to activity/chat tab
    onNavigateToTab?.('activity');
    
    // Optional: could add auto-mention logic here in the future
    console.log('Opening chat with production manager:', order.productionManagerName);
  };

  // Calculate current project phase based on tasks
  const getCurrentPhase = (): ProjectPhase => {
    if (!order.tasks || order.tasks.length === 0) return 'preproduction';

    const shootTasks = order.tasks.filter(t => t.type === 'shoot');
    const editTasks = order.tasks.filter(t => t.type === 'edit' || t.type === 'color' || t.type === 'sound');
    const preprodTasks = order.tasks.filter(t => t.type === 'preproduction');
    const deliveryTasks = order.tasks.filter(t => t.type === 'export' || t.executionModuleType === 'DELIVERY_EXPORT');

    // Check if any delivery tasks are in progress or done
    if (deliveryTasks.some(t => t.status === 'IN_PROGRESS' || t.status === 'DONE')) {
      return 'delivery';
    }

    // Check if postproduction tasks are in progress
    if (editTasks.some(t => t.status === 'IN_PROGRESS' || t.status === 'DONE')) {
      return 'postproduction';
    }

    // Check if shoot is done or in progress
    if (shootTasks.some(t => t.status === 'IN_PROGRESS' || t.status === 'DONE')) {
      return 'shoot';
    }

    return 'preproduction';
  };

  const currentPhase = getCurrentPhase();

  // Define milestones
  const getMilestones = (): Milestone[] => {
    const tasks = order.tasks || [];
    
    const briefCompleted = tasks.some(t => 
      t.executionModuleType === 'BRIEF' && t.status === 'DONE'
    );
    
    const screenplayCompleted = tasks.some(t => 
      t.executionModuleType === 'SCREENPLAY' && t.status === 'DONE'
    );
    
    const shotListCompleted = tasks.some(t => 
      t.executionModuleType === 'SHOT_LIST' && t.status === 'DONE'
    );
    
    const shootCompleted = tasks.filter(t => t.type === 'shoot').every(t => t.status === 'DONE') &&
      tasks.some(t => t.type === 'shoot');
    
    const editV1Completed = tasks.some(t => 
      t.type === 'edit' && t.status === 'DONE'
    );
    
    const colorCompleted = tasks.some(t => 
      t.type === 'color' && t.status === 'DONE'
    );
    
    const soundCompleted = tasks.some(t => 
      t.type === 'sound' && t.status === 'DONE'
    );
    
    const deliveryCompleted = tasks.some(t => 
      (t.type === 'export' || t.executionModuleType === 'DELIVERY_EXPORT') && t.status === 'DONE'
    );

    return [
      {
        id: 'brief',
        label: 'Brief received',
        labelPl: 'Brief otrzymany',
        completed: briefCompleted,
        phase: 'preproduction',
        icon: <Package className="w-5 h-5" />
      },
      {
        id: 'screenplay',
        label: 'Screenplay approved',
        labelPl: 'Scenariusz zatwierdzony',
        completed: screenplayCompleted,
        phase: 'preproduction',
        icon: <Film className="w-5 h-5" />
      },
      {
        id: 'shotlist',
        label: 'Shot list finalized',
        labelPl: 'Lista ujęć gotowa',
        completed: shotListCompleted,
        phase: 'preproduction',
        icon: <CheckCircle className="w-5 h-5" />
      },
      {
        id: 'shoot',
        label: 'Shooting completed',
        labelPl: 'Zdjęcia zakończone',
        completed: shootCompleted,
        phase: 'shoot',
        icon: <Film className="w-5 h-5" />
      },
      {
        id: 'edit_v1',
        label: 'First edit version',
        labelPl: 'Pierwsza wersja montażu',
        completed: editV1Completed,
        phase: 'postproduction',
        icon: <Palette className="w-5 h-5" />
      },
      {
        id: 'color',
        label: 'Color grading done',
        labelPl: 'Korekcja kolorów',
        completed: colorCompleted,
        phase: 'postproduction',
        icon: <Palette className="w-5 h-5" />
      },
      {
        id: 'sound',
        label: 'Sound design done',
        labelPl: 'Dźwięk gotowy',
        completed: soundCompleted,
        phase: 'postproduction',
        icon: <CheckCircle className="w-5 h-5" />
      },
      {
        id: 'delivery',
        label: 'Files delivered',
        labelPl: 'Pliki dostarczone',
        completed: deliveryCompleted,
        phase: 'delivery',
        icon: <Truck className="w-5 h-5" />
      }
    ];
  };

  const milestones = getMilestones();

  // Get tasks currently being worked on by HITRO team
  const getHitroTasks = (): OrderTask[] => {
    if (!order.tasks) return [];
    return order.tasks.filter(t => 
      t.status === 'IN_PROGRESS' && 
      t.taskOwnerType === 'INTERNAL'
    );
  };

  // Get tasks waiting for client action
  const getClientTasks = (): OrderTask[] => {
    if (!order.tasks) return [];
    return order.tasks.filter(t => 
      (t.status === 'PLANNED' || t.status === 'IN_PROGRESS') && 
      (t.taskOwnerType === 'CLIENT' || t.executionModuleType === 'CLIENT_REVIEW')
    );
  };

  const hitroTasks = getHitroTasks();
  const clientTasks = getClientTasks();

  // Calculate timeline dates
  const getTimelineDates = () => {
    const tasks = order.tasks || [];
    
    const projectStart = order.createdAt 
      ? new Date(order.createdAt)
      : new Date();
    
    const shootDates = tasks
      .filter(t => t.type === 'shoot')
      .map(t => ({
        start: new Date(t.scheduledStart),
        end: new Date(t.scheduledEnd)
      }));
    
    const postprodEnd = tasks
      .filter(t => t.type === 'edit' || t.type === 'color' || t.type === 'sound')
      .map(t => new Date(t.scheduledEnd))
      .sort((a, b) => b.getTime() - a.getTime())[0];
    
    const deliveryDate = order.expectedDeliveryDate 
      ? new Date(order.expectedDeliveryDate)
      : postprodEnd;

    return {
      projectStart,
      shootDates,
      postprodEnd,
      deliveryDate
    };
  };

  const timeline = getTimelineDates();

  // Phase progress calculation
  const getPhaseProgress = (phase: ProjectPhase): number => {
    const phaseTasks = order.tasks?.filter(t => {
      if (phase === 'preproduction') return t.type === 'preproduction';
      if (phase === 'shoot') return t.type === 'shoot';
      if (phase === 'postproduction') return t.type === 'edit' || t.type === 'color' || t.type === 'sound';
      if (phase === 'delivery') return t.type === 'export' || t.executionModuleType === 'DELIVERY_EXPORT';
      return false;
    }) || [];

    if (phaseTasks.length === 0) return 0;

    const completedTasks = phaseTasks.filter(t => t.status === 'DONE').length;
    return Math.round((completedTasks / phaseTasks.length) * 100);
  };

  const phases: { id: ProjectPhase; label: string; labelPl: string; icon: React.ReactNode }[] = [
    { 
      id: 'preproduction', 
      label: 'Pre-production', 
      labelPl: 'Preprodukcja',
      icon: <Package className="w-6 h-6" />
    },
    { 
      id: 'shoot', 
      label: 'Shooting', 
      labelPl: 'Zdjęcia',
      icon: <Film className="w-6 h-6" />
    },
    { 
      id: 'postproduction', 
      label: 'Post-production', 
      labelPl: 'Postprodukcja',
      icon: <Palette className="w-6 h-6" />
    },
    { 
      id: 'delivery', 
      label: 'Delivery', 
      labelPl: 'Dostawa',
      icon: <Truck className="w-6 h-6" />
    }
  ];

  // Friendly task names
  const getFriendlyTaskName = (task: OrderTask): { en: string; pl: string } => {
    const moduleNames: Record<string, { en: string; pl: string }> = {
      'SCREENPLAY': { en: 'Review screenplay', pl: 'Sprawdź scenariusz' },
      'SHOT_LIST': { en: 'Review shot list', pl: 'Sprawdź listę ujęć' },
      'BRIEF': { en: 'Provide project brief', pl: 'Wypełnij brief projektu' },
      'CLIENT_REVIEW': { en: 'Review and approve', pl: 'Sprawdź i zatwierdź' },
      'EDITING': { en: 'Editing in progress', pl: 'Montaż w toku' },
      'COLOR_GRADING': { en: 'Color grading', pl: 'Korekcja kolorów' },
      'SOUND_DESIGN': { en: 'Sound design', pl: 'Projektowanie dźwięku' },
      'DELIVERY_EXPORT': { en: 'Preparing final files', pl: 'Przygotowanie finalnych plików' }
    };

    return moduleNames[task.executionModuleType] || { en: task.name, pl: task.name };
  };

  // Map task to navigation target
  const getTaskNavigationTab = (task: OrderTask): string => {
    const tabMap: Record<string, string> = {
      'SCREENPLAY': 'screenplay',
      'SHOT_LIST': 'shotlist',
      'BRIEF': 'brief',
      'CLIENT_REVIEW': 'activity',
      'EDITING': 'tasks',
      'COLOR_GRADING': 'tasks',
      'SOUND_DESIGN': 'tasks',
      'DELIVERY_EXPORT': 'tasks'
    };

    return tabMap[task.executionModuleType] || 'tasks';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold mb-2">
          {language === 'pl' ? 'Status Projektu' : 'Project Status'}
        </h3>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Śledź postęp swojego projektu w czasie rzeczywistym'
            : 'Track your project progress in real-time'}
        </p>
      </div>

      {/* Project Phase Progress Bar */}
      <Card className="p-6">
        <h4 className="text-lg font-bold mb-4">
          {language === 'pl' ? 'Etapy Projektu' : 'Project Phases'}
        </h4>
        
        <div className="relative pt-4">
          {/* Phase Steps */}
          <div className="grid grid-cols-4 gap-4 relative">
            {/* Progress Line - through center of circles */}
            <div className="absolute left-0 right-0 h-0.5 bg-gray-200" style={{ 
              top: '32px',
              left: 'calc(12.5% + 32px)',
              right: 'calc(12.5% + 32px)'
            }}>
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-500"
                style={{ 
                  width: `${(phases.findIndex(p => p.id === currentPhase) / (phases.length - 1)) * 100}%` 
                }}
              />
            </div>

            {phases.map((phase, index) => {
              const isActive = currentPhase === phase.id;
              const isCompleted = phases.findIndex(p => p.id === currentPhase) > index;
              const progress = getPhaseProgress(phase.id);

              return (
                <div key={phase.id} className="text-center relative">
                  {/* Icon */}
                  <div className={`
                    w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-3 transition-all relative z-10
                    ${isCompleted ? 'bg-green-500 text-white' : 
                      isActive ? 'bg-blue-500 text-white animate-pulse' : 
                      'bg-gray-200 text-gray-400'}
                  `}>
                    {isCompleted ? <CheckCircle className="w-8 h-8" /> : phase.icon}
                  </div>

                  {/* Label */}
                  <p className={`font-semibold mb-1 ${isActive ? 'text-blue-600' : 'text-gray-700'}`}>
                    {language === 'pl' ? phase.labelPl : phase.label}
                  </p>

                  {/* Progress */}
                  {progress > 0 && (
                    <p className="text-sm text-gray-500">{progress}%</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Timeline */}
      <Card className="p-6">
        <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-600" />
          {language === 'pl' ? 'Oś Czasu' : 'Timeline'}
        </h4>

        <div className="space-y-4">
          {/* Project Start */}
          <div className="flex items-center gap-4">
            <div className="w-32 text-sm text-gray-600">
              {language === 'pl' ? 'Start projektu' : 'Project start'}
            </div>
            <div className="flex-1 flex items-center gap-3">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <div className="text-sm font-semibold">
                {timeline.projectStart.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </div>
            </div>
          </div>

          {/* Shoot Dates */}
          {timeline.shootDates.length > 0 && (
            <div className="flex items-center gap-4">
              <div className="w-32 text-sm text-gray-600">
                {language === 'pl' ? 'Zdjęcia' : 'Shooting'}
              </div>
              <div className="flex-1 space-y-2">
                {timeline.shootDates.map((shoot, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full bg-purple-500" />
                    <div className="text-sm font-semibold">
                      {shoot.start.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                        month: 'short',
                        day: 'numeric'
                      })}
                      {shoot.start.getTime() !== shoot.end.getTime() && (
                        <span className="text-gray-500">
                          {' '}- {shoot.end.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Postproduction End */}
          {timeline.postprodEnd && (
            <div className="flex items-center gap-4">
              <div className="w-32 text-sm text-gray-600">
                {language === 'pl' ? 'Koniec postpro' : 'Post-prod end'}
              </div>
              <div className="flex-1 flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                <div className="text-sm font-semibold">
                  {timeline.postprodEnd.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                  <span className="text-xs text-gray-500 ml-2">
                    ({language === 'pl' ? 'szacowany' : 'estimated'})
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Date */}
          {timeline.deliveryDate && (
            <div className="flex items-center gap-4">
              <div className="w-32 text-sm text-gray-600">
                {language === 'pl' ? 'Dostawa' : 'Delivery'}
              </div>
              <div className="flex-1 flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <div className="text-sm font-semibold">
                  {timeline.deliveryDate.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
                {order.isRushProject && (
                  <Badge className="bg-red-100 text-red-800 border-red-300">
                    <Zap className="w-3 h-3 mr-1" />
                    {language === 'pl' ? 'Ekspresowy' : 'Rush'}
                  </Badge>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* What's Done */}
        <Card className="p-6">
          <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            {language === 'pl' ? 'Co już zrobione' : 'What\'s completed'}
          </h4>

          <div className="space-y-3">
            {milestones.map(milestone => (
              <div 
                key={milestone.id}
                className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                  milestone.completed 
                    ? 'bg-green-50 border border-green-200' 
                    : 'bg-gray-50 border border-gray-200 opacity-50'
                }`}
              >
                <div className={`flex-shrink-0 ${
                  milestone.completed ? 'text-green-600' : 'text-gray-400'
                }`}>
                  {milestone.completed ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1">
                  <p className={`text-sm ${
                    milestone.completed ? 'font-semibold text-gray-900' : 'text-gray-500'
                  }`}>
                    {language === 'pl' ? milestone.labelPl : milestone.label}
                  </p>
                </div>
                {milestone.completed && milestone.icon}
              </div>
            ))}

            {milestones.filter(m => m.completed).length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">
                  {language === 'pl' 
                    ? 'Projekt dopiero się rozpoczyna...' 
                    : 'Project just getting started...'}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Deadline Box */}
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
          <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-600" />
            {language === 'pl' ? 'Termin' : 'Deadline'}
          </h4>

          <div className="space-y-4">
            {timeline.deliveryDate && (
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  {language === 'pl' ? 'Planowana data dostawy' : 'Expected delivery date'}
                </p>
                <p className="text-3xl font-bold text-blue-900">
                  {timeline.deliveryDate.toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            )}

            {order.isRushProject && (
              <div className="mt-4 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-red-600" />
                  <p className="font-bold text-red-900">
                    {language === 'pl' ? 'Projekt Ekspresowy' : 'Rush Project'}
                  </p>
                </div>
                {order.rushReason && (
                  <p className="text-sm text-red-700">{order.rushReason}</p>
                )}
              </div>
            )}

            <div className="mt-4 p-4 bg-white rounded-lg border border-blue-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {language === 'pl' ? 'Postęp ogólny' : 'Overall progress'}
                </span>
                <span className="font-bold text-blue-900">
                  {Math.round((milestones.filter(m => m.completed).length / milestones.length) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-3 rounded-full transition-all duration-500"
                  style={{ 
                    width: `${(milestones.filter(m => m.completed).length / milestones.length) * 100}%` 
                  }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* What's happening now - HITRO side */}
      {hitroTasks.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
          <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            {language === 'pl' ? 'Co teraz po naszej stronie (HITRO)' : 'What we\'re working on (HITRO)'}
          </h4>

          <div className="space-y-3">
            {hitroTasks.map(task => {
              const friendlyName = getFriendlyTaskName(task);
              return (
                <div key={task.id} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-purple-200">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <Film className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {language === 'pl' ? friendlyName.pl : friendlyName.en}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-blue-100 text-blue-800 text-xs">
                        {language === 'pl' ? 'W toku' : 'In progress'}
                      </Badge>
                      {task.assignments.length > 0 && (
                        <span className="text-xs text-gray-500">
                          {task.assignments[0].talentName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 bg-purple-100 rounded-lg border border-purple-300">
            <p className="text-sm text-purple-900">
              {language === 'pl' 
                ? '💼 Nasz zespół intensywnie pracuje nad Twoim projektem. Śledź postęp w zakładce Tasks.'
                : '💼 Our team is working hard on your project. Track progress in the Tasks tab.'}
            </p>
          </div>
        </Card>
      )}

      {/* What client needs to do */}
      {clientTasks.length > 0 && (
        <Card className="p-6 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-200">
          <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            {language === 'pl' ? 'Co teraz po Twojej stronie' : 'What you need to do'}
          </h4>

          <div className="space-y-3">
            {clientTasks.map(task => {
              const friendlyName = getFriendlyTaskName(task);
              const navTab = getTaskNavigationTab(task);

              return (
                <div key={task.id} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-orange-200">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                      <User className="w-5 h-5 text-orange-600" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">
                      {language === 'pl' ? friendlyName.pl : friendlyName.en}
                    </p>
                    {task.deadlineInternal && (
                      <p className="text-sm text-gray-600 mt-1">
                        {language === 'pl' ? 'Do' : 'By'}{' '}
                        {new Date(task.deadlineInternal).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US', {
                          month: 'short',
                          day: 'numeric'
                        })}
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    className="bg-orange-600 hover:bg-orange-700 text-white"
                    onClick={() => onNavigateToTab?.(navTab)}
                  >
                    {language === 'pl' ? 'Przejdź' : 'Go to task'}
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 bg-orange-100 rounded-lg border border-orange-300">
            <p className="text-sm text-orange-900">
              {language === 'pl' 
                ? '⚠️ Twoja akcja jest potrzebna, aby projekt mógł posuwać się dalej!'
                : '⚠️ Your action is needed to keep the project moving forward!'}
            </p>
          </div>
        </Card>
      )}

      {/* Empty state for client tasks */}
      {clientTasks.length === 0 && viewMode === 'client' && (
        <Card className="p-6 bg-green-50 border-2 border-green-200">
          <div className="text-center py-6">
            <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
            <h4 className="text-lg font-bold text-green-900 mb-2">
              {language === 'pl' ? 'Wszystko gotowe z Twojej strony!' : 'All good on your side!'}
            </h4>
            <p className="text-sm text-green-700">
              {language === 'pl' 
                ? 'Nie ma teraz żadnych zadań wymagających Twojej uwagi. Nasz zespół pracuje nad projektem.'
                : 'No tasks requiring your attention right now. Our team is working on the project.'}
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}