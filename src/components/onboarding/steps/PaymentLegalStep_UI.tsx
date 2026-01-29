/**
 * HITRO v1.0.0 "Concierge" — Payment & Legal Step UI Components
 * Payout setup, legal consents, soft-gate banners
 */

import { useState } from 'react';
import { DollarSign, Building2, User, CreditCard, CheckCircle2, AlertCircle, Info, ExternalLink, FileText, Shield, Scale } from 'lucide-react';
import { SettlementType, PayoutMethod, formatIBAN, formatNIP, LEGAL_DOCUMENTS } from '../../../utils/payoutHelpers';

// ============================================
// SETTLEMENT TYPE SELECTOR (Segmented Control)
// ============================================

interface SettlementTypeSelectorProps {
  value: SettlementType | undefined;
  language: 'pl' | 'en';
  onChange: (type: SettlementType) => void;
}

export function SettlementTypeSelector({ value, language, onChange }: SettlementTypeSelectorProps) {
  const options: Array<{ id: SettlementType; labelPL: string; labelEN: string; icon: any; description: string }> = [
    {
      id: 'b2b',
      labelPL: 'B2B (Faktura)',
      labelEN: 'B2B (Invoice)',
      icon: Building2,
      description: language === 'pl' ? 'Dla firm z NIP' : 'For companies with tax ID',
    },
    {
      id: 'uod',
      labelPL: 'UoD (Umowa o dzieło)',
      labelEN: 'Contract for Specific Work',
      icon: User,
      description: language === 'pl' ? 'Dla osób fizycznych' : 'For individuals',
    },
  ];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        {language === 'pl' ? 'Typ rozliczenia' : 'Settlement type'}
        <span className="text-red-600 ml-1">*</span>
      </label>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {options.map((option) => {
          const IconComponent = option.icon;
          const isSelected = value === option.id;

          return (
            <button
              key={option.id}
              onClick={() => onChange(option.id)}
              className={`flex items-start gap-3 p-4 rounded-xl border-2 transition-all text-left ${
                isSelected
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <IconComponent className={`w-6 h-6 mt-0.5 flex-shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
              <div className="flex-1">
                <div className="font-semibold text-gray-900 mb-1">
                  {language === 'pl' ? option.labelPL : option.labelEN}
                </div>
                <p className="text-xs text-gray-600">{option.description}</p>
              </div>
              {isSelected && <CheckCircle2 className="w-5 h-5 text-blue-600 flex-shrink-0" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// DYNAMIC PAYOUT FORM - B2B
// ============================================

interface DynamicPayoutFormB2BProps {
  companyName: string;
  nip: string;
  companyAddress: string;
  invoiceEmail: string;
  vatStatus: 'vat_payer' | 'vat_exempt' | undefined;
  language: 'pl' | 'en';
  nipError?: string;
  onChange: (field: string, value: string) => void;
}

export function DynamicPayoutFormB2B({
  companyName,
  nip,
  companyAddress,
  invoiceEmail,
  vatStatus,
  language,
  nipError,
  onChange,
}: DynamicPayoutFormB2BProps) {
  return (
    <div className="space-y-4 mt-4 p-5 bg-blue-50 rounded-xl border-2 border-blue-200">
      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
        <Building2 className="w-5 h-5 text-blue-600" />
        {language === 'pl' ? 'Dane firmowe (B2B)' : 'Company details (B2B)'}
      </h4>

      {/* Company Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Nazwa firmy' : 'Company name'}
          <span className="text-red-600 ml-1">*</span>
        </label>
        <input
          type="text"
          value={companyName}
          onChange={(e) => onChange('companyName', e.target.value)}
          placeholder={language === 'pl' ? 'np. ACME Production Sp. z o.o.' : 'e.g., ACME Production Ltd.'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* NIP */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          NIP
          <span className="text-red-600 ml-1">*</span>
        </label>
        <input
          type="text"
          value={nip}
          onChange={(e) => onChange('nip', e.target.value)}
          placeholder="123-456-78-90"
          maxLength={13} // XXX-XXX-XX-XX
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
            nipError ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {nipError && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {nipError}
          </p>
        )}
      </div>

      {/* Company Address */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Adres firmy' : 'Company address'}
          <span className="text-red-600 ml-1">*</span>
        </label>
        <textarea
          value={companyAddress}
          onChange={(e) => onChange('companyAddress', e.target.value)}
          placeholder={language === 'pl' ? 'Ulica, nr, kod, miasto' : 'Street, number, postal code, city'}
          rows={2}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Invoice Email (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Email do faktur (opcjonalnie)' : 'Invoice email (optional)'}
        </label>
        <input
          type="email"
          value={invoiceEmail}
          onChange={(e) => onChange('invoiceEmail', e.target.value)}
          placeholder="invoice@company.com"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* VAT Status (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Status VAT (opcjonalnie)' : 'VAT status (optional)'}
        </label>
        <select
          value={vatStatus || ''}
          onChange={(e) => onChange('vatStatus', e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">{language === 'pl' ? 'Wybierz...' : 'Select...'}</option>
          <option value="vat_payer">{language === 'pl' ? 'Płatnik VAT' : 'VAT payer'}</option>
          <option value="vat_exempt">{language === 'pl' ? 'Zwolniony z VAT' : 'VAT exempt'}</option>
        </select>
      </div>
    </div>
  );
}

// ============================================
// DYNAMIC PAYOUT FORM - UoD
// ============================================

interface DynamicPayoutFormUoDProps {
  fullLegalName: string;
  pesel: string;
  personalAddress: string;
  language: 'pl' | 'en';
  peselError?: string;
  onChange: (field: string, value: string) => void;
}

export function DynamicPayoutFormUoD({
  fullLegalName,
  pesel,
  personalAddress,
  language,
  peselError,
  onChange,
}: DynamicPayoutFormUoDProps) {
  return (
    <div className="space-y-4 mt-4 p-5 bg-purple-50 rounded-xl border-2 border-purple-200">
      <h4 className="font-semibold text-gray-900 flex items-center gap-2">
        <User className="w-5 h-5 text-purple-600" />
        {language === 'pl' ? 'Dane osobowe (UoD)' : 'Personal details (Contract)'}
      </h4>

      {/* Full Legal Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Imię i nazwisko (pełne)' : 'Full legal name'}
          <span className="text-red-600 ml-1">*</span>
        </label>
        <input
          type="text"
          value={fullLegalName}
          onChange={(e) => onChange('fullLegalName', e.target.value)}
          placeholder={language === 'pl' ? 'Jan Kowalski' : 'John Doe'}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>

      {/* PESEL (Optional) */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
          PESEL {language === 'pl' ? '(opcjonalnie)' : '(optional)'}
          <div className="group relative inline-block">
            <Info className="w-4 h-4 text-gray-400 hover:text-blue-600 cursor-help" />
            <div className="invisible group-hover:visible absolute left-0 top-6 z-50 w-80 p-4 bg-white border-2 border-blue-200 rounded-lg shadow-xl text-sm font-normal">
              <h4 className="font-semibold text-blue-900 mb-2">
                {language === 'pl' ? '📋 Jak działa PESEL?' : '📋 How does PESEL work?'}
              </h4>
              <p className="text-gray-700 mb-2">
                {language === 'pl' 
                  ? 'PESEL to 11-cyfrowy numer zawierający datę urodzenia i cyfrę kontrolną.'
                  : 'PESEL is an 11-digit number containing birth date and checksum digit.'}
              </p>
              <div className="text-xs text-gray-600 space-y-1 mb-2">
                <p>• {language === 'pl' ? 'Cyfry 1-2: rok urodzenia (YY)' : 'Digits 1-2: birth year (YY)'}</p>
                <p>• {language === 'pl' ? 'Cyfry 3-4: miesiąc (kodowany)' : 'Digits 3-4: month (encoded)'}</p>
                <p>• {language === 'pl' ? 'Cyfry 5-6: dzień' : 'Digits 5-6: day'}</p>
                <p>• {language === 'pl' ? 'Cyfry 7-10: numer seryjny' : 'Digits 7-10: serial number'}</p>
                <p>• {language === 'pl' ? 'Cyfra 11: suma kontrolna' : 'Digit 11: checksum'}</p>
              </div>
              <p className="text-xs text-gray-500 italic">
                {language === 'pl' 
                  ? 'System automatycznie weryfikuje poprawność numeru.'
                  : 'System automatically verifies number validity.'}
              </p>
            </div>
          </div>
        </label>
        <input
          type="text"
          value={pesel}
          onChange={(e) => onChange('pesel', e.target.value)}
          placeholder="12345678901"
          maxLength={11}
          className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent ${
            peselError ? 'border-red-500' : 'border-gray-300'
          }`}
        />
        {peselError && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {peselError}
          </p>
        )}
        <p className="mt-1 text-xs text-gray-500">
          {language === 'pl' 
            ? 'Opcjonalne - ułatwia weryfikację tożsamości'
            : 'Optional - helps with identity verification'}
        </p>
      </div>

      {/* Personal Address */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          {language === 'pl' ? 'Adres zamieszkania' : 'Personal address'}
          <span className="text-red-600 ml-1">*</span>
        </label>
        <textarea
          value={personalAddress}
          onChange={(e) => onChange('personalAddress', e.target.value)}
          placeholder={language === 'pl' ? 'Ulica, nr, kod, miasto' : 'Street, number, postal code, city'}
          rows={2}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        />
      </div>
    </div>
  );
}

// ============================================
// PAYOUT METHOD SELECTOR
// ============================================

interface PayoutMethodSelectorProps {
  value: PayoutMethod | undefined;
  language: 'pl' | 'en';
  onChange: (method: PayoutMethod) => void;
}

export function PayoutMethodSelector({ value, language, onChange }: PayoutMethodSelectorProps) {
  const options: Array<{ id: PayoutMethod; labelPL: string; labelEN: string; icon: any; available: boolean }> = [
    { id: 'bank_transfer', labelPL: 'Przelew bankowy', labelEN: 'Bank transfer', icon: CreditCard, available: true },
    { id: 'wise', labelPL: 'Wise', labelEN: 'Wise', icon: CreditCard, available: false },
    { id: 'paypal', labelPL: 'PayPal', labelEN: 'PayPal', icon: CreditCard, available: false },
    { id: 'stripe', labelPL: 'Stripe', labelEN: 'Stripe', icon: CreditCard, available: false },
  ];

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        {language === 'pl' ? 'Metoda wypłaty' : 'Payout method'}
        <span className="text-red-600 ml-1">*</span>
      </label>

      <div className="grid grid-cols-2 gap-3">
        {options.map((option) => {
          const IconComponent = option.icon;
          const isSelected = value === option.id;

          return (
            <button
              key={option.id}
              onClick={() => option.available && onChange(option.id)}
              disabled={!option.available}
              className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all ${
                isSelected
                  ? 'border-green-500 bg-green-50'
                  : option.available
                  ? 'border-gray-200 bg-white hover:border-gray-300'
                  : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
              }`}
            >
              <IconComponent className={`w-5 h-5 ${isSelected ? 'text-green-600' : 'text-gray-400'}`} />
              <div className="flex-1 text-left">
                <div className="font-medium text-gray-900 text-sm">
                  {language === 'pl' ? option.labelPL : option.labelEN}
                </div>
                {!option.available && (
                  <p className="text-xs text-gray-500">{language === 'pl' ? 'Wkrótce' : 'Coming soon'}</p>
                )}
              </div>
              {isSelected && <CheckCircle2 className="w-5 h-5 text-green-600" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// IBAN INPUT
// ============================================

interface IBANInputProps {
  value: string;
  language: 'pl' | 'en';
  error?: string;
  onChange: (value: string) => void;
}

export function IBANInput({ value, language, error, onChange }: IBANInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value.replace(/\s/g, '').toUpperCase();
    onChange(input);
  };

  const displayValue = value ? formatIBAN(value) : value;

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        IBAN
        <span className="text-red-600 ml-1">*</span>
      </label>
      <input
        type="text"
        value={displayValue}
        onChange={handleChange}
        placeholder="PL XX XXXX XXXX XXXX XXXX XXXX XXXX"
        maxLength={34} // Formatted length with spaces
        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
          <AlertCircle className="w-4 h-4" />
          {error}
        </p>
      )}
      <p className="mt-1 text-xs text-gray-500">
        💡 {language === 'pl' ? 'Obsługujemy tylko polskie IBAN (PL)' : 'We only support Polish IBANs (PL)'}
      </p>
    </div>
  );
}

// ============================================
// PAYOUT STATUS CARD
// ============================================

interface PayoutStatusCardProps {
  payoutReady: boolean;
  missingFields: string[];
  language: 'pl' | 'en';
  onComplete?: () => void;
}

export function PayoutStatusCard({ payoutReady, missingFields, language, onComplete }: PayoutStatusCardProps) {
  return (
    <div
      className={`p-5 rounded-xl border-2 ${
        payoutReady ? 'bg-green-50 border-green-300' : 'bg-yellow-50 border-yellow-300'
      }`}
    >
      <div className="flex items-start gap-3">
        {payoutReady ? (
          <CheckCircle2 className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
        ) : (
          <AlertCircle className="w-6 h-6 text-yellow-600 flex-shrink-0 mt-0.5" />
        )}
        <div className="flex-1">
          <h3 className={`font-bold mb-1 ${payoutReady ? 'text-green-900' : 'text-yellow-900'}`}>
            {payoutReady
              ? language === 'pl'
                ? '✅ Payout ready'
                : '✅ Payout ready'
              : language === 'pl'
              ? '⚠️ Payout not ready'
              : '⚠️ Payout not ready'}
          </h3>
          <p className={`text-sm ${payoutReady ? 'text-green-700' : 'text-yellow-700'}`}>
            {payoutReady
              ? language === 'pl'
                ? 'Możemy wypłacić środki na Twoje konto.'
                : 'We can pay out funds to your account.'
              : language === 'pl'
              ? 'Uzupełnij poniższe dane, aby odbierać wypłaty.'
              : 'Complete the fields below to receive payouts.'}
          </p>

          {!payoutReady && missingFields.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-yellow-900 mb-2">
                {language === 'pl' ? 'Brakuje:' : 'Missing:'}
              </p>
              <ul className="space-y-1">
                {missingFields.map((field, index) => (
                  <li key={index} className="text-xs text-yellow-800 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-600" />
                    {field}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// LEGAL SUMMARY ITEM
// ============================================

interface LegalSummaryItemProps {
  id: string;
  title: string;
  summary: string[];
  url: string;
  agreed: boolean;
  required: boolean;
  language: 'pl' | 'en';
  onToggle: () => void;
  onViewFull: () => void;
}

export function LegalSummaryItem({
  id,
  title,
  summary,
  url,
  agreed,
  required,
  language,
  onToggle,
  onViewFull,
}: LegalSummaryItemProps) {
  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    onToggle();
  };

  return (
    <div className={`p-4 rounded-lg border-2 transition-all ${agreed ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'}`}>
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={agreed}
          onChange={handleToggle}
          className="w-5 h-5 text-green-600 rounded focus:ring-2 focus:ring-green-500 mt-0.5 flex-shrink-0"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <h4 className="font-semibold text-gray-900">{title}</h4>
            {required && (
              <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded-full">
                {language === 'pl' ? 'WYMAGANE' : 'REQUIRED'}
              </span>
            )}
          </div>
          <ul className="space-y-1 mb-3">
            {summary.map((item, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <button
            onClick={onViewFull}
            type="button"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
          >
            {language === 'pl' ? 'Zobacz pełny dokument' : 'View full document'}
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// LICENSING ACKNOWLEDGEMENT
// ============================================

interface LicensingAcknowledgementProps {
  acknowledged: boolean;
  language: 'pl' | 'en';
  onToggle: () => void;
  onViewFull: () => void;
}

export function LicensingAcknowledgement({
  acknowledged,
  language,
  onToggle,
  onViewFull,
}: LicensingAcknowledgementProps) {
  const doc = LEGAL_DOCUMENTS.licensing;
  const summary = language === 'pl' ? doc.summaryPL : doc.summaryEN;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggle();
  };

  return (
    <div className={`p-5 rounded-xl border-2 transition-all ${acknowledged ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-gray-50'}`}>
      <div className="flex items-start gap-3">
        <Scale className={`w-6 h-6 mt-0.5 flex-shrink-0 ${acknowledged ? 'text-blue-600' : 'text-gray-400'}`} />
        <div className="flex-1">
          <h4 className="font-bold text-gray-900 mb-2">
            {language === 'pl' ? doc.titlePL : doc.titleEN}
          </h4>
          <ul className="space-y-2 mb-3">
            {summary.map((item, index) => (
              <li key={index} className="text-sm text-gray-700 flex items-start gap-2">
                <span className="text-blue-600 mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="p-3 bg-white rounded-lg border border-blue-200 mb-3">
            <p className="text-xs text-gray-600">
              💡 {language === 'pl'
                ? 'Szczegóły licencji mogą się różnić per projekt.'
                : 'License details may vary per project.'}
            </p>
          </div>

          <button
            onClick={onViewFull}
            type="button"
            className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1 mb-3"
          >
            {language === 'pl' ? 'Zobacz pełny dokument' : 'View full document'}
            <ExternalLink className="w-4 h-4" />
          </button>

          <button
            onClick={handleClick}
            type="button"
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg border-2 transition-all ${
              acknowledged ? 'border-blue-400 bg-white' : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => e.stopPropagation()}
              readOnly
              className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500 pointer-events-none"
            />
            <span className="text-sm font-medium text-gray-900">
              {language === 'pl' ? 'Rozumiem i akceptuję' : 'I understand and acknowledge'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================
// SOFT GATE BANNER
// ============================================

interface SoftGateBannerProps {
  language: 'pl' | 'en';
}

export function SoftGateBanner({ language }: SoftGateBannerProps) {
  return (
    <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
      <div className="flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
        <div>
          <h4 className="font-semibold text-blue-900 mb-1">
            {language === 'pl' ? 'Możesz uzupełnić później' : 'You can complete this later'}
          </h4>
          <p className="text-sm text-blue-800">
            {language === 'pl'
              ? 'Możesz dokończyć onboarding i wrócić do tego kroku z profilu. Bez tych danych nie wypłacimy środków.'
              : 'You can complete onboarding and return to this step from your profile. Without this data, we cannot pay out funds.'}
          </p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// LEGAL DRAWER / VIEW FULL (Modal)
// ============================================

interface LegalDrawerProps {
  open: boolean;
  title: string;
  content: string;
  language: 'pl' | 'en';
  onClose: () => void;
}

export function LegalDrawer({ open, title, content, language, onClose }: LegalDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[80vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-600" />
            {title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <span className="text-2xl text-gray-600">×</span>
          </button>
        </div>

        <div className="p-6">
          <div className="prose prose-sm max-w-none">
            {content.split('\n\n').map((paragraph, index) => (
              <p key={index} className="text-gray-700 mb-4">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 p-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {language === 'pl' ? 'Zamknij' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}
