/**
 * HITRO v1.0.0 "Concierge" — Payment & Legal Step
 * Soft-gated: payout setup optional, legal consents required
 */

import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { OnboardingData } from '../TalentOnboardingWizard';
import { toast } from 'sonner';
import {
  SettlementType,
  PayoutMethod,
  validateNIP,
  validatePESEL,
  validateIBAN,
  isPayoutReady,
  getMissingPayoutFields,
  areLegalConsentsComplete,
  getPayoutSetupXP,
  LEGAL_DOCUMENTS,
} from '../../../utils/payoutHelpers';
import {
  SettlementTypeSelector,
  DynamicPayoutFormB2B,
  DynamicPayoutFormUoD,
  PayoutMethodSelector,
  IBANInput,
  PayoutStatusCard,
  LegalSummaryItem,
  LicensingAcknowledgement,
  SoftGateBanner,
  LegalDrawer,
} from './PaymentLegalStep_UI';

interface PaymentLegalStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
  highlightSection?: string | null;
}

export function PaymentLegalStep({ data, onUpdate, highlightSection }: PaymentLegalStepProps) {
  const { language } = useI18n();

  // Scroll and highlight effect
  useEffect(() => {
    if (highlightSection) {
      const element = document.getElementById(highlightSection);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('ring-4', 'ring-blue-400', 'ring-opacity-50', 'transition-all', 'duration-500');
        
        setTimeout(() => {
          element.classList.remove('ring-4', 'ring-blue-400', 'ring-opacity-50');
        }, 2000);
      }
    }
  }, [highlightSection]);

  // Payout Setup State
  const [payoutSetup, setPayoutSetup] = useState(
    data.payoutSetup || {
      settlementType: undefined,
      companyName: '',
      nip: '',
      companyAddress: '',
      invoiceEmail: '',
      vatStatus: undefined,
      fullLegalName: '',
      pesel: '',
      personalAddress: '',
      payoutMethod: undefined,
      iban: '',
      swiftBic: '',
      payoutReady: false,
    }
  );

  // Legal Consents State
  const [legalConsents, setLegalConsents] = useState(
    data.legalConsents || {
      talentTermsAgreed: false,
      privacyPolicyAgreed: false,
      payoutTermsAgreed: false,
      ndaAgreed: false,
      licensingAcknowledged: false,
      agreedAt: undefined,
    }
  );

  // UI State
  const [nipError, setNipError] = useState<string | undefined>();
  const [peselError, setPeselError] = useState<string | undefined>();
  const [ibanError, setIbanError] = useState<string | undefined>();
  const [hasShownXPToast, setHasShownXPToast] = useState(false);
  const [legalDrawerOpen, setLegalDrawerOpen] = useState(false);
  const [currentLegalDoc, setCurrentLegalDoc] = useState<string | null>(null);

  // Update parent data whenever payout or legal changes
  useEffect(() => {
    const payoutIsReady = isPayoutReady(payoutSetup);
    
    onUpdate({
      payoutSetup: {
        ...payoutSetup,
        payoutReady: payoutIsReady,
      },
      legalConsents,
    });
  }, [payoutSetup, legalConsents]);

  // Gamification: Show XP toast when payout is ready
  useEffect(() => {
    if (!hasShownXPToast && isPayoutReady(payoutSetup)) {
      const xp = getPayoutSetupXP(payoutSetup);
      if (xp > 0) {
        toast.success(
          `+${xp} XP — ${language === 'pl' ? 'Payout ready!' : 'Payout ready!'}`,
          {
            description:
              language === 'pl'
                ? 'Możesz teraz otrzymywać wypłaty za projekty.'
                : 'You can now receive payouts for projects.',
            icon: '💰',
            duration: 4000,
          }
        );
        setHasShownXPToast(true);
      }
    }
  }, [payoutSetup, hasShownXPToast, language]);

  // Handlers: Payout Setup
  const handleSettlementTypeChange = (type: SettlementType) => {
    setPayoutSetup((prev) => ({ ...prev, settlementType: type }));
  };

  const handlePayoutMethodChange = (method: PayoutMethod) => {
    setPayoutSetup((prev) => ({ ...prev, payoutMethod: method }));
  };

  const handlePayoutFieldChange = (field: string, value: string) => {
    setPayoutSetup((prev) => ({ ...prev, [field]: value }));

    // Inline validation
    if (field === 'nip') {
      const validation = validateNIP(value);
      setNipError(validation.isValid ? undefined : validation.error);
    }

    if (field === 'pesel') {
      if (value) {
        const validation = validatePESEL(value);
        setPeselError(validation.isValid ? undefined : validation.error);
      } else {
        setPeselError(undefined); // PESEL is optional
      }
    }

    if (field === 'iban') {
      const validation = validateIBAN(value);
      setIbanError(validation.isValid ? undefined : validation.error);
    }
  };

  // Handlers: Legal Consents
  const handleLegalConsentToggle = (key: keyof typeof legalConsents) => {
    setLegalConsents((prev) => {
      const newValue = !prev[key];
      const updatedConsents = { ...prev, [key]: newValue };

      // Update agreedAt timestamp when all required consents are checked
      if (
        updatedConsents.talentTermsAgreed &&
        updatedConsents.privacyPolicyAgreed &&
        updatedConsents.payoutTermsAgreed &&
        updatedConsents.licensingAcknowledged &&
        !prev.agreedAt
      ) {
        updatedConsents.agreedAt = new Date().toISOString();
      }

      return updatedConsents;
    });
  };

  const handleViewLegalDoc = (docId: string) => {
    setCurrentLegalDoc(docId);
    setLegalDrawerOpen(true);
  };

  const handleCloseLegalDrawer = () => {
    setLegalDrawerOpen(false);
    setCurrentLegalDoc(null);
  };

  // Get current legal document content
  const getCurrentLegalDocContent = () => {
    if (!currentLegalDoc) return { title: '', content: '' };

    const doc = LEGAL_DOCUMENTS[currentLegalDoc as keyof typeof LEGAL_DOCUMENTS];
    if (!doc) return { title: '', content: '' };

    return {
      title: language === 'pl' ? doc.titlePL : doc.titleEN,
      content: `[Full legal document content for ${doc.titlePL}]\n\nLorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.\n\nUt enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.\n\nDuis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.\n\nExcepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.`,
    };
  };

  const payoutIsReady = isPayoutReady(payoutSetup);
  const missingPayoutFields = getMissingPayoutFields(payoutSetup, language);
  const legalConsentsComplete = areLegalConsentsComplete(legalConsents);

  const legalDocContent = getCurrentLegalDocContent();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-3">
          {language === 'pl' ? 'Płatności i Zgody Prawne' : 'Payment & Legal'}
        </h2>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Minimum danych do wypłat i kluczowe zgody. Krótko, jasno, bez korpo prawniczego bełkotu.'
            : 'Minimum data for payouts and key consents. Short, clear, no corporate legal jargon.'}
        </p>
      </div>

      {/* Soft Gate Banner */}
      <div className="mb-6">
        <SoftGateBanner language={language} />
      </div>

      <div className="space-y-6">
        {/* CARD 1: Payout Setup */}
        <div id="payout-form" className="bg-white border-2 border-gray-300 rounded-xl p-6 transition-all duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-green-600 font-bold">1</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? 'Ustaw wypłaty (minimum)' : 'Set up payouts (minimum)'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'pl'
                  ? 'Możesz dodać później, ale bez tego nie wypłacimy środków.'
                  : 'You can add this later, but without it we cannot pay out funds.'}
              </p>
            </div>
          </div>

          {/* Settlement Type Selector */}
          <div className="mb-6">
            <SettlementTypeSelector
              value={payoutSetup.settlementType}
              language={language}
              onChange={handleSettlementTypeChange}
            />
          </div>

          {/* Dynamic Form: B2B */}
          {payoutSetup.settlementType === 'b2b' && (
            <DynamicPayoutFormB2B
              companyName={payoutSetup.companyName || ''}
              nip={payoutSetup.nip || ''}
              companyAddress={payoutSetup.companyAddress || ''}
              invoiceEmail={payoutSetup.invoiceEmail || ''}
              vatStatus={payoutSetup.vatStatus}
              language={language}
              nipError={nipError}
              onChange={handlePayoutFieldChange}
            />
          )}

          {/* Dynamic Form: UoD */}
          {payoutSetup.settlementType === 'uod' && (
            <DynamicPayoutFormUoD
              fullLegalName={payoutSetup.fullLegalName || ''}
              pesel={payoutSetup.pesel || ''}
              personalAddress={payoutSetup.personalAddress || ''}
              language={language}
              peselError={peselError}
              onChange={handlePayoutFieldChange}
            />
          )}

          {/* Dynamic Form: Other */}
          {payoutSetup.settlementType === 'other' && (
            <div className="mt-4 p-5 bg-gray-50 rounded-xl border-2 border-gray-200">
              <p className="text-sm text-gray-700">
                ℹ️ {language === 'pl'
                  ? 'Admin potwierdzi szczegóły po Twoim onboardingu.'
                  : 'Admin will confirm details after your onboarding.'}
              </p>
            </div>
          )}

          {/* Payout Method Selector */}
          {payoutSetup.settlementType && (
            <div className="mt-6">
              <PayoutMethodSelector
                value={payoutSetup.payoutMethod}
                language={language}
                onChange={handlePayoutMethodChange}
              />
            </div>
          )}

          {/* IBAN Input (for bank transfer) */}
          {payoutSetup.payoutMethod === 'bank_transfer' && (
            <div className="mt-6">
              <IBANInput
                value={payoutSetup.iban || ''}
                language={language}
                error={ibanError}
                onChange={(value) => handlePayoutFieldChange('iban', value)}
              />
            </div>
          )}

          {/* Payout Status Card */}
          <div className="mt-6">
            <PayoutStatusCard
              payoutReady={payoutIsReady}
              missingFields={missingPayoutFields}
              language={language}
            />
          </div>
        </div>

        {/* CARD 2: Legal Consents */}
        <div id="legal-section" className="bg-white border-2 border-gray-300 rounded-xl p-6 transition-all duration-300">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
              <span className="text-blue-600 font-bold">2</span>
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? 'Zgody i zasady (krótko i jasno)' : 'Consents & rules (short & clear)'}
              </h3>
              <p className="text-sm text-gray-600">
                {language === 'pl'
                  ? 'Pokazujemy krótkie podsumowanie. Pełny dokument masz w "Zobacz pełny dokument".'
                  : 'We show a short summary. Full document is in "View full document".'}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Talent Terms */}
            <LegalSummaryItem
              id="talentTerms"
              title={language === 'pl' ? LEGAL_DOCUMENTS.talentTerms.titlePL : LEGAL_DOCUMENTS.talentTerms.titleEN}
              summary={language === 'pl' ? LEGAL_DOCUMENTS.talentTerms.summaryPL : LEGAL_DOCUMENTS.talentTerms.summaryEN}
              url={LEGAL_DOCUMENTS.talentTerms.url}
              agreed={legalConsents.talentTermsAgreed || false}
              required={true}
              language={language}
              onToggle={() => handleLegalConsentToggle('talentTermsAgreed')}
              onViewFull={() => handleViewLegalDoc('talentTerms')}
            />

            {/* Privacy Policy */}
            <LegalSummaryItem
              id="privacyPolicy"
              title={language === 'pl' ? LEGAL_DOCUMENTS.privacyPolicy.titlePL : LEGAL_DOCUMENTS.privacyPolicy.titleEN}
              summary={language === 'pl' ? LEGAL_DOCUMENTS.privacyPolicy.summaryPL : LEGAL_DOCUMENTS.privacyPolicy.summaryEN}
              url={LEGAL_DOCUMENTS.privacyPolicy.url}
              agreed={legalConsents.privacyPolicyAgreed || false}
              required={true}
              language={language}
              onToggle={() => handleLegalConsentToggle('privacyPolicyAgreed')}
              onViewFull={() => handleViewLegalDoc('privacyPolicy')}
            />

            {/* Payout Terms */}
            <LegalSummaryItem
              id="payoutTerms"
              title={language === 'pl' ? LEGAL_DOCUMENTS.payoutTerms.titlePL : LEGAL_DOCUMENTS.payoutTerms.titleEN}
              summary={language === 'pl' ? LEGAL_DOCUMENTS.payoutTerms.summaryPL : LEGAL_DOCUMENTS.payoutTerms.summaryEN}
              url={LEGAL_DOCUMENTS.payoutTerms.url}
              agreed={legalConsents.payoutTermsAgreed || false}
              required={true}
              language={language}
              onToggle={() => handleLegalConsentToggle('payoutTermsAgreed')}
              onViewFull={() => handleViewLegalDoc('payoutTerms')}
            />

            {/* NDA (Optional) */}
            <LegalSummaryItem
              id="nda"
              title={language === 'pl' ? LEGAL_DOCUMENTS.nda.titlePL : LEGAL_DOCUMENTS.nda.titleEN}
              summary={language === 'pl' ? LEGAL_DOCUMENTS.nda.summaryPL : LEGAL_DOCUMENTS.nda.summaryEN}
              url={LEGAL_DOCUMENTS.nda.url}
              agreed={legalConsents.ndaAgreed || false}
              required={false}
              language={language}
              onToggle={() => handleLegalConsentToggle('ndaAgreed')}
              onViewFull={() => handleViewLegalDoc('nda')}
            />

            {/* Licensing Acknowledgement */}
            <LicensingAcknowledgement
              acknowledged={legalConsents.licensingAcknowledged || false}
              language={language}
              onToggle={() => handleLegalConsentToggle('licensingAcknowledged')}
              onViewFull={() => handleViewLegalDoc('licensing')}
            />
          </div>

          {/* Legal Consents Status */}
          {!legalConsentsComplete && (
            <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg">
              <p className="text-sm text-red-800 font-medium">
                ⚠️ {language === 'pl'
                  ? 'Zaznacz wszystkie wymagane zgody, aby ukończyć krok.'
                  : 'Check all required consents to complete this step.'}
              </p>
            </div>
          )}
        </div>

        {/* Policy Template Badge (informational) */}
        {data.workPolicyTemplate && (
          <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              {language === 'pl' ? 'Szablon polityki:' : 'Policy template:'}
            </p>
            <span className="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
              {data.workPolicyTemplate === 'employment' && (language === 'pl' ? 'Employment (Kodeks Pracy)' : 'Employment (Labor Code)')}
              {data.workPolicyTemplate === 'b2b' && 'B2B'}
              {data.workPolicyTemplate === 'custom' && 'Custom'}
            </span>
          </div>
        )}

        {/* Help Text */}
        <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-sm text-gray-600">
            💡 {language === 'pl'
              ? 'Możesz to zmienić później w profilu. Wypłaty zaczną działać dopiero po uzupełnieniu danych.'
              : 'You can change this later in your profile. Payouts will only work after completing the data.'}
          </p>
        </div>
      </div>

      {/* Legal Drawer (Modal) */}
      <LegalDrawer
        open={legalDrawerOpen}
        title={legalDocContent.title}
        content={legalDocContent.content}
        language={language}
        onClose={handleCloseLegalDrawer}
      />
    </div>
  );
}
