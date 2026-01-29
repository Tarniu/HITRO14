/**
 * Task Detail Modal
 * Detailed view of a single task for talent with DoD, status management, and accountability tracking
 */

import { useState } from 'react';
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  Play,
  Send,
  AlertCircle,
  FileText,
  Target,
  Calendar,
  User,
} from 'lucide-react';
import { OrderTask, User as UserType, TaskAccountabilityStatus } from '../App';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Card } from './ui/card';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import {
  getHoursUntilDeadline,
  formatDeadlineDisplay,
  getStatusDisplayInfo,
  canTransitionStatus,
  isTaskOverdue,
  getTaskUrgency,
} from '../utils/taskAccountability';
import { toast } from 'sonner';

type TaskDetailModalProps = {
  task: OrderTask;
  orderId: string;
  projectName: string;
  user: UserType;
  isOpen: boolean;
  onClose: () => void;
  onUpdateStatus: (taskId: string, newStatus: TaskAccountabilityStatus, notes?: string) => void;
};

export function TaskDetailModal({
  task,
  orderId,
  projectName,
  user,
  isOpen,
  onClose,
  onUpdateStatus,
}: TaskDetailModalProps) {
  const [feedback, setFeedback] = useState('');
  const [blockedReason, setBlockedReason] = useState('');
  
  const currentStatus = (task.accountabilityStatus || task.status) as TaskAccountabilityStatus | string;
  const statusInfo = getStatusDisplayInfo(currentStatus);
  const hoursUntil = getHoursUntilDeadline(task);
  const deadlineText = formatDeadlineDisplay(task);
  const isOverdue = isTaskOverdue(task);
  const urgency = getTaskUrgency(task);
  
  // Determine available actions based on current status
  const canStart = ['NOT_STARTED', 'READY_TO_START', 'PLANNED'].includes(currentStatus);
  const canSubmitForReview = currentStatus === 'IN_PROGRESS';
  const canMarkBlocked = !['DONE_ON_TIME', 'DONE_LATE', 'BLOCKED'].includes(currentStatus);
  const canUnblock = currentStatus === 'BLOCKED';
  const isInReview = currentStatus === 'READY_FOR_REVIEW';
  const needsChanges = currentStatus === 'NEEDS_CHANGES';
  
  const handleStatusChange = (newStatus: TaskAccountabilityStatus, notes?: string) => {
    const transition = canTransitionStatus(currentStatus, newStatus);
    
    if (!transition.allowed) {
      toast.error(transition.reason || 'Nieprawidłowa zmiana statusu');
      return;
    }
    
    onUpdateStatus(task.id, newStatus, notes);
    setFeedback('');
    setBlockedReason('');
    
    // Success message
    const messages: Record<TaskAccountabilityStatus, string> = {
      'NOT_STARTED': 'Status zmieniony',
      'READY_TO_START': 'Zadanie gotowe do startu',
      'IN_PROGRESS': 'Zadanie rozpoczęte - powodzenia!',
      'READY_FOR_REVIEW': 'Zadanie zgłoszone do review ✓',
      'NEEDS_CHANGES': 'Status zaktualizowany',
      'DONE_ON_TIME': 'Zadanie ukończone na czas',
      'DONE_LATE': 'Zadanie ukończone',
      'BLOCKED': 'Zadanie oznaczone jako zablokowane',
    };
    
    toast.success(messages[newStatus] || 'Status zaktualizowany');
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl text-gray-900 mb-1">{task.name}</h2>
                <p className="text-sm text-gray-600">{projectName}</p>
              </div>
              <Badge className={`${statusInfo.bgColor} ${statusInfo.color}`}>
                {statusInfo.label}
              </Badge>
            </div>
          </DialogTitle>
          <DialogDescription>
            Szczegółowy widok zadania z możliwością zarządzania statusem i śledzenia postępów
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Alert for overdue or critical tasks */}
          {(isOverdue || urgency === 'critical' || task.criticalForTimeline) && (
            <Alert variant={isOverdue ? 'destructive' : 'default'} className={isOverdue ? '' : 'border-orange-300 bg-orange-50'}>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {isOverdue && <span className="font-medium">⚠️ Zadanie przekroczone! </span>}
                {urgency === 'critical' && !isOverdue && <span className="font-medium">⏰ Pilne - mało czasu! </span>}
                {task.criticalForTimeline && <span className="font-medium">⚡ To zadanie jest krytyczne dla harmonogramu projektu. </span>}
                Skup się na tym zadaniu.
              </AlertDescription>
            </Alert>
          )}
          
          {/* Deadline and timing info */}
          <Card className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <Calendar className="w-4 h-4" />
                  <span>Start</span>
                </div>
                <p className="text-gray-900">
                  {new Date(task.scheduledStart).toLocaleDateString('pl-PL', {
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <Target className="w-4 h-4" />
                  <span>Deadline</span>
                </div>
                <p className={`${isOverdue ? 'text-red-700' : 'text-gray-900'}`}>
                  {hoursUntil !== null ? deadlineText : 'Brak terminu'}
                </p>
              </div>
              
              <div>
                <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <Clock className="w-4 h-4" />
                  <span>Estymowany czas</span>
                </div>
                <p className="text-gray-900">{task.durationEstimate}h</p>
              </div>
            </div>
          </Card>
          
          {/* Owner and assignment info */}
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-gray-600" />
              <h3 className="text-sm text-gray-900">Przypisanie</h3>
            </div>
            <div className="space-y-2">
              {task.ownerTalentName && (
                <div className="flex items-center gap-2">
                  <Badge variant="default">Główny odpowiedzialny</Badge>
                  <span className="text-sm text-gray-900">{task.ownerTalentName}</span>
                </div>
              )}
              {task.assignments.length > 0 && (
                <div className="text-sm text-gray-600">
                  Role: {task.requiredRoles.join(', ')}
                </div>
              )}
            </div>
          </Card>
          
          {/* Definition of Done */}
          {task.definitionOfDone && (
            <Card className="p-4 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base text-gray-900 mb-1">
                    📋 Definition of Done
                  </h3>
                  <p className="text-sm text-gray-700 mb-3">
                    {task.definitionOfDone.title}
                  </p>
                  
                  <div className="space-y-2">
                    <p className="text-sm text-gray-900 font-medium">Kryteria ukończenia:</p>
                    <ul className="space-y-1.5">
                      {task.definitionOfDone.criteria.map((criterion, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                          <CheckCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                          <span>{criterion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  {task.definitionOfDone.deliverableFormat && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <p className="text-sm text-gray-700">
                        <strong>Format:</strong> {task.definitionOfDone.deliverableFormat}
                      </p>
                    </div>
                  )}
                  
                  {task.definitionOfDone.qualityStandards && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-700">
                        <strong>Standardy jakości:</strong> {task.definitionOfDone.qualityStandards}
                      </p>
                    </div>
                  )}
                  
                  {task.definitionOfDone.notes && (
                    <div className="mt-3 text-xs text-gray-600 bg-white rounded p-2">
                      {task.definitionOfDone.notes}
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}
          
          {/* Review cycles history */}
          {task.reviewCycles && task.reviewCycles.length > 0 && (
            <Card className="p-4">
              <h3 className="text-sm text-gray-900 mb-3">📝 Historia review</h3>
              <div className="space-y-3">
                {task.reviewCycles.map((cycle, idx) => (
                  <div key={cycle.id} className="border-l-2 border-gray-300 pl-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">
                        Cykl {cycle.cycleNumber}
                      </Badge>
                      <span className="text-xs text-gray-600">
                        {new Date(cycle.submittedAt).toLocaleDateString('pl-PL')}
                      </span>
                    </div>
                    {cycle.feedback && (
                      <p className="text-sm text-gray-700 mt-1">{cycle.feedback}</p>
                    )}
                    {cycle.rating && (
                      <p className="text-sm text-gray-600 mt-1">
                        Ocena: {cycle.rating}/5 ⭐
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
          
          {/* Blocked reason */}
          {currentStatus === 'BLOCKED' && task.blockedReason && (
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Powód blokady:</strong> {task.blockedReason}
              </AlertDescription>
            </Alert>
          )}
          
          {/* Needs changes feedback */}
          {needsChanges && task.reviewCycles && task.reviewCycles.length > 0 && (
            <Alert className="border-orange-300 bg-orange-50">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <strong>Wymagane poprawki:</strong> {task.reviewCycles[task.reviewCycles.length - 1].feedback}
              </AlertDescription>
            </Alert>
          )}
          
          <Separator />
          
          {/* Action buttons */}
          <div className="space-y-4">
            {canStart && (
              <div className="space-y-3">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => handleStatusChange('IN_PROGRESS')}
                >
                  <Play className="w-5 h-5 mr-2" />
                  Rozpocznij zadanie
                </Button>
                <p className="text-sm text-gray-600 text-center">
                  Kliknij, aby rozpocząć pracę nad tym zadaniem
                </p>
              </div>
            )}
            
            {canSubmitForReview && (
              <div className="space-y-3">
                <Textarea
                  placeholder="Opcjonalnie: dodaj notatkę do zgłoszenia (np. link do plików, uwagi)"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={3}
                />
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => handleStatusChange('READY_FOR_REVIEW', feedback)}
                >
                  <Send className="w-5 h-5 mr-2" />
                  Zgłoś do review
                </Button>
                <p className="text-sm text-gray-600 text-center">
                  Po zgłoszeniu admin/klient sprawdzi wykonane zadanie
                </p>
              </div>
            )}
            
            {needsChanges && (
              <Button
                className="w-full"
                size="lg"
                variant="outline"
                onClick={() => handleStatusChange('IN_PROGRESS')}
              >
                <Play className="w-5 h-5 mr-2" />
                Wznów pracę (rozpocznij poprawki)
              </Button>
            )}
            
            {isInReview && (
              <Alert>
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  Zadanie czeka na review. Admin/klient wkrótce je sprawdzi.
                </AlertDescription>
              </Alert>
            )}
            
            {canMarkBlocked && (
              <div className="space-y-3 pt-4 border-t">
                <Textarea
                  placeholder="Opisz, dlaczego zadanie jest zablokowane (np. brak materiałów od klienta, problem techniczny)"
                  value={blockedReason}
                  onChange={(e) => setBlockedReason(e.target.value)}
                  rows={2}
                />
                <Button
                  className="w-full"
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    if (!blockedReason.trim()) {
                      toast.error('Podaj powód blokady');
                      return;
                    }
                    handleStatusChange('BLOCKED', blockedReason);
                  }}
                >
                  <XCircle className="w-4 h-4 mr-2" />
                  Oznacz jako zablokowane
                </Button>
              </div>
            )}
            
            {canUnblock && (
              <Button
                className="w-full"
                size="lg"
                variant="outline"
                onClick={() => handleStatusChange('IN_PROGRESS')}
              >
                Odblokuj i wznów pracę
              </Button>
            )}
          </div>
          
          {/* Notes */}
          {task.notes && (
            <Card className="p-4 bg-gray-50">
              <p className="text-sm text-gray-600 mb-1">📝 Notatki:</p>
              <p className="text-sm text-gray-900">{task.notes}</p>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}