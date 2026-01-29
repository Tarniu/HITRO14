import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { 
  LicensingFeeType, 
  LicensingFeeTerritory, 
  LicensingFeeMedia 
} from '../../App';
import { useI18n } from '../../contexts/I18nContext';

type AddLicensingFeeModalProps = {
  onClose: () => void;
  onAdd: (data: {
    performerId: string;
    performerName: string;
    performerRole: string;
    type: LicensingFeeType;
    baseAmountNet: number;
    currency: 'PLN' | 'EUR' | 'USD';
    territory: LicensingFeeTerritory;
    territoryCustom?: string;
    duration: string;
    durationMonths?: number;
    media: LicensingFeeMedia[];
    notes: string;
    isAdCampaign: boolean;
    adCampaignDetails?: string;
  }) => void;
  availablePerformers: Array<{
    id: string;
    name: string;
    role: string;
  }>;
};

export const AddLicensingFeeModal = ({ 
  onClose, 
  onAdd, 
  availablePerformers 
}: AddLicensingFeeModalProps) => {
  const { t, locale } = useI18n();

  const [formData, setFormData] = useState({
    performerId: '',
    performerName: '',
    performerRole: '',
    type: 'PERFORMANCE' as LicensingFeeType,
    baseAmountNet: 0,
    currency: 'PLN' as 'PLN' | 'EUR' | 'USD',
    territory: 'PL' as LicensingFeeTerritory,
    territoryCustom: '',
    duration: '12 months',
    durationMonths: 12,
    media: ['TV', 'ONLINE'] as LicensingFeeMedia[],
    notes: '',
    isAdCampaign: false,
    adCampaignDetails: '',
  });

  const handlePerformerChange = (performerId: string) => {
    const performer = availablePerformers.find(p => p.id === performerId);
    if (performer) {
      setFormData(prev => ({
        ...prev,
        performerId: performer.id,
        performerName: performer.name,
        performerRole: performer.role,
      }));
    }
  };

  const handleMediaToggle = (media: LicensingFeeMedia) => {
    setFormData(prev => ({
      ...prev,
      media: prev.media.includes(media)
        ? prev.media.filter(m => m !== media)
        : [...prev.media, media],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.performerId || !formData.baseAmountNet || formData.media.length === 0) {
      alert(locale === 'pl' 
        ? 'Wypełnij wszystkie wymagane pola' 
        : 'Fill all required fields'
      );
      return;
    }

    onAdd(formData);
  };

  const typeOptions: Array<{ value: LicensingFeeType; label: { pl: string; en: string } }> = [
    { value: 'PERFORMANCE', label: { pl: 'Artystyczne wykonanie (§ 7.2.1)', en: 'Performance (§ 7.2.1)' } },
    { value: 'IMAGE', label: { pl: 'Wizerunek / Podobizna (§ 7.2.2)', en: 'Image rights (§ 7.2.2)' } },
    { value: 'VOICE', label: { pl: 'Głos (§ 7.2.2)', en: 'Voice rights (§ 7.2.2)' } },
    { value: 'LICENSE_CORE', label: { pl: 'Licencja podstawowa (§ 7.2.3)', en: 'Core license (§ 7.2.3)' } },
    { value: 'LICENSE_EXTENSION', label: { pl: 'Rozszerzenie licencji (§ 7.2.4)', en: 'License extension (§ 7.2.4)' } },
    { value: 'AD_CAMPAIGN_USE', label: { pl: 'Kampania reklamowa (§ 7.2.5)', en: 'Ad campaign (§ 7.2.5)' } },
    { value: 'OTHER_RELATED_RIGHT', label: { pl: 'Inne prawa pokrewne', en: 'Other rights' } },
  ];

  const territoryOptions: Array<{ value: LicensingFeeTerritory; label: { pl: string; en: string } }> = [
    { value: 'PL', label: { pl: 'Polska', en: 'Poland' } },
    { value: 'EU', label: { pl: 'Unia Europejska', en: 'European Union' } },
    { value: 'WORLD', label: { pl: 'Świat', en: 'Worldwide' } },
    { value: 'CUSTOM', label: { pl: 'Niestandardowe', en: 'Custom' } },
  ];

  const mediaOptions: Array<{ value: LicensingFeeMedia; label: string }> = [
    { value: 'TV', label: 'TV' },
    { value: 'ONLINE', label: 'Online' },
    { value: 'SOCIAL', label: 'Social Media' },
    { value: 'DOOH', label: 'DOOH' },
    { value: 'CINEMA', label: locale === 'pl' ? 'Kino' : 'Cinema' },
    { value: 'PRINT', label: locale === 'pl' ? 'Druk' : 'Print' },
    { value: 'ALL', label: locale === 'pl' ? 'Wszystkie media' : 'All media' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {locale === 'pl' 
              ? '📄 Dodaj wynagrodzenie licencyjne' 
              : '📄 Add licensing fee'
            }
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Performer selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Wykonawca *' : 'Performer *'}
            </label>
            <select
              value={formData.performerId}
              onChange={(e) => handlePerformerChange(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="">
                {locale === 'pl' ? 'Wybierz wykonawcę...' : 'Select performer...'}
              </option>
              {availablePerformers.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} - {p.role}
                </option>
              ))}
            </select>
          </div>

          {/* License type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Typ licencji *' : 'License type *'}
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as LicensingFeeType }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {typeOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[locale]}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {locale === 'pl' ? 'Kwota netto *' : 'Net amount *'}
              </label>
              <input
                type="number"
                value={formData.baseAmountNet}
                onChange={(e) => setFormData(prev => ({ ...prev, baseAmountNet: parseFloat(e.target.value) || 0 }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                step="0.01"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {locale === 'pl' ? 'Waluta' : 'Currency'}
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData(prev => ({ ...prev, currency: e.target.value as 'PLN' | 'EUR' | 'USD' }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="PLN">PLN</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          {/* Territory */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Terytorium *' : 'Territory *'}
            </label>
            <select
              value={formData.territory}
              onChange={(e) => setFormData(prev => ({ ...prev, territory: e.target.value as LicensingFeeTerritory }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {territoryOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label[locale]}
                </option>
              ))}
            </select>
            
            {formData.territory === 'CUSTOM' && (
              <input
                type="text"
                value={formData.territoryCustom}
                onChange={(e) => setFormData(prev => ({ ...prev, territoryCustom: e.target.value }))}
                placeholder={locale === 'pl' ? 'Określ terytorium...' : 'Specify territory...'}
                className="w-full mt-2 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            )}
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Okres licencji *' : 'Duration *'}
            </label>
            <div className="grid grid-cols-2 gap-4">
              <select
                value={formData.duration}
                onChange={(e) => {
                  const val = e.target.value;
                  const months = val === 'perpetual' ? undefined : parseInt(val);
                  setFormData(prev => ({ 
                    ...prev, 
                    duration: val,
                    durationMonths: months 
                  }));
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="12 months">12 {locale === 'pl' ? 'miesięcy' : 'months'}</option>
                <option value="24 months">24 {locale === 'pl' ? 'miesięcy' : 'months'}</option>
                <option value="36 months">36 {locale === 'pl' ? 'miesięcy' : 'months'}</option>
                <option value="perpetual">{locale === 'pl' ? 'Bezterminowo' : 'Perpetual'}</option>
              </select>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                placeholder={locale === 'pl' ? 'lub wpisz własny...' : 'or enter custom...'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Media channels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Kanały eksploatacji *' : 'Media channels *'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {mediaOptions.map(opt => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2 px-3 py-2 border rounded-lg cursor-pointer transition-colors ${
                    formData.media.includes(opt.value)
                      ? 'bg-blue-50 border-blue-500 text-blue-900'
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={formData.media.includes(opt.value)}
                    onChange={() => handleMediaToggle(opt.value)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Ad campaign */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isAdCampaign}
                onChange={(e) => setFormData(prev => ({ ...prev, isAdCampaign: e.target.checked }))}
                className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
              />
              <span className="text-sm font-medium text-amber-900">
                {locale === 'pl' 
                  ? '📢 To jest kampania reklamowa (§ 7.2.5)' 
                  : '📢 This is an advertising campaign (§ 7.2.5)'
                }
              </span>
            </label>
            
            {formData.isAdCampaign && (
              <textarea
                value={formData.adCampaignDetails}
                onChange={(e) => setFormData(prev => ({ ...prev, adCampaignDetails: e.target.value }))}
                placeholder={locale === 'pl' ? 'Szczegóły kampanii...' : 'Campaign details...'}
                className="w-full mt-2 px-3 py-2 border border-amber-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                rows={2}
              />
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {locale === 'pl' ? 'Szczegóły licencji *' : 'License details *'}
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder={locale === 'pl' 
                ? 'Opisz dokładny zakres licencji, sposób wykorzystania, ograniczenia...' 
                : 'Describe exact license scope, usage, limitations...'
              }
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
              required
            />
          </div>

          {/* Legal notice */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-900">
              {locale === 'pl' 
                ? '⚖️ Zgodnie z § 7 umowy, klient ma 2 dni robocze na akceptację wynagrodzenia licencyjnego. Brak decyzji skutkuje automatyczną akceptacją.'
                : '⚖️ Per § 7 of the contract, client has 2 business days to accept the licensing fee. No decision results in automatic acceptance.'
              }
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {locale === 'pl' ? 'Anuluj' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              {locale === 'pl' ? 'Dodaj licencję' : 'Add license'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
