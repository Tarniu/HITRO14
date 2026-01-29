/**
 * OUTCOME PLAN WIZARD
 * 
 * Formularz tworzenia/edycji Outcome Plan (2-3 kroki)
 */

import React, { useState } from 'react';
import {
  OutcomePlan,
  BusinessGoalType,
  KPIType,
  DistributionChannel,
  CTAType,
  TrackingItem
} from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import {
  BusinessGoalSelect,
  KPISelector,
  ChannelSelector,
  CTASelector,
  TrackingChecklist
} from './OutcomePlanComponents';
import { OutcomeStrengthMeter } from './OutcomeStrengthMeter';
import {
  assessPlanStrength,
  generateTrackingChecklist
} from '../../services/outcomePlanService';
import { ChevronRight, ChevronLeft, Sparkles } from 'lucide-react';

interface OutcomePlanWizardProps {
  existingPlan?: OutcomePlan;
  projectId: string;
  orderId: string;
  onSave: (plan: Partial<OutcomePlan>) => void;
  onCancel: () => void;
  onAIDraft?: () => void; // Callback do otwarcia AI Draft modal
}

export function OutcomePlanWizard({
  existingPlan,
  projectId,
  orderId,
  onSave,
  onCancel,
  onAIDraft
}: OutcomePlanWizardProps) {
  const { lang } = useI18n();

  // Form state
  const [step, setStep] = useState<'basic' | 'advanced'>('basic');
  const [formData, setFormData] = useState<Partial<OutcomePlan>>({
    businessGoal: existingPlan?.businessGoal,
    businessGoalCustom: existingPlan?.businessGoalCustom,
    businessGoalDescription: existingPlan?.businessGoalDescription,
    primaryKPI: existingPlan?.primaryKPI,
    secondaryKPIs: existingPlan?.secondaryKPIs || [],
    kpiNotes: existingPlan?.kpiNotes,
    channels: existingPlan?.channels || [],
    channelNotes: existingPlan?.channelNotes,
    primaryCTA: existingPlan?.primaryCTA,
    primaryCTACustom: existingPlan?.primaryCTACustom,
    ctaNotes: existingPlan?.ctaNotes,
    trackingItems: existingPlan?.trackingItems || [],
    // Advanced
    audience: existingPlan?.audience,
    targetGeo: existingPlan?.targetGeo,
    targetLanguage: existingPlan?.targetLanguage,
    offerAngle: existingPlan?.offerAngle,
    constraints: existingPlan?.constraints,
    distributionBudget: existingPlan?.distributionBudget
  });

  // Auto-generate tracking checklist when goal/channels change
  React.useEffect(() => {
    if (formData.businessGoal && formData.channels && formData.channels.length > 0) {
      // Only generate if trackingItems is empty
      if (!formData.trackingItems || formData.trackingItems.length === 0) {
        const items = generateTrackingChecklist(
          formData.businessGoal,
          formData.channels,
          lang
        );
        setFormData(prev => ({ ...prev, trackingItems: items }));
      }
    }
  }, [formData.businessGoal, formData.channels]);

  // Calculate plan strength
  const { strength, score, reasons, missingFields } = React.useMemo(() => {
    return assessPlanStrength(formData, lang);
  }, [formData, lang]);

  // Validation
  const canProceedToAdvanced = formData.businessGoal && formData.primaryKPI && 
    formData.channels && formData.channels.length > 0 && 
    formData.primaryCTA;

  const canSave = canProceedToAdvanced && 
    formData.trackingItems && formData.trackingItems.length > 0;

  // Handlers
  const handleBusinessGoalChange = (goal: BusinessGoalType) => {
    setFormData(prev => ({ ...prev, businessGoal: goal }));
  };

  const handlePrimaryKPIChange = (kpi: KPIType) => {
    setFormData(prev => ({ ...prev, primaryKPI: kpi }));
  };

  const handleSecondaryKPIToggle = (kpi: KPIType) => {
    setFormData(prev => {
      const secondaryKPIs = prev.secondaryKPIs || [];
      const newSecondary = secondaryKPIs.includes(kpi)
        ? secondaryKPIs.filter(k => k !== kpi)
        : [...secondaryKPIs, kpi];
      return { ...prev, secondaryKPIs: newSecondary };
    });
  };

  const handleChannelToggle = (channel: DistributionChannel) => {
    setFormData(prev => {
      const channels = prev.channels || [];
      const newChannels = channels.includes(channel)
        ? channels.filter(c => c !== channel)
        : [...channels, channel];
      return { ...prev, channels: newChannels };
    });
  };

  const handleCTAChange = (cta: CTAType) => {
    setFormData(prev => ({ ...prev, primaryCTA: cta }));
  };

  const handleTrackingToggle = (index: number) => {
    setFormData(prev => {
      const trackingItems = [...(prev.trackingItems || [])];
      trackingItems[index] = {
        ...trackingItems[index],
        completed: !trackingItems[index].completed,
        completedAt: !trackingItems[index].completed ? new Date().toISOString() : undefined
      };
      return { ...prev, trackingItems };
    });
  };

  const handleTrackingNotesChange = (index: number, notes: string) => {
    setFormData(prev => {
      const trackingItems = [...(prev.trackingItems || [])];
      trackingItems[index] = {
        ...trackingItems[index],
        notes
      };
      return { ...prev, trackingItems };
    });
  };

  const handleSave = () => {
    const planData: Partial<OutcomePlan> = {
      ...formData,
      projectId,
      orderId,
      strength,
      missingFields,
      strengthReasons: reasons,
      updatedAt: new Date().toISOString()
    };

    onSave(planData);
  };

  return (
    <div className="space-y-6">
      {/* AI Draft CTA */}
      {onAIDraft && !existingPlan && (
        <Card className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-5 h-5 text-purple-600" />
                <h4 className="font-medium text-purple-900">
                  {lang === 'pl' ? 'AI Draft (30-60 sec)' : 'AI Draft (30-60 sec)'}
                </h4>
              </div>
              <p className="text-sm text-purple-700">
                {lang === 'pl'
                  ? 'Podaj linki do strony/produktu — AI wygeneruje plan w 60 sekund.'
                  : 'Provide links to website/product — AI will generate plan in 60 seconds.'}
              </p>
            </div>
            <Button variant="outline" onClick={onAIDraft} className="border-purple-300 text-purple-700 hover:bg-purple-100">
              {lang === 'pl' ? 'Generuj AI Draft' : 'Generate AI Draft'}
            </Button>
          </div>
        </Card>
      )}

      {/* Progress / Strength */}
      <OutcomeStrengthMeter
        strength={strength}
        score={score}
        reasons={reasons}
        missingFields={missingFields}
      />

      {/* Tabs: Basic vs Advanced */}
      <Tabs value={step} onValueChange={(v) => setStep(v as 'basic' | 'advanced')}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="basic">
            {lang === 'pl' ? 'Podstawowe' : 'Basic'}
          </TabsTrigger>
          <TabsTrigger value="advanced" disabled={!canProceedToAdvanced}>
            {lang === 'pl' ? 'Zaawansowane' : 'Advanced'}
          </TabsTrigger>
        </TabsList>

        {/* BASIC TAB */}
        <TabsContent value="basic" className="space-y-6 mt-6">
          {/* 1. Business Goal */}
          <BusinessGoalSelect
            value={formData.businessGoal}
            onChange={handleBusinessGoalChange}
            customValue={formData.businessGoalCustom}
            onCustomChange={(v) => setFormData(prev => ({ ...prev, businessGoalCustom: v }))}
          />

          {/* Goal description */}
          <div className="space-y-2">
            <Label className="text-sm text-gray-600">
              {lang === 'pl' ? 'Opis celu (opcjonalnie)' : 'Goal description (optional)'}
            </Label>
            <Textarea
              value={formData.businessGoalDescription || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, businessGoalDescription: e.target.value }))}
              placeholder={lang === 'pl' 
                ? 'Krótko opisz czego oczekujesz od filmu...' 
                : 'Briefly describe what you expect from the video...'}
              rows={2}
              className="text-sm"
            />
          </div>

          {/* 2. KPIs */}
          <KPISelector
            primaryKPI={formData.primaryKPI}
            secondaryKPIs={formData.secondaryKPIs || []}
            onPrimaryChange={handlePrimaryKPIChange}
            onSecondaryToggle={handleSecondaryKPIToggle}
          />

          {/* 3. Channels */}
          <ChannelSelector
            channels={formData.channels || []}
            onToggle={handleChannelToggle}
          />

          {/* 4. Primary CTA */}
          <CTASelector
            value={formData.primaryCTA}
            onChange={handleCTAChange}
            customValue={formData.primaryCTACustom}
            onCustomChange={(v) => setFormData(prev => ({ ...prev, primaryCTACustom: v }))}
          />

          {/* 5. Tracking */}
          {formData.trackingItems && formData.trackingItems.length > 0 && (
            <TrackingChecklist
              items={formData.trackingItems}
              onToggle={handleTrackingToggle}
              onNotesChange={handleTrackingNotesChange}
            />
          )}

          {/* Next/Save buttons */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t">
            <Button variant="outline" onClick={onCancel}>
              {lang === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>

            <div className="flex items-center gap-2">
              {canProceedToAdvanced && (
                <Button variant="outline" onClick={() => setStep('advanced')}>
                  {lang === 'pl' ? 'Opcje zaawansowane' : 'Advanced options'}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              )}
              
              <Button onClick={handleSave} disabled={!canSave}>
                {lang === 'pl' ? 'Zapisz plan' : 'Save plan'}
              </Button>
            </div>
          </div>
        </TabsContent>

        {/* ADVANCED TAB */}
        <TabsContent value="advanced" className="space-y-6 mt-6">
          {/* Audience */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Audience / ICP' : 'Audience / ICP'}
            </Label>
            <Textarea
              value={formData.audience || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, audience: e.target.value }))}
              placeholder={lang === 'pl'
                ? 'Opisz docelową grupę odbiorców (persona, role, branża)...'
                : 'Describe target audience (persona, role, industry)...'}
              rows={3}
              className="text-sm"
            />
          </div>

          {/* Target Geo */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Geografia docelowa' : 'Target geography'}
            </Label>
            <Input
              value={formData.targetGeo || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, targetGeo: e.target.value }))}
              placeholder={lang === 'pl' ? 'np. Polska, Europa, USA...' : 'e.g. Poland, Europe, USA...'}
              className="text-sm"
            />
          </div>

          {/* Target Language */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Język docelowy' : 'Target language'}
            </Label>
            <Input
              value={formData.targetLanguage || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, targetLanguage: e.target.value }))}
              placeholder={lang === 'pl' ? 'np. Polski, Angielski...' : 'e.g. Polish, English...'}
              className="text-sm"
            />
          </div>

          {/* Offer Angle */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Offer angle' : 'Offer angle'}
            </Label>
            <Input
              value={formData.offerAngle || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, offerAngle: e.target.value }))}
              placeholder={lang === 'pl' 
                ? 'np. "Darmowe trial", "Audit", "Case study"...' 
                : 'e.g. "Free trial", "Audit", "Case study"...'}
              className="text-sm"
            />
          </div>

          {/* Constraints */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Ograniczenia / wymagania' : 'Constraints / requirements'}
            </Label>
            <Textarea
              value={formData.constraints || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, constraints: e.target.value }))}
              placeholder={lang === 'pl'
                ? 'Compliance, brand tone, wytyczne prawne...'
                : 'Compliance, brand tone, legal guidelines...'}
              rows={3}
              className="text-sm"
            />
          </div>

          {/* Distribution Budget */}
          <div className="space-y-2">
            <Label>
              {lang === 'pl' ? 'Budżet dystrybucji (opcjonalnie)' : 'Distribution budget (optional)'}
            </Label>
            <div className="grid grid-cols-3 gap-2">
              <Input
                type="number"
                value={formData.distributionBudget?.min || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  distributionBudget: {
                    ...prev.distributionBudget,
                    min: parseFloat(e.target.value) || 0,
                    max: prev.distributionBudget?.max || 0,
                    currency: prev.distributionBudget?.currency || 'PLN'
                  }
                }))}
                placeholder={lang === 'pl' ? 'Min' : 'Min'}
                className="text-sm"
              />
              <Input
                type="number"
                value={formData.distributionBudget?.max || ''}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  distributionBudget: {
                    ...prev.distributionBudget,
                    min: prev.distributionBudget?.min || 0,
                    max: parseFloat(e.target.value) || 0,
                    currency: prev.distributionBudget?.currency || 'PLN'
                  }
                }))}
                placeholder={lang === 'pl' ? 'Max' : 'Max'}
                className="text-sm"
              />
              <select
                value={formData.distributionBudget?.currency || 'PLN'}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  distributionBudget: {
                    ...prev.distributionBudget,
                    min: prev.distributionBudget?.min || 0,
                    max: prev.distributionBudget?.max || 0,
                    currency: e.target.value as 'PLN' | 'EUR' | 'USD'
                  }
                }))}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm"
              >
                <option value="PLN">PLN</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          {/* Back/Save buttons */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t">
            <Button variant="outline" onClick={() => setStep('basic')}>
              <ChevronLeft className="w-4 h-4 mr-1" />
              {lang === 'pl' ? 'Wstecz' : 'Back'}
            </Button>

            <Button onClick={handleSave} disabled={!canSave}>
              {lang === 'pl' ? 'Zapisz plan' : 'Save plan'}
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default OutcomePlanWizard;
