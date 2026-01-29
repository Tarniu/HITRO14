/**
 * Template Testing Sandbox
 * 
 * Interactive sandbox do testowania policy templates przed deployment:
 * - Simulate różne scenariusze (night, weekend, holiday)
 * - Real-time cost calculation
 * - Compare multiple templates
 * - Export test results
 */

import { useState } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import {
  FlaskConical,
  Play,
  RotateCw,
  Calendar,
  Clock,
  MapPin,
  DollarSign,
  TrendingUp,
  AlertCircle,
  Copy,
} from 'lucide-react';
import { PolicyTemplateBadge } from '../ui/PolicyTemplateBadge';
import { SurchargePolicy } from '../../types/surcharge-policy';
import { WorkPolicyTemplate } from '../../types/talent';

type TestScenario = {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  isWeekend: boolean;
  isHoliday: boolean;
  requiresTravel: boolean;
  talentBaseRate: number;
};

type TestResult = {
  scenarioId: string;
  scenarioName: string;
  templateType: WorkPolicyTemplate;
  templateName: string;
  baseCost: number;
  surcharges: {
    night: number;
    weekend: number;
    holiday: number;
    travel: number;
    total: number;
  };
  totalCost: number;
  surchargePercentage: number;
};

type TemplateTestingSandboxProps = {
  templates: Array<{
    id: string;
    name: string;
    type: WorkPolicyTemplate;
    policy: SurchargePolicy;
  }>;
};

export function TemplateTestingSandbox({ templates }: TemplateTestingSandboxProps) {
  const { language } = useI18n();

  // Predefined test scenarios
  const [scenarios] = useState<TestScenario[]>([
    {
      id: 'scenario-1',
      name: language === 'pl' ? 'Standardowy dzień roboczy' : 'Standard workday',
      date: '2026-01-15',
      startTime: '09:00',
      endTime: '17:00',
      isWeekend: false,
      isHoliday: false,
      requiresTravel: false,
      talentBaseRate: 100,
    },
    {
      id: 'scenario-2',
      name: language === 'pl' ? 'Nocna sesja' : 'Night shoot',
      date: '2026-01-16',
      startTime: '22:00',
      endTime: '06:00',
      isWeekend: false,
      isHoliday: false,
      requiresTravel: false,
      talentBaseRate: 100,
    },
    {
      id: 'scenario-3',
      name: language === 'pl' ? 'Weekend shoot' : 'Weekend shoot',
      date: '2026-01-18', // Saturday
      startTime: '10:00',
      endTime: '18:00',
      isWeekend: true,
      isHoliday: false,
      requiresTravel: false,
      talentBaseRate: 100,
    },
    {
      id: 'scenario-4',
      name: language === 'pl' ? 'Święto + noc' : 'Holiday + night',
      date: '2026-01-01', // New Year
      startTime: '20:00',
      endTime: '04:00',
      isWeekend: false,
      isHoliday: true,
      requiresTravel: false,
      talentBaseRate: 100,
    },
    {
      id: 'scenario-5',
      name: language === 'pl' ? 'Wyjazd poza miasto' : 'Out-of-town shoot',
      date: '2026-01-20',
      startTime: '08:00',
      endTime: '20:00',
      isWeekend: false,
      isHoliday: false,
      requiresTravel: true,
      talentBaseRate: 100,
    },
  ]);

  const [selectedTemplates, setSelectedTemplates] = useState<string[]>(
    templates.slice(0, 2).map(t => t.id)
  );
  const [selectedScenario, setSelectedScenario] = useState<string>(scenarios[0].id);
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const calculateHours = (startTime: string, endTime: string): number => {
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    
    let startMinutes = startH * 60 + startM;
    let endMinutes = endH * 60 + endM;
    
    if (endMinutes <= startMinutes) {
      endMinutes += 24 * 60; // Overnight
    }
    
    return (endMinutes - startMinutes) / 60;
  };

  const isNightHour = (hour: number): boolean => {
    return hour >= 22 || hour < 6;
  };

  const countNightHours = (startTime: string, endTime: string): number => {
    const [startH] = startTime.split(':').map(Number);
    const [endH] = endTime.split(':').map(Number);
    const totalHours = calculateHours(startTime, endTime);
    
    let nightHours = 0;
    for (let i = 0; i < totalHours; i++) {
      const hour = (startH + i) % 24;
      if (isNightHour(hour)) {
        nightHours++;
      }
    }
    
    return nightHours;
  };

  const runTest = () => {
    setIsRunning(true);
    
    const scenario = scenarios.find(s => s.id === selectedScenario)!;
    const selectedTemplateObjs = templates.filter(t => selectedTemplates.includes(t.id));
    
    const results: TestResult[] = selectedTemplateObjs.map(template => {
      const hours = calculateHours(scenario.startTime, scenario.endTime);
      const nightHours = countNightHours(scenario.startTime, scenario.endTime);
      const baseCost = scenario.talentBaseRate * hours;
      
      // Calculate surcharges based on template policy
      let nightSurcharge = 0;
      let weekendSurcharge = 0;
      let holidaySurcharge = 0;
      let travelSurcharge = 0;
      
      if (nightHours > 0) {
        nightSurcharge = (baseCost * (template.policy.nightRate.value / 100)) * (nightHours / hours);
      }
      
      if (scenario.isWeekend) {
        weekendSurcharge = baseCost * (template.policy.weekendRate.value / 100);
      }
      
      if (scenario.isHoliday) {
        holidaySurcharge = baseCost * (template.policy.holidayRate.value / 100);
      }
      
      if (scenario.requiresTravel) {
        travelSurcharge = baseCost * (template.policy.travelRate.value / 100);
      }
      
      const totalSurcharges = nightSurcharge + weekendSurcharge + holidaySurcharge + travelSurcharge;
      const totalCost = baseCost + totalSurcharges;
      const surchargePercentage = (totalSurcharges / baseCost) * 100;
      
      return {
        scenarioId: scenario.id,
        scenarioName: scenario.name,
        templateType: template.type,
        templateName: template.name,
        baseCost,
        surcharges: {
          night: nightSurcharge,
          weekend: weekendSurcharge,
          holiday: holidaySurcharge,
          travel: travelSurcharge,
          total: totalSurcharges,
        },
        totalCost,
        surchargePercentage,
      };
    });
    
    setTestResults(results);
    setTimeout(() => setIsRunning(false), 500);
  };

  const resetTest = () => {
    setTestResults([]);
  };

  const copyResults = () => {
    const text = testResults
      .map(
        r =>
          `${r.templateName}: ${r.totalCost.toFixed(0)} PLN (base: ${r.baseCost.toFixed(0)}, surcharges: +${r.surchargePercentage.toFixed(0)}%)`
      )
      .join('\n');
    navigator.clipboard.writeText(text);
    alert(language === 'pl' ? 'Wyniki skopiowane!' : 'Results copied!');
  };

  const currentScenario = scenarios.find(s => s.id === selectedScenario);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FlaskConical className="w-8 h-8 text-purple-600" />
          <h2 className="text-3xl font-bold text-gray-900">
            {language === 'pl' ? 'Template Testing Sandbox' : 'Template Testing Sandbox'}
          </h2>
        </div>
        <p className="text-gray-600">
          {language === 'pl'
            ? 'Testuj policy templates na różnych scenariuszach przed wdrożeniem'
            : 'Test policy templates on different scenarios before deployment'}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* LEFT: Configuration */}
        <div className="lg:col-span-1 space-y-6">
          {/* Select Templates */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              {language === 'pl' ? 'Wybierz templates' : 'Select templates'}
            </h3>
            <div className="space-y-2">
              {templates.map(template => (
                <label
                  key={template.id}
                  className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedTemplates.includes(template.id)}
                    onChange={e => {
                      if (e.target.checked) {
                        setSelectedTemplates([...selectedTemplates, template.id]);
                      } else {
                        setSelectedTemplates(selectedTemplates.filter(id => id !== template.id));
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 text-sm mb-1">{template.name}</div>
                    <PolicyTemplateBadge template={template.type} size="sm" showTooltip={false} />
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Select Scenario */}
          <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              {language === 'pl' ? 'Wybierz scenariusz' : 'Select scenario'}
            </h3>
            <div className="space-y-2">
              {scenarios.map(scenario => (
                <button
                  key={scenario.id}
                  onClick={() => setSelectedScenario(scenario.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    selectedScenario === scenario.id
                      ? 'bg-purple-100 border-2 border-purple-500'
                      : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium text-gray-900 text-sm mb-1">{scenario.name}</div>
                  <div className="text-xs text-gray-600 space-y-0.5">
                    <div>{scenario.date}</div>
                    <div>
                      {scenario.startTime} - {scenario.endTime} ({calculateHours(scenario.startTime, scenario.endTime)}h)
                    </div>
                    {scenario.isWeekend && <span className="text-amber-600">Weekend</span>}
                    {scenario.isHoliday && <span className="text-red-600"> Holiday</span>}
                    {scenario.requiresTravel && <span className="text-blue-600"> Travel</span>}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Run Test Button */}
          <div className="space-y-3">
            <button
              onClick={runTest}
              disabled={selectedTemplates.length === 0 || isRunning}
              className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg font-medium transition-colors ${
                selectedTemplates.length === 0 || isRunning
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-purple-600 text-white hover:bg-purple-700'
              }`}
            >
              <Play className={`w-5 h-5 ${isRunning ? 'animate-pulse' : ''}`} />
              {isRunning
                ? language === 'pl'
                  ? 'Testowanie...'
                  : 'Testing...'
                : language === 'pl'
                ? 'Uruchom test'
                : 'Run test'}
            </button>

            {testResults.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={resetTest}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <RotateCw className="w-4 h-4" />
                  {language === 'pl' ? 'Reset' : 'Reset'}
                </button>
                <button
                  onClick={copyResults}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                  {language === 'pl' ? 'Kopiuj' : 'Copy'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: Results */}
        <div className="lg:col-span-2">
          {testResults.length === 0 ? (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
              <FlaskConical className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 font-medium mb-2">
                {language === 'pl' ? 'Brak wyników testu' : 'No test results'}
              </p>
              <p className="text-sm text-gray-500">
                {language === 'pl'
                  ? 'Wybierz templates i scenariusz, następnie kliknij "Uruchom test"'
                  : 'Select templates and scenario, then click "Run test"'}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Scenario info */}
              {currentScenario && (
                <div className="bg-white border-2 border-gray-200 rounded-lg p-6">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    {language === 'pl' ? 'Testowany scenariusz' : 'Test scenario'}
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{currentScenario.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">
                        {currentScenario.startTime} - {currentScenario.endTime} (
                        {calculateHours(currentScenario.startTime, currentScenario.endTime)}h)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{currentScenario.talentBaseRate} PLN/h</span>
                    </div>
                    {currentScenario.requiresTravel && (
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <span className="text-sm text-blue-700">Out-of-town</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Results comparison */}
              <div className="space-y-4">
                {testResults.map((result, index) => (
                  <div
                    key={index}
                    className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-purple-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <PolicyTemplateBadge template={result.templateType} size="md" />
                        <div>
                          <h4 className="font-semibold text-gray-900">{result.templateName}</h4>
                          <p className="text-sm text-gray-600">{result.templateType.toUpperCase()}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-3xl font-bold text-gray-900">
                          {result.totalCost.toFixed(0)} PLN
                        </div>
                        <div className="text-sm text-amber-600 font-medium">
                          +{result.surchargePercentage.toFixed(0)}% surcharge
                        </div>
                      </div>
                    </div>

                    {/* Breakdown */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gray-50 rounded p-3">
                        <div className="text-xs text-gray-600 mb-1">
                          {language === 'pl' ? 'Stawka bazowa' : 'Base rate'}
                        </div>
                        <div className="font-semibold text-gray-900">
                          {result.baseCost.toFixed(0)} PLN
                        </div>
                      </div>

                      <div className="bg-amber-50 rounded p-3">
                        <div className="text-xs text-amber-600 mb-1">
                          {language === 'pl' ? 'Dopłaty całkowite' : 'Total surcharges'}
                        </div>
                        <div className="font-semibold text-amber-900">
                          +{result.surcharges.total.toFixed(0)} PLN
                        </div>
                      </div>
                    </div>

                    {/* Individual surcharges */}
                    {(result.surcharges.night > 0 ||
                      result.surcharges.weekend > 0 ||
                      result.surcharges.holiday > 0 ||
                      result.surcharges.travel > 0) && (
                      <div className="flex flex-wrap gap-2">
                        {result.surcharges.night > 0 && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                            Night: +{result.surcharges.night.toFixed(0)} PLN
                          </span>
                        )}
                        {result.surcharges.weekend > 0 && (
                          <span className="px-2 py-1 bg-amber-100 text-amber-800 rounded text-xs">
                            Weekend: +{result.surcharges.weekend.toFixed(0)} PLN
                          </span>
                        )}
                        {result.surcharges.holiday > 0 && (
                          <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                            Holiday: +{result.surcharges.holiday.toFixed(0)} PLN
                          </span>
                        )}
                        {result.surcharges.travel > 0 && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                            Travel: +{result.surcharges.travel.toFixed(0)} PLN
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Cost comparison insight */}
              {testResults.length > 1 && (
                <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <TrendingUp className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900 mb-1">
                        {language === 'pl' ? 'Porównanie kosztów' : 'Cost comparison'}
                      </p>
                      <p className="text-sm text-blue-800">
                        {(() => {
                          const costs = testResults.map(r => r.totalCost);
                          const min = Math.min(...costs);
                          const max = Math.max(...costs);
                          const diff = max - min;
                          const diffPercent = ((diff / min) * 100).toFixed(0);

                          return language === 'pl'
                            ? `Różnica między najtańszym a najdroższym: ${diff.toFixed(0)} PLN (${diffPercent}%)`
                            : `Difference between cheapest and most expensive: ${diff.toFixed(0)} PLN (${diffPercent}%)`;
                        })()}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
