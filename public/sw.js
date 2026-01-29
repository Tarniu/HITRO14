/**
 * SERVICE WORKER
 * 
 * Handles caching and offline functionality for HITRO Auto-Quote.
 */

const CACHE_NAME = 'hitro-cache-v1';
const OFFLINE_URL = '/offline.html';

// Assets to pre-cache
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/offline.html',
  '/manifest.json',
];

// API endpoints to cache with network-first strategy
const API_CACHE_URLS = [
  '/api/estimation',
  '/api/auto-quote',
  '/api/quotes',
];

// Install event - pre-cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Pre-caching assets');
        return cache.addAll(PRECACHE_URLS);
      })
      .then(() => {
        // Force activation
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name))
        );
      })
      .then(() => {
        // Take control of all pages immediately
        return self.clients.claim();
      })
  );
});

// Fetch event - handle requests
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }
  
  // Skip cross-origin requests
  if (url.origin !== location.origin) {
    return;
  }
  
  // API requests - network first, cache fallback
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirst(request));
    return;
  }
  
  // Static assets - cache first, network fallback
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }
  
  // HTML pages - network first with offline fallback
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(networkFirstWithOffline(request));
    return;
  }
  
  // Default - network first
  event.respondWith(networkFirst(request));
});

// Message event - handle skip waiting
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// ============================================================================
// CACHING STRATEGIES
// ============================================================================

/**
 * Cache first, network fallback
 * Good for static assets that don't change often
 */
async function cacheFirst(request) {
  const cached = await caches.match(request);
  
  if (cached) {
    // Return cached, but update in background
    updateCache(request);
    return cached;
  }
  
  return fetchAndCache(request);
}

/**
 * Network first, cache fallback
 * Good for API requests and dynamic content
 */
async function networkFirst(request) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    
    if (cached) {
      return cached;
    }
    
    throw error;
  }
}

/**
 * Network first with offline page fallback
 * Good for HTML pages
 */
async function networkFirstWithOffline(request) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    
    return response;
  } catch (error) {
    const cached = await caches.match(request);
    
    if (cached) {
      return cached;
    }
    
    // Return offline page
    const offlinePage = await caches.match(OFFLINE_URL);
    if (offlinePage) {
      return offlinePage;
    }
    
    // Last resort - return error response
    return new Response('Offline', {
      status: 503,
      statusText: 'Service Unavailable',
    });
  }
}

// ============================================================================
// HELPERS
// ============================================================================

/**
 * Fetch and cache response
 */
async function fetchAndCache(request) {
  const response = await fetch(request);
  
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    cache.put(request, response.clone());
  }
  
  return response;
}

/**
 * Update cache in background
 */
async function updateCache(request) {
  try {
    const response = await fetch(request);
    
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response);
    }
  } catch (error) {
    // Silently fail - we have cached version
  }
}

/**
 * Check if URL is a static asset
 */
function isStaticAsset(pathname) {
  const staticExtensions = [
    '.js',
    '.css',
    '.png',
    '.jpg',
    '.jpeg',
    '.gif',
    '.svg',
    '.ico',
    '.woff',
    '.woff2',
    '.ttf',
    '.eot',
  ];
  
  return staticExtensions.some(ext => pathname.endsWith(ext));
}

// ============================================================================
// BACKGROUND SYNC (for offline form submissions)
// ============================================================================

self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-auto-quote') {
    event.waitUntil(syncAutoQuoteData());
  }
  
  if (event.tag === 'sync-constraints') {
    event.waitUntil(syncConstraintsData());
  }
});

async function syncAutoQuoteData() {
  // Get pending data from IndexedDB
  const pendingData = await getPendingData('auto-quote');
  
  for (const item of pendingData) {
    try {
      await fetch('/api/auto-quote/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data),
      });
      
      await removePendingData('auto-quote', item.id);
    } catch (error) {
      console.error('Failed to sync auto-quote data:', error);
    }
  }
}

async function syncConstraintsData() {
  const pendingData = await getPendingData('constraints');
  
  for (const item of pendingData) {
    try {
      await fetch('/api/constraints/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data),
      });
      
      await removePendingData('constraints', item.id);
    } catch (error) {
      console.error('Failed to sync constraints data:', error);
    }
  }
}

// Placeholder functions - would use IndexedDB in real implementation
async function getPendingData(type) {
  return [];
}

async function removePendingData(type, id) {
  // Remove from IndexedDB
}

// ============================================================================
// PUSH NOTIFICATIONS
// ============================================================================

self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  
  const options = {
    body: data.body,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/badge-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url,
    },
    actions: data.actions || [],
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const url = event.notification.data?.url || '/';
  
  event.waitUntil(
    clients.matchAll({ type: 'window' })
      .then((clientList) => {
        // Focus existing window if available
        for (const client of clientList) {
          if (client.url === url && 'focus' in client) {
            return client.focus();
          }
        }
        
        // Open new window
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});
