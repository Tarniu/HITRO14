/**
 * TALENT COMMITMENTS VIEW - Moje zobowiązania i priorytety
 * 
 * Pokazuje talentowi wszystkie jego aktywne projekty z:
 * - Priorytetami (starsze projekty najpierw)
 * - Statusem wykonania zadań
 * - Najbliższymi deadline'ami
 * - Informacją o przeciążeniu
 * 
 * ZASADY PRIORYTETYZACJI:
 * - Starsze projekty (zaakceptowane wcześniej) = wyższy priorytet
 * - priorityIndex: im niższy, tym ważniejszy
 * - Zadania z starszych projektów pokazujemy najpierw
 */

import { useState } from 'react';
import { TalentProjectAssignment } from '../../types/core';
import { Order, OrderTask } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import {
  AlertCircle,
  Calendar,
  CheckCircle,
  Clock,
  ListTodo,
  TrendingUp,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

type TalentCommitmentsViewProps = {
  assignments: TalentProjectAssignment[]; // Active assignments
  orders: Order[]; // Corresponding orders
  onViewProject: (orderId: string) => void;
};

export function TalentCommitmentsView({
  assignments,
  orders,
  onViewProject,
}: TalentCommitmentsViewProps) {
  // Filter only ACCEPTED assignments and sort by priority
  const activeAssignments = assignments
    .filter((a) => a.status === 'ACCEPTED')
    .sort((a, b) => a.priorityIndex - b.priorityIndex); // Lower index = higher priority

  if (activeAssignments.length === 0) {
    return (
      <Card className="p-8 text-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
            <ListTodo className="w-8 h-8 text-gray-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Brak aktywnych zobowiązań
            </h3>
            <p className="text-gray-600">
              Obecnie nie masz przypisanych projektów. Gdy zostaniesz przypisany do projektu, pojawi się tutaj.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // Calculate stats
  const totalProjects = activeAssignments.length;
  const totalTasks = activeAssignments.reduce((sum, a) => sum + (a.totalTasksCount || 0), 0);
  const completedTasks = activeAssignments.reduce((sum, a) => sum + (a.completedTasksCount || 0), 0);
  const overdueTasks = activeAssignments.reduce((sum, a) => sum + (a.overdueTasksCount || 0), 0);
  const hasOverload = overdueTasks > 5 || totalProjects > 3;

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-blue-50 border-indigo-200">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">
          📋 Moje zobowiązania i priorytety
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Aktywne projekty</p>
            <p className="text-3xl font-bold text-indigo-600">{totalProjects}</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Zadania do wykonania</p>
            <p className="text-3xl font-bold text-gray-900">{totalTasks - completedTasks}</p>
            <p className="text-xs text-gray-500 mt-1">z {totalTasks} łącznie</p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Procent wykonania</p>
            <p className="text-3xl font-bold text-green-600">
              {totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%
            </p>
          </div>
          <div className="bg-white rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-1">Po terminie</p>
            <p className={`text-3xl font-bold ${overdueTasks > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {overdueTasks}
            </p>
          </div>
        </div>

        {/* Overload warning */}
        {hasOverload && (
          <div className="mt-4 p-4 bg-orange-50 border border-orange-300 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-orange-900">
                <p className="font-medium mb-1">⚠️ Wykryto przeciążenie zobowiązaniami</p>
                <p>
                  Masz {overdueTasks > 5 ? 'więcej niż 5 zadań po terminie' : `${totalProjects} aktywnych projektów`}. 
                  Skup się najpierw na starszych projektach (Priorytet 1). Jeśli potrzebujesz wsparcia, skontaktuj się z kierownikiem produkcji.
                </p>
              </div>
            </div>
          </div>
        )}
      </Card>

      {/* Priority explanation */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-2">
          <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-900">
            <p className="font-medium mb-1">Jak działają priorytety?</p>
            <p>
              <strong>Starsze projekty (zaakceptowane wcześniej) mają zawsze priorytet nad nowymi.</strong>
              {' '}
              Projekty oznaczone jako "Priorytet 1" powinieneś dowieźć najpierw, a dopiero potem zabierać się za "Priorytet 2" i dalsze.
              To pomaga uniknąć opóźnień i zapewnia, że klienci czekający dłużej dostają swoje projekty w pierwszej kolejności.
            </p>
          </div>
        </div>
      </div>

      {/* Project cards sorted by priority */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-900">
          Twoje projekty (kolejność = priorytet):
        </h3>
        {activeAssignments.map((assignment, index) => {
          const order = orders.find((o) => o.id === assignment.orderId);
          if (!order) return null;

          return (
            <ProjectCommitmentCard
              key={assignment.id}
              assignment={assignment}
              order={order}
              priorityLabel={`Priorytet ${index + 1}`}
              isHighestPriority={index === 0}
              onViewProject={onViewProject}
            />
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// PROJECT COMMITMENT CARD
// ============================================================================

type ProjectCommitmentCardProps = {
  assignment: TalentProjectAssignment;
  order: Order;
  priorityLabel: string;
  isHighestPriority: boolean;
  onViewProject: (orderId: string) => void;
};

function ProjectCommitmentCard({
  assignment,
  order,
  priorityLabel,
  isHighestPriority,
  onViewProject,
}: ProjectCommitmentCardProps) {
  const [isExpanded, setIsExpanded] = useState(isHighestPriority); // Expand highest priority by default

  const completionPercentage = assignment.completionPercentage || 0;
  const hasOverdueTasks = assignment.hasOverdueTasks || false;
  const overdueCount = assignment.overdueTasksCount || 0;

  // Get upcoming tasks
  const myTasks = order.tasks.filter((t) => 
    assignment.assignedTaskIds.includes(t.id) && t.status !== 'completed'
  ).sort((a, b) => {
    // Sort by deadline
    if (!a.expectedEndDate) return 1;
    if (!b.expectedEndDate) return -1;
    return new Date(a.expectedEndDate).getTime() - new Date(b.expectedEndDate).getTime();
  });

  const nextDeadline = myTasks.length > 0 && myTasks[0].expectedEndDate 
    ? new Date(myTasks[0].expectedEndDate)
    : null;

  return (
    <Card className={`
      border-l-4 transition-all
      ${isHighestPriority 
        ? 'border-l-indigo-600 bg-gradient-to-br from-indigo-50 to-blue-50' 
        : hasOverdueTasks
          ? 'border-l-red-500 bg-red-50'
          : 'border-l-gray-300 bg-white'
      }
    `}>
      <div className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <span className={`
                px-3 py-1 rounded-full text-xs font-bold
                ${isHighestPriority
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-200 text-gray-700'
                }
              `}>
                {priorityLabel}
                {isHighestPriority && ' – najpierw to dowieź'}
              </span>
              {hasOverdueTasks && (
                <span className="px-3 py-1 bg-red-600 text-white rounded-full text-xs font-bold">
                  ⚠️ {overdueCount} po terminie
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-1">
              {assignment.projectName}
            </h3>
            <p className="text-sm text-gray-600">
              Rola: <strong>{assignment.role}</strong> • Zamówienie: <span className="font-mono">#{assignment.orderNumber}</span>
            </p>
          </div>

          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            variant="ghost"
            size="sm"
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </Button>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <p className="text-xs text-gray-500 mb-1">Postęp</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    completionPercentage >= 75 ? 'bg-green-500' : 
                    completionPercentage >= 50 ? 'bg-yellow-500' : 
                    'bg-red-500'
                  }`}
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <span className="text-sm font-bold text-gray-700">{Math.round(completionPercentage)}%</span>
            </div>
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">Zadania</p>
            <p className="font-bold text-gray-900">
              {assignment.completedTasksCount || 0} / {assignment.totalTasksCount || 0}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500 mb-1">Najbliższy deadline</p>
            {nextDeadline ? (
              <p className="text-sm font-medium text-gray-900">
                {nextDeadline.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}
              </p>
            ) : (
              <p className="text-sm text-gray-500">Brak</p>
            )}
          </div>
        </div>

        {/* Expanded details */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-gray-200 pt-4 mt-4"
            >
              {/* Timeline */}
              {assignment.estimatedStartDate && assignment.estimatedEndDate && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Harmonogram:</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {new Date(assignment.estimatedStartDate).toLocaleDateString('pl-PL', {
                        day: 'numeric',
                        month: 'long',
                      })}
                      {' '} - {' '}
                      {new Date(assignment.estimatedEndDate).toLocaleDateString('pl-PL', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                </div>
              )}

              {/* Upcoming tasks */}
              {myTasks.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Najbliższe zadania ({myTasks.slice(0, 3).length} z {myTasks.length}):
                  </p>
                  <div className="space-y-2">
                    {myTasks.slice(0, 3).map((task) => (
                      <TaskPreview key={task.id} task={task} />
                    ))}
                  </div>
                  {myTasks.length > 3 && (
                    <p className="text-sm text-gray-500 mt-2">
                      + {myTasks.length - 3} więcej zadań...
                    </p>
                  )}
                </div>
              )}

              {/* CTA */}
              <Button
                onClick={() => onViewProject(order.id)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <ListTodo className="w-4 h-4 mr-2" />
                Zobacz pełne szczegóły projektu
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
}

// ============================================================================
// TASK PREVIEW
// ============================================================================

type TaskPreviewProps = {
  task: OrderTask;
};

function TaskPreview({ task }: TaskPreviewProps) {
  const isOverdue = task.expectedEndDate && new Date(task.expectedEndDate) < new Date() && task.status !== 'completed';
  const daysUntilDeadline = task.expectedEndDate 
    ? Math.ceil((new Date(task.expectedEndDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className={`
      p-3 rounded-lg border
      ${isOverdue 
        ? 'bg-red-50 border-red-300' 
        : task.status === 'in_progress'
          ? 'bg-yellow-50 border-yellow-300'
          : 'bg-gray-50 border-gray-200'
      }
    `}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="font-medium text-gray-900 text-sm mb-1">{task.name}</p>
          <div className="flex items-center gap-2 text-xs text-gray-600">
            {task.expectedEndDate && (
              <>
                <Calendar className="w-3 h-3" />
                <span>
                  {isOverdue 
                    ? `⚠️ Po terminie (${Math.abs(daysUntilDeadline || 0)} dni)`
                    : daysUntilDeadline !== null && daysUntilDeadline <= 3
                      ? `🔥 Za ${daysUntilDeadline} dni`
                      : new Date(task.expectedEndDate).toLocaleDateString('pl-PL', {
                          day: 'numeric',
                          month: 'short',
                        })
                  }
                </span>
              </>
            )}
          </div>
        </div>
        <div className={`
          px-2 py-1 rounded text-xs font-medium
          ${task.status === 'in_progress' 
            ? 'bg-yellow-200 text-yellow-900'
            : task.status === 'completed'
              ? 'bg-green-200 text-green-900'
              : 'bg-gray-200 text-gray-700'
          }
        `}>
          {task.status === 'in_progress' && '🚧 W trakcie'}
          {task.status === 'not_started' && '📋 Do zrobienia'}
          {task.status === 'completed' && '✅ Done'}
          {task.status === 'blocked' && '🚫 Zablokowany'}
        </div>
      </div>
    </div>
  );
}
