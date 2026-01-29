import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type CurrencyCode = 'PLN' | 'EUR' | 'USD';

type CurrencyContextValue = {
  currency: CurrencyCode;
  currencySymbol: string; // Add currency symbol getter
  setCurrency: (currency: CurrencyCode) => void;
  formatCurrency: (amount: number) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined);

type CurrencyProviderProps = {
  children: ReactNode;
};

export function CurrencyProvider({ children }: CurrencyProviderProps) {
  const [currency, setCurrencyState] = useState<CurrencyCode>('PLN');

  // Load saved currency preference on mount
  useEffect(() => {
    const savedCurrency = localStorage.getItem('hitro_currency') as CurrencyCode | null;
    if (savedCurrency && ['PLN', 'EUR', 'USD'].includes(savedCurrency)) {
      setCurrencyState(savedCurrency);
    }
  }, []);

  const setCurrency = (curr: CurrencyCode) => {
    setCurrencyState(curr);
    localStorage.setItem('hitro_currency', curr);
  };
  
  // Get currency symbol
  const currencySymbol = currency === 'PLN' ? 'zł' : currency === 'EUR' ? '€' : '$';

  const formatCurrency = (amount: number): string => {
    // Use Intl.NumberFormat for proper currency formatting
    // Note: At this stage, we're not doing FX conversion
    // All amounts are treated as abstract units, currency affects only display format
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        currencyDisplay: 'symbol',
        maximumFractionDigits: 0,
        minimumFractionDigits: 0,
      }).format(Math.round(amount));
    } catch (error) {
      console.error('Error formatting currency:', error);
      return `${currency} ${Math.round(amount)}`;
    }
  };

  return (
    <CurrencyContext.Provider value={{ currency, currencySymbol, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within CurrencyProvider');
  }
  return context;
}