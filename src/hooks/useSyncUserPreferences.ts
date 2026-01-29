import { useEffect } from 'react';
import { useUser } from '../contexts/UserContext';
import { useI18n } from '../contexts/I18nContext';
import { useCurrency } from '../contexts/CurrencyContext';

/**
 * Hook to sync user preferences (language, currency) with global contexts
 * Call this in dashboards after user is logged in
 */
export function useSyncUserPreferences() {
  const { currentUser } = useUser();
  const { setLanguage } = useI18n();
  const { setCurrency } = useCurrency();

  useEffect(() => {
    if (currentUser?.profile) {
      // Sync language preference
      if (currentUser.profile.preferredLanguage) {
        setLanguage(currentUser.profile.preferredLanguage);
      }

      // Sync currency preference
      if (currentUser.profile.preferredCurrency) {
        setCurrency(currentUser.profile.preferredCurrency);
      }
    }
  }, [currentUser, setLanguage, setCurrency]);
}
