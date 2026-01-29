import React from 'react';
import { Film, Zap, Camera, Eye, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { VideoConcept, VariantType, ShotDifficulty } from '../../types/video-proposals';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface ProposalCardProps {
  concept: VideoConcept;
  selected: boolean;
  variant: VariantType;
  onSelectConcept: () => void;
  onRequestMix: () => void;
  onScheduleConsultation: () => void;
  onAskProducer: () => void;
  compact?: boolean;
}

export function ProposalCard({
  concept,
  selected,
  variant,
  onSelectConcept,
  onRequestMix,
  onScheduleConsultation,
  onAskProducer,
  compact = false
}: ProposalCardProps) {
  const [showBudgetComparison, setShowBudgetComparison] = React.useState(false);
  const [selectedHookType, setSelectedHookType] = React.useState<'safe' | 'bold'>(concept.selectedHook);

  const getDifficultyConfig = (difficulty: ShotDifficulty) => {
    switch (difficulty) {
      case 'EASY':
        return { color: 'text-green-600', bg: 'bg-green-100', label: 'Easy' };
      case 'MEDIUM':
        return { color: 'text-blue-600', bg: 'bg-blue-100', label: 'Medium' };
      case 'HARD':
        return { color: 'text-orange-600', bg: 'bg-orange-100', label: 'Hard' };
    }
  };

  const currentHook = selectedHookType === 'safe' ? concept.hooks.safe : concept.hooks.bold;
  const comparisonData = variant === 'BUDGET' ? concept.budgetPremiumComparison.budget : concept.budgetPremiumComparison.premium;

  if (compact) {
    return (
      <Card className={`p-4 border-2 transition-all hover:shadow-lg ${
        selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="bg-gray-900 text-white text-sm">
                Concept {concept.conceptLetter}
              </Badge>
              <Badge className={`text-xs ${
                variant === 'PREMIUM' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'
              }`}>
                {variant}
              </Badge>
            </div>
            <h4 className="text-base font-medium text-gray-900">
              {concept.name}
            </h4>
          </div>
          {selected && (
            <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0" />
          )}
        </div>

        <p className="text-sm text-gray-700 mb-3 line-clamp-2">
          {currentHook.text}
        </p>

        <div className="flex gap-2">
          <Button
            onClick={onSelectConcept}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm"
          >
            Select
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className={`overflow-hidden border-2 transition-all hover:shadow-xl ${
      selected ? 'border-blue-500 shadow-lg' : 'border-gray-200'
    }`}>
      {/* Header */}
      <div className={`p-5 ${
        variant === 'PREMIUM' ? 'bg-gradient-to-r from-purple-500 to-purple-600' : 'bg-gradient-to-r from-blue-500 to-blue-600'
      }`}>
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge className="bg-white text-gray-900 text-sm font-medium">
                Concept {concept.conceptLetter}
              </Badge>
              <Badge className={`${
                variant === 'PREMIUM' ? 'bg-purple-900 text-white' : 'bg-blue-900 text-white'
              } text-xs`}>
                {variant}
              </Badge>
            </div>
            <h3 className="text-xl font-medium text-white mb-1">
              {concept.name}
            </h3>
          </div>
          {selected && (
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-blue-600" />
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        {/* Hook Selection */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Opening Hook:
          </h4>
          
          <div className="space-y-2">
            {/* Safe Hook */}
            <button
              onClick={() => setSelectedHookType('safe')}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedHookType === 'safe'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  checked={selectedHookType === 'safe'}
                  onChange={() => setSelectedHookType('safe')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-gray-600">SAFE & CLEAR</span>
                    <span className="text-xs text-gray-500" title={concept.hooks.safe.tooltip}>ℹ️</span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {concept.hooks.safe.text}
                  </p>
                </div>
              </div>
            </button>

            {/* Bold Hook */}
            <button
              onClick={() => setSelectedHookType('bold')}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                selectedHookType === 'bold'
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-orange-300'
              }`}
            >
              <div className="flex items-start gap-3">
                <input
                  type="radio"
                  checked={selectedHookType === 'bold'}
                  onChange={() => setSelectedHookType('bold')}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-orange-600">BOLD & EMOTIONAL</span>
                    <span className="text-xs text-gray-500" title={concept.hooks.bold.tooltip}>ℹ️</span>
                  </div>
                  <p className="text-sm text-gray-900">
                    {concept.hooks.bold.text}
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Structure (3 Acts) */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Video Structure:
          </h4>
          
          <div className="grid grid-cols-3 gap-3">
            {/* Act 1 */}
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{concept.structure.act1.icon}</span>
                <span className="text-xs font-medium text-gray-900">{concept.structure.act1.name}</span>
              </div>
              <p className="text-xs text-gray-700 mb-2">
                {concept.structure.act1.description}
              </p>
              <Badge className="bg-gray-200 text-gray-700 text-xs">
                {concept.structure.act1.timecode}
              </Badge>
            </div>

            {/* Act 2 */}
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{concept.structure.act2.icon}</span>
                <span className="text-xs font-medium text-gray-900">{concept.structure.act2.name}</span>
              </div>
              <p className="text-xs text-gray-700 mb-2">
                {concept.structure.act2.description}
              </p>
              <Badge className="bg-gray-200 text-gray-700 text-xs">
                {concept.structure.act2.timecode}
              </Badge>
            </div>

            {/* Act 3 */}
            <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{concept.structure.act3.icon}</span>
                <span className="text-xs font-medium text-gray-900">{concept.structure.act3.name}</span>
              </div>
              <p className="text-xs text-gray-700 mb-2">
                {concept.structure.act3.description}
              </p>
              <Badge className="bg-gray-200 text-gray-700 text-xs">
                {concept.structure.act3.timecode}
              </Badge>
            </div>
          </div>
        </div>

        {/* Shotlist Preview */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-900">
              Shot List ({concept.shotlist.length} shots):
            </h4>
            <button className="text-xs text-blue-600 hover:text-blue-700">
              View Full List →
            </button>
          </div>
          
          <div className="space-y-2">
            {concept.shotlist.slice(0, 3).map((shot) => {
              const diffConfig = getDifficultyConfig(shot.difficulty);
              
              return (
                <div key={shot.id} className="p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded ${diffConfig.bg} flex items-center justify-center flex-shrink-0`}>
                      <Camera className={`w-4 h-4 ${diffConfig.color}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-gray-900">
                          {shot.name}
                        </p>
                        <Badge className={`${diffConfig.bg} ${diffConfig.color} text-xs`}>
                          {diffConfig.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">
                        {shot.description}
                      </p>
                      {shot.clientNeeds.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {shot.clientNeeds.map((need, idx) => (
                            <Badge key={idx} className="bg-blue-100 text-blue-800 text-xs">
                              {need}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            
            {concept.shotlist.length > 3 && (
              <p className="text-xs text-gray-600 text-center">
                + {concept.shotlist.length - 3} more shots
              </p>
            )}
          </div>
        </div>

        {/* Look & Feel */}
        <div className="mb-6">
          <h4 className="text-sm font-medium text-gray-900 mb-3">
            Look & Feel:
          </h4>
          
          <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <Film className="w-5 h-5 text-gray-700" />
              <span className="text-sm font-medium text-gray-900">
                {concept.lookAndFeel.vibe}
              </span>
            </div>
            
            <p className="text-sm text-gray-700 mb-3">
              {concept.lookAndFeel.description}
            </p>
            
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="p-2 bg-white rounded border border-gray-200">
                <p className="text-xs text-gray-600 mb-1">Lens</p>
                <p className="text-sm font-medium text-gray-900">
                  {concept.lookAndFeel.lensType}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {concept.lookAndFeel.lensDescription}
                </p>
              </div>
              
              <div className="p-2 bg-white rounded border border-gray-200">
                <p className="text-xs text-gray-600 mb-1">Camera</p>
                <p className="text-sm font-medium text-gray-900">
                  {concept.lookAndFeel.cameraTier.replace(/_/g, ' ')}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {concept.lookAndFeel.cameraDescription}
                </p>
              </div>
            </div>
            
            <div className="p-2 bg-orange-50 border border-orange-200 rounded">
              <p className="text-xs text-orange-900">
                <DollarSign className="w-3 h-3 inline mr-1" />
                Cost Impact: +{concept.lookAndFeel.costImpact.min}-{concept.lookAndFeel.costImpact.max}%
                <span className="block mt-1 text-orange-800">
                  {concept.lookAndFeel.costImpact.reason}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Budget vs Premium Toggle */}
        <div className="mb-6">
          <button
            onClick={() => setShowBudgetComparison(!showBudgetComparison)}
            className="w-full flex items-center justify-between p-3 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors"
          >
            <span className="text-sm font-medium text-purple-900">
              {variant} Version — See Comparison
            </span>
            <Zap className={`w-4 h-4 text-purple-600 transition-transform ${
              showBudgetComparison ? 'rotate-180' : ''
            }`} />
          </button>
          
          {showBudgetComparison && (
            <div className="mt-3 p-4 bg-white border border-gray-200 rounded-lg">
              <h5 className="text-sm font-medium text-gray-900 mb-3">
                What You Get ({variant}):
              </h5>
              <ul className="space-y-2 mb-4">
                {comparisonData.whatYouGet.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                    <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2 bg-gray-50 rounded">
                  <p className="text-gray-600 mb-1">Timeline</p>
                  <p className="font-medium text-gray-900">{comparisonData.timelineImpact}</p>
                </div>
                <div className="p-2 bg-gray-50 rounded">
                  <p className="text-gray-600 mb-1">Cost</p>
                  <p className="font-medium text-gray-900">{comparisonData.costImpact}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Risks & Dependencies */}
        {(concept.risksAndDependencies.risks.length > 0 || concept.risksAndDependencies.dependencies.length > 0) && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-900 mb-3">
              Considerations:
            </h4>
            
            {concept.risksAndDependencies.risks.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-medium text-gray-700 mb-2">Risks:</p>
                <div className="space-y-1">
                  {concept.risksAndDependencies.risks.map((risk, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                      <AlertCircle className={`w-3 h-3 mt-0.5 flex-shrink-0 ${
                        risk.severity === 'HIGH' ? 'text-red-600' :
                        risk.severity === 'MEDIUM' ? 'text-orange-600' :
                        'text-yellow-600'
                      }`} />
                      <span>{risk.risk}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {concept.risksAndDependencies.dependencies.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-700 mb-2">Requires:</p>
                <div className="flex flex-wrap gap-1">
                  {concept.risksAndDependencies.dependencies.map((dep, idx) => (
                    <Badge key={idx} className={`text-xs ${
                      dep.critical ? 'bg-red-100 text-red-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                      {dep.dependency}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {concept.risksAndDependencies.requiresLicensing && (
              <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded">
                <p className="text-xs text-purple-900">
                  <Eye className="w-3 h-3 inline mr-1" />
                  Licensing fees may apply: {concept.risksAndDependencies.licensingTypes?.join(', ')}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="space-y-2">
          <Button
            onClick={onSelectConcept}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            ✅ Select This Concept
          </Button>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              onClick={onRequestMix}
              variant="outline"
              className="text-sm"
            >
              🧬 Mix A+B+C
            </Button>
            
            <Button
              onClick={onScheduleConsultation}
              variant="outline"
              className="text-sm"
            >
              🎬 Consult
            </Button>
          </div>
          
          <Button
            onClick={onAskProducer}
            variant="outline"
            className="w-full text-sm"
          >
            💬 Ask Producer
          </Button>
        </div>
      </div>
    </Card>
  );
}
