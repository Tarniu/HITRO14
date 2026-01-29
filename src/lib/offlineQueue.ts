/**
 * Offline Queue System
 * IndexedDB-based queue for offline-first capture
 */

import type { CaptureQueueItem, CaptureStatus } from '../types/sop-brain';

// ============================================
// INDEXEDDB SETUP
// ============================================

const DB_NAME = 'hitro-offline-queue';
const DB_VERSION = 1;
const STORE_NAME = 'capture-queue';

let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('status', 'status', { unique: false });
        store.createIndex('createdAt', 'createdAt', { unique: false });
        store.createIndex('projectId', 'projectId', { unique: false });
      }
    };
  });

  return dbPromise;
}

// ============================================
// QUEUE OPERATIONS
// ============================================

/**
 * Generate unique idempotency key
 */
export function generateIdempotencyKey(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Add item to offline queue
 */
export async function addToQueue(item: Omit<CaptureQueueItem, 'id' | 'status' | 'idempotencyKey'>): Promise<CaptureQueueItem> {
  const db = await openDB();
  
  const queueItem: CaptureQueueItem = {
    ...item,
    id: crypto.randomUUID(),
    idempotencyKey: generateIdempotencyKey(),
    status: 'queued',
    createdAt: new Date(),
    capturedAt: item.capturedAt || new Date(),
  };

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.add(queueItem);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(queueItem);
  });
}

/**
 * Get all items in queue
 */
export async function getQueue(): Promise<CaptureQueueItem[]> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get items by status
 */
export async function getQueueByStatus(status: CaptureStatus): Promise<CaptureQueueItem[]> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index('status');
    const request = index.getAll(status);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

/**
 * Get pending items (queued or failed)
 */
export async function getPendingItems(): Promise<CaptureQueueItem[]> {
  const all = await getQueue();
  return all.filter(item => item.status === 'queued' || item.status === 'failed');
}

/**
 * Update item status
 */
export async function updateItemStatus(
  id: string, 
  status: CaptureStatus, 
  error?: string
): Promise<void> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const getRequest = store.get(id);

    getRequest.onerror = () => reject(getRequest.error);
    getRequest.onsuccess = () => {
      const item = getRequest.result;
      if (!item) {
        reject(new Error('Item not found'));
        return;
      }

      item.status = status;
      if (error) {
        item.lastError = error;
        item.retryCount = (item.retryCount || 0) + 1;
      }

      const putRequest = store.put(item);
      putRequest.onerror = () => reject(putRequest.error);
      putRequest.onsuccess = () => resolve();
    };
  });
}

/**
 * Remove item from queue
 */
export async function removeFromQueue(id: string): Promise<void> {
  const db = await openDB();
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

/**
 * Clear synced items
 */
export async function clearSyncedItems(): Promise<void> {
  const synced = await getQueueByStatus('synced');
  for (const item of synced) {
    await removeFromQueue(item.id);
  }
}

/**
 * Get queue stats
 */
export async function getQueueStats(): Promise<{
  queued: number;
  uploading: number;
  synced: number;
  failed: number;
  total: number;
}> {
  const all = await getQueue();
  
  return {
    queued: all.filter(i => i.status === 'queued').length,
    uploading: all.filter(i => i.status === 'uploading').length,
    synced: all.filter(i => i.status === 'synced').length,
    failed: all.filter(i => i.status === 'failed').length,
    total: all.length,
  };
}

// ============================================
// SYNC ENGINE
// ============================================

type SyncHandler = (item: CaptureQueueItem) => Promise<void>;

let syncHandler: SyncHandler | null = null;
let isSyncing = false;
let syncInterval: ReturnType<typeof setInterval> | null = null;

/**
 * Register sync handler
 */
export function registerSyncHandler(handler: SyncHandler): void {
  syncHandler = handler;
}

/**
 * Check if online
 */
function isOnline(): boolean {
  return navigator.onLine;
}

/**
 * Process single item
 */
async function processItem(item: CaptureQueueItem): Promise<boolean> {
  if (!syncHandler) return false;

  try {
    await updateItemStatus(item.id, 'uploading');
    await syncHandler(item);
    await updateItemStatus(item.id, 'synced');
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Sync failed';
    await updateItemStatus(item.id, 'failed', message);
    return false;
  }
}

/**
 * Process all pending items
 */
export async function syncPendingItems(): Promise<{
  synced: number;
  failed: number;
}> {
  if (!isOnline() || isSyncing) {
    return { synced: 0, failed: 0 };
  }

  isSyncing = true;
  let synced = 0;
  let failed = 0;

  try {
    const pending = await getPendingItems();
    
    // Sort by creation date (oldest first)
    pending.sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    // Process sequentially to maintain order
    for (const item of pending) {
      // Skip items with too many retries
      if ((item.retryCount || 0) >= 5) {
        continue;
      }

      const success = await processItem(item);
      if (success) {
        synced++;
      } else {
        failed++;
      }
    }
  } finally {
    isSyncing = false;
  }

  return { synced, failed };
}

/**
 * Start background sync
 */
export function startBackgroundSync(intervalMs = 10000): void {
  if (syncInterval) return;

  syncInterval = setInterval(() => {
    if (isOnline()) {
      syncPendingItems();
    }
  }, intervalMs);

  // Also sync when coming online
  window.addEventListener('online', () => {
    syncPendingItems();
  });

  // Initial sync
  if (isOnline()) {
    syncPendingItems();
  }
}

/**
 * Stop background sync
 */
export function stopBackgroundSync(): void {
  if (syncInterval) {
    clearInterval(syncInterval);
    syncInterval = null;
  }
}

// ============================================
// REACT HOOK
// ============================================

import { useState, useEffect, useCallback } from 'react';

export function useOfflineQueue() {
  const [items, setItems] = useState<CaptureQueueItem[]>([]);
  const [stats, setStats] = useState({ queued: 0, uploading: 0, synced: 0, failed: 0, total: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [queueItems, queueStats] = await Promise.all([
        getQueue(),
        getQueueStats(),
      ]);
      setItems(queueItems);
      setStats(queueStats);
    } catch (error) {
      console.error('Failed to refresh queue:', error);
    }
  }, []);

  const add = useCallback(async (item: Omit<CaptureQueueItem, 'id' | 'status' | 'idempotencyKey'>) => {
    const newItem = await addToQueue(item);
    await refresh();
    return newItem;
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await removeFromQueue(id);
    await refresh();
  }, [refresh]);

  const retry = useCallback(async (id: string) => {
    await updateItemStatus(id, 'queued');
    await refresh();
    await syncPendingItems();
    await refresh();
  }, [refresh]);

  const sync = useCallback(async () => {
    setIsSyncing(true);
    try {
      const result = await syncPendingItems();
      await refresh();
      return result;
    } finally {
      setIsSyncing(false);
    }
  }, [refresh]);

  const clearSynced = useCallback(async () => {
    await clearSyncedItems();
    await refresh();
  }, [refresh]);

  useEffect(() => {
    setIsLoading(true);
    refresh().finally(() => setIsLoading(false));

    // Refresh on visibility change
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Refresh on online/offline
    const handleOnline = () => refresh();
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOnline);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOnline);
    };
  }, [refresh]);

  return {
    items,
    stats,
    isLoading,
    isSyncing,
    isOnline: isOnline(),
    pendingCount: stats.queued + stats.failed,
    add,
    remove,
    retry,
    sync,
    clearSynced,
    refresh,
  };
}

// ============================================
// EXPORT
// ============================================

export const offlineQueue = {
  add: addToQueue,
  getAll: getQueue,
  getByStatus: getQueueByStatus,
  getPending: getPendingItems,
  updateStatus: updateItemStatus,
  remove: removeFromQueue,
  clearSynced: clearSyncedItems,
  getStats: getQueueStats,
  sync: syncPendingItems,
  startBackgroundSync,
  stopBackgroundSync,
  registerSyncHandler,
};

export default offlineQueue;
