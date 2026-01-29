import { Clock, TrendingUp, Bell, MessageCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { InboxSLA } from '../../types/approvalInbox';
import { useI18n } from '../../contexts/I18nContext';

type InboxSLAWidgetProps = {
  slaInfo: InboxSLA;
  onContactPM: () => void;
};

export function InboxSLAWidget({ slaInfo, onContactPM }: InboxSLAWidgetProps) {
  const { language } = useI18n();

  return (
    <Card className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
          <Clock className="w-4 h-4 text-white" />
        </div>
        <h3 className="text-sm font-medium text-gray-900">
          {language === 'pl' ? 'Opiekun produkcji' : 'Your Production Manager'}
        </h3>
      </div>

      <div className="space-y-3">
        {/* Response Time */}
        <div className="p-3 bg-white/80 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <Bell className="w-3 h-3 text-blue-600" />
            <span className="text-xs font-medium text-gray-900">
              {language === 'pl' ? 'Czas odpowiedzi' : 'Response Time'}
            </span>
          </div>
          <p className="text-sm text-blue-900 font-medium">{slaInfo.pmResponseTime}</p>
        </div>

        {/* Next Update */}
        {slaInfo.nextProjectUpdate && (
          <div className="p-3 bg-white/80 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-3 h-3 text-purple-600" />
              <span className="text-xs font-medium text-gray-900">
                {language === 'pl' ? 'Następna aktualizacja' : 'Next Update'}
              </span>
            </div>
            <p className="text-sm text-purple-900 font-medium">
              {new Date(slaInfo.nextProjectUpdate).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US', {
                day: 'numeric',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </p>
          </div>
        )}

        {/* Project Status */}
        <div className="p-3 bg-white/80 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-3 h-3 text-green-600" />
            <span className="text-xs font-medium text-gray-900">
              {language === 'pl' ? 'Status projektu' : 'Project Status'}
            </span>
          </div>
          <p className="text-sm text-green-900 font-medium">{slaInfo.projectStatus}</p>
        </div>

        {/* Contact Button */}
        <Button
          onClick={onContactPM}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-sm"
          size="sm"
        >
          <MessageCircle className="w-4 h-4" />
          {language === 'pl' ? 'Napisz do opiekuna' : 'Message Your Manager'}
        </Button>
      </div>

      {/* Concierge Note */}
      <div className="mt-3 pt-3 border-t border-blue-200 text-xs text-blue-900">
        💡 {language === 'pl' 
          ? 'Masz pytania? Twój opiekun jest zawsze dostępny i chętnie pomoże.' 
          : 'Questions? Your manager is always available and happy to help.'}
      </div>
    </Card>
  );
}
