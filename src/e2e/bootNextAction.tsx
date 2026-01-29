import React from 'react';
import { createRoot } from 'react-dom/client';
import NextActionE2EPage from './components/e2e/NextActionE2EPage';
import { UserProvider } from './contexts/UserContext';
import { I18nProvider } from './contexts/I18nContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { OrderProvider } from './contexts/OrderContext';
import { OrderCommunicationProvider } from './contexts/OrderCommunicationContext';
import { ChatProvider } from './contexts/ChatContext';
import { ReviewPackProvider } from './contexts/ReviewPackContext';

// Mount E2E page with providers
export function mountNextActionE2E() {
  const rootEl = document.getElementById('root');
  if (!rootEl) {
    console.error('E2E mount point not found');
    return;
  }
  createRoot(rootEl).render(
    <UserProvider>
      <I18nProvider>
        <CurrencyProvider>
          <OrderProvider>
            <OrderCommunicationProvider>
              <ChatProvider>
                <ReviewPackProvider>
                  <NextActionE2EPage />
                </ReviewPackProvider>
              </ChatProvider>
            </OrderCommunicationProvider>
          </OrderProvider>
        </CurrencyProvider>
      </I18nProvider>
    </UserProvider>
  );
}

// Auto-mount when imported in browser
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      mountNextActionE2E();
    }, 0);
  });
}

export default mountNextActionE2E;
