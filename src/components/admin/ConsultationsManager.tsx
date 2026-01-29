import { useState, useMemo } from 'react';
import { Calendar, User, Clock, DollarSign, CheckCircle, XCircle, AlertTriangle, Search, Filter, ExternalLink, Video, MapPin, Palette, Camera, Wrench, Film, Scissors, Briefcase, History, Bell } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ConsultationDetailsModal } from '../brand/ConsultationDetailsModal';
import { ProposeRescheduleModal } from '../brand/ProposeRescheduleModal';
import { ConsultationChangesPanel } from './ConsultationChangesPanel';
import { ConsultationChangeHistory } from './ConsultationChangeHistory';
import { useI18n } from '../../contexts/I18nContext';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useUser } from '../../contexts/UserContext';
import { toast } from 'sonner';

type ConsultationStatus = 'SCHEDULED_AWAITING_CONFIRMATION' | 'CONFIRMED' | 'COMPLETED' | 'NO_SHOW' | 'CANCELLED' | 'RESCHEDULED';

type ConsultationType = 
  | 'BRAND_STRATEGY'           // Brand consultation (branding, positioning)
  | 'CREATIVE_DIRECTION'       // Creative direction (photography/video style)
  | 'PRE_PRODUCTION'           // Pre-production planning
  | 'LOCATION_SCOUTING'        // Location scouting and selection
  | 'TECHNICAL_SETUP'          // Technical consultation (gear, lighting)
  | 'POST_PRODUCTION';         // Post-production consultation (editing, retouch)

type ExtendedConsultation = {
  id: string;
  type: ConsultationType;
  clientId: string;
  clientName: string;
  contextId: string;           // brandId, orderId, projectId
  contextName: string;         // brandName, orderName, projectName
  talentId: string;
  talentName: string;
  duration: number;
  price: number;
  currency: string;
  scheduledDate?: string;
  scheduledTime?: string;      // Time of the consultation (e.g., "09:00")
  status: ConsultationStatus;
  meetingLink?: string;
  location?: string;
  notes?: string;
  bookingDate: string;
  confirmedAt?: string;
  completedAt?: string;
  noShowAt?: string;
  rescueBookingId?: string;
};

export function ConsultationsManager() {
  console.log('🟣 ConsultationsManager RENDERUJE SIĘ!');
  
  const { language } = useI18n();
  const { currencySymbol } = useCurrency();
  const { allUsers, user: currentUser } = useUser(); // GET CURRENT USER (admin)
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ConsultationStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<ConsultationType | 'all'>('all');
  const [selectedConsultation, setSelectedConsultation] = useState<ExtendedConsultation | null>(null);
  const [showProposeReschedule, setShowProposeReschedule] = useState(false);
  const [rescheduleConsultation, setRescheduleConsultation] = useState<ExtendedConsultation | null>(null); // ✅ Separate state for reschedule modal data
  const [activeTab, setActiveTab] = useState<'list' | 'changes' | 'history'>('list'); // NEW: Tab state
  const [historyConsultationId, setHistoryConsultationId] = useState<string | null>(null); // NEW: For history view
  
  console.log('🟣 ConsultationsManager state:', { searchQuery, statusFilter, typeFilter, selectedConsultation });

  // Aggregate all consultations from all users
  const allConsultations = useMemo(() => {
    console.log('🟣 Computing allConsultations, allUsers:', allUsers.length);
    const consultations: ExtendedConsultation[] = [];
    
    allUsers.forEach((user) => {
      // Brand consultations
      if (user.type === 'client' && user.profile?.myBrands) {
        user.profile.myBrands.forEach((brand) => {
          if (brand.consultationStatus?.isBooked) {
            const consultation = brand.consultationStatus;
            consultations.push({
              id: `${user.id}-${brand.id}-${consultation.bookingId}`,
              type: 'BRAND_STRATEGY',
              clientId: user.id,
              clientName: user.name,
              contextId: brand.id,
              contextName: brand.name,
              talentId: consultation.assignedSpecialistId || 'unknown',
              talentName: consultation.assignedSpecialistName || 'Specialist',
              duration: consultation.duration || 60,
              price: consultation.price || 0,
              currency: consultation.currency || 'PLN',
              scheduledDate: consultation.scheduledDate,
              scheduledTime: consultation.scheduledTime,
              status: consultation.status || 'SCHEDULED_AWAITING_CONFIRMATION',
              meetingLink: consultation.meetingLink,
              location: consultation.location,
              notes: consultation.notes,
              bookingDate: consultation.bookingDate || new Date().toISOString(),
              confirmedAt: consultation.confirmedAt,
              completedAt: consultation.completedAt,
              noShowAt: consultation.noShowAt,
              rescueBookingId: consultation.rescueBookingId
            });
          }
        });
      }

      // TODO: Add other consultation types from orders, projects, etc.
      // Example structure:
      // - PRE_PRODUCTION: from order.preProductionConsultation
      // - CREATIVE_DIRECTION: from order.creativeConsultation
      // - LOCATION_SCOUTING: from order.locationConsultation
      // - TECHNICAL_SETUP: from order.technicalConsultation
      // - POST_PRODUCTION: from order.postProductionConsultation
    });
    
    console.log('🟣 Found consultations:', consultations.length, consultations);
    
    return consultations.sort((a, b) => {
      // Sort by scheduled date (most recent first)
      if (a.scheduledDate && b.scheduledDate) {
        return new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime();
      }
      if (a.scheduledDate) return -1;
      if (b.scheduledDate) return 1;
      return new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime();
    });
  }, [allUsers]);

  // Filter consultations
  const filteredConsultations = useMemo(() => {
    return allConsultations.filter((consultation) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (
          !consultation.clientName.toLowerCase().includes(query) &&
          !consultation.contextName.toLowerCase().includes(query) &&
          !consultation.talentName.toLowerCase().includes(query)
        ) {
          return false;
        }
      }

      // Status filter
      if (statusFilter !== 'all' && consultation.status !== statusFilter) {
        return false;
      }

      // Type filter
      if (typeFilter !== 'all' && consultation.type !== typeFilter) {
        return false;
      }

      return true;
    });
  }, [allConsultations, searchQuery, statusFilter, typeFilter]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: allConsultations.length,
      confirmed: allConsultations.filter(c => c.status === 'CONFIRMED').length,
      completed: allConsultations.filter(c => c.status === 'COMPLETED').length,
      noShows: allConsultations.filter(c => c.status === 'NO_SHOW').length,
      cancelled: allConsultations.filter(c => c.status === 'CANCELLED').length,
      revenue: allConsultations
        .filter(c => c.status === 'COMPLETED' || c.status === 'CONFIRMED')
        .reduce((sum, c) => sum + c.price, 0),
      byType: {
        BRAND_STRATEGY: allConsultations.filter(c => c.type === 'BRAND_STRATEGY').length,
        CREATIVE_DIRECTION: allConsultations.filter(c => c.type === 'CREATIVE_DIRECTION').length,
        PRE_PRODUCTION: allConsultations.filter(c => c.type === 'PRE_PRODUCTION').length,
        LOCATION_SCOUTING: allConsultations.filter(c => c.type === 'LOCATION_SCOUTING').length,
        TECHNICAL_SETUP: allConsultations.filter(c => c.type === 'TECHNICAL_SETUP').length,
        POST_PRODUCTION: allConsultations.filter(c => c.type === 'POST_PRODUCTION').length
      }
    };
  }, [allConsultations]);

  const getStatusBadge = (status: ConsultationStatus) => {
    const badges: Record<ConsultationStatus, { color: string; label: string }> = {
      SCHEDULED_AWAITING_CONFIRMATION: { 
        color: 'bg-amber-100 text-amber-800', 
        label: language === 'pl' ? 'Oczekuje potwierdzenia' : 'Awaiting Confirmation' 
      },
      CONFIRMED: { 
        color: 'bg-blue-100 text-blue-800', 
        label: language === 'pl' ? 'Potwierdzona' : 'Confirmed' 
      },
      COMPLETED: { 
        color: 'bg-green-100 text-green-800', 
        label: language === 'pl' ? 'Ukończona' : 'Completed' 
      },
      NO_SHOW: { 
        color: 'bg-red-100 text-red-800', 
        label: language === 'pl' ? 'No-show' : 'No-show' 
      },
      CANCELLED: { 
        color: 'bg-gray-100 text-gray-800', 
        label: language === 'pl' ? 'Anulowana' : 'Cancelled' 
      },
      RESCHEDULED: { 
        color: 'bg-purple-100 text-purple-800', 
        label: language === 'pl' ? 'Przełożona' : 'Rescheduled' 
      }
    };
    return badges[status];
  };

  const getTypeInfo = (type: ConsultationType) => {
    const types: Record<ConsultationType, { icon: any; label: string; color: string }> = {
      BRAND_STRATEGY: { 
        icon: Palette, 
        label: language === 'pl' ? 'Brand Strategy' : 'Brand Strategy',
        color: 'text-purple-600'
      },
      CREATIVE_DIRECTION: { 
        icon: Camera, 
        label: language === 'pl' ? 'Creative Direction' : 'Creative Direction',
        color: 'text-blue-600'
      },
      PRE_PRODUCTION: { 
        icon: Briefcase, 
        label: language === 'pl' ? 'Pre-production' : 'Pre-production',
        color: 'text-green-600'
      },
      LOCATION_SCOUTING: { 
        icon: MapPin, 
        label: language === 'pl' ? 'Location Scouting' : 'Location Scouting',
        color: 'text-orange-600'
      },
      TECHNICAL_SETUP: { 
        icon: Wrench, 
        label: language === 'pl' ? 'Technical Setup' : 'Technical Setup',
        color: 'text-gray-600'
      },
      POST_PRODUCTION: { 
        icon: Scissors, 
        label: language === 'pl' ? 'Post-production' : 'Post-production',
        color: 'text-pink-600'
      }
    };
    return types[type];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">
            {language === 'pl' ? 'Consultations Manager' : 'Consultations Manager'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'pl' 
              ? 'Zarządzaj wszystkimi typami konsultacji w systemie' 
              : 'Manage all types of consultations in the system'}
          </p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-600">
              {language === 'pl' ? 'Wszystkie' : 'Total'}
            </span>
          </div>
          <p className="text-2xl font-medium text-gray-900">{stats.total}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-gray-600">
              {language === 'pl' ? 'Potwierdzone' : 'Confirmed'}
            </span>
          </div>
          <p className="text-2xl font-medium text-blue-900">{stats.confirmed}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs text-gray-600">
              {language === 'pl' ? 'Ukończone' : 'Completed'}
            </span>
          </div>
          <p className="text-2xl font-medium text-green-900">{stats.completed}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-xs text-gray-600">No-shows</span>
          </div>
          <p className="text-2xl font-medium text-red-900">{stats.noShows}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-gray-600" />
            <span className="text-xs text-gray-600">
              {language === 'pl' ? 'Anulowane' : 'Cancelled'}
            </span>
          </div>
          <p className="text-2xl font-medium text-gray-900">{stats.cancelled}</p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-green-600" />
            <span className="text-xs text-gray-600">Revenue</span>
          </div>
          <p className="text-2xl font-medium text-green-900">
            {currencySymbol}{stats.revenue.toLocaleString()}
          </p>
        </Card>
      </div>

      {/* Consultation Types Breakdown */}
      <Card className="p-4">
        <h3 className="text-sm font-medium text-gray-900 mb-3">
          {language === 'pl' ? 'Breakdown by Type' : 'Breakdown by Type'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          {(Object.keys(stats.byType) as ConsultationType[]).map((type) => {
            const typeInfo = getTypeInfo(type);
            const Icon = typeInfo.icon;
            return (
              <div key={type} className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${typeInfo.color}`} />
                <div>
                  <p className="text-xs text-gray-600">{typeInfo.label}</p>
                  <p className="text-sm font-medium text-gray-900">{stats.byType[type]}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={language === 'pl' ? 'Szukaj klienta, kontekstu, talenta...' : 'Search client, context, talent...'}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as ConsultationType | 'all')}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">{language === 'pl' ? 'Wszystkie typy' : 'All types'}</option>
              <option value="BRAND_STRATEGY">{language === 'pl' ? 'Brand Strategy' : 'Brand Strategy'}</option>
              <option value="CREATIVE_DIRECTION">{language === 'pl' ? 'Creative Direction' : 'Creative Direction'}</option>
              <option value="PRE_PRODUCTION">{language === 'pl' ? 'Pre-production' : 'Pre-production'}</option>
              <option value="LOCATION_SCOUTING">{language === 'pl' ? 'Location Scouting' : 'Location Scouting'}</option>
              <option value="TECHNICAL_SETUP">{language === 'pl' ? 'Technical Setup' : 'Technical Setup'}</option>
              <option value="POST_PRODUCTION">{language === 'pl' ? 'Post-production' : 'Post-production'}</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as ConsultationStatus | 'all')}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
            >
              <option value="all">{language === 'pl' ? 'Wszystkie statusy' : 'All statuses'}</option>
              <option value="SCHEDULED_AWAITING_CONFIRMATION">
                {language === 'pl' ? 'Oczekuje potwierdzenia' : 'Awaiting Confirmation'}
              </option>
              <option value="CONFIRMED">{language === 'pl' ? 'Potwierdzone' : 'Confirmed'}</option>
              <option value="COMPLETED">{language === 'pl' ? 'Ukończone' : 'Completed'}</option>
              <option value="NO_SHOW">No-show</option>
              <option value="CANCELLED">{language === 'pl' ? 'Anulowane' : 'Cancelled'}</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Consultations List */}
      {filteredConsultations.length === 0 ? (
        <Card className="p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {language === 'pl' ? 'Brak konsultacji' : 'No consultations'}
          </h3>
          <p className="text-sm text-gray-600">
            {language === 'pl' 
              ? 'Nie znaleziono konsultacji pasujących do kryteriów wyszukiwania' 
              : 'No consultations found matching your search criteria'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredConsultations.map((consultation) => {
            const statusBadge = getStatusBadge(consultation.status);
            const typeInfo = getTypeInfo(consultation.type);
            const TypeIcon = typeInfo.icon;
            const isUpcoming = consultation.scheduledDate && new Date(consultation.scheduledDate) > new Date();

            return (
              <div
                key={consultation.id}
                className={`p-4 hover:shadow-md transition-shadow cursor-pointer border rounded-lg bg-white ${
                  consultation.status === 'NO_SHOW' ? 'border-red-300 bg-red-50' : 'border-gray-200'
                }`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedConsultation(consultation);
                }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2 flex-wrap">
                      <Badge className={statusBadge.color}>
                        {statusBadge.label}
                      </Badge>
                      <Badge className="bg-gray-100 text-gray-800 flex items-center gap-1">
                        <TypeIcon className={`w-3 h-3 ${typeInfo.color}`} />
                        {typeInfo.label}
                      </Badge>
                      {isUpcoming && (
                        <Badge className="bg-blue-100 text-blue-800">
                          {language === 'pl' ? '🔜 Nadchodząca' : '🔜 Upcoming'}
                        </Badge>
                      )}
                      {consultation.rescueBookingId && (
                        <Badge className="bg-purple-100 text-purple-800">
                          {language === 'pl' ? '🆘 Rescue' : '🆘 Rescue'}
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-sm font-medium text-gray-900 mb-2">
                      {consultation.contextName}
                    </h3>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <p className="text-gray-600 mb-1">
                          {language === 'pl' ? 'Klient' : 'Client'}
                        </p>
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-900">{consultation.clientName}</span>
                        </div>
                      </div>

                      <div>
                        <p className="text-gray-600 mb-1">
                          {language === 'pl' ? 'Specjalista' : 'Specialist'}
                        </p>
                        <span className="text-gray-900">{consultation.talentName}</span>
                      </div>

                      <div>
                        <p className="text-gray-600 mb-1">
                          {language === 'pl' ? 'Data' : 'Date'}
                        </p>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-900">
                            {consultation.scheduledDate || (language === 'pl' ? 'Brak terminu' : 'No date')}
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-gray-600 mb-1">
                          {language === 'pl' ? 'Czas' : 'Duration'}
                        </p>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span className="text-gray-900">{consultation.duration} min</span>
                        </div>
                      </div>
                    </div>

                    {consultation.meetingLink && (
                      <div className="mt-2 flex items-center gap-2">
                        <Video className="w-3 h-3 text-blue-600" />
                        <a
                          href={consultation.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                        >
                          {language === 'pl' ? 'Link do spotkania' : 'Meeting link'}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    )}

                    {consultation.location && (
                      <div className="mt-2 flex items-center gap-2">
                        <MapPin className="w-3 h-3 text-purple-600" />
                        <span className="text-xs text-gray-700">{consultation.location}</span>
                      </div>
                    )}
                  </div>

                  <div className="text-right flex-shrink-0">
                    <p className="text-lg font-medium text-gray-900">
                      {currencySymbol}{consultation.price.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">
                      {language === 'pl' ? 'Opłacono' : 'Paid'}
                    </p>
                  </div>
                </div>

                {consultation.notes && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <p className="text-xs text-gray-600">
                      <strong>{language === 'pl' ? 'Notatki:' : 'Notes:'}</strong> {consultation.notes}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Details Modal */}
      {(() => {
        console.log('🟢 Checking modal render:', {
          selectedConsultation,
          hasSelected: !!selectedConsultation,
          type: selectedConsultation?.type,
          typeMatch: selectedConsultation?.type === 'BRAND_STRATEGY',
          currentUser,
          hasCurrentUser: !!currentUser,
          allData: selectedConsultation
        });

        if (!selectedConsultation) {
          console.log('🔴 No selectedConsultation');
          return null;
        }

        // ✅ FALLBACK: If no currentUser, use first admin from allUsers
        const userToUse = currentUser || allUsers.find(u => u.type === 'admin');
        
        if (!userToUse) {
          console.log('🔴 No currentUser and no admin user found in allUsers');
          return null;
        }
        
        console.log('🟢 Using user:', userToUse);

        console.log('🟢 Has selectedConsultation, type is:', selectedConsultation.type);

        if (selectedConsultation.type !== 'BRAND_STRATEGY') {
          console.log('🔴 Type is not BRAND_STRATEGY:', selectedConsultation.type);
          return null;
        }

        console.log('🟢 Type matches! Rendering modal!');

        // Map ExtendedConsultation to ConsultationStatus format for the modal
        // Determine if it's 'short' or 'full' based on duration
        const consultationType: 'short' | 'full' = selectedConsultation.duration <= 120 ? 'short' : 'full';
        
        return (
          <ConsultationDetailsModal
            isOpen={true}
            onClose={() => {
              console.log('🔵 Modal onClose called');
              setSelectedConsultation(null);
            }}
            consultation={{
              isBooked: true,
              type: consultationType,
              scheduledDate: selectedConsultation.scheduledDate,
              scheduledTime: selectedConsultation.scheduledTime,
              isPaid: true,
              price: selectedConsultation.price,
              duration: selectedConsultation.duration,
              currency: selectedConsultation.currency,
              status: selectedConsultation.status,
              bookingDate: selectedConsultation.bookingDate,
              bookingId: selectedConsultation.id,
              assignedSpecialistId: selectedConsultation.talentId,
              assignedSpecialistName: selectedConsultation.talentName,
              brandId: selectedConsultation.contextId,
              brandName: selectedConsultation.contextName,
              meetingLink: selectedConsultation.meetingLink,
              location: selectedConsultation.location,
              notes: selectedConsultation.notes,
              confirmedAt: selectedConsultation.confirmedAt,
              completedAt: selectedConsultation.completedAt,
              noShowAt: selectedConsultation.noShowAt,
              rescueBookingId: selectedConsultation.rescueBookingId
            }}
            user={userToUse} // ✅ Use userToUse (with fallback) instead of currentUser
            language={language}
            onViewSpecialistProfile={(specialistId) => {
              console.log('View specialist profile:', specialistId);
            }}
            onProposeReschedule={() => {
              console.log('🟢 onProposeReschedule clicked - opening propose reschedule modal');
              setSelectedConsultation(null); // ✅ Close first modal
              setShowProposeReschedule(true);
              setRescheduleConsultation(selectedConsultation); // ✅ Store consultation data for the reschedule modal
            }}
          />
        );
      })()}

      {/* Propose Reschedule Modal */}
      {showProposeReschedule && rescheduleConsultation && rescheduleConsultation.type === 'BRAND_STRATEGY' && (() => {
        const adminUser = allUsers.find(u => u.type === 'admin');
        
        if (!adminUser) {
          console.error('❌ No admin user found for ProposeRescheduleModal');
          return null;
        }
        
        return (
          <ProposeRescheduleModal
            consultationId={rescheduleConsultation.id}
            brandName={rescheduleConsultation.contextName}
            currentDate={rescheduleConsultation.scheduledDate || ''}
            currentTime={rescheduleConsultation.scheduledTime || '09:00'}
            duration={rescheduleConsultation.duration}
            currentUser={{ id: adminUser.id, name: adminUser.name, type: 'admin' }}
            onClose={() => {
              console.log('🔵 ProposeRescheduleModal onClose called');
              setShowProposeReschedule(false);
              setRescheduleConsultation(null); // ✅ Clear reschedule data
            }}
            onPropose={(newDate, newTime, reason, proposedBy, status) => {
              console.log('✅ Admin proposed reschedule:', { newDate, newTime, reason, proposedBy, status });
              
              // Find the client user and update their brand consultation
              const clientUser = allUsers.find(u => u.id === rescheduleConsultation.clientId);
              if (clientUser?.profile?.myBrands) {
                const brand = clientUser.profile.myBrands.find(b => b.id === rescheduleConsultation.contextId);
                if (brand?.consultationStatus) {
                  const [hours, minutes] = newTime.split(':');
                  const proposedDateTime = new Date(`${newDate}T${hours}:${minutes}:00`);
                  
                  // Create reschedule proposal
                  brand.consultationStatus.rescheduleProposal = {
                    proposedBy: proposedBy,
                    proposedByUserId: adminUser.id,
                    proposedByUserName: adminUser.name,
                    proposedDate: newDate,
                    proposedTime: newTime,
                    proposedDateTime: proposedDateTime.toISOString(),
                    reason,
                    status: status,
                    proposedAt: new Date().toISOString()
                  };
                  
                  console.log('✅ Reschedule proposal saved to brand:', {
                    clientId: clientUser.id,
                    brandId: brand.id,
                    proposal: brand.consultationStatus.rescheduleProposal
                  });
                  
                  toast.success(
                    language === 'pl'
                      ? `Propozycja zmiany terminu wysłana do ${clientUser.name}`
                      : `Reschedule proposal sent to ${clientUser.name}`
                  );
                }
              }
              
              setShowProposeReschedule(false);
              setRescheduleConsultation(null);
            }}
          />
        );
      })()}
    </div>
  );
}