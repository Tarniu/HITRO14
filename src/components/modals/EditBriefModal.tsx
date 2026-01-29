import { useState } from 'react';
import { X, AlertTriangle, Save, Send } from 'lucide-react';
import { Order } from '../../App';
import { ProjectBriefStep, ProjectBriefData } from '../wizard/ProjectBriefStep';
import { showClientBriefCompletedToast } from '../../utils/gamificationToasts';

type EditBriefModalProps = {
  order: Order;
  onClose: () => void;
  onSave: (updatedBrief: ProjectBriefData) => void;
  onSubmitChangeRequest?: (updatedBrief: ProjectBriefData) => void;
};

export function EditBriefModal({ order, onClose, onSave, onSubmitChangeRequest }: EditBriefModalProps) {
  const hasProjectStarted = order.status === 'in_progress' || 
                            order.status === 'completed' || 
                            order.status === 'delivered';

  const [briefData, setBriefData] = useState<ProjectBriefData>({
    projectGoal: order.brief?.projectGoal || '',
    targetAudience: order.brief?.targetAudience || '',
    keyMessages: order.brief?.keyMessages || [],
    visualStyle: order.brief?.visualStyle || '',
    formatDuration: order.brief?.formatSpecs?.duration || '',
    formatAspectRatio: order.brief?.formatSpecs?.aspectRatio || '',
    formatResolution: order.brief?.formatSpecs?.resolution || '',
    distributionChannels: order.brief?.distributionChannels || [],
    clientNotes: order.brief?.clientNotes || '',
  });

  const [showChangeRequestWarning, setShowChangeRequestWarning] = useState(false);

  // Detect which fields changed
  const getChangedFields = (): string[] => {
    const changed: string[] = [];
    
    if (briefData.projectGoal !== (order.brief?.projectGoal || '')) changed.push('projectGoal');
    if (briefData.targetAudience !== (order.brief?.targetAudience || '')) changed.push('targetAudience');
    if (JSON.stringify(briefData.keyMessages) !== JSON.stringify(order.brief?.keyMessages || [])) changed.push('keyMessages');
    if (briefData.visualStyle !== (order.brief?.visualStyle || '')) changed.push('visualStyle');
    if (briefData.formatDuration !== (order.brief?.formatSpecs?.duration || '')) changed.push('formatSpecs.duration');
    if (briefData.formatAspectRatio !== (order.brief?.formatSpecs?.aspectRatio || '')) changed.push('formatSpecs.aspectRatio');
    if (briefData.formatResolution !== (order.brief?.formatSpecs?.resolution || '')) changed.push('formatSpecs.resolution');
    if (JSON.stringify(briefData.distributionChannels) !== JSON.stringify(order.brief?.distributionChannels || [])) changed.push('distributionChannels');
    if (briefData.clientNotes !== (order.brief?.clientNotes || '')) changed.push('clientNotes');

    return changed;
  };

  // Critical fields that require admin approval if changed after project start
  const CRITICAL_FIELDS = ['projectGoal', 'targetAudience', 'keyMessages', 'formatSpecs.duration', 'formatSpecs.aspectRatio'];

  // Calculate brief completeness (simple version)
  const calculateBriefCompleteness = (): number => {
    let score = 0;
    const weights = {
      projectGoal: 25,
      targetAudience: 25,
      keyMessages: 20,
      visualStyle: 10,
      formatDuration: 10,
      distributionChannels: 10,
    };

    if (briefData.projectGoal && briefData.projectGoal.length > 20) score += weights.projectGoal;
    if (briefData.targetAudience && briefData.targetAudience.length > 10) score += weights.targetAudience;
    if (briefData.keyMessages && briefData.keyMessages.length >= 2) score += weights.keyMessages;
    if (briefData.visualStyle && briefData.visualStyle.length > 10) score += weights.visualStyle;
    if (briefData.formatDuration) score += weights.formatDuration;
    if (briefData.distributionChannels && briefData.distributionChannels.length > 0) score += weights.distributionChannels;

    return score;
  };

  const handleSave = () => {
    const changedFields = getChangedFields();
    
    if (hasProjectStarted && changedFields.length > 0) {
      // Check if any critical fields changed
      const criticalChanged = changedFields.some(field => 
        CRITICAL_FIELDS.some(critical => field.includes(critical))
      );

      if (criticalChanged) {
        // Show warning - this requires Change Request
        setShowChangeRequestWarning(true);
      } else {
        // Minor changes - save directly
        onSave(briefData);
      }
    } else {
      // Project not started - save directly
      onSave(briefData);
      const completeness = calculateBriefCompleteness();
      showClientBriefCompletedToast(completeness);
    }
  };

  const handleSubmitChangeRequest = () => {
    if (onSubmitChangeRequest) {
      onSubmitChangeRequest(briefData);
    }
  };

  const changedFields = getChangedFields();
  const hasCriticalChanges = changedFields.some(field => 
    CRITICAL_FIELDS.some(critical => field.includes(critical))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              {hasProjectStarted ? 'Edytuj brief projektu' : 'Uzupełnij brief'}
            </h2>
            <p className="text-sm text-gray-600">
              {hasProjectStarted 
                ? 'Zmiany w kluczowych polach wymagają zatwierdzenia producenta'
                : 'Uzupełnij informacje o projekcie'
              }
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {/* Warning for in-progress projects */}
          {hasProjectStarted && (
            <div className="mb-6 bg-orange-50 border-2 border-orange-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-orange-900 mb-1">Projekt w trakcie realizacji</p>
                  <p className="text-xs text-orange-800">
                    Zmiany w kluczowych polach (cel projektu, grupa docelowa, przekazy, format) będą zgłoszone 
                    jako Change Request i wymagają zatwierdzenia przez producenta. Mogą wpłynąć na koszty i terminy.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Brief Step Component */}
          <ProjectBriefStep
            data={briefData}
            onChange={(updates) => setBriefData({ ...briefData, ...updates })}
          />
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 px-6 py-4 bg-gray-50">
          {!showChangeRequestWarning ? (
            <div className="flex items-center justify-between">
              <button
                onClick={onClose}
                className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors"
              >
                Anuluj
              </button>
              <button
                onClick={handleSave}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-2 font-medium"
              >
                <Save className="w-5 h-5" />
                {hasProjectStarted ? 'Zapisz zmiany' : 'Zapisz brief'}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-red-900 mb-2">Wykryto zmiany w kluczowych parametrach</p>
                    <p className="text-sm text-red-800 mb-3">
                      Zmieniłeś następujące kluczowe pola: <strong>{changedFields.filter(f => 
                        CRITICAL_FIELDS.some(critical => f.includes(critical))
                      ).join(', ')}</strong>
                    </p>
                    <p className="text-sm text-red-800">
                      Zmiana tych parametrów po rozpoczęciu produkcji może wydłużyć czas realizacji i zwiększyć koszty. 
                      Czy chcesz zgłosić to jako Change Request do producenta?
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setShowChangeRequestWarning(false)}
                  className="px-6 py-2 text-gray-700 hover:text-gray-900 transition-colors"
                >
                  Wróć do edycji
                </button>
                <div className="flex gap-3">
                  <button
                    onClick={onClose}
                    className="px-6 py-2 text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-colors"
                  >
                    Anuluj
                  </button>
                  <button
                    onClick={handleSubmitChangeRequest}
                    className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all flex items-center gap-2 font-medium"
                  >
                    <Send className="w-5 h-5" />
                    Zgłoś Change Request
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}