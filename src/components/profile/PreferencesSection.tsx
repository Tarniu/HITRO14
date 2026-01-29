import { Globe, DollarSign, Save } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency, CurrencyCode } from '../../contexts/CurrencyContext';
import { LanguageCode } from '../../translations/translations';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { toast } from 'sonner';

export function PreferencesSection() {
  const { currentUser, updateUserProfile } = useUser();
  const { language, setLanguage, t } = useI18n();
  const { currency, setCurrency } = useCurrency();

  const handleLanguageChange = (newLanguage: LanguageCode) => {
    setLanguage(newLanguage);
    updateUserProfile({ preferredLanguage: newLanguage });
    toast.success(t('msg.success'));
  };

  const handleCurrencyChange = (newCurrency: CurrencyCode) => {
    setCurrency(newCurrency);
    updateUserProfile({ preferredCurrency: newCurrency });
    toast.success(t('msg.success'));
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h3 className="text-lg text-gray-900 mb-4">{t('settings.languageAndCurrency')}</h3>
        <p className="text-sm text-gray-600 mb-6">
          {language === 'pl'
            ? 'Ustaw preferowany język i walutę wyświetlania. Zmiana będzie widoczna w całej aplikacji.'
            : 'Set your preferred language and currency. Changes will be visible throughout the application.'}
        </p>
      </div>

      {/* Language */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-100 rounded-lg">
            <Globe className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-700 mb-2">
              {t('label.language')}
            </label>
            <Select 
              value={language} 
              onValueChange={(value) => handleLanguageChange(value as LanguageCode)}
            >
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pl">🇵🇱 Polski</SelectItem>
                <SelectItem value="en">🇬🇧 English</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-2">
              {language === 'pl'
                ? 'Wszystkie teksty interfejsu zmienią się na wybrany język'
                : 'All interface texts will change to the selected language'}
            </p>
          </div>
        </div>
      </div>

      {/* Currency */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-green-100 rounded-lg">
            <DollarSign className="w-6 h-6 text-green-600" />
          </div>
          <div className="flex-1">
            <label className="block text-sm text-gray-700 mb-2">
              {t('label.currency')}
            </label>
            <Select 
              value={currency} 
              onValueChange={(value) => handleCurrencyChange(value as CurrencyCode)}
            >
              <SelectTrigger className="w-full max-w-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PLN">PLN (zł)</SelectItem>
                <SelectItem value="EUR">EUR (€)</SelectItem>
                <SelectItem value="USD">USD ($)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500 mt-2">
              {language === 'pl'
                ? 'Wszystkie ceny i kwoty będą wyświetlane w tej walucie'
                : 'All prices and amounts will be displayed in this currency'}
            </p>
          </div>
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-800">
          {language === 'pl'
            ? '💡 Te ustawienia są zapisywane w Twoim profilu i będą zachowane na wszystkich urządzeniach.'
            : '💡 These settings are saved in your profile and will be preserved across all devices.'}
        </p>
      </div>
    </div>
  );
}
