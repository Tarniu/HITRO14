import { Globe, DollarSign } from 'lucide-react';
import { useI18n } from '../contexts/I18nContext';
import { useCurrency, CurrencyCode } from '../contexts/CurrencyContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

export function LanguageCurrencySelector() {
  const { language, setLanguage, t } = useI18n();
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="flex items-center gap-4">
      {/* Language Selector */}
      <div className="flex items-center gap-2">
        <Globe className="w-4 h-4 text-gray-600" />
        <Select value={language} onValueChange={(value) => setLanguage(value as 'pl' | 'en')}>
          <SelectTrigger className="w-[140px] h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="pl">🇵🇱 Polski</SelectItem>
            <SelectItem value="en">🇬🇧 English</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Currency Selector */}
      <div className="flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-gray-600" />
        <Select value={currency} onValueChange={(value) => setCurrency(value as CurrencyCode)}>
          <SelectTrigger className="w-[90px] sm:w-[120px] h-9 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="PLN">PLN (zł)</SelectItem>
            <SelectItem value="EUR">EUR (€)</SelectItem>
            <SelectItem value="USD">USD ($)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
