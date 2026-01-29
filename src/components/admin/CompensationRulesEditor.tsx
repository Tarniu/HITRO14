/**
 * COMPENSATION RULES EDITOR
 * 
 * Admin panel for configuring:
 * - PM base fee ranges per capacity unit
 * - PM success fee percentages
 * - Talent base rates per role
 * - Talent success fee percentages
 * - Rush multipliers
 */

import { useState } from 'react';
import { 
  Settings, 
  Save, 
  RotateCcw, 
  TrendingUp, 
  Users, 
  Zap,
  Award,
  DollarSign,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { 
  PMCompensationRules, 
  DEFAULT_PM_COMPENSATION_RULES 
} from '../../services/compensationCalculatorService';
import {
  TalentCompensationRules,
  DEFAULT_TALENT_COMPENSATION_RULES
} from '../../services/talentCompensationService';
import { TalentRole } from '../../types/core';

type CompensationRulesEditorProps = {
  language: 'pl' | 'en';
  onSave?: (pmRules: PMCompensationRules, talentRules: TalentCompensationRules) => void;
};

export function CompensationRulesEditor({ language, onSave }: CompensationRulesEditorProps) {
  const [activeTab, setActiveTab] = useState<'pm' | 'talent'>('pm');
  const [pmRules, setPmRules] = useState<PMCompensationRules>(DEFAULT_PM_COMPENSATION_RULES);
  const [talentRules, setTalentRules] = useState<TalentCompensationRules>(DEFAULT_TALENT_COMPENSATION_RULES);
  const [hasChanges, setHasChanges] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');

  const handleSave = () => {
    setSaveStatus('saving');
    
    // Simulate save (in production, this would be an API call)
    setTimeout(() => {
      if (onSave) {
        onSave(pmRules, talentRules);
      }
      setSaveStatus('success');
      setHasChanges(false);
      
      setTimeout(() => {
        setSaveStatus('idle');
      }, 2000);
    }, 500);
  };

  const handleReset = () => {
    if (confirm(language === 'pl' 
      ? 'Czy na pewno chcesz przywrócić domyślne wartości?' 
      : 'Are you sure you want to reset to default values?')) {
      setPmRules(DEFAULT_PM_COMPENSATION_RULES);
      setTalentRules(DEFAULT_TALENT_COMPENSATION_RULES);
      setHasChanges(true);
    }
  };

  const updatePmBaseFee = (units: number, field: 'min' | 'typical' | 'max', value: number) => {
    const key = `${units}_UNITS` as keyof typeof pmRules.baseFeeRanges;
    setPmRules(prev => ({
      ...prev,
      baseFeeRanges: {
        ...prev.baseFeeRanges,
        [key]: {
          ...prev.baseFeeRanges[key],
          [field]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const updatePmSuccessFee = (type: keyof typeof pmRules.successFeePercentages, field: 'min' | 'max', value: number) => {
    setPmRules(prev => ({
      ...prev,
      successFeePercentages: {
        ...prev.successFeePercentages,
        [type]: {
          ...prev.successFeePercentages[type],
          [field]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const updatePmRushMultiplier = (level: keyof typeof pmRules.rushMultipliers, value: number) => {
    setPmRules(prev => ({
      ...prev,
      rushMultipliers: {
        ...prev.rushMultipliers,
        [level]: value
      }
    }));
    setHasChanges(true);
  };

  const updateTalentRate = (role: TalentRole, rateType: 'hourlyTypical' | 'dailyTypical' | 'projectTypical', value: number) => {
    setTalentRules(prev => ({
      ...prev,
      baseRates: {
        ...prev.baseRates,
        [role]: {
          ...prev.baseRates[role],
          [rateType]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const updateTalentSuccessFee = (type: keyof typeof talentRules.successFeePercentages, field: 'min' | 'max', value: number) => {
    setTalentRules(prev => ({
      ...prev,
      successFeePercentages: {
        ...prev.successFeePercentages,
        [type]: {
          ...prev.successFeePercentages[type],
          [field]: value
        }
      }
    }));
    setHasChanges(true);
  };

  const updateTalentRushMultiplier = (level: keyof typeof talentRules.rushMultipliers, value: number) => {
    setTalentRules(prev => ({
      ...prev,
      rushMultipliers: {
        ...prev.rushMultipliers,
        [level]: value
      }
    }));
    setHasChanges(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Settings className="w-8 h-8 text-blue-600" />
            {language === 'pl' ? 'Konfiguracja Kompensacji' : 'Compensation Configuration'}
          </h1>
          <p className="text-gray-600 mt-1">
            {language === 'pl' 
              ? 'Zarządzaj stawkami bazowymi, success fees i rush multipliers'
              : 'Manage base rates, success fees, and rush multipliers'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Reset button */}
          <button
            onClick={handleReset}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="text-sm">{language === 'pl' ? 'Reset' : 'Reset'}</span>
          </button>

          {/* Save button */}
          <button
            onClick={handleSave}
            disabled={!hasChanges || saveStatus === 'saving'}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
              hasChanges 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
          >
            {saveStatus === 'saving' && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {saveStatus === 'success' && <CheckCircle className="w-4 h-4" />}
            {saveStatus === 'idle' && <Save className="w-4 h-4" />}
            {saveStatus === 'error' && <AlertCircle className="w-4 h-4" />}
            <span className="text-sm">
              {saveStatus === 'saving' && (language === 'pl' ? 'Zapisywanie...' : 'Saving...')}
              {saveStatus === 'success' && (language === 'pl' ? 'Zapisano!' : 'Saved!')}
              {saveStatus === 'idle' && (language === 'pl' ? 'Zapisz zmiany' : 'Save changes')}
              {saveStatus === 'error' && (language === 'pl' ? 'Błąd' : 'Error')}
            </span>
          </button>
        </div>
      </div>

      {/* Change indicator */}
      {hasChanges && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2 text-yellow-800">
          <AlertCircle className="w-5 h-5" />
          <span className="text-sm">
            {language === 'pl' 
              ? 'Masz niezapisane zmiany. Kliknij "Zapisz zmiany" aby je zachować.'
              : 'You have unsaved changes. Click "Save changes" to keep them.'}
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <div className="flex gap-6">
          <button
            onClick={() => setActiveTab('pm')}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'pm'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span className="font-medium">PM {language === 'pl' ? 'Kompensacja' : 'Compensation'}</span>
          </button>
          <button
            onClick={() => setActiveTab('talent')}
            className={`pb-3 px-2 border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'talent'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="font-medium">Talent {language === 'pl' ? 'Kompensacja' : 'Compensation'}</span>
          </button>
        </div>
      </div>

      {/* PM Configuration */}
      {activeTab === 'pm' && (
        <div className="space-y-6">
          {/* PM Base Fee Ranges */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                {language === 'pl' ? 'Stawki bazowe PM (per capacity unit)' : 'PM Base Fee Ranges (per capacity unit)'}
              </h2>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Units</th>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Complexity</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Min (PLN)</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Typical (PLN)</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Max (PLN)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {[1, 2, 3, 4, 5].map(units => {
                      const key = `${units}_UNITS` as keyof typeof pmRules.baseFeeRanges;
                      const range = pmRules.baseFeeRanges[key];
                      const complexities = ['Small/Package', 'Standard', 'Complex', 'High', 'Enterprise'];
                      
                      return (
                        <tr key={units} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-semibold">
                              {units}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">{complexities[units - 1]}</td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={range.min}
                              onChange={(e) => updatePmBaseFee(units, 'min', parseFloat(e.target.value))}
                              className="w-24 px-3 py-1 border border-gray-300 rounded text-right text-sm"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={range.typical}
                              onChange={(e) => updatePmBaseFee(units, 'typical', parseFloat(e.target.value))}
                              className="w-24 px-3 py-1 border border-gray-300 rounded text-right text-sm font-semibold"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={range.max}
                              onChange={(e) => updatePmBaseFee(units, 'max', parseFloat(e.target.value))}
                              className="w-24 px-3 py-1 border border-gray-300 rounded text-right text-sm"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* PM Success Fee Percentages */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-green-600" />
                {language === 'pl' ? 'PM Success Fees (% of base)' : 'PM Success Fees (% of base)'}
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Object.keys(pmRules.successFeePercentages) as Array<keyof typeof pmRules.successFeePercentages>).map(type => {
                  const fee = pmRules.successFeePercentages[type];
                  const labels = {
                    onTimeDelivery: 'On-Time Delivery',
                    slaCommunication: 'SLA Communication',
                    qualityLowChaos: 'Quality / Low Chaos',
                    clientSatisfaction: 'Client Satisfaction'
                  };
                  
                  return (
                    <div key={type} className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-sm font-medium text-gray-900 mb-3">{labels[type]}</div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <label className="text-xs text-gray-600 mb-1 block">Min %</label>
                          <input
                            type="number"
                            value={fee.min}
                            onChange={(e) => updatePmSuccessFee(type, 'min', parseFloat(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded"
                            min="0"
                            max="100"
                            step="1"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs text-gray-600 mb-1 block">Max %</label>
                          <input
                            type="number"
                            value={fee.max}
                            onChange={(e) => updatePmSuccessFee(type, 'max', parseFloat(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded font-semibold"
                            min="0"
                            max="100"
                            step="1"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* PM Rush Multipliers */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-600" />
                {language === 'pl' ? 'PM Rush Multipliers' : 'PM Rush Multipliers'}
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {(Object.keys(pmRules.rushMultipliers) as Array<keyof typeof pmRules.rushMultipliers>).map(level => {
                  const multiplier = pmRules.rushMultipliers[level];
                  const labels = {
                    ultraRush: '≤ 1 day (Ultra Rush)',
                    highRush: '≤ 3 days (High Rush)',
                    rush: '≤ 7 days (Rush)',
                    standard: '> 7 days (Standard)'
                  };
                  
                  return (
                    <div key={level} className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-xs text-gray-600 mb-2">{labels[level]}</div>
                      <input
                        type="number"
                        value={multiplier}
                        onChange={(e) => updatePmRushMultiplier(level, parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded font-semibold text-lg"
                        min="1"
                        max="3"
                        step="0.1"
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        {multiplier}x
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Talent Configuration */}
      {activeTab === 'talent' && (
        <div className="space-y-6">
          {/* Talent Base Rates */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                {language === 'pl' ? 'Stawki bazowe Talent (typical rates)' : 'Talent Base Rates (typical rates)'}
              </h2>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">Role</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Hourly (PLN/h)</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Daily (PLN/d)</th>
                      <th className="px-4 py-3 text-right text-sm font-medium text-gray-700">Project (PLN)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {(Object.keys(talentRules.baseRates) as TalentRole[]).map(role => {
                      const rates = talentRules.baseRates[role];
                      
                      return (
                        <tr key={role} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">{role.replace('_', ' ')}</div>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={rates.hourlyTypical}
                              onChange={(e) => updateTalentRate(role, 'hourlyTypical', parseFloat(e.target.value))}
                              className="w-28 px-3 py-1 border border-gray-300 rounded text-right text-sm"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={rates.dailyTypical}
                              onChange={(e) => updateTalentRate(role, 'dailyTypical', parseFloat(e.target.value))}
                              className="w-28 px-3 py-1 border border-gray-300 rounded text-right text-sm"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              value={rates.projectTypical || 0}
                              onChange={(e) => updateTalentRate(role, 'projectTypical', parseFloat(e.target.value))}
                              className="w-28 px-3 py-1 border border-gray-300 rounded text-right text-sm"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Talent Success Fee Percentages */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-green-50 to-emerald-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Award className="w-5 h-5 text-green-600" />
                {language === 'pl' ? 'Talent Success Fees (% of base)' : 'Talent Success Fees (% of base)'}
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(Object.keys(talentRules.successFeePercentages) as Array<keyof typeof talentRules.successFeePercentages>).map(type => {
                  const fee = talentRules.successFeePercentages[type];
                  const labels = {
                    firstPassApproval: 'First-Pass Approval',
                    lowRework: 'Low Rework',
                    onTimeDelivery: 'On-Time Delivery',
                    clientSatisfaction: 'Client Satisfaction'
                  };
                  
                  return (
                    <div key={type} className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-sm font-medium text-gray-900 mb-3">{labels[type]}</div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <label className="text-xs text-gray-600 mb-1 block">Min %</label>
                          <input
                            type="number"
                            value={fee.min}
                            onChange={(e) => updateTalentSuccessFee(type, 'min', parseFloat(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded"
                            min="0"
                            max="100"
                            step="1"
                          />
                        </div>
                        <div className="flex-1">
                          <label className="text-xs text-gray-600 mb-1 block">Max %</label>
                          <input
                            type="number"
                            value={fee.max}
                            onChange={(e) => updateTalentSuccessFee(type, 'max', parseFloat(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 rounded font-semibold"
                            min="0"
                            max="100"
                            step="1"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Talent Rush Multipliers */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-orange-50 to-yellow-50 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-orange-600" />
                {language === 'pl' ? 'Talent Rush Multipliers' : 'Talent Rush Multipliers'}
              </h2>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(Object.keys(talentRules.rushMultipliers) as Array<keyof typeof talentRules.rushMultipliers>).map(level => {
                  const multiplier = talentRules.rushMultipliers[level];
                  const labels = {
                    ultraRush: '≤ 1 day (Ultra Rush)',
                    highRush: '≤ 3 days (High Rush)',
                    rush: '≤ 7 days (Rush)'
                  };
                  
                  return (
                    <div key={level} className="p-4 border border-gray-200 rounded-lg">
                      <div className="text-xs text-gray-600 mb-2">{labels[level]}</div>
                      <input
                        type="number"
                        value={multiplier}
                        onChange={(e) => updateTalentRushMultiplier(level, parseFloat(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded font-semibold text-lg"
                        min="1"
                        max="2"
                        step="0.05"
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        {multiplier}x
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Info Footer */}
      <div className="p-6 bg-blue-50 border border-blue-200 rounded-xl">
        <h3 className="font-semibold text-blue-900 mb-2">
          ℹ️ {language === 'pl' ? 'Wskazówki konfiguracji' : 'Configuration Tips'}
        </h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>
            • {language === 'pl' 
              ? 'Typical values są używane jako domyślne w kalkulacjach'
              : 'Typical values are used as defaults in calculations'}
          </li>
          <li>
            • {language === 'pl'
              ? 'Success fee Max % są maksymalne możliwe bonusy - actual może być niższy based on performance'
              : 'Success fee Max % are maximum possible bonuses - actual may be lower based on performance'}
          </li>
          <li>
            • {language === 'pl'
              ? 'Rush multipliers dla talentów powinny być niższe niż PM (1.15-1.5x vs 1.2-1.6x)'
              : 'Rush multipliers for talents should be lower than PM (1.15-1.5x vs 1.2-1.6x)'}
          </li>
          <li>
            • {language === 'pl'
              ? 'Wszystkie stawki są w PLN - zmień currency w kodzie jeśli potrzebujesz innej waluty'
              : 'All rates are in PLN - change currency in code if you need a different currency'}
          </li>
        </ul>
      </div>
    </div>
  );
}
