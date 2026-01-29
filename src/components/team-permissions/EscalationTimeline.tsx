import { Activity, Clock, AlertTriangle, Bell } from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { EscalationEvent } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type EscalationTimelineProps = {
  events: EscalationEvent[];
};

export function EscalationTimeline({ events }: EscalationTimelineProps) {
  const { language } = useI18n();

  const getIcon = (level: number) => {
    if (level === 1) return Bell;
    if (level === 2) return Clock;
    return AlertTriangle;
  };

  const getColor = (level: number) => {
    if (level === 1) return 'bg-blue-100 text-blue-800';
    if (level === 2) return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="w-5 h-5 text-gray-700" />
        <h3 className="text-lg text-gray-900">Escalation Timeline</h3>
        <Badge variant="outline" className="text-xs">
          {events.length} Events
        </Badge>
      </div>

      <div className="space-y-3">
        {events.map((event, index) => {
          const Icon = getIcon(event.level);
          const isLast = index === events.length - 1;

          return (
            <div key={event.id} className="relative">
              {!isLast && (
                <div className="absolute left-4 top-10 bottom-0 w-0.5 bg-gray-200" />
              )}

              <div className="flex gap-3">
                <div className={`w-8 h-8 rounded-full ${getColor(event.level)} flex items-center justify-center flex-shrink-0 relative z-10`}>
                  <Icon className="w-4 h-4" />
                </div>

                <div className="flex-1 pb-4">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-gray-900">{event.action}</h4>
                    <span className="text-xs text-gray-500">
                      {new Date(event.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Target: {event.targetUser}
                    {event.automated && ' • Automated'}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
        💡 <strong>{language === 'pl' ? 'Eskalacja działa automatycznie:' : 'Escalation works automatically:'}</strong><br />
        T+24h: Reminder • T+48h: Escalate to FDM • T+72h: At Risk status + decision call suggested
      </div>
    </Card>
  );
}
