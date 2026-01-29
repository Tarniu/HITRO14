/**
 * Change Order with Policy Badge - Example Integration
 * 
 * Pokazuje jak PolicyTemplateBadge może być używany w Change Order drawer
 * aby pokazać który template generuje dane dopłaty
 */

import { useI18n } from '../contexts/I18nContext';
import { DollarSign, Clock, Calendar, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { PolicyTemplateBadge } from './ui/PolicyTemplateBadge';
import { WorkPolicyTemplate } from '../types/talent';

type ChangeOrderItemWithPolicy = {
  id: string;
  type: 'NIGHT' | 'WEEKEND' | 'HOLIDAY' | 'TRAVEL';
  talentName: string;
  talentId: string;
  talentPolicyTemplate: WorkPolicyTemplate;
  projectPolicyTemplate?: WorkPolicyTemplate;
  description: string;
  amount: number;
  hours: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED';
};

type ChangeOrderDrawerProps = {
  items: ChangeOrderItemWithPolicy[];
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
};

export function ChangeOrderWithPolicyBadge({ items, onApprove, onReject }: ChangeOrderDrawerProps) {
  const { language } = useI18n();

  const totalAmount = items.reduce((sum, item) => sum + item.amount, 0);
  const pendingCount = items.filter(i => i.status === 'PENDING').length;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            {language === 'pl' ? 'Change Orders - Dodatkowe koszty' : 'Change Orders - Additional costs'}
          </h2>
          <p className="text-gray-600">
            {language === 'pl' 
              ? `${pendingCount} pozycji oczekuje na zatwierdzenie`
              : `${pendingCount} items pending approval`}
          </p>
        </div>
        <div className="text-right">
          <div className="text-sm text-gray-600 mb-1">
            {language === 'pl' ? 'Całkowity koszt dodatkowy' : 'Total additional cost'}
          </div>
          <div className="text-3xl font-bold text-gray-900">
            {totalAmount.toLocaleString()} PLN
          </div>
        </div>
      </div>

      {/* Change Order Items */}
      <div className="space-y-4">
        {items.map((item) => {
          // Determine which policy template is actually used (Priority Logic)
          const effectiveTemplate = item.projectPolicyTemplate || item.talentPolicyTemplate;
          const hasOverride = !!item.projectPolicyTemplate;

          const getIconAndColor = () => {
            switch (item.type) {
              case 'NIGHT':
                return { icon: Clock, color: 'purple', bg: 'bg-purple-50', border: 'border-purple-300' };
              case 'WEEKEND':
                return { icon: Calendar, color: 'amber', bg: 'bg-amber-50', border: 'border-amber-300' };
              case 'HOLIDAY':
                return { icon: Calendar, color: 'red', bg: 'bg-red-50', border: 'border-red-300' };
              case 'TRAVEL':
                return { icon: MapPin, color: 'blue', bg: 'bg-blue-50', border: 'border-blue-300' };
              default:
                return { icon: DollarSign, color: 'gray', bg: 'bg-gray-50', border: 'border-gray-300' };
            }
          };

          const { icon: Icon, color, bg, border } = getIconAndColor();

          return (
            <div 
              key={item.id}
              className={`rounded-lg border-2 ${border} ${bg} p-5`}
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg bg-white border border-${color}-200`}>
                    <Icon className={`w-5 h-5 text-${color}-600`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.description}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-sm text-gray-600">{item.talentName}</span>
                      <span className="text-gray-400">•</span>
                      <span className="text-sm text-gray-600">
                        {item.hours}h @ {item.type}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold text-${color}-700`}>
                    +{item.amount.toLocaleString()} PLN
                  </div>
                </div>
              </div>

              {/* Policy Template Info */}
              <div className="mb-4 bg-white rounded-lg border border-gray-200 p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 uppercase">
                    {language === 'pl' ? 'Policy Template' : 'Policy Template'}
                  </span>
                  <PolicyTemplateBadge template={effectiveTemplate} size="sm" />
                </div>

                {hasOverride && (
                  <div className="flex items-start gap-2 mt-2 bg-blue-50 border border-blue-200 rounded p-2 text-xs">
                    <AlertCircle className="w-3 h-3 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div className="text-blue-800">
                      {language === 'pl'
                        ? `Projekt nadpisał template talenta. Używamy: ${effectiveTemplate.toUpperCase()}`
                        : `Project overrode talent template. Using: ${effectiveTemplate.toUpperCase()}`}
                    </div>
                  </div>
                )}

                {!hasOverride && (
                  <div className="text-xs text-gray-600 mt-1">
                    {language === 'pl'
                      ? `Talent używa ${item.talentPolicyTemplate.toUpperCase()} template`
                      : `Talent uses ${item.talentPolicyTemplate.toUpperCase()} template`}
                  </div>
                )}
              </div>

              {/* Actions */}
              {item.status === 'PENDING' && (
                <div className="flex gap-3">
                  <button
                    onClick={() => onApprove(item.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    {language === 'pl' ? 'Zatwierdź' : 'Approve'}
                  </button>
                  <button
                    onClick={() => onReject(item.id)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                  >
                    {language === 'pl' ? 'Odrzuć' : 'Reject'}
                  </button>
                </div>
              )}

              {item.status === 'ACCEPTED' && (
                <div className="flex items-center gap-2 text-green-700 bg-green-100 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {language === 'pl' ? 'Zatwierdzono' : 'Approved'}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Info */}
      <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-900 mb-1">
              {language === 'pl' ? 'O Policy Templates' : 'About Policy Templates'}
            </p>
            <p className="text-sm text-blue-800">
              {language === 'pl'
                ? 'Dopłaty są naliczane według Policy Template. Priorytet: Project template > Talent template > Default B2B. Każdy talent może mieć inny template.'
                : 'Surcharges are calculated based on Policy Template. Priority: Project template > Talent template > Default B2B. Each talent can have different template.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// Example usage with mock data
export function ChangeOrderDemo() {
  const mockItems: ChangeOrderItemWithPolicy[] = [
    {
      id: 'co-1',
      type: 'WEEKEND',
      talentName: 'Jan Kowalski',
      talentId: 'talent-001',
      talentPolicyTemplate: 'b2b',
      projectPolicyTemplate: undefined, // No override
      description: language === 'pl' ? 'Dopłata weekendowa (Sobota)' : 'Weekend premium (Saturday)',
      amount: 600,
      hours: 8,
      status: 'PENDING',
    },
    {
      id: 'co-2',
      type: 'NIGHT',
      talentName: 'Anna Nowak',
      talentId: 'talent-002',
      talentPolicyTemplate: 'employment',
      projectPolicyTemplate: 'b2b', // Project override!
      description: language === 'pl' ? 'Dopłata nocna (22:00-02:00)' : 'Night premium (22:00-02:00)',
      amount: 200,
      hours: 4,
      status: 'PENDING',
    },
    {
      id: 'co-3',
      type: 'HOLIDAY',
      talentName: 'Piotr Wiśniewski',
      talentId: 'talent-003',
      talentPolicyTemplate: 'b2b',
      description: language === 'pl' ? 'Dopłata świąteczna (1 Maja)' : 'Holiday premium (May 1st)',
      amount: 1200,
      hours: 8,
      status: 'ACCEPTED',
    },
  ];

  const handleApprove = (id: string) => {
    console.log('Approved:', id);
  };

  const handleReject = (id: string) => {
    console.log('Rejected:', id);
  };

  return <ChangeOrderWithPolicyBadge items={mockItems} onApprove={handleApprove} onReject={handleReject} />;
}

// Use correct variable name
const language = 'pl'; // Mock - in real component use useI18n()
