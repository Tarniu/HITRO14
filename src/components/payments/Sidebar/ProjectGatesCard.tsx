import { AlertTriangle, Lock, Package, FileText } from 'lucide-react';
import { ProjectGate } from '../../../types/payments';

type ProjectGatesCardProps = {
  gates: ProjectGate[];
};

export function ProjectGatesCard({ gates }: ProjectGatesCardProps) {
  const blockingGates = gates.filter(g => g.isBlocking);

  const getGateIcon = (type: ProjectGate['type']) => {
    switch (type) {
      case 'BASE_PAYMENT':
        return Package;
      case 'OUTCOME_PLAN':
        return FileText;
      case 'PM_VERIFICATION':
        return AlertTriangle;
      case 'LICENSING':
        return FileText;
      case 'CHANGE_ORDER':
        return FileText;
      default:
        return Lock;
    }
  };

  if (blockingGates.length === 0) {
    return (
      <div className="bg-white rounded-xl border-2 border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
            <Lock className="w-5 h-5 text-green-600" />
          </div>
          <h3 className="font-semibold text-gray-900">Status projektu</h3>
        </div>
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl">✓</span>
          </div>
          <p className="text-sm font-medium text-green-900">Brak blokad</p>
          <p className="text-xs text-gray-600 mt-1">Projekt może iść bez przeszkód</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-orange-50 rounded-xl border-2 border-orange-300 overflow-hidden">
      {/* Header */}
      <div className="bg-orange-100 border-b border-orange-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-200 rounded-lg flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-orange-700" />
          </div>
          <div>
            <h3 className="font-semibold text-orange-900">Co blokuje projekt</h3>
            <p className="text-xs text-orange-700">{blockingGates.length} {blockingGates.length === 1 ? 'blokada' : 'blokad'}</p>
          </div>
        </div>
      </div>

      {/* Gates */}
      <div className="p-6 space-y-3">
        {blockingGates.map((gate, index) => {
          const Icon = getGateIcon(gate.type);
          
          return (
            <div key={index} className="bg-white rounded-lg p-4 border-2 border-orange-200">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-xs font-bold text-orange-600">{index + 1}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Icon className="w-4 h-4 text-orange-600" />
                    <h4 className="font-semibold text-gray-900 text-sm">{gate.label}</h4>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{gate.description}</p>
                  {gate.actionRequired && (
                    <div className="bg-orange-50 rounded px-2 py-1 border border-orange-200">
                      <p className="text-xs text-orange-800">
                        <span className="font-semibold">→ Akcja:</span> {gate.actionRequired}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-orange-200 px-6 py-4">
        <p className="text-xs text-gray-600 text-center">
          Rozwiąż blokady, żeby uruchomić produkcję
        </p>
      </div>
    </div>
  );
}
