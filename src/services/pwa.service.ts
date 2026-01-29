/**
 * PWA SERVICE WORKER REGISTRATION
 * 
 * Enables offline support for the Auto-Quote flow.
 * Caches critical assets and provides offline fallbacks.
 */

// ============================================================================
// TYPES
// ============================================================================

export interface SWRegistration {
  registration: ServiceWorkerRegistration | null;
  error: Error | null;
  isSupported: boolean;
  isRegistered: boolean;
  updateAvailable: boolean;
}

export interface OfflineData {
  key: string;
  data: unknown;
  timestamp: number;
  expiresAt?: number;
}

// ============================================================================
// CONSTANTS
// ============================================================================

const SW_URL = '/sw.js';
const OFFLINE_STORAGE_KEY = 'hitro-offline-data';

// ============================================================================
// SERVICE WORKER REGISTRATION
// ============================================================================

class PWAService {
  private registration: ServiceWorkerRegistration | null = null;
  private updateCallback: (() => void) | null = null;
  
  /**
   * Check if service workers are supported
   */
  isSupported(): boolean {
    return 'serviceWorker' in navigator;
  }
  
  /**
   * Register the service worker
   */
  async register(): Promise<SWRegistration> {
    if (!this.isSupported()) {
      return {
        registration: null,
        error: new Error('Service workers not supported'),
        isSupported: false,
        isRegistered: false,
        updateAvailable: false,
      };
    }
    
    try {
      const registration = await navigator.serviceWorker.register(SW_URL, {
        scope: '/',
      });
      
      this.registration = registration;
      
      // Check for updates
      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (newWorker) {
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version available
              this.updateCallback?.();
            }
          });
        }
      });
      
      console.log('Service Worker registered successfully');
      
      return {
        registration,
        error: null,
        isSupported: true,
        isRegistered: true,
        updateAvailable: false,
      };
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      
      return {
        registration: null,
        error: error as Error,
        isSupported: true,
        isRegistered: false,
        updateAvailable: false,
      };
    }
  }
  
  /**
   * Unregister service worker
   */
  async unregister(): Promise<boolean> {
    if (!this.registration) return false;
    
    try {
      const result = await this.registration.unregister();
      this.registration = null;
      return result;
    } catch (error) {
      console.error('Failed to unregister service worker:', error);
      return false;
    }
  }
  
  /**
   * Force update check
   */
  async checkForUpdates(): Promise<void> {
    if (this.registration) {
      await this.registration.update();
    }
  }
  
  /**
   * Skip waiting and activate new service worker
   */
  async skipWaiting(): Promise<void> {
    if (this.registration?.waiting) {
      this.registration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
  }
  
  /**
   * Set callback for when update is available
   */
  onUpdateAvailable(callback: () => void): void {
    this.updateCallback = callback;
  }
  
  /**
   * Get current registration
   */
  getRegistration(): ServiceWorkerRegistration | null {
    return this.registration;
  }
}

// ============================================================================
// OFFLINE DATA MANAGER
// ============================================================================

class OfflineDataManager {
  private storage: Storage;
  
  constructor() {
    this.storage = localStorage;
  }
  
  /**
   * Save data for offline use
   */
  save(key: string, data: unknown, ttlMs?: number): void {
    const offlineData: OfflineData = {
      key,
      data,
      timestamp: Date.now(),
      expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
    };
    
    try {
      const allData = this.getAllData();
      allData[key] = offlineData;
      this.storage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(allData));
    } catch (error) {
      console.error('Failed to save offline data:', error);
    }
  }
  
  /**
   * Get data from offline storage
   */
  get<T>(key: string): T | null {
    try {
      const allData = this.getAllData();
      const item = allData[key];
      
      if (!item) return null;
      
      // Check expiration
      if (item.expiresAt && Date.now() > item.expiresAt) {
        this.remove(key);
        return null;
      }
      
      return item.data as T;
    } catch (error) {
      console.error('Failed to get offline data:', error);
      return null;
    }
  }
  
  /**
   * Remove data from offline storage
   */
  remove(key: string): void {
    try {
      const allData = this.getAllData();
      delete allData[key];
      this.storage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(allData));
    } catch (error) {
      console.error('Failed to remove offline data:', error);
    }
  }
  
  /**
   * Clear all offline data
   */
  clear(): void {
    this.storage.removeItem(OFFLINE_STORAGE_KEY);
  }
  
  /**
   * Get all offline data
   */
  private getAllData(): Record<string, OfflineData> {
    try {
      const data = this.storage.getItem(OFFLINE_STORAGE_KEY);
      return data ? JSON.parse(data) : {};
    } catch {
      return {};
    }
  }
  
  /**
   * Clean up expired data
   */
  cleanExpired(): void {
    try {
      const allData = this.getAllData();
      const now = Date.now();
      
      for (const key of Object.keys(allData)) {
        const item = allData[key];
        if (item.expiresAt && now > item.expiresAt) {
          delete allData[key];
        }
      }
      
      this.storage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(allData));
    } catch (error) {
      console.error('Failed to clean expired data:', error);
    }
  }
}

// ============================================================================
// ONLINE/OFFLINE STATUS
// ============================================================================

class NetworkStatusManager {
  private listeners: Set<(online: boolean) => void> = new Set();
  private _isOnline: boolean = navigator.onLine;
  
  constructor() {
    window.addEventListener('online', () => this.handleStatusChange(true));
    window.addEventListener('offline', () => this.handleStatusChange(false));
  }
  
  get isOnline(): boolean {
    return this._isOnline;
  }
  
  private handleStatusChange(online: boolean): void {
    this._isOnline = online;
    this.listeners.forEach(listener => listener(online));
  }
  
  onStatusChange(callback: (online: boolean) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

// ============================================================================
// REACT HOOKS
// ============================================================================

import { useState, useEffect, useCallback } from 'react';

/**
 * Hook for PWA service worker status
 */
export function usePWA() {
  const [registration, setRegistration] = useState<SWRegistration>({
    registration: null,
    error: null,
    isSupported: pwaService.isSupported(),
    isRegistered: false,
    updateAvailable: false,
  });
  
  useEffect(() => {
    const register = async () => {
      const result = await pwaService.register();
      setRegistration(result);
    };
    
    register();
    
    pwaService.onUpdateAvailable(() => {
      setRegistration(prev => ({ ...prev, updateAvailable: true }));
    });
  }, []);
  
  const update = useCallback(async () => {
    await pwaService.skipWaiting();
    window.location.reload();
  }, []);
  
  const checkForUpdates = useCallback(async () => {
    await pwaService.checkForUpdates();
  }, []);
  
  return {
    ...registration,
    update,
    checkForUpdates,
  };
}

/**
 * Hook for online/offline status
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(networkStatusManager.isOnline);
  
  useEffect(() => {
    const unsubscribe = networkStatusManager.onStatusChange(setIsOnline);
    return unsubscribe;
  }, []);
  
  return isOnline;
}

/**
 * Hook for offline data storage
 */
export function useOfflineData<T>(key: string, defaultValue: T) {
  const [data, setData] = useState<T>(() => {
    const saved = offlineDataManager.get<T>(key);
    return saved !== null ? saved : defaultValue;
  });
  
  const save = useCallback((newData: T, ttlMs?: number) => {
    setData(newData);
    offlineDataManager.save(key, newData, ttlMs);
  }, [key]);
  
  const remove = useCallback(() => {
    setData(defaultValue);
    offlineDataManager.remove(key);
  }, [key, defaultValue]);
  
  return { data, save, remove };
}

/**
 * Hook for auto-syncing data when coming back online
 */
export function useOfflineSync<T>(
  key: string,
  syncFn: (data: T) => Promise<void>
) {
  const isOnline = useOnlineStatus();
  const { data, save, remove } = useOfflineData<T | null>(key, null);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<Error | null>(null);
  
  useEffect(() => {
    if (isOnline && data !== null && !syncing) {
      const sync = async () => {
        setSyncing(true);
        setSyncError(null);
        
        try {
          await syncFn(data);
          remove();
        } catch (error) {
          setSyncError(error as Error);
        } finally {
          setSyncing(false);
        }
      };
      
      sync();
    }
  }, [isOnline, data, syncFn, syncing, remove]);
  
  const saveForSync = useCallback((newData: T) => {
    save(newData, 24 * 60 * 60 * 1000); // 24 hour TTL
  }, [save]);
  
  return {
    pendingData: data,
    syncing,
    syncError,
    saveForSync,
    clearPending: remove,
  };
}

// ============================================================================
// INSTANCES
// ============================================================================

export const pwaService = new PWAService();
export const offlineDataManager = new OfflineDataManager();
export const networkStatusManager = new NetworkStatusManager();

// ============================================================================
// EXPORTS
// ============================================================================

export default {
  pwaService,
  offlineDataManager,
  networkStatusManager,
  usePWA,
  useOnlineStatus,
  useOfflineData,
  useOfflineSync,
};
