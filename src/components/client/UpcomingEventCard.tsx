import { Order } from '../../App';
import { Card } from '../ui/card';
import { Calendar, Clock, Video, User, ArrowRight, Download } from 'lucide-react';
import { generateConsultationICS } from '../../services/unifiedProjectService';

type UpcomingEventCardProps = {
  order: Order;
  onViewDetails: () => void;
};

export function UpcomingEventCard({ order, onViewDetails }: UpcomingEventCardProps) {
  const consultation = order.consultation;

  // Only show if consultation exists and is scheduled
  if (!consultation || consultation.status !== 'SCHEDULED') return null;

  const now = new Date();
  const startDate = new Date(consultation.scheduledStart);
  
  // Don't show past consultations
  if (startDate < now) return null;

  // Calculate time until consultation
  const hoursUntil = Math.floor((startDate.getTime() - now.getTime()) / (1000 * 60 * 60));
  const daysUntil = Math.floor(hoursUntil / 24);

  const getUrgencyStyle = () => {
    if (hoursUntil < 24) return 'border-red-300 bg-red-50';
    if (hoursUntil < 72) return 'border-orange-300 bg-orange-50';
    return 'border-purple-300 bg-purple-50';
  };

  const getUrgencyBadge = () => {
    if (hoursUntil < 24) return { text: 'Dzisiaj!', color: 'bg-red-100 text-red-800' };
    if (hoursUntil < 48) return { text: 'Jutro', color: 'bg-orange-100 text-orange-800' };
    if (daysUntil < 7) return { text: `Za ${daysUntil} dni`, color: 'bg-purple-100 text-purple-800' };
    return { text: `Za ${daysUntil} dni`, color: 'bg-gray-100 text-gray-800' };
  };

  const urgencyBadge = getUrgencyBadge();

  const handleDownloadICS = () => {
    const icsContent = generateConsultationICS(order);
    if (!icsContent) return;
    
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `konsultacja-${order.orderNumber}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card className={`border-2 ${getUrgencyStyle()} shadow-lg hover:shadow-xl transition-all mb-6`}>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Nadchodząca konsultacja briefu</h3>
              <p className="text-sm text-gray-600">{order.packageName}</p>
            </div>
          </div>
          <span className={`px-3 py-1 ${urgencyBadge.color} rounded-full text-xs font-bold`}>
            {urgencyBadge.text}
          </span>
        </div>

        {/* Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">Data</p>
              <p className="font-bold text-gray-900">
                {startDate.toLocaleDateString('pl-PL', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">Godzina</p>
              <p className="font-bold text-gray-900">
                {startDate.toLocaleTimeString('pl-PL', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                {' '}
                ({consultation.duration} min)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-600">Prowadzący</p>
              <p className="font-bold text-gray-900">{consultation.leaderName}</p>
            </div>
          </div>

          {consultation.meetingLink && (
            <div className="flex items-center gap-3">
              <Video className="w-5 h-5 text-gray-600" />
              <div>
                <p className="text-xs text-gray-600">Link do spotkania</p>
                <a
                  href={consultation.meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-purple-600 hover:text-purple-700 flex items-center gap-1"
                >
                  Dołącz <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Meeting link info */}
        {!consultation.meetingLink && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-xs text-blue-900">
              <strong>Link do spotkania zostanie wysłany na email</strong> w ciągu 24h roboczych przed konsultacją.
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={onViewDetails}
            className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium text-sm flex items-center justify-center gap-2"
          >
            Zobacz szczegóły projektu
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownloadICS}
            className="px-4 py-2 bg-white border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-50 transition-all font-medium text-sm flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Dodaj do kalendarza
          </button>
        </div>
      </div>
    </Card>
  );
}