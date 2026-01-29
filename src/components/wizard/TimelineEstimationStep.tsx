import { useEffect, useState, useRef } from 'react';
import { Package, PackageTask, Location, TalentProfile, SchedulingWarning } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  MapPin,
  ArrowRight,
  Video,
  Scissors,
  Package as PackageIcon,
  PlayCircle,
  Info,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { 
  addDays, 
  formatDateForDisplay,
  isDateBefore,
  getTodayLocal,
  daysBetween,
  parseDateFromLocal
} from '../../utils/dateUtils';

type TimelineEstimationStepProps = {
  selectedPackage: Package;
  selectedLocation: Location | null;
  talents: TalentProfile[];
  dateType: 'projectStart' | 'shootDay' | 'deliveryDeadline' | null;
  selectedDate: string | null;
  timeSlot: 'morning' | 'afternoon' | 'evening' | null;
  onTimelineCalculated: (schedule: EstimatedSchedule) => void;
  onGoBackToDateSelection?: () => void; // NEW: callback to go back
  onSubmitAsRush?: () => void; // NEW: callback to submit as rush project
};

type SchedulePhase = {
  name: string;
  icon: React.ElementType;
  color: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  tasks: PackageTask[];
  onSite: boolean;
};

export type EstimatedSchedule = {
  available: boolean;
  message: string;
  phases: SchedulePhase[];
  totalDays: number;
  deliveryDate: string; // YYYY-MM-DD
  warnings: SchedulingWarning[];
};

export function TimelineEstimationStep({
  selectedPackage,
  selectedLocation,
  talents,
  dateType,
  selectedDate,
  timeSlot,
  onTimelineCalculated,
  onGoBackToDateSelection,
  onSubmitAsRush
}: TimelineEstimationStepProps) {
  const [estimatedSchedule, setEstimatedSchedule] = useState<EstimatedSchedule | null>(null);
  const [isCalculating, setIsCalculating] = useState(true);
  const [rushSubmitted, setRushSubmitted] = useState(false); // NEW: Track rush submission
  const hasNotifiedParent = useRef(false);

  useEffect(() => {
    console.log('TimelineEstimationStep useEffect triggered', { dateType, selectedDate, timeSlot });
    // Reset flag when parameters change
    hasNotifiedParent.current = false;
    setRushSubmitted(false); // Reset rush submission when date changes
    // timeSlot is only required for 'shootDay', optional for others
    const hasRequiredData = dateType && selectedDate && (
      dateType === 'shootDay' ? timeSlot !== null : true
    );
    if (hasRequiredData) {
      calculateSchedule();
    }
  }, [dateType, selectedDate, timeSlot, selectedPackage.id]);

  const calculateSchedule = () => {
    console.log('calculateSchedule called');
    setIsCalculating(true);
    
    // Simulate async calculation
    setTimeout(() => {
      const schedule = generateEstimatedSchedule();
      console.log('Schedule generated:', schedule);
      setEstimatedSchedule(schedule);
      setIsCalculating(false);
      // Only call parent callback ONCE
      if (!hasNotifiedParent.current) {
        hasNotifiedParent.current = true;
        onTimelineCalculated(schedule);
      }
    }, 800);
  };

  // Helper: Skip weekends when adding/subtracting days
  const addWorkdays = (startDate: string, workdays: number): string => {
    // Guard against invalid inputs
    if (isNaN(workdays) || workdays < 0) {
      console.warn('addWorkdays: invalid workdays', workdays);
      return startDate;
    }
    
    if (workdays === 0) return startDate;
    
    let current = startDate;
    let added = 0;
    
    while (added < workdays) {
      current = addDays(current, 1);
      const dayOfWeek = parseDateFromLocal(current).getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Not Sunday or Saturday
        added++;
      }
    }
    
    return current;
  };

  const subtractWorkdays = (startDate: string, workdays: number): string => {
    // Guard against invalid inputs
    if (isNaN(workdays) || workdays < 0) {
      console.warn('subtractWorkdays: invalid workdays', workdays);
      return startDate;
    }
    
    if (workdays === 0) return startDate;
    
    let current = startDate;
    let subtracted = 0;
    
    while (subtracted < workdays) {
      current = addDays(current, -1);
      const dayOfWeek = parseDateFromLocal(current).getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        subtracted++;
      }
    }
    
    return current;
  };

  const skipWeekendForward = (date: string): string => {
    const dayOfWeek = parseDateFromLocal(date).getDay();
    if (dayOfWeek === 0) return addDays(date, 1); // Sunday -> Monday
    if (dayOfWeek === 6) return addDays(date, 2); // Saturday -> Monday
    return date;
  };

  const generateEstimatedSchedule = (): EstimatedSchedule => {
    if (!selectedDate || !dateType) {
      return {
        available: false,
        message: 'Brak wybranej daty',
        phases: [],
        totalDays: 0,
        deliveryDate: getTodayLocal(),
        warnings: []
      };
    }

    // ⭐ KEY FIX: selectedDate is already YYYY-MM-DD in LOCAL timezone
    const anchorDate = selectedDate;
    const warnings: SchedulingWarning[] = [];
    const phases: SchedulePhase[] = [];

    // Check if date is in the past
    const today = getTodayLocal();
    
    if (isDateBefore(anchorDate, today)) {
      warnings.push({
        type: 'date_in_past',
        message: 'Wybrana data jest w przeszłości - timeline może wymagać aktualizacji.'
      });
    }

    // Group tasks by phase
    const preproductionTasks = selectedPackage.defaultTasks?.filter(t => t.type === 'preproduction') || [];
    const shootTasks = selectedPackage.defaultTasks?.filter(t => t.type === 'shoot' || t.type === 'photo') || [];
    const postTasks = selectedPackage.defaultTasks?.filter(t => 
      t.type === 'edit' || t.type === 'color' || t.type === 'sound' || t.type === 'motion' || t.type === 'review'
    ) || [];
    const deliveryTasks = selectedPackage.defaultTasks?.filter(t => t.type === 'delivery' || t.type === 'export') || [];

    // ⭐ FALLBACK: If no tasks, create default timeline
    const hasNoTasks = preproductionTasks.length === 0 && shootTasks.length === 0 && postTasks.length === 0;
    
    if (hasNoTasks) {
      // Default timeline: 21-30 days from project start to delivery
      const defaultDuration = 25; // business days
      
      let projectStartDate: string;
      let deliveryDate: string;
      
      if (dateType === 'deliveryDeadline') {
        deliveryDate = anchorDate;
        projectStartDate = subtractWorkdays(anchorDate, defaultDuration);
      } else if (dateType === 'shootDay') {
        const shootStartDate = anchorDate;
        projectStartDate = subtractWorkdays(shootStartDate, 5); // 5 days prep
        deliveryDate = addWorkdays(shootStartDate, 20); // 20 days post + delivery
      } else { // projectStart
        projectStartDate = anchorDate;
        deliveryDate = addWorkdays(projectStartDate, defaultDuration);
      }
      
      const totalDays = daysBetween(projectStartDate, deliveryDate);
      
      return {
        available: true,
        message: `Film 1:30 będzie gotowy w ciągu ${defaultDuration} dni roboczych (21-30 dni kalendarzowych)`,
        phases: [
          {
            name: 'Przygotowanie projektu',
            icon: Calendar,
            color: 'text-purple-600',
            startDate: projectStartDate,
            endDate: addWorkdays(projectStartDate, 5),
            tasks: [],
            onSite: false
          },
          {
            name: 'Produkcja wideo',
            icon: Video,
            color: 'text-red-600',
            startDate: addWorkdays(projectStartDate, 6),
            endDate: addWorkdays(projectStartDate, 10),
            tasks: [],
            onSite: true
          },
          {
            name: 'Postprodukcja',
            icon: Scissors,
            color: 'text-blue-600',
            startDate: addWorkdays(projectStartDate, 11),
            endDate: addWorkdays(projectStartDate, 23),
            tasks: [],
            onSite: false
          },
          {
            name: 'Dostawa finalnego materiału',
            icon: PackageIcon,
            color: 'text-green-600',
            startDate: addWorkdays(projectStartDate, 24),
            endDate: deliveryDate,
            tasks: [],
            onSite: false
          }
        ],
        totalDays,
        deliveryDate,
        warnings
      };
    }

    let currentDate = anchorDate;
    let projectStartDate: string;
    let shootStartDate: string;
    let postStartDate: string;
    let deliveryDate: string;

    // Calculate timeline based on date type
    if (dateType === 'projectStart') {
      // ===== FORWARD SCHEDULING FROM PROJECT START =====
      projectStartDate = anchorDate;
      currentDate = anchorDate;

      // Phase 1: Preproduction
      if (preproductionTasks.length > 0) {
        const phaseStart = currentDate;
        const totalHours = preproductionTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const days = Math.max(1, Math.ceil(totalHours / 4));
        
        currentDate = addDays(currentDate, days);
        
        phases.push({
          name: 'Przygotowanie projektu',
          icon: Calendar,
          color: 'text-purple-600',
          startDate: phaseStart,
          endDate: currentDate,
          tasks: preproductionTasks,
          onSite: false
        });

        currentDate = addDays(currentDate, 1); // Buffer day
      }

      // Phase 2: Shooting
      if (shootTasks.length > 0) {
        currentDate = skipWeekendForward(currentDate);
        shootStartDate = currentDate;
        const phaseStart = currentDate;
        
        const totalHours = shootTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const shootDays = Math.max(1, Math.ceil(totalHours / 8));
        
        currentDate = addWorkdays(currentDate, shootDays);
        
        phases.push({
          name: `Dni zdjęciowe (${shootDays} ${shootDays === 1 ? 'dzień' : 'dni'})`,
          icon: Video,
          color: 'text-red-600',
          startDate: phaseStart,
          endDate: currentDate,
          tasks: shootTasks,
          onSite: true
        });

        currentDate = addDays(currentDate, 1); // Buffer day
      } else {
        shootStartDate = currentDate;
      }

      postStartDate = currentDate;

    } else if (dateType === 'shootDay') {
      // ===== SCHEDULE AROUND SHOOT DAY =====
      shootStartDate = anchorDate;

      // Calculate preproduction BEFORE shoot
      if (preproductionTasks.length > 0) {
        const totalHours = preproductionTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const days = Math.max(1, Math.ceil(totalHours / 4));
        
        projectStartDate = addDays(anchorDate, -(days + 1));
        const prepEnd = addDays(anchorDate, -1);
        
        // 🚨 CHECK IF PREPRODUCTION WOULD START IN THE PAST
        if (isDateBefore(projectStartDate, today)) {
          const missingDays = daysBetween(projectStartDate, today);
          
          warnings.push({
            type: 'PREPRODUCTION_IN_PAST',
            message: `Wybrany dzień zdjęciowy (${formatDateForDisplay(anchorDate, 'short')}) jest zbyt blisko, aby zrealizować pełną preprodukcję.`,
            details: {
              requestedShootDate: anchorDate,
              today,
              earliestTaskStart: projectStartDate,
              missingPreprodDays: missingDays
            }
          });
          
          warnings.push({
            type: 'INSUFFICIENT_PREPROD_TIME',
            message: `Część zadań preprodukcji musiałaby zacząć się ${formatDateForDisplay(projectStartDate, 'short')} (${Math.abs(missingDays)} ${Math.abs(missingDays) === 1 ? 'dzień' : 'dni'} przed dzisiejszą datą).`,
            details: {
              requestedShootDate: anchorDate,
              today,
              earliestTaskStart: projectStartDate,
              missingPreprodDays: missingDays
            }
          });
          
          warnings.push({
            type: 'REQUIRES_ADMIN_REVIEW',
            message: 'Ten projekt wymaga konsultacji z producentem i może wiązać się z dodatkowymi kosztami.',
            details: {
              requestedShootDate: anchorDate,
              today,
              earliestTaskStart: projectStartDate,
              missingPreprodDays: missingDays
            }
          });
          
          // Return early with special "rush project" status
          return {
            available: false,
            message: 'Projekt wymaga trybu ekspresowego',
            phases: [],
            totalDays: 0,
            deliveryDate: getTodayLocal(),
            warnings
          };
        }
        
        phases.push({
          name: 'Przygotowanie projektu',
          icon: Calendar,
          color: 'text-purple-600',
          startDate: projectStartDate,
          endDate: prepEnd,
          tasks: preproductionTasks,
          onSite: false
        });
      } else {
        projectStartDate = anchorDate;
      }

      // Phase 2: Shooting (on anchor date)
      if (shootTasks.length > 0) {
        const totalHours = shootTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const shootDays = Math.max(1, Math.ceil(totalHours / 8));
        
        currentDate = addWorkdays(anchorDate, shootDays);
        
        phases.push({
          name: `Dni zdjęciowe (${shootDays} ${shootDays === 1 ? 'dzień' : 'dni'})`,
          icon: Video,
          color: 'text-red-600',
          startDate: anchorDate,
          endDate: currentDate,
          tasks: shootTasks,
          onSite: true
        });

        currentDate = addDays(currentDate, 1);
      } else {
        currentDate = addDays(anchorDate, 1);
      }

      postStartDate = currentDate;

    } else { // deliveryDeadline
      // ===== BACKWARD SCHEDULING FROM DEADLINE =====
      deliveryDate = anchorDate;
      
      // Calculate days needed for delivery
      currentDate = addDays(anchorDate, -1);
      const deliveryStartDate = currentDate;

      // Calculate days needed for post
      if (postTasks.length > 0) {
        const totalHours = postTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const days = Math.ceil(totalHours / 6);
        const daysWithBuffer = Math.ceil(days * 1.2);
        
        currentDate = addDays(currentDate, -daysWithBuffer);
        postStartDate = currentDate;
        const postEnd = addDays(deliveryStartDate, -1);
        
        phases.unshift({
          name: 'Postprodukcja',
          icon: Scissors,
          color: 'text-blue-600',
          startDate: postStartDate,
          endDate: postEnd,
          tasks: postTasks,
          onSite: false
        });

        currentDate = addDays(currentDate, -1);
      } else {
        postStartDate = currentDate;
      }

      // Calculate days needed for shooting
      if (shootTasks.length > 0) {
        const totalHours = shootTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const shootDays = Math.max(1, Math.ceil(totalHours / 8));
        
        currentDate = subtractWorkdays(currentDate, shootDays);
        shootStartDate = currentDate;
        const shootEnd = addDays(postStartDate, -1);
        
        phases.unshift({
          name: `Dni zdjęciowe (${shootDays} ${shootDays === 1 ? 'dzień' : 'dni'})`,
          icon: Video,
          color: 'text-red-600',
          startDate: shootStartDate,
          endDate: shootEnd,
          tasks: shootTasks,
          onSite: true
        });

        currentDate = addDays(currentDate, -1);
      } else {
        shootStartDate = currentDate;
      }

      // Calculate days needed for preproduction
      if (preproductionTasks.length > 0) {
        const totalHours = preproductionTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
        const days = Math.max(1, Math.ceil(totalHours / 4));
        
        currentDate = addDays(currentDate, -(days + 1));
        projectStartDate = currentDate;
        const prepEnd = addDays(shootStartDate, -1);
        
        phases.unshift({
          name: 'Przygotowanie projektu',
          icon: Calendar,
          color: 'text-purple-600',
          startDate: projectStartDate,
          endDate: prepEnd,
          tasks: preproductionTasks,
          onSite: false
        });
      } else {
        projectStartDate = currentDate;
      }

      // Check if project start is in the past
      if (isDateBefore(projectStartDate, today)) {
        warnings.push({
          type: 'project_start_in_past',
          message: 'UWAGA: Przy wybranym deadline projekt musiałby już być w trakcie realizacji!'
        });
        warnings.push({
          type: 'project_start_in_past',
          message: 'Zalecamy przesunięcie terminu dostarczenia lub zmianę typu daty.'
        });
        
        return {
          available: false,
          message: 'Niemożliwy timeline - deadline zbyt bliski',
          phases: [],
          totalDays: 0,
          deliveryDate: anchorDate,
          warnings
        };
      }

      // Add delivery phase at the end
      phases.push({
        name: 'Dostawa finalnego materiału',
        icon: PackageIcon,
        color: 'text-green-600',
        startDate: deliveryStartDate,
        endDate: deliveryDate,
        tasks: deliveryTasks,
        onSite: false
      });

      // Set currentDate to delivery date for final calculations
      currentDate = deliveryDate;
    }

    // Add post-production (for projectStart and shootDay modes)
    if (dateType !== 'deliveryDeadline' && postTasks.length > 0) {
      const phaseStart = currentDate;
      const totalHours = postTasks.reduce((sum, t) => sum + t.durationEstimateHours, 0);
      const days = Math.ceil(totalHours / 6);
      const daysWithBuffer = Math.ceil(days * 1.2);
      
      currentDate = addDays(currentDate, daysWithBuffer);
      
      phases.push({
        name: 'Postprodukcja',
        icon: Scissors,
        color: 'text-blue-600',
        startDate: phaseStart,
        endDate: currentDate,
        tasks: postTasks,
        onSite: false
      });

      currentDate = addDays(currentDate, 1);
    }

    // Add delivery (for projectStart and shootDay modes)
    if (dateType !== 'deliveryDeadline') {
      const phaseStart = currentDate;
      deliveryDate = addDays(currentDate, 1);
      
      if (deliveryTasks.length > 0) {
        phases.push({
          name: 'Dostawa finalnego materiału',
          icon: PackageIcon,
          color: 'text-green-600',
          startDate: phaseStart,
          endDate: deliveryDate,
          tasks: deliveryTasks,
          onSite: false
        });
      }

      currentDate = deliveryDate;
    }

    const firstPhase = phases[0];
    const lastPhase = phases[phases.length - 1];
    const totalDays = firstPhase && lastPhase 
      ? daysBetween(firstPhase.startDate, lastPhase.endDate)
      : 0;

    return {
      available: true,
      message: warnings.length > 0 
        ? 'Timeline wygenerowany z uwagami'
        : 'Timeline gotowy - projekt można rozpocząć!',
      phases,
      totalDays,
      deliveryDate: currentDate,
      warnings
    };
  };

  const formatShortDate = (dateStr: string): string => {
    return formatDateForDisplay(dateStr, 'short');
  };

  const dateTypeLabels = {
    projectStart: 'Start projektu',
    shootDay: 'Dzień zdjęciowy',
    deliveryDeadline: 'Termin dostarczenia'
  };

  if (!dateType || !selectedDate) {
    return (
      <Card className="p-12 text-center">
        <AlertTriangle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
        <h4 className="text-xl text-gray-900 mb-2">Brak danych</h4>
        <p className="text-gray-600">
          Wróć do poprzedniego kroku i wybierz typ daty oraz konkretną datę.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-100 mb-4">
          <Calendar className="w-8 h-8 text-indigo-600" />
        </div>
        <h3 className="text-2xl text-gray-900 mb-2">Estymowany harmonogram</h3>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Na podstawie wybranego typu daty: <strong>{dateTypeLabels[dateType]}</strong> ({formatDateForDisplay(selectedDate, 'medium')})
        </p>
      </div>

      {/* Calculating or Result */}
      {isCalculating ? (
        <Card className="p-12 text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Obliczam optymalny harmonogram...</p>
        </Card>
      ) : estimatedSchedule && estimatedSchedule.available ? (
        <div className="space-y-6">
          {/* Status Message */}
          <Card className={`p-5 ${estimatedSchedule.warnings.length > 0 ? 'bg-orange-50 border-2 border-orange-200' : 'bg-green-50 border-2 border-green-200'}`}>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                {estimatedSchedule.warnings.length > 0 ? (
                  <AlertTriangle className="w-6 h-6 text-orange-600" />
                ) : (
                  <CheckCircle className="w-6 h-6 text-green-600" />
                )}
              </div>
              <div className="flex-1">
                <h5 className={estimatedSchedule.warnings.length > 0 ? 'text-orange-900 mb-2' : 'text-green-900'}>
                  {estimatedSchedule.message}
                </h5>
                {estimatedSchedule.warnings.length > 0 && (
                  <ul className="space-y-1 text-sm text-orange-800">
                    {estimatedSchedule.warnings.map((warning, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-orange-600 mt-0.5">•</span>
                        <span>{warning.message}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </Card>

          {/* Timeline Visualization */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-lg text-gray-900">Harmonogram produkcji</h4>
              <Badge className="bg-indigo-100 text-indigo-800">
                {estimatedSchedule.totalDays} dni
              </Badge>
            </div>

            <div className="space-y-4">
              {estimatedSchedule.phases.map((phase, index) => {
                const PhaseIcon = phase.icon;
                const isLast = index === estimatedSchedule.phases.length - 1;
                
                return (
                  <div key={index}>
                    <div className="flex items-start gap-4">
                      {/* Icon & Line */}
                      <div className="flex flex-col items-center">
                        <div className={`w-12 h-12 rounded-full bg-white border-2 ${phase.color.replace('text-', 'border-')} flex items-center justify-center`}>
                          <PhaseIcon className={`w-6 h-6 ${phase.color}`} />
                        </div>
                        {!isLast && (
                          <div className={`w-0.5 h-16 ${phase.color.replace('text-', 'bg-')} opacity-30 my-2`} />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-4">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h5 className="text-gray-900">{phase.name}</h5>
                            <p className="text-sm text-gray-500">
                              {phase.tasks.length} {phase.tasks.length === 1 ? 'zadanie' : 'zadania'} 
                              {phase.onSite && (
                                <span className="inline-flex items-center gap-1 ml-2 text-orange-600">
                                  <MapPin className="w-3 h-3" />
                                  Na planie
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-900">
                              {formatShortDate(phase.startDate)}
                              {phase.startDate !== phase.endDate && (
                                <> - {formatShortDate(phase.endDate)}</>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Task List */}
                        <div className="mt-3 space-y-1">
                          {phase.tasks.map((task, taskIdx) => (
                            <div key={taskIdx} className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 rounded px-3 py-1.5">
                              <CheckCircle className="w-3 h-3 text-gray-400" />
                              <span className="flex-1">{task.name}</span>
                              <span className="text-xs text-gray-500">
                                {task.durationEstimateHours}h
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Delivery Summary */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <PackageIcon className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Estymowana data dostarczenia</p>
                    <p className="text-xl text-gray-900">{formatDateForDisplay(estimatedSchedule.deliveryDate, 'medium')}</p>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-gray-400" />
              </div>
            </div>
          </Card>

          {/* Info */}
          <Card className="p-4 bg-blue-50 border border-blue-200">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p>
                  Timeline jest estymacją bazującą na standardowych czasach realizacji tasków. 
                  Rzeczywiste daty mogą się nieznacznie przesunąć po dopasowaniu ekipy przez producenta.
                </p>
              </div>
            </div>
          </Card>
        </div>
      ) : estimatedSchedule ? (
        // 🚨 RUSH PROJECT UI - when timeline conflicts with past
        <div className="space-y-6">
          <Card className="p-8 bg-gradient-to-br from-orange-50 to-red-50 border-2 border-orange-300">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
                <AlertCircle className="w-8 h-8 text-red-600" />
              </div>
              <h4 className="text-2xl text-gray-900 mb-2">Projekt ekspresowy - wymagana konsultacja</h4>
              <p className="text-gray-700">{estimatedSchedule.message}</p>
            </div>

            {/* Warnings Details */}
            {estimatedSchedule.warnings.length > 0 && (
              <div className="bg-white rounded-lg p-5 mb-6 border border-red-200">
                <div className="flex items-start gap-3 mb-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                  <h5 className="text-red-900">Szczegóły problemu:</h5>
                </div>
                <ul className="space-y-2 text-sm text-red-800 ml-8">
                  {estimatedSchedule.warnings.map((warning, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-red-600 mt-0.5">•</span>
                      <span>{warning.message}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Information Box */}
            <Card className="p-4 bg-blue-50 border border-blue-200 mb-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-blue-900">
                  <p className="mb-2">
                    <strong>Masz dwie opcje:</strong>
                  </p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Wróć do wyboru daty i przesuń dzień zdjęciowy na późniejszy termin</li>
                    <li>Złóż zamówienie jako projekt ekspresowy – producent skontaktuje się z Tobą w celu potwierdzenia możliwości realizacji i ewentualnych dodatkowych kosztów</li>
                  </ol>
                </div>
              </div>
            </Card>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button
                variant="outline"
                size="lg"
                onClick={() => onGoBackToDateSelection?.()}
                className="h-auto py-4 border-2">
                <div className="text-center w-full">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <Calendar className="w-5 h-5" />
                    <span>Zmień termin</span>
                  </div>
                  <p className="text-xs text-gray-600">Wróć i wybierz późniejszą datę</p>
                </div>
              </Button>
              
              <Button
                size="lg"
                onClick={() => {
                  setRushSubmitted(true);
                  onSubmitAsRush?.();
                }}
                disabled={rushSubmitted}
                className={`h-auto py-4 ${
                  rushSubmitted
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700'
                }`}>
                <div className="text-center w-full">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    {rushSubmitted ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5" />
                    )}
                    <span>{rushSubmitted ? '✅ Oznaczono jako ekspresowy' : 'Złóż jako ekspresowy'}</span>
                  </div>
                  <p className="text-xs opacity-90">
                    {rushSubmitted ? 'Projekt wymaga potwierdzenia producenta' : 'Wymaga konsultacji z producentem'}
                  </p>
                </div>
              </Button>
            </div>

            {/* SUCCESS CONFIRMATION BANNER - shows after clicking */}
            {rushSubmitted && (
              <div className="mt-4 p-4 bg-green-50 border-2 border-green-300 rounded-lg animate-fadeIn">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                  <div className="flex-1">
                    <h5 className="text-green-900 font-bold mb-1">
                      ✅ Projekt został oznaczony jako RUSH
                    </h5>
                    <p className="text-sm text-green-800">
                      Producent otrzyma zgłoszenie i skontaktuje się z Tobą, aby:
                    </p>
                    <ul className="mt-2 space-y-1 text-sm text-green-700 ml-4">
                      <li>✓ Potwierdzić możliwość realizacji w tym terminie</li>
                      <li>✓ Przedstawić szczegółowy harmonogram</li>
                      <li>✓ Omówić ewentualne dodatkowe koszty</li>
                    </ul>
                    <p className="mt-3 text-sm text-green-800 font-medium">
                      Możesz teraz przejść do kolejnego kroku wizarda.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </div>
      ) : null}
    </div>
  );
}