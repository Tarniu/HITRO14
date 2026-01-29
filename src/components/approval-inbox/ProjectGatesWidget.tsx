import { CheckCircle, Clock, AlertTriangle, Lock } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { ProjectGate } from '../../types/approvalInbox';
import { useI18n } from '../../contexts/I18nContext';

type ProjectGatesWidgetProps = {
  gates: ProjectGate[];
};

export function ProjectGatesWidget({ gates }: ProjectGatesWidgetProps) {
  const { language } = useI18n();

  const getGateIcon = (status: ProjectGate['status']) => {
    if (status === 'ready') return CheckCircle;
    if (status === 'waiting') return Clock;
    return AlertTriangle;
  };

  const getGateColor = (status: ProjectGate['status']) => {
    if (status === 'ready') return 'bg-green-100 border-green-300 text-green-800';
    if (status === 'waiting') return 'bg-amber-100 border-amber-300 text-amber-800';
    return 'bg-red-100 border-red-300 text-red-800';
  };

  const getGateIconColor = (status: ProjectGate['status']) => {
    if (status === 'ready') return 'text-green-600';
    if (status === 'waiting') return 'text-amber-600';
    return 'text-red-600';
  };

  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <Lock className="w-4 h-4 text-gray-700" />
        <h3 className="text-sm font-medium text-gray-900">
          {language === 'pl' ? 'Bramki projektu' : 'Project Gates'}
        </h3>
      </div>

      <div className="space-y-2">
        {gates.map((gate) => {
          const Icon = getGateIcon(gate.status);
          
          return (
            <div
              key={gate.id}
              className={`p-3 border rounded-lg ${getGateColor(gate.status)}`}
            >
              <div className="flex items-start gap-2 mb-2">
                <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${getGateIconColor(gate.status)}`} />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium mb-1">{gate.name}</h4>
                  <p className="text-xs opacity-90">{gate.description}</p>
                </div>
              </div>

              {gate.blocksProjectStart && (
                <Badge className="bg-red-600 text-white text-xs mt-2">
                  {language === 'pl' ? '🚨 Blokuje start' : '🚨 Blocks Start'}
                </Badge>
              )}

              {gate.requiredBy && gate.status !== 'ready' && (
                <div className="mt-2 pt-2 border-t border-current opacity-60">
                  <p className="text-xs">
                    {language === 'pl' ? 'Wymagane do:' : 'Required by:'}{' '}
                    {new Date(gate.requiredBy).toLocaleDateString()}
                  </p>
                </div>
              )}

              {gate.relatedApprovalIds.length > 0 && gate.status !== 'ready' && (
                <div className="mt-2 text-xs opacity-90">
                  {language === 'pl' 
                    ? `${gate.relatedApprovalIds.length} decyzji do zatwierdzenia` 
                    : `${gate.relatedApprovalIds.length} decisions to approve`}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Overall Status */}
      <div className="mt-4 pt-3 border-t border-gray-200">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-600">
            {language === 'pl' ? 'Status projektu:' : 'Project status:'}
          </span>
          {gates.every(g => g.status === 'ready') ? (
            <Badge className="bg-green-600 text-white">
              ✅ {language === 'pl' ? 'Gotowy do startu' : 'Ready to Start'}
            </Badge>
          ) : gates.some(g => g.status === 'at_risk') ? (
            <Badge className="bg-red-600 text-white">
              ⚠️ {language === 'pl' ? 'Wymaga akcji' : 'Needs Action'}
            </Badge>
          ) : (
            <Badge className="bg-amber-600 text-white">
              ⏳ {language === 'pl' ? 'Oczekuje' : 'Pending'}
            </Badge>
          )}
        </div>
      </div>
    </Card>
  );
}
