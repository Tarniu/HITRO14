/**
 * HITRO v1.0.0 "Concierge" — Equipment, Travel & On-site Readiness Step
 * Adaptive: on-site vs remote-only based on roles
 * PRO UPDATE: Integrated Inventory Management
 */

import { useState, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { AlertCircle, Info } from 'lucide-react';
import { OnboardingData } from '../TalentOnboardingWizard';
import { toast } from 'sonner';
import {
  determineGearMode,
  validateGearLogistics,
  calculateCostImpact,
  getGearLogisticsXP,
  getGearModeBadge,
  getRecommendedTravelRadius,
  GearMode,
} from '../../../utils/gearHelpers';
import { GearItem } from '../../../utils/gearConstants';
import {
  GearInventoryManager,
  GearRentalFromTalentCard,
  TravelRadiusSlider,
  TravelPreferencesCard,
  OnSiteReadinessChecklist,
  RemoteReadinessCard,
  CostImpactPreview,
} from './GearLogisticsStep_UI';

interface GearLogisticsStepProps {
  data: OnboardingData;
  onUpdate: (data: Partial<OnboardingData>) => void;
  onNext: () => void;
}

export function GearLogisticsStep({ data, onUpdate }: GearLogisticsStepProps) {
  const { language } = useI18n();

  // Determine adaptive mode based on roles
  const gearMode: GearMode = data.gearMode || determineGearMode(data.selectedRoles);

  // PRO Inventory State
  const [inventory, setInventory] = useState<GearItem[]>(data.inventory || []);

  // HITRO Gear Rental (on-site only)
  const [canRentThroughHITRO, setCanRentThroughHITRO] = useState(data.canRentThroughHITRO || false);
  const [rentalCategories, setRentalCategories] = useState<('camera' | 'audio' | 'light')[]>(
    data.rentalCategories || []
  );

  // Travel & Mobility
  const [travelRadiusKm, setTravelRadiusKm] = useState(
    data.travelRadiusKm !== undefined
      ? data.travelRadiusKm
      : getRecommendedTravelRadius(data.city)
  );
  const [hasDrivingLicense, setHasDrivingLicense] = useState(data.hasDrivingLicense || false);
  const [hasCarAccess, setHasCarAccess] = useState(data.hasCarAccess || false);
  const [travelPreferences, setTravelPreferences] = useState(
    data.travelPreferences || {
      okWithEarlyMornings: false,
      okWithNightReturns: false,
      okWithOvernights: false,
    }
  );

  // On-Site Readiness (on-site only)
  const [onSiteReadiness, setOnSiteReadiness] = useState(
    data.onSiteReadiness || {
      canWorkOnClientSite: false,
      canBringGearAndSetup: false,
      canFollowSafetyRules: false,
      canBePunctual: false,
      wardrobeRequirements: false,
    }
  );

  // Remote Readiness (remote-only)
  const [remoteReadiness, setRemoteReadiness] = useState(
    data.remoteReadiness || {
      hasFastInternet: false,
      hasBackupStorage: false,
      hasWorkingHours: false,
      deliverySpeedPreference: 'normal' as const,
      canTravelOccasionally: false,
    }
  );

  const [hasShownXPToast, setHasShownXPToast] = useState(false);

  // Check if talent has Talent/Actor role (for wardrobe requirements)
  const hasActorRole = data.selectedRoles?.some(
    (roleId) => roleId.toLowerCase() === 'actor' || roleId.toLowerCase() === 'talent'
  );

  // Inventory Handlers
  const handleInventoryAdd = (item: GearItem) => {
    setInventory(prev => [...prev, item]);
  };

  const handleInventoryUpdate = (id: string, updates: Partial<GearItem>) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const handleInventoryRemove = (id: string) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const handleInventoryBulkAdd = (items: GearItem[]) => {
    setInventory(prev => [...prev, ...items]);
  };

  // Update parent data whenever any field changes
  useEffect(() => {
    onUpdate({
      gearMode,
      inventory,
      canRentThroughHITRO,
      rentalCategories, // Kept for legacy compatibility if needed
      travelRadiusKm,
      cityBase: data.city,
      hasDrivingLicense,
      hasCarAccess,
      travelPreferences,
      onSiteReadiness,
      remoteReadiness,
    });
  }, [
    gearMode,
    inventory,
    canRentThroughHITRO,
    rentalCategories,
    travelRadiusKm,
    hasDrivingLicense,
    hasCarAccess,
    travelPreferences,
    onSiteReadiness,
    remoteReadiness,
  ]);

  // Gamification: Show XP toast when data is complete
  useEffect(() => {
    if (!hasShownXPToast) {
      const validation = validateGearLogistics({
        ...data,
        gearMode,
        inventory,
        equipment: data.equipment, // pass legacy if present for validation
        travelRadiusKm,
        onSiteReadiness,
        remoteReadiness,
      });

      if (validation.isValid && validation.canProceed) {
        const xp = getGearLogisticsXP({
          ...data,
          gearMode,
          inventory,
          equipment: data.equipment,
        });

        toast.success(
          `+${xp} XP — ${language === 'pl' ? 'Logistics set!' : 'Logistics set!'}`,
          {
            description:
              language === 'pl'
                ? 'Twoje ustawienia logistyczne pozwalają nam lepiej dopasować projekty.'
                : 'Your logistics settings allow us to better match projects.',
            icon: '✨',
            duration: 4000,
          }
        );
        setHasShownXPToast(true);
      }
    }
  }, [gearMode, inventory, travelRadiusKm, onSiteReadiness, remoteReadiness, hasShownXPToast, language]);

  // HITRO Gear Rental handlers
  const handleToggleRental = () => {
    setCanRentThroughHITRO(!canRentThroughHITRO);
    // Note: In new system, detailed settings are per-item in inventory
  };

  // Travel handlers
  const handleTravelRadiusChange = (radiusKm: number) => {
    setTravelRadiusKm(radiusKm);
  };

  const handleToggleDrivingLicense = () => {
    setHasDrivingLicense(!hasDrivingLicense);
  };

  const handleToggleCarAccess = () => {
    setHasCarAccess(!hasCarAccess);
  };

  const handleToggleTravelPreference = (
    key: 'okWithEarlyMornings' | 'okWithNightReturns' | 'okWithOvernights'
  ) => {
    setTravelPreferences((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // On-Site Readiness handlers
  const handleToggleOnSiteReadiness = (
    key: keyof typeof onSiteReadiness
  ) => {
    setOnSiteReadiness((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Remote Readiness handlers
  const handleToggleRemoteReadiness = (
    key: 'hasFastInternet' | 'hasBackupStorage' | 'hasWorkingHours' | 'canTravelOccasionally'
  ) => {
    setRemoteReadiness((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleRemoteDeliverySpeedChange = (speed: 'normal' | 'fast' | 'rush') => {
    setRemoteReadiness((prev) => ({ ...prev, deliverySpeedPreference: speed }));
  };

  // Validation
  const validation = validateGearLogistics({
    ...data,
    gearMode,
    inventory,
    equipment: data.equipment,
    travelRadiusKm,
    onSiteReadiness,
    remoteReadiness,
  });

  const costImpact = calculateCostImpact({
    ...data,
    travelRadiusKm,
    travelPreferences,
    canRentThroughHITRO,
    inventory,
  });

  const badge = getGearModeBadge(gearMode, language);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header with Badge */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-3">
          <h2 className="text-2xl font-bold text-gray-900">
            {language === 'pl' ? 'Sprzęt & Logistyka' : 'Gear & Logistics'}
          </h2>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${badge.color}`}>
            {badge.text}
          </span>
        </div>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Im lepiej ustawisz logistykę, tym mniej nieporozumień na etapie produkcji.'
            : 'The better you set up logistics, the fewer misunderstandings during production.'}
        </p>
      </div>

      {/* ON-SITE MODE */}
      {gearMode === 'on_site' && (
        <div className="space-y-6">
          
          {/* HITRO Gear Rental Info & Toggle */}
          <div>
             <GearRentalFromTalentCard
              enabled={canRentThroughHITRO}
              onToggle={handleToggleRental}
              language={language}
              payoutReady={false} // Would ideally check data.payoutStatus
            />
          </div>

          {/* Pro Inventory Manager */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? '📦 Twój sprzęt' : '📦 Your equipment'}
              </h3>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
            
            <GearInventoryManager 
              inventory={inventory}
              onAdd={handleInventoryAdd}
              onUpdate={handleInventoryUpdate}
              onRemove={handleInventoryRemove}
              onBulkAdd={handleInventoryBulkAdd}
              language={language}
            />
          </div>

          {/* Travel & Mobility */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? '🚗 Dojazdy i mobilność' : '🚗 Travel & mobility'}
              </h3>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <TravelRadiusSlider
                radiusKm={travelRadiusKm}
                cityBase={data.city || ''}
                language={language}
                onChange={handleTravelRadiusChange}
              />
              <TravelPreferencesCard
                hasDrivingLicense={hasDrivingLicense}
                hasCarAccess={hasCarAccess}
                preferences={travelPreferences}
                language={language}
                onToggleLicense={handleToggleDrivingLicense}
                onToggleCar={handleToggleCarAccess}
                onTogglePreference={handleToggleTravelPreference}
              />
            </div>
          </div>

          {/* On-Site Readiness */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <h3 className="text-lg font-bold text-gray-900">
                {language === 'pl' ? '✅ Gotowość na lokacje' : '✅ On-site readiness'}
              </h3>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
            <OnSiteReadinessChecklist
              readiness={onSiteReadiness}
              showWardrobeRequirements={hasActorRole || false}
              language={language}
              onToggle={handleToggleOnSiteReadiness}
            />
          </div>

          {/* Cost Impact Preview */}
          {costImpact.hasCosts && (
            <CostImpactPreview costs={costImpact.estimatedCosts} language={language} />
          )}
        </div>
      )}

      {/* REMOTE-ONLY MODE */}
      {gearMode === 'remote_only' && (
        <div className="space-y-6">
          <div className="bg-purple-50 border-2 border-purple-300 rounded-xl p-6">
            <div className="flex items-start gap-3 mb-4">
              <Info className="w-6 h-6 text-purple-600 mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gray-900 mb-2">
                  {language === 'pl' ? 'Remote-first setup' : 'Remote-first setup'}
                </h3>
                <p className="text-sm text-gray-700">
                  {language === 'pl'
                    ? 'Twoje role są w 100% zdalne. Nie potrzebujesz sprzętu produkcyjnego ani ustawień dojazdów - możesz przejść dalej lub opcjonalnie zaznaczyć preferencje poniżej.'
                    : 'Your roles are 100% remote. You don\'t need production equipment or travel setup - you can proceed or optionally set preferences below.'}
                </p>
              </div>
            </div>
          </div>

          {/* Remote Readiness */}
          <RemoteReadinessCard
            readiness={remoteReadiness}
            language={language}
            onToggle={handleToggleRemoteReadiness}
            onDeliverySpeedChange={handleRemoteDeliverySpeedChange}
          />

          {/* Optional Travel for Remote */}
          {remoteReadiness.canTravelOccasionally && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <h3 className="text-lg font-bold text-gray-900">
                  {language === 'pl' ? '🚗 Opcjonalne dojazdy' : '🚗 Optional travel'}
                </h3>
                <div className="flex-1 h-px bg-gray-300" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <TravelRadiusSlider
                  radiusKm={travelRadiusKm}
                  cityBase={data.city || ''}
                  language={language}
                  onChange={handleTravelRadiusChange}
                />
                <TravelPreferencesCard
                  hasDrivingLicense={hasDrivingLicense}
                  hasCarAccess={hasCarAccess}
                  preferences={travelPreferences}
                  language={language}
                  onToggleLicense={handleToggleDrivingLicense}
                  onToggleCar={handleToggleCarAccess}
                  onTogglePreference={handleToggleTravelPreference}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Validation Errors */}
      {validation.errors.length > 0 && (
        <div className="mt-6 bg-red-50 border-2 border-red-300 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-red-900 mb-2">
                {language === 'pl' ? 'Wymagane pola' : 'Required fields'}
              </h4>
              <ul className="space-y-1">
                {validation.errors.map((error, index) => (
                  <li key={index} className="text-sm text-red-800">
                    • {error}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Validation Warnings */}
      {validation.warnings.length > 0 && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-semibold text-blue-900 mb-2">
                {language === 'pl' ? 'Rekomendacje' : 'Recommendations'}
              </h4>
              <ul className="space-y-1">
                {validation.warnings.map((warning, index) => (
                  <li key={index} className="text-sm text-blue-800">
                    💡 {warning}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Help Text */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <p className="text-sm text-gray-600">
          💡 {language === 'pl'
            ? 'Możesz to zmienić później w profilu. Wynajem sprzętu jest opcjonalny — system pokaże koszty klientowi przed potwierdzeniem.'
            : 'You can change this later in your profile. Gear rental is optional — system will show costs to client before confirmation.'}
        </p>
      </div>
    </div>
  );
}
