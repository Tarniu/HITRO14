import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { LanguageCode, translations } from '../translations/translations';
import { useUser } from './UserContext';

type I18nContextValue = {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
};

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

type I18nProviderProps = {
  children: ReactNode;
};

export function I18nProvider({ children }: I18nProviderProps) {
  const [language, setLanguageState] = useState<LanguageCode>('pl');
  const [isInitialized, setIsInitialized] = useState(false);

  // On mount: load from localStorage as fallback
  useEffect(() => {
    const savedLang = localStorage.getItem('hitro_language') as LanguageCode | null;
    if (savedLang && (savedLang === 'pl' || savedLang === 'en')) {
      setLanguageState(savedLang);
    }
    setIsInitialized(true);
  }, []);

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    localStorage.setItem('hitro_language', lang);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) {
      console.warn(`Translation missing for key: ${key}`);
      return key;
    }
    return entry[language] ?? entry.pl ?? key;
  };

  // Sync with user preferences once UserContext is available
  // This will be done via a separate hook in components that have access to user
  
  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
}