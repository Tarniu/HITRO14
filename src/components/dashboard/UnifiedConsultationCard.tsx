import { Calendar, Clock, Video, Phone, Users, Palette, Film, FileText, ExternalLink, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { UnifiedConsultation, isPastButNeedsUpdate, hasYearMismatch, getSuggestedDate } from '../../hooks/useUnifiedConsultations';
import { useI18n } from '../../contexts/I18nContext';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { motion } from 'motion/react';

type UnifiedConsultationCardProps = {
  consultation: UnifiedConsultation;
  onReschedule?: (consultationId: string) => void;
  onJoinMeeting?: (link: string) => void;
  onViewDetails?: (consultationId: string) => void;
};

export function UnifiedConsultationCard({
  consultation,
  onReschedule,
  onJoinMeeting,
  onViewDetails
}: UnifiedConsultationCardProps) {
  const { language } = useI18n();
  
  const getTypeIcon = () => {
    switch (consultation.type) {
      case 'BRAND_CONSULTATION': return Palette;
      case 'PRODUCER_CALL': return Film;
      case 'BRIEF_CONSULTATION': return FileText;
      default: return Video;
    }
  };
  
  const getTypeLabel = () => {
    switch (consultation.type) {
      case 'BRAND_CONSULTATION':
        return language === 'pl' ? '🎨 Brand Consultation' : '🎨 Brand Consultation';
      case 'PRODUCER_CALL':
        return language === 'pl' ? '🎬 Rozmowa z producentem' : '🎬 Producer Call';
      case 'BRIEF_CONSULTATION':
        return language === 'pl' ? '📋 Doprecyzowanie briefu' : '📋 Brief Consultation';
      default:
        return consultation.type;
    }
  };
  
  const getTypeBadgeColor = () => {
    switch (consultation.type) {
      case 'BRAND_CONSULTATION': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'PRODUCER_CALL': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'BRIEF_CONSULTATION': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  const getStatusBadge = () => {
    switch (consultation.status) {
      case 'AWAITING':
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border border-yellow-200">
            {language === 'pl' ? 'Czeka na potwierdzenie' : 'Awaiting Confirmation'}
          </Badge>
        );
      case 'CONFIRMED':
        return (
          <Badge className="bg-green-100 text-green-800 border border-green-200">
            <CheckCircle className="w-3 h-3 inline mr-1" />
            {language === 'pl' ? 'Potwierdzona' : 'Confirmed'}
          </Badge>
        );
      case 'COMPLETED':
        return (
          <Badge className="bg-blue-100 text-blue-800 border border-blue-200">
            {language === 'pl' ? 'Zakończona' : 'Completed'}
          </Badge>
        );
      case 'NO_SHOW':
        return (
          <Badge className="bg-red-100 text-red-800 border border-red-200">
            {language === 'pl' ? 'Nie odbyła się' : 'No-show'}
          </Badge>
        );
      case 'CANCELLED':
        return (
          <Badge className="bg-gray-100 text-gray-800 border border-gray-200">
            {language === 'pl' ? 'Anulowana' : 'Cancelled'}
          </Badge>
        );
      case 'RESCHEDULED':
        return (
          <Badge className="bg-orange-100 text-orange-800 border border-orange-200">
            {language === 'pl' ? 'Przełożona' : 'Rescheduled'}
          </Badge>
        );
      default:
        return <Badge>{consultation.status}</Badge>;
    }
  };
  
  const getCallTypeIcon = () => {
    switch (consultation.callType) {
      case 'video': return Video;
      case 'phone': return Phone;
      case 'in-person': return Users;
      default: return Video;
    }
  };
  
  const getCallTypeLabel = () => {
    switch (consultation.callType) {
      case 'video': return language === 'pl' ? 'Wideorozmowa' : 'Video call';
      case 'phone': return language === 'pl' ? 'Telefon' : 'Phone';
      case 'in-person': return language === 'pl' ? 'Osobiście' : 'In person';
      default: return consultation.callType;
    }
  };
  
  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString(
      language === 'pl' ? 'pl-PL' : 'en-US',
      { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }
    );
  };
  
  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString(
      language === 'pl' ? 'pl-PL' : 'en-US',
      { hour: '2-digit', minute: '2-digit' }
    );
  };
  
  const TypeIcon = getTypeIcon();
  const CallTypeIcon = getCallTypeIcon();
  const needsUpdate = isPastButNeedsUpdate(consultation);
  const yearMismatch = hasYearMismatch(consultation);
  const suggestedDate = yearMismatch ? getSuggestedDate(consultation) : null;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="p-5 hover:shadow-md transition-shadow">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center">
              <TypeIcon className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-xs px-2 py-0.5 rounded-full border ${getTypeBadgeColor()}`}>
                  {getTypeLabel()}
                </span>
              </div>
              {consultation.relatedTo && (
                <p className="text-sm text-gray-700">
                  {consultation.relatedTo.name}
                </p>
              )}
            </div>
          </div>
          {getStatusBadge()}
        </div>
        
        {/* Date & Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-gray-700">{formatDateTime(consultation.scheduledDateTime)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
            <span className="text-gray-700">
              {formatTime(consultation.scheduledDateTime)} ({consultation.duration} min)
            </span>
          </div>
          
          {consultation.callType && (
            <div className="flex items-center gap-2 text-sm">
              <CallTypeIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-700">{getCallTypeLabel()}</span>
            </div>
          )}
          
          {consultation.specialistName && (
            <div className="flex items-center gap-2 text-sm">
              <Users className="w-4 h-4 text-gray-400 flex-shrink-0" />
              <span className="text-gray-700">
                {consultation.specialistName} {consultation.specialistRole && `(${consultation.specialistRole})`}
              </span>
            </div>
          )}
        </div>
        
        {/* Topics */}
        {consultation.topics && consultation.topics.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-gray-600 mb-2">
              {language === 'pl' ? 'Tematy do omówienia:' : 'Topics to discuss:'}
            </p>
            <div className="flex flex-wrap gap-2">
              {consultation.topics.map((topic, index) => (
                <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                  {topic}
                </span>
              ))}
            </div>
          </div>
        )}
        
        {/* Notes */}
        {consultation.notes && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-600 mb-1">
              {language === 'pl' ? 'Dodatkowe uwagi:' : 'Additional notes:'}
            </p>
            <p className="text-sm text-gray-700">{consultation.notes}</p>
          </div>
        )}
        
        {/* Year mismatch warning - CRITICAL */}
        {yearMismatch && suggestedDate && (
          <div className="mb-4 p-4 bg-red-50 border-2 border-red-300 rounded-lg">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-900 mb-1">
                  {language === 'pl' 
                    ? '⚠️ Podejrzenie błędnego roku' 
                    : '⚠️ Year mismatch detected'}
                </p>
                <p className="text-xs text-red-800 mb-2">
                  {language === 'pl'
                    ? 'Termin wygląda na zapisany w przeszłym roku. Sprawdź szczegóły lub przełóż termin.'
                    : 'Date appears to be recorded in the wrong year. Please check details or reschedule.'}
                </p>
                <div className="text-xs text-red-700 bg-white px-2 py-1 rounded border border-red-200">
                  {language === 'pl' ? 'Sugerowana data' : 'Suggested date'}: <strong>{formatDateTime(suggestedDate)}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Past but needs update warning */}
        {needsUpdate && !yearMismatch && (
          <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-900">
                  {language === 'pl' 
                    ? 'Termin minął — wymaga aktualizacji' 
                    : 'Date passed — needs update'}
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Confirmed info */}
        {consultation.status === 'CONFIRMED' && consultation.meetingLink && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center gap-2 text-sm text-green-900">
              <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
              <span>
                {language === 'pl'
                  ? 'Rozmowa została potwierdzona. Link do spotkania dostępny.'
                  : 'Call has been confirmed. Meeting link available.'}
              </span>
            </div>
          </div>
        )}
        
        {/* Actions */}
        <div className="flex flex-wrap gap-2">
          {/* Join Meeting button */}
          {consultation.meetingLink && consultation.status === 'CONFIRMED' && onJoinMeeting && (
            <button
              onClick={() => onJoinMeeting(consultation.meetingLink!)}
              className="flex items-center gap-2 px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <Video className="w-4 h-4" />
              {language === 'pl' ? 'Dołącz / Otwórz' : 'Join / Open'}
              <ExternalLink className="w-3 h-3" />
            </button>
          )}
          
          {/* Request link button */}
          {consultation.status === 'AWAITING' && !consultation.meetingLink && (
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm border-2 border-indigo-300 text-indigo-700 rounded-lg hover:bg-indigo-50 transition-colors"
            >
              {language === 'pl' ? 'Poproś o link' : 'Request link'}
            </button>
          )}
          
          {/* Reschedule button */}
          {needsUpdate && onReschedule && (
            <button
              onClick={() => onReschedule(consultation.id)}
              className="flex items-center gap-2 px-4 py-2 text-sm border-2 border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              {language === 'pl' ? 'Umów ponownie' : 'Reschedule'}
            </button>
          )}
          
          {/* Details button */}
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(consultation.id)}
              className="flex items-center gap-2 px-4 py-2 text-sm border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {language === 'pl' ? 'Szczegóły' : 'Details'}
            </button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}