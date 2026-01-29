/**
 * CaptureQueueDrawer
 * Shows pending/syncing/failed captures with offline status
 */

import { useState } from 'react';
import { 
  Cloud, 
  CloudOff, 
  Check, 
  AlertCircle, 
  RefreshCw, 
  Trash2,
  ChevronUp,
  ChevronDown,
  Mic,
  Image,
  Video,
  Clock,
  Loader2
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../ui/utils';
import { useOfflineQueue } from '../../lib/offlineQueue';
import type { CaptureQueueItem, CaptureType } from '../../types/sop-brain';

interface CaptureQueueDrawerProps {
  className?: string;
}

const TYPE_ICONS: Record<CaptureType, React.ElementType> = {
  voice_note: Mic,
  photo: Image,
  video: Video,
  check_in: Clock,
  check_out: Clock,
};

const STATUS_CONFIG = {
  queued: {
    label: 'Oczekuje',
    color: 'text-yellow-600 bg-yellow-50',
    icon: Clock,
  },
  uploading: {
    label: 'Wysyłanie...',
    color: 'text-blue-600 bg-blue-50',
    icon: Loader2,
    animate: true,
  },
  synced: {
    label: 'Zsynchronizowane',
    color: 'text-green-600 bg-green-50',
    icon: Check,
  },
  failed: {
    label: 'Błąd',
    color: 'text-red-600 bg-red-50',
    icon: AlertCircle,
  },
};

function QueueItem({ 
  item, 
  onRetry, 
  onRemove 
}: { 
  item: CaptureQueueItem;
  onRetry: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const TypeIcon = TYPE_ICONS[item.type] || Mic;
  const statusConfig = STATUS_CONFIG[item.status];
  const StatusIcon = statusConfig.icon;

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('pl-PL', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100">
      {/* Type icon */}
      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
        <TypeIcon className="h-5 w-5 text-gray-600" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900 truncate">
            {item.type === 'voice_note' && 'Notatka głosowa'}
            {item.type === 'photo' && 'Zdjęcie'}
            {item.type === 'video' && 'Wideo'}
            {item.type === 'check_in' && 'Check-in'}
            {item.type === 'check_out' && 'Check-out'}
          </span>
          {item.mediaDuration && (
            <span className="text-xs text-gray-400">
              {Math.floor(item.mediaDuration / 60)}:{(item.mediaDuration % 60).toString().padStart(2, '0')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <span>{formatTime(item.capturedAt)}</span>
          {item.lastError && (
            <span className="text-red-500 truncate">{item.lastError}</span>
          )}
        </div>
      </div>

      {/* Status badge */}
      <div className={cn(
        'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
        statusConfig.color
      )}>
        <StatusIcon className={cn('h-3 w-3', statusConfig.animate && 'animate-spin')} />
        <span className="hidden sm:inline">{statusConfig.label}</span>
      </div>

      {/* Actions */}
      {item.status === 'failed' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRetry(item.id)}
          className="h-8 w-8 p-0"
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
      )}
      {item.status === 'synced' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(item.id)}
          className="h-8 w-8 p-0 text-gray-400"
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

export function CaptureQueueDrawer({ className }: CaptureQueueDrawerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { 
    items, 
    stats, 
    isLoading, 
    isSyncing, 
    isOnline,
    pendingCount,
    retry, 
    remove, 
    sync, 
    clearSynced 
  } = useOfflineQueue();

  // Don't show if no items
  if (stats.total === 0 && !isLoading) {
    return null;
  }

  const pendingItems = items.filter(i => i.status === 'queued' || i.status === 'failed');
  const uploadingItems = items.filter(i => i.status === 'uploading');
  const syncedItems = items.filter(i => i.status === 'synced');

  return (
    <div className={cn(
      'fixed bottom-0 left-0 right-0 bg-gray-50 border-t border-gray-200 shadow-lg',
      'transition-all duration-300 ease-in-out',
      'z-50',
      className
    )}>
      {/* Header - always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-3">
          {/* Online/Offline indicator */}
          {isOnline ? (
            <Cloud className="h-5 w-5 text-green-500" />
          ) : (
            <CloudOff className="h-5 w-5 text-gray-400" />
          )}
          
          {/* Status text */}
          <div className="text-left">
            <p className="font-medium text-gray-900">
              {!isOnline && 'Tryb offline'}
              {isOnline && isSyncing && 'Synchronizacja...'}
              {isOnline && !isSyncing && pendingCount > 0 && `${pendingCount} do wysłania`}
              {isOnline && !isSyncing && pendingCount === 0 && stats.synced > 0 && 'Wszystko zsynchronizowane'}
              {isOnline && !isSyncing && stats.total === 0 && 'Brak elementów'}
            </p>
            {stats.failed > 0 && (
              <p className="text-xs text-red-500">{stats.failed} nieudanych</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Stats badges */}
          {stats.queued > 0 && (
            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
              {stats.queued}
            </span>
          )}
          {stats.uploading > 0 && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
              <Loader2 className="h-3 w-3 animate-spin inline mr-1" />
              {stats.uploading}
            </span>
          )}
          {stats.synced > 0 && (
            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
              ✓ {stats.synced}
            </span>
          )}
          
          {/* Expand toggle */}
          {isExpanded ? (
            <ChevronDown className="h-5 w-5 text-gray-400" />
          ) : (
            <ChevronUp className="h-5 w-5 text-gray-400" />
          )}
        </div>
      </button>

      {/* Expanded content */}
      {isExpanded && (
        <div className="max-h-[60vh] overflow-y-auto p-4 pt-0 space-y-4">
          {/* Actions */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={sync}
              disabled={!isOnline || isSyncing || pendingCount === 0}
              className="flex-1"
            >
              {isSyncing ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Synchronizuj
            </Button>
            {stats.synced > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearSynced}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Wyczyść
              </Button>
            )}
          </div>

          {/* Uploading */}
          {uploadingItems.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Wysyłanie ({uploadingItems.length})
              </h4>
              <div className="space-y-2">
                {uploadingItems.map(item => (
                  <QueueItem
                    key={item.id}
                    item={item}
                    onRetry={retry}
                    onRemove={remove}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Pending */}
          {pendingItems.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Oczekujące ({pendingItems.length})
              </h4>
              <div className="space-y-2">
                {pendingItems.map(item => (
                  <QueueItem
                    key={item.id}
                    item={item}
                    onRetry={retry}
                    onRemove={remove}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Synced */}
          {syncedItems.length > 0 && (
            <div>
              <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
                Zsynchronizowane ({syncedItems.length})
              </h4>
              <div className="space-y-2">
                {syncedItems.slice(0, 5).map(item => (
                  <QueueItem
                    key={item.id}
                    item={item}
                    onRetry={retry}
                    onRemove={remove}
                  />
                ))}
                {syncedItems.length > 5 && (
                  <p className="text-xs text-gray-400 text-center py-2">
                    + {syncedItems.length - 5} więcej
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Empty state */}
          {items.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-400">
              <Cloud className="h-8 w-8 mx-auto mb-2" />
              <p>Brak elementów w kolejce</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CaptureQueueDrawer;
