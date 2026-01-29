/**
 * Production Manager Action Center
 * 
 * Centrum sterowania dla kierownika produkcji - pokazuje jasną listę kroków
 * do wykonania przed rozpoczęciem produkcji.
 * 
 * Kluczowe funkcje:
 * - Pasek postępu przygotowania projektu
 * - 6 kroków z jasnym statusem (✅ done, ⏳ w toku, 🔴 wymagane)
 * - Przyciski CTA prowadzące do odpowiednich zakładek
 * - Blokowanie startu produkcji jeśli krytyczne kroki nie są wykonane
 */

import { useState } from 'react';
import { Order, OrderTask } from '../../types/core';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import {
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowRight,
  FileText,
  Calendar,
  Users,
  MapPin,
  FileCheck,
  MessageCircle,
  Zap,
  Target,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';

type ProductionManagerActionCenterProps = {
  order: Order;
  onNavigateToTab?: (tabName: string) => void;
  onOpenChat?: () => void;
  onAutoAssignTalents?: () => void;
  language?: 'pl' | 'en';
};

type StepStatus = 'done' | 'in_progress' | 'required' | 'blocked';

type ActionStep = {
  id: string;
  title: string;
  description: string;
  status: StepStatus;
  icon: any;
  priority: 'critical' | 'high' | 'medium';
  actionLabel: string;
  onAction: () => void;
  details?: string; // Dodatkowe info (np. licznik zadań)
  blockingMessage?: string; // Komunikat co blokuje
};

export function ProductionManagerActionCenter({
  order,
  onNavigateToTab,
  onOpenChat,
  onAutoAssignTalents,
  language = 'pl',
}: ProductionManagerActionCenterProps) {
  const [showAllSteps, setShowAllSteps] = useState(false);

  // ============================================================================
  // KROK 1 - Brief
  // ============================================================================
  const checkBriefStatus = (): StepStatus => {
    // Brief is DONE if:
    // - brief completeness > 60% OR
    // - brief consultation was completed OR
    // - brief was verified by PM
    const briefCompleteness = order.brief?.completenessScore || 0;
    const hasConsultation = order.projectEvents?.some(
      (e) => e.type === 'BRIEF_CONSULTATION_DONE'
    );
    const isVerified = order.brief?.verified || false;

    // Check if PM has sent at least one message about brief
    const hasSentBriefMessage = order.projectEvents?.some(
      (e) => e.type === 'BRIEF_QUESTION_SENT' || e.type === 'BRIEF_VERIFIED'
    );

    if (isVerified) {
      return 'done';
    }

    if (briefCompleteness > 60 || hasConsultation) {
      return 'done';
    }

    if (briefCompleteness > 30 || hasSentBriefMessage) {
      return 'in_progress';
    }

    return 'required';
  };

  const briefStatus = checkBriefStatus();

  // ============================================================================
  // KROK 2 - Harmonogram
  // ============================================================================
  const checkScheduleStatus = (): StepStatus => {
    // Schedule is DONE if:
    // - project has generated timeline AND
    // - no active RUSH blockers without decision
    const hasTimeline = order.timeline && order.timeline.length > 0;
    const hasUnresolvedRush =
      order.isRush &&
      !order.rushDecisionMade &&
      !order.rushApprovedExtraCost;

    if (hasTimeline && !hasUnresolvedRush) {
      return 'done';
    }

    if (hasTimeline && hasUnresolvedRush) {
      return 'blocked';
    }

    if (hasTimeline) {
      return 'in_progress';
    }

    return 'required';
  };

  const scheduleStatus = checkScheduleStatus();

  // ============================================================================
  // KROK 3 - Talenty do zadań (KLUCZOWY)
  // ============================================================================
  const checkTalentsStatus = (): {
    status: StepStatus;
    assigned: number;
    total: number;
  } => {
    const allTasks = order.tasks || [];
    const tasksRequiringTalent = allTasks.filter(
      (t) => t.type !== 'CLIENT_TASK' && t.status !== 'CANCELLED'
    );
    const assignedTasks = tasksRequiringTalent.filter(
      (t) => t.assignedTalentId || t.ownerTalentId
    );

    const total = tasksRequiringTalent.length;
    const assigned = assignedTasks.length;

    if (total === 0) {
      return { status: 'done', assigned: 0, total: 0 };
    }

    if (assigned === total) {
      return { status: 'done', assigned, total };
    }

    if (assigned > 0) {
      return { status: 'in_progress', assigned, total };
    }

    return { status: 'required', assigned, total };
  };

  const talentsCheck = checkTalentsStatus();

  // ============================================================================
  // KROK 4 - Lokacja
  // ============================================================================
  const checkLocationStatus = (): StepStatus => {
    // Location is DONE if:
    // - for shoot days in timeline, at least one confirmed location exists
    const shootDays = order.timeline?.filter((d) =>
      d.milestones?.some((m) => m.toLowerCase().includes('zdjęcia'))
    );

    if (!shootDays || shootDays.length === 0) {
      // No shoot days = not applicable, mark as done
      return 'done';
    }

    const confirmedLocations = order.locations?.filter(
      (loc) => loc.status === 'confirmed'
    );

    if (confirmedLocations && confirmedLocations.length > 0) {
      return 'done';
    }

    const proposedLocations = order.locations?.filter(
      (loc) => loc.status === 'proposed'
    );

    if (proposedLocations && proposedLocations.length > 0) {
      return 'in_progress';
    }

    return 'required';
  };

  const locationStatus = checkLocationStatus();

  // ============================================================================
  // KROK 5 - Kontrakty & Licencje
  // ============================================================================
  const checkContractsStatus = (): StepStatus => {
    // Contracts are DONE if:
    // - all required legal documents have status "prepared" or "in_signature"
    const requiredDocs = order.legalDocuments?.filter(
      (doc) => doc.required === true
    );

    if (!requiredDocs || requiredDocs.length === 0) {
      // No required docs = done
      return 'done';
    }

    const preparedDocs = requiredDocs.filter(
      (doc) =>
        doc.status === 'prepared' ||
        doc.status === 'in_signature' ||
        doc.status === 'signed'
    );

    if (preparedDocs.length === requiredDocs.length) {
      return 'done';
    }

    if (preparedDocs.length > 0) {
      return 'in_progress';
    }

    return 'required';
  };

  const contractsStatus = checkContractsStatus();

  // ============================================================================
  // KROK 6 - Komunikacja z klientem
  // ============================================================================
  const checkClientCommunicationStatus = (): StepStatus => {
    // Communication is DONE if:
    // - in Activity/Chat since PM assignment, there is min 1 message to client
    //   with tag "WELCOME_MESSAGE" / "START_INFO"
    const hasWelcomeMessage = order.projectEvents?.some(
      (e) =>
        e.type === 'PM_WELCOME_MESSAGE' ||
        (e.type === 'CHAT_MESSAGE' && e.metadata?.isWelcome === true)
    );

    if (hasWelcomeMessage) {
      return 'done';
    }

    // Check if PM was recently assigned (< 24h) - give grace period
    if (order.productionManagerAssignedAt) {
      const assignedDate = new Date(order.productionManagerAssignedAt);
      const now = new Date();
      const hoursSinceAssignment =
        (now.getTime() - assignedDate.getTime()) / (1000 * 60 * 60);

      if (hoursSinceAssignment < 24) {
        return 'in_progress';
      }
    }

    return 'required';
  };

  const clientCommStatus = checkClientCommunicationStatus();

  // ============================================================================
  // Obliczanie postępu
  // ============================================================================
  const steps: ActionStep[] = [
    {
      id: 'brief',
      title: 'Zweryfikuj brief klienta',
      description:
        'Upewnij się, że znamy cel filmu, grupę docelową i kluczowe komunikaty.',
      status: briefStatus,
      icon: FileText,
      priority: 'critical',
      actionLabel: 'Przejdź do Brief & Docs',
      onAction: () => onNavigateToTab?.('brief'),
      blockingMessage:
        briefStatus === 'required'
          ? 'Brief jest niekompletny. Skontaktuj się z klientem lub uzupełnij dane.'
          : undefined,
    },
    {
      id: 'schedule',
      title: 'Potwierdź harmonogram projektu',
      description:
        'Sprawdź timeline i upewnij się, że terminy są realne i uzgodnione.',
      status: scheduleStatus,
      icon: Calendar,
      priority: 'critical',
      actionLabel: 'Otwórz harmonogram',
      onAction: () => onNavigateToTab?.('schedule'),
      blockingMessage:
        scheduleStatus === 'blocked'
          ? 'Harmonogram wymaga decyzji. Zmień termin albo oznacz projekt jako ekspresowy.'
          : undefined,
    },
    {
      id: 'talents',
      title: 'Przypisz talenty do wszystkich zadań',
      description: `Każde zadanie musi mieć przypisanego wykonawcę przed startem produkcji.`,
      status: talentsCheck.status,
      icon: Users,
      priority: 'critical',
      actionLabel:
        talentsCheck.status === 'done'
          ? 'Zobacz przypisanych talentów'
          : 'Przypisz talenty',
      onAction: () => onNavigateToTab?.('talents'),
      details: `${talentsCheck.assigned} / ${talentsCheck.total} zadań ma przypisanych wykonawców`,
      blockingMessage:
        talentsCheck.status !== 'done'
          ? `${talentsCheck.total - talentsCheck.assigned} zadań czeka na przypisanie talentów.`
          : undefined,
    },
    {
      id: 'location',
      title: 'Sprawdź lokację i logistykę',
      description:
        'Dla dni zdjęciowych potwierdź lokację i dopracuj szczegóły logistyczne.',
      status: locationStatus,
      icon: MapPin,
      priority: 'high',
      actionLabel: 'Wybierz lokację',
      onAction: () => onNavigateToTab?.('locations'),
      blockingMessage:
        locationStatus === 'required'
          ? 'Projekt nie ma potwierdzonej lokacji dla dnia zdjęciowego.'
          : undefined,
    },
    {
      id: 'contracts',
      title: 'Zweryfikuj kontrakty i licencje',
      description:
        'Upewnij się, że wszystkie wymagane dokumenty prawne są przygotowane.',
      status: contractsStatus,
      icon: FileCheck,
      priority: 'medium',
      actionLabel: 'Przejdź do Contracts & Legal',
      onAction: () => onNavigateToTab?.('contracts'),
      blockingMessage:
        contractsStatus === 'required'
          ? 'Brakuje standardowych dokumentów prawnych dla tego projektu.'
          : undefined,
    },
    {
      id: 'client_comm',
      title: 'Przywitaj się z klientem',
      description:
        'Potwierdź, że przejmujesz projekt i jesteś dostępny do kontaktu.',
      status: clientCommStatus,
      icon: MessageCircle,
      priority: 'high',
      actionLabel: 'Otwórz czat projektu',
      onAction: () => onOpenChat?.(),
      blockingMessage:
        clientCommStatus === 'required'
          ? 'Przywitaj się z klientem i potwierdź, że przejmujesz projekt.'
          : undefined,
    },
  ];

  // Sort steps: critical first, then by status (required > in_progress > done)
  const sortedSteps = [...steps].sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2 };
    const statusOrder = {
      required: 0,
      blocked: 1,
      in_progress: 2,
      done: 3,
    };

    if (a.priority !== b.priority) {
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }

    return statusOrder[a.status] - statusOrder[b.status];
  });

  // Calculate progress
  const completedSteps = steps.filter((s) => s.status === 'done').length;
  const totalSteps = steps.length;
  const progressPercent = Math.round((completedSteps / totalSteps) * 100);

  // Check if production can start (all critical steps done)
  const criticalSteps = steps.filter((s) => s.priority === 'critical');
  const allCriticalDone = criticalSteps.every((s) => s.status === 'done');
  const canStartProduction = allCriticalDone;

  // Get status config
  const getStatusConfig = (status: StepStatus) => {
    switch (status) {
      case 'done':
        return {
          icon: CheckCircle,
          color: 'text-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          label: '✅ Gotowe',
          badgeClass: 'bg-green-100 text-green-700 border-green-300',
        };
      case 'in_progress':
        return {
          icon: Clock,
          color: 'text-blue-600',
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          label: '⏳ W toku',
          badgeClass: 'bg-blue-100 text-blue-700 border-blue-300',
        };
      case 'blocked':
        return {
          icon: AlertCircle,
          color: 'text-orange-600',
          bgColor: 'bg-orange-50',
          borderColor: 'border-orange-200',
          label: '⚠️ Blokada',
          badgeClass: 'bg-orange-100 text-orange-700 border-orange-300',
        };
      default: // required
        return {
          icon: AlertCircle,
          color: 'text-red-600',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          label: '🔴 Wymagane',
          badgeClass: 'bg-red-100 text-red-700 border-red-300',
        };
    }
  };

  // Display only first 3 steps unless "show all" is clicked
  const visibleSteps = showAllSteps ? sortedSteps : sortedSteps.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Header with progress */}
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-indigo-50 border-purple-200">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-6 h-6 text-purple-600" />
              <h2 className="text-xl text-gray-900">
                Twoje następne kroki jako opiekuna produkcji
              </h2>
            </div>
            <p className="text-sm text-gray-600">
              {canStartProduction
                ? '🎬 Wszystko gotowe! Produkcja może wystartować zgodnie z harmonogramem.'
                : 'Wykonaj poniższe kroki, aby przygotować projekt do startu produkcji.'}
            </p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-700">
              Przygotowanie produkcji: {progressPercent}%
            </span>
            <span className="text-gray-600">
              {completedSteps} / {totalSteps} kroków
            </span>
          </div>
          <Progress value={progressPercent} className="h-3" />
        </div>

        {/* All done celebration */}
        {canStartProduction && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-4 p-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg text-white"
          >
            <div className="flex items-center gap-3">
              <Sparkles className="w-6 h-6" />
              <div>
                <p className="font-medium">Świetna robota!</p>
                <p className="text-sm text-white/90">
                  Wszystkie kluczowe kroki są wykonane. Projekt jest gotowy do
                  produkcji.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </Card>

      {/* Steps list */}
      <div className="space-y-3">
        {visibleSteps.map((step, index) => {
          const config = getStatusConfig(step.status);
          const StatusIcon = config.icon;
          const StepIcon = step.icon;

          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`p-5 border-l-4 ${config.borderColor} ${config.bgColor}`}
              >
                <div className="flex items-start gap-4">
                  {/* Icon */}
                  <div
                    className={`w-12 h-12 ${config.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}
                  >
                    <StepIcon className={`w-6 h-6 ${config.color}`} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-gray-900">{step.title}</h3>
                          <Badge
                            variant="outline"
                            className={config.badgeClass}
                          >
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {config.label}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600">
                          {step.description}
                        </p>

                        {/* Details (e.g., task counter) */}
                        {step.details && (
                          <p className="text-sm text-gray-700 mt-2">
                            📊 {step.details}
                          </p>
                        )}

                        {/* Blocking message */}
                        {step.blockingMessage && (
                          <div className="mt-3 p-3 bg-white rounded-lg border border-red-200">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-red-700">
                                {step.blockingMessage}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action button */}
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        onClick={step.onAction}
                        variant={step.status === 'done' ? 'outline' : 'default'}
                      >
                        {step.actionLabel}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>

                      {/* Auto-assign button for talents step */}
                      {step.id === 'talents' &&
                        step.status !== 'done' &&
                        onAutoAssignTalents && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={onAutoAssignTalents}
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            Auto-assign talentów
                          </Button>
                        )}
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          );
        })}

        {/* Show more/less button */}
        {sortedSteps.length > 3 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAllSteps(!showAllSteps)}
            className="w-full"
          >
            {showAllSteps
              ? `Ukryj ${sortedSteps.length - 3} kroków`
              : `Pokaż wszystkie kroki (${sortedSteps.length - 3} więcej)`}
          </Button>
        )}
      </div>

      {/* Critical blocker alert */}
      {!canStartProduction && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-900 font-medium mb-1">
                Produkcja nie może zostać rozpoczęta
              </p>
              <p className="text-sm text-red-700">
                Najpierw ukończ wszystkie kluczowe kroki (oznaczone jako
                "CRITICAL"). To gwarantuje, że projekt wystartuje bez
                problemów.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}