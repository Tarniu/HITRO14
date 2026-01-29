/**
 * WORKSHOP STATUS CARD
 * 
 * Karta pokazująca status zaplanowanego warsztatu
 * Wyświetla różne stany: Scheduled, Missed, Completed, etc.
 */

import { 
  Calendar, 
  Clock, 
  User, 
  ExternalLink, 
  Edit3, 
  CheckCircle,
  AlertCircle,
  FileText,
  Plus
} from 'lucide-react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  WorkshopOrder, 
  WORKSHOP_STATUS_LABELS,
  DEFAULT_WORKSHOP_PACKAGES 
} from '../../types/workshopTypes';
import { workshopService } from '../../services/workshopService';

type WorkshopStatusCardProps = {
  workshop: WorkshopOrder;
  onReschedule?: () => void;
  onJoinMeeting?: () => void;
  onAddMaterials?: () => void;
  onViewSummary?: () => void;
};

export function WorkshopStatusCard({
  workshop,
  onReschedule,
  onJoinMeeting,
  onAddMaterials,
  onViewSummary
}: WorkshopStatusCardProps) {
  const { language } = useI18n();
  
  const pkg = DEFAULT_WORKSHOP_PACKAGES[workshop.packageType];
  const statusLabel = WORKSHOP_STATUS_LABELS[workshop.status];
  const canReschedule = workshopService.canRescheduleWorkshop(workshop).canReschedule;
  
  // Determine card color based on status
  const getStatusColor = () => {
    switch (workshop.status) {
      case 'scheduled':
      case 'starting_soon':
        return 'from-indigo-50 to-purple-50 border-indigo-200';
      case 'in_progress':
        return 'from-green-50 to-emerald-50 border-green-200';
      case 'completed':
        return 'from-green-50 to-teal-50 border-green-300';
      case 'missed':
        return 'from-orange-50 to-yellow-50 border-orange-200';
      default:
        return 'from-gray-50 to-slate-50 border-gray-200';
    }
  };
  
  const getStatusIcon = () => {
    switch (workshop.status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'missed':
        return <AlertCircle className="w-5 h-5 text-orange-600" />;
      default:
        return <Clock className="w-5 h-5 text-indigo-600" />;
    }
  };
  
  return (
    <div className={`bg-gradient-to-br ${getStatusColor()} border-2 rounded-xl p-6 space-y-4`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0">
            {getStatusIcon()}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-lg text-gray-900 font-semibold">
                {language === 'pl' ? 'Outcome Workshop' : 'Outcome Workshop'}
              </h3>
              <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                workshop.status === 'completed' 
                  ? 'bg-green-100 text-green-700'
                  : workshop.status === 'missed'
                  ? 'bg-orange-100 text-orange-700'
                  : workshop.status === 'in_progress'
                  ? 'bg-green-100 text-green-700'
                  : 'bg-indigo-100 text-indigo-700'
              }`}>
                {statusLabel[language]}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {pkg.name[language]} • {pkg.duration} min
            </p>
          </div>
        </div>
      </div>
      
      {/* Workshop Details */}
      <div className="space-y-3">
        {/* Date & Time */}
        {workshop.scheduledDate && workshop.scheduledTime && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Calendar className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Termin' : 'Date'}
              </p>
              <p className="text-sm font-medium text-gray-900">
                {workshop.scheduledDateFormatted} • {workshop.scheduledTime}
              </p>
            </div>
          </div>
        )}
        
        {/* Specialist */}
        {workshop.specialistName && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">
                {language === 'pl' ? 'Prowadzący' : 'Led by'}
              </p>
              <p className="text-sm font-medium text-gray-900">
                {workshop.specialistName} • {workshop.specialistRole}
              </p>
            </div>
          </div>
        )}
      </div>
      
      {/* Status-specific content */}
      {workshop.status === 'missed' && (
        <div className="bg-orange-100 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-orange-900 mb-1">
                {language === 'pl' 
                  ? 'Nie dotarłeś na spotkanie' 
                  : 'You missed the meeting'}
              </p>
              <p className="text-sm text-orange-700">
                {language === 'pl'
                  ? 'Nic się nie stało. Wybierz nowy termin — bez dopłat, w ramach opłaconego pakietu.'
                  : 'No worries. Choose a new date — no extra charge, within your paid package.'}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {workshop.status === 'completed' && workshop.summary && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <FileText className="w-5 h-5 text-gray-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-gray-900 mb-1">
                {language === 'pl' ? 'Podsumowanie warsztatu' : 'Workshop summary'}
              </p>
              <p className="text-sm text-gray-600 line-clamp-2">
                {workshop.summary}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {workshop.status === 'starting_soon' && (
        <div className="bg-purple-100 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-purple-900 mb-1">
                {language === 'pl' 
                  ? 'Spotkanie za chwilę!' 
                  : 'Meeting starting soon!'}
              </p>
              <p className="text-sm text-purple-700">
                {language === 'pl'
                  ? 'Przygotuj materiały i dołącz do spotkania.'
                  : 'Prepare your materials and join the meeting.'}
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Actions */}
      <div className="flex items-center gap-3 flex-wrap pt-2">
        {/* Join Meeting - for scheduled/starting_soon/in_progress */}
        {['scheduled', 'starting_soon', 'in_progress'].includes(workshop.status) && workshop.meetingLink && (
          <button
            onClick={onJoinMeeting}
            className={`px-4 py-2.5 rounded-lg font-medium transition-all flex items-center gap-2 ${
              workshop.status === 'starting_soon' || workshop.status === 'in_progress'
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700'
                : 'bg-white text-gray-700 border border-gray-300 hover:border-gray-400'
            }`}
          >
            {language === 'pl' ? 'Dołącz do spotkania' : 'Join meeting'}
            <ExternalLink className="w-4 h-4" />
          </button>
        )}
        
        {/* Reschedule - for scheduled/missed */}
        {canReschedule && ['scheduled', 'missed'].includes(workshop.status) && (
          <button
            onClick={onReschedule}
            className="px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:border-gray-400 transition-all font-medium flex items-center gap-2"
          >
            {language === 'pl' ? 'Zmień termin' : 'Reschedule'}
            <Edit3 className="w-4 h-4" />
          </button>
        )}
        
        {/* Add Materials - for scheduled/starting_soon */}
        {['scheduled', 'starting_soon'].includes(workshop.status) && (
          <button
            onClick={onAddMaterials}
            className="px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:border-gray-400 transition-all font-medium flex items-center gap-2"
          >
            {language === 'pl' ? 'Dodaj materiały' : 'Add materials'}
            <Plus className="w-4 h-4" />
          </button>
        )}
        
        {/* View Summary - for completed */}
        {workshop.status === 'completed' && workshop.summary && (
          <button
            onClick={onViewSummary}
            className="px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:border-gray-400 transition-all font-medium flex items-center gap-2"
          >
            {language === 'pl' ? 'Zobacz pełną notatkę' : 'View full summary'}
            <FileText className="w-4 h-4" />
          </button>
        )}
      </div>
      
      {/* Reschedule info */}
      {workshop.rescheduleCount > 0 && workshop.rescheduleCount < workshop.maxReschedules && (
        <div className="text-xs text-gray-500 pt-2 border-t border-gray-200">
          {language === 'pl'
            ? `Przełożono ${workshop.rescheduleCount}× • Możesz jeszcze przełożyć ${workshop.maxReschedules - workshop.rescheduleCount}×`
            : `Rescheduled ${workshop.rescheduleCount}× • You can reschedule ${workshop.maxReschedules - workshop.rescheduleCount} more time(s)`}
        </div>
      )}
    </div>
  );
}
