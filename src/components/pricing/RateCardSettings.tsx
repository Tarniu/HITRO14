import { useState } from 'react';
import { Save, Edit2, Plus, Trash2, DollarSign, TrendingUp, Settings } from 'lucide-react';
import { RoleRateCard, PricingMultipliers, MarginSettings } from '../../types/pricing';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface RateCardSettingsProps {
  rateCards: RoleRateCard[];
  multipliers: PricingMultipliers;
  marginSettings: MarginSettings;
  onUpdateRateCard: (rateCard: RoleRateCard) => void;
  onUpdateMultipliers: (multipliers: PricingMultipliers) => void;
  onUpdateMargins: (margins: MarginSettings) => void;
}

export function RateCardSettings({
  rateCards,
  multipliers,
  marginSettings,
  onUpdateRateCard,
  onUpdateMultipliers,
  onUpdateMargins
}: RateCardSettingsProps) {
  const [activeTab, setActiveTab] = useState<'rates' | 'multipliers' | 'margins'>('rates');
  const [editingCard, setEditingCard] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl text-gray-900 mb-1">Rate Card & Pricing Settings</h2>
        <p className="text-sm text-gray-600">
          Configure base rates, multipliers, and margin structure
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('rates')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'rates'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <DollarSign className="w-4 h-4 inline mr-2" />
          Base Rates
        </button>
        <button
          onClick={() => setActiveTab('multipliers')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'multipliers'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <TrendingUp className="w-4 h-4 inline mr-2" />
          Multipliers
        </button>
        <button
          onClick={() => setActiveTab('margins')}
          className={`px-4 py-2 text-sm font-medium transition-colors ${
            activeTab === 'margins'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          <Settings className="w-4 h-4 inline mr-2" />
          Margins & Overhead
        </button>
      </div>

      {/* Base Rates Tab */}
      {activeTab === 'rates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900">Role-Based Hourly Rates</h3>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Add Role
            </Button>
          </div>

          <div className="space-y-3">
            {rateCards.map((card) => (
              <Card key={card.role} className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-900 mb-1">{card.role}</h4>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-blue-100 text-blue-800 text-xs">
                        {card.baseRatePerHour} {card.currency}/h
                      </Badge>
                      {card.mentorRate && (
                        <Badge className="bg-purple-100 text-purple-800 text-xs">
                          Mentor: {card.mentorRate} {card.currency}/h
                        </Badge>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingCard(editingCard === card.role ? null : card.role)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <Edit2 className="w-4 h-4 text-gray-600" />
                  </button>
                </div>

                {/* Level Multipliers */}
                <div className="grid grid-cols-5 gap-3">
                  {Object.entries(card.levelMultipliers).map(([level, mult]) => (
                    <div key={level} className="p-3 bg-gray-50 rounded-lg">
                      <p className="text-xs text-gray-600 mb-1">{level}</p>
                      <p className="text-sm font-medium text-gray-900">
                        {mult.toFixed(2)}x
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {Math.round(card.baseRatePerHour * mult)} {card.currency}/h
                      </p>
                    </div>
                  ))}
                </div>

                {/* Editing mode */}
                {editingCard === card.role && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-xs text-gray-700 mb-1">
                          Base Rate (PLN/h)
                        </label>
                        <input
                          type="number"
                          defaultValue={card.baseRatePerHour}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-700 mb-1">
                          Mentor Rate (PLN/h)
                        </label>
                        <input
                          type="number"
                          defaultValue={card.mentorRate}
                          placeholder={`Auto: ${card.baseRatePerHour * 1.5}`}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => {
                          onUpdateRateCard(card);
                          setEditingCard(null);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save Changes
                      </Button>
                      <Button
                        onClick={() => setEditingCard(null)}
                        variant="outline"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}

                {/* Last updated */}
                <p className="text-xs text-gray-500 mt-3">
                  Last updated: {new Date(card.lastUpdated).toLocaleDateString()}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Multipliers Tab */}
      {activeTab === 'multipliers' && (
        <div className="space-y-6">
          {/* Difficulty */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Difficulty Multipliers</h3>
            <div className="grid grid-cols-5 gap-4">
              {Object.entries(multipliers.difficulty).map(([level, mult]) => (
                <div key={level} className="space-y-2">
                  <label className="block text-xs text-gray-700">
                    {level} {level === 'D1' ? '(Simple)' : level === 'D5' ? '(Expert)' : ''}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={mult}
                    onChange={(e) => {
                      const updated = {
                        ...multipliers,
                        difficulty: {
                          ...multipliers.difficulty,
                          [level]: parseFloat(e.target.value)
                        }
                      };
                      onUpdateMultipliers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <p className="text-xs text-gray-600">
                    {mult > 1 ? `+${((mult - 1) * 100).toFixed(0)}%` : 
                     mult < 1 ? `${((mult - 1) * 100).toFixed(0)}%` : 
                     'Base'}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Urgency */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Urgency Multipliers</h3>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(multipliers.urgency).map(([level, mult]) => (
                <div key={level} className="space-y-2">
                  <label className="block text-xs text-gray-700">
                    {level.replace('_', ' ')}
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    value={mult}
                    onChange={(e) => {
                      const updated = {
                        ...multipliers,
                        urgency: {
                          ...multipliers.urgency,
                          [level]: parseFloat(e.target.value)
                        }
                      };
                      onUpdateMultipliers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <Badge className={`w-full justify-center ${
                    level === 'NORMAL' ? 'bg-green-100 text-green-800' :
                    level === 'RUSH' ? 'bg-orange-100 text-orange-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {mult > 1 ? `+${((mult - 1) * 100).toFixed(0)}%` : 'Base'}
                  </Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* Confidence/Risk */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Confidence/Risk Multipliers</h3>
            <div className="grid grid-cols-3 gap-4">
              {Object.entries(multipliers.confidence).map(([level, mult]) => (
                <div key={level} className="space-y-2">
                  <label className="block text-xs text-gray-700">
                    {level.replace('C', '')}% Confidence
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={mult}
                    onChange={(e) => {
                      const updated = {
                        ...multipliers,
                        confidence: {
                          ...multipliers.confidence,
                          [level]: parseFloat(e.target.value)
                        }
                      };
                      onUpdateMultipliers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <p className="text-xs text-gray-600">
                    {mult > 1 ? `+${((mult - 1) * 100).toFixed(0)}%` : 'Base'}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* Reliability */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">
              Reliability Adjustments
              <span className="text-xs text-gray-600 ml-2">(Motivational, not punitive)</span>
            </h3>
            <div className="grid grid-cols-4 gap-4">
              {Object.entries(multipliers.reliability).map(([tier, config]) => (
                <div key={tier} className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-xs font-medium text-gray-900 mb-2">
                    {tier.charAt(0).toUpperCase() + tier.slice(1)}
                  </p>
                  <p className="text-xs text-gray-600 mb-3">
                    Score: {config.min}-{config.max}
                  </p>
                  <input
                    type="number"
                    step="0.01"
                    value={config.multiplier}
                    onChange={(e) => {
                      const updated = {
                        ...multipliers,
                        reliability: {
                          ...multipliers.reliability,
                          [tier]: {
                            ...config,
                            multiplier: parseFloat(e.target.value)
                          }
                        }
                      };
                      onUpdateMultipliers(updated);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm mb-2"
                  />
                  <Badge className={`w-full justify-center ${
                    tier === 'excellent' ? 'bg-green-100 text-green-800' :
                    tier === 'good' ? 'bg-blue-100 text-blue-800' :
                    tier === 'fair' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-orange-100 text-orange-800'
                  }`}>
                    {config.multiplier > 1 ? `+${((config.multiplier - 1) * 100).toFixed(0)}%` :
                     config.multiplier < 1 ? `${((config.multiplier - 1) * 100).toFixed(0)}%` :
                     'Base'}
                  </Badge>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-600 mt-3">
              💡 Message to talent: "Your rate grows with reliability and quality performance"
            </p>
          </Card>
        </div>
      )}

      {/* Margins Tab */}
      {activeTab === 'margins' && (
        <div className="space-y-6">
          {/* HITRO Margin */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">HITRO Margin by Tier</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-sm text-gray-700">
                  Standard Tier
                  <span className="text-xs text-gray-600 ml-2">(Regular service)</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0.20"
                    max="0.50"
                    step="0.01"
                    value={marginSettings.margins.STANDARD}
                    onChange={(e) => {
                      onUpdateMargins({
                        ...marginSettings,
                        margins: {
                          ...marginSettings.margins,
                          STANDARD: parseFloat(e.target.value)
                        }
                      });
                    }}
                    className="flex-1"
                  />
                  <Badge className="bg-blue-100 text-blue-800 w-20 justify-center">
                    {(marginSettings.margins.STANDARD * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm text-gray-700">
                  Premium Tier
                  <span className="text-xs text-gray-600 ml-2">(SLA &lt;2h + concierge)</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="0.40"
                    max="0.70"
                    step="0.01"
                    value={marginSettings.margins.PREMIUM}
                    onChange={(e) => {
                      onUpdateMargins({
                        ...marginSettings,
                        margins: {
                          ...marginSettings.margins,
                          PREMIUM: parseFloat(e.target.value)
                        }
                      });
                    }}
                    className="flex-1"
                  />
                  <Badge className="bg-purple-100 text-purple-800 w-20 justify-center">
                    {(marginSettings.margins.PREMIUM * 100).toFixed(0)}%
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          {/* PM Overhead */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">PM/Coordination Overhead</h3>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-xs text-gray-700">
                  Percentage of talent costs
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    step="0.01"
                    value={(marginSettings.pmOverhead.percentage * 100).toFixed(0)}
                    onChange={(e) => {
                      onUpdateMargins({
                        ...marginSettings,
                        pmOverhead: {
                          ...marginSettings.pmOverhead,
                          percentage: parseFloat(e.target.value) / 100
                        }
                      });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <span className="text-sm text-gray-600">%</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs text-gray-700">
                  Minimum per project
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={marginSettings.pmOverhead.minimum}
                    onChange={(e) => {
                      onUpdateMargins({
                        ...marginSettings,
                        pmOverhead: {
                          ...marginSettings.pmOverhead,
                          minimum: parseFloat(e.target.value)
                        }
                      });
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                  <span className="text-sm text-gray-600">PLN</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Risk Buffer */}
          <Card className="p-6">
            <h3 className="text-sm font-medium text-gray-900 mb-4">
              Risk Buffer (Transparent Contingency)
            </h3>
            <div className="space-y-4">
              {Object.entries(marginSettings.riskBuffer).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-900 font-medium">
                      {key.replace(/_/g, ' ')}
                    </p>
                    <p className="text-xs text-gray-600">
                      {key === 'NORMAL' ? 'Standard projects' :
                       key === 'RUSH' ? 'Rush deadline' :
                       key === 'SUPER_RUSH' ? 'Urgent deadline' :
                       key === 'LOW_CONFIDENCE' ? '50% confidence tasks' :
                       '5+ roles in project'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      step="0.01"
                      value={(value * 100).toFixed(0)}
                      onChange={(e) => {
                        onUpdateMargins({
                          ...marginSettings,
                          riskBuffer: {
                            ...marginSettings.riskBuffer,
                            [key]: parseFloat(e.target.value) / 100
                          }
                        });
                      }}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    />
                    <span className="text-sm text-gray-600">%</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Save button */}
          <div className="flex justify-end">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              <Save className="w-4 h-4 mr-2" />
              Save All Settings
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
