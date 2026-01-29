/**
 * BATCH PROGRESS MONITOR
 * 
 * Real-time progress tracking for batch operations
 */

import React, { useState, useEffect } from 'react';
import {
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  AlertCircle,
  X,
  RotateCcw,
  Download,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Badge } from '../ui/badge';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '../ui/collapsible';
import { useI18n } from '../../contexts/I18nContext';
import { BatchOperation, BatchProgress, BatchOperationStatus } from '../../types/batch';
import { getBatchProgress, undoBatchOperation } from '../../services/batchService';

interface BatchProgressMonitorProps {
  operationId: string;
  onClose: () => void;
}

export function BatchProgressMonitor({ operationId, onClose }: BatchProgressMonitorProps) {
  const { locale } = useI18n();
  const [progress, setProgress] = useState<BatchProgress | null>(null);
  const [operation, setOperation] = useState<BatchOperation | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadProgress();
    
    // Poll for updates every 2 seconds
    const interval = setInterval(loadProgress, 2000);
    
    return () => clearInterval(interval);
  }, [operationId]);

  async function loadProgress() {
    try {
      const progressData = await getBatchProgress(operationId);
      setProgress(progressData);
      
      // If completed, stop polling
      if (progressData.status === 'COMPLETED' || progressData.status === 'FAILED') {
        // Load final operation details
        // setOperation(...);
      }
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  }

  async function handleUndo() {
    if (!operation) return;
    
    try {
      await undoBatchOperation(operation.id, 'USER-001');
      alert(locale === 'pl' ? 'Operacja cofnięta' : 'Operation undone');
      onClose();
    } catch (error) {
      console.error('Failed to undo:', error);
      alert(locale === 'pl' ? 'Nie można cofnąć operacji' : 'Cannot undo operation');
    }
  }

  if (!progress) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        </div>
      </Card>
    );
  }

  const { icon: StatusIcon, color, bgColor } = getStatusStyle(progress.status);

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${bgColor}`}>
            <StatusIcon className={`h-6 w-6 ${color}`} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              {getOperationLabel(progress.status, locale)}
            </h3>
            <p className="text-sm text-gray-600">
              {progress.processedItems} / {progress.totalItems} {locale === 'pl' ? 'elementów' : 'items'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge className={getStatusBadgeColor(progress.status)}>
            {progress.status}
          </Badge>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            {locale === 'pl' ? 'Postęp' : 'Progress'}
          </span>
          <span className="text-sm font-bold text-gray-900">
            {progress.percentage.toFixed(1)}%
          </span>
        </div>
        <Progress value={progress.percentage} className="h-3" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 mb-1">
            {locale === 'pl' ? 'Prędkość' : 'Speed'}
          </p>
          <p className="text-lg font-bold text-gray-900">
            {progress.itemsPerSecond.toFixed(1)} <span className="text-sm font-normal text-gray-600">/s</span>
          </p>
        </div>

        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 mb-1">
            {locale === 'pl' ? 'Upłynęło' : 'Elapsed'}
          </p>
          <p className="text-lg font-bold text-gray-900">
            {formatTime(progress.elapsedSeconds)}
          </p>
        </div>

        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-xs text-gray-600 mb-1">
            {locale === 'pl' ? 'Pozostało' : 'Remaining'}
          </p>
          <p className="text-lg font-bold text-gray-900">
            {progress.remainingSeconds ? formatTime(progress.remainingSeconds) : '—'}
          </p>
        </div>
      </div>

      {/* Estimated Completion */}
      {progress.estimatedCompletion && progress.status === 'PROCESSING' && (
        <div className="mb-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-blue-600" />
            <div>
              <p className="text-sm font-medium text-blue-900">
                {locale === 'pl' ? 'Szacowane zakończenie:' : 'Estimated completion:'}
              </p>
              <p className="text-sm text-blue-700">
                {new Date(progress.estimatedCompletion).toLocaleTimeString(locale === 'pl' ? 'pl-PL' : 'en-US')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Results (if completed) */}
      {(progress.status === 'COMPLETED' || progress.status === 'COMPLETED_WITH_ERRORS') && operation && (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-xs text-green-700 mb-1">
                {locale === 'pl' ? 'Sukces' : 'Success'}
              </p>
              <p className="text-2xl font-bold text-green-900">
                {operation.successfulItems}
              </p>
            </div>

            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <p className="text-xs text-red-700 mb-1">
                {locale === 'pl' ? 'Błędy' : 'Failed'}
              </p>
              <p className="text-2xl font-bold text-red-900">
                {operation.failedItems}
              </p>
            </div>

            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-xs text-gray-700 mb-1">
                {locale === 'pl' ? 'Pominięte' : 'Skipped'}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {operation.skippedItems}
              </p>
            </div>
          </div>

          {/* Errors Details */}
          {operation.errors && operation.errors.length > 0 && (
            <Collapsible open={showDetails} onOpenChange={setShowDetails}>
              <CollapsibleTrigger asChild>
                <Button variant="outline" size="sm" className="w-full">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  {locale === 'pl' ? 'Zobacz błędy' : 'View Errors'} ({operation.errors.length})
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-3">
                <div className="max-h-48 overflow-y-auto space-y-2">
                  {operation.errors.slice(0, 10).map((error, idx) => (
                    <div key={idx} className="p-2 bg-red-50 rounded text-sm">
                      <p className="font-medium text-red-900">{error.entityId}</p>
                      <p className="text-red-700">
                        {locale === 'pl' ? error.errorMessage : error.errorMessageEn}
                      </p>
                    </div>
                  ))}
                  {operation.errors.length > 10 && (
                    <p className="text-xs text-gray-500 text-center">
                      +{operation.errors.length - 10} {locale === 'pl' ? 'więcej' : 'more'}
                    </p>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}

          {/* Actions */}
          <div className="flex items-center gap-2 pt-3 border-t">
            {operation.canUndo && (
              <Button variant="outline" size="sm" onClick={handleUndo}>
                <RotateCcw className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Cofnij operację' : 'Undo Operation'}
              </Button>
            )}
            
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              {locale === 'pl' ? 'Pobierz raport' : 'Download Report'}
            </Button>
          </div>
        </div>
      )}

      {/* Failed State */}
      {progress.status === 'FAILED' && (
        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-start gap-3">
            <XCircle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-red-900 mb-1">
                {locale === 'pl' ? 'Operacja nie powiodła się' : 'Operation Failed'}
              </h4>
              <p className="text-sm text-red-700">
                {locale === 'pl'
                  ? 'Sprawdź błędy i spróbuj ponownie'
                  : 'Check errors and try again'}
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getStatusStyle(status: BatchOperationStatus) {
  const styles: Record<BatchOperationStatus, { icon: any; color: string; bgColor: string }> = {
    PENDING: { icon: Clock, color: 'text-gray-600', bgColor: 'bg-gray-100' },
    VALIDATING: { icon: Loader2, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    PROCESSING: { icon: Loader2, color: 'text-indigo-600', bgColor: 'bg-indigo-100' },
    PAUSED: { icon: AlertCircle, color: 'text-yellow-600', bgColor: 'bg-yellow-100' },
    COMPLETED: { icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-100' },
    COMPLETED_WITH_ERRORS: { icon: AlertCircle, color: 'text-orange-600', bgColor: 'bg-orange-100' },
    FAILED: { icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-100' },
    CANCELLED: { icon: XCircle, color: 'text-gray-600', bgColor: 'bg-gray-100' },
  };

  return styles[status];
}

function getStatusBadgeColor(status: BatchOperationStatus): string {
  const colors: Record<BatchOperationStatus, string> = {
    PENDING: 'bg-gray-100 text-gray-800',
    VALIDATING: 'bg-blue-100 text-blue-800',
    PROCESSING: 'bg-indigo-100 text-indigo-800',
    PAUSED: 'bg-yellow-100 text-yellow-800',
    COMPLETED: 'bg-green-100 text-green-800',
    COMPLETED_WITH_ERRORS: 'bg-orange-100 text-orange-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
  };

  return colors[status];
}

function getOperationLabel(status: BatchOperationStatus, locale: string): string {
  const labels: Record<BatchOperationStatus, { pl: string; en: string }> = {
    PENDING: { pl: 'W kolejce', en: 'Queued' },
    VALIDATING: { pl: 'Walidacja', en: 'Validating' },
    PROCESSING: { pl: 'Przetwarzanie', en: 'Processing' },
    PAUSED: { pl: 'Wstrzymane', en: 'Paused' },
    COMPLETED: { pl: 'Zakończone', en: 'Completed' },
    COMPLETED_WITH_ERRORS: { pl: 'Zakończone z błędami', en: 'Completed with Errors' },
    FAILED: { pl: 'Niepowodzenie', en: 'Failed' },
    CANCELLED: { pl: 'Anulowane', en: 'Cancelled' },
  };

  return locale === 'pl' ? labels[status].pl : labels[status].en;
}

function formatTime(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  } else if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.round(seconds % 60);
    return `${mins}m ${secs}s`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${mins}m`;
  }
}
