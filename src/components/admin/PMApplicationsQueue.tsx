import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { TalentApplication } from '../../types/talentApplication';
import { loadAllApplications, sortApplications } from '../../services/talentApplicationService';
import { 
  Search, 
  Filter, 
  ChevronDown,
  Briefcase,
  Calendar,
  Clock,
  Award,
  CheckCircle,
  XCircle,
  Eye,
  AlertCircle,
  Users,
  MessageSquare,
  TrendingUp
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface PMApplicationsQueueProps {
  onReviewPM: (application: TalentApplication) => void;
}

type PMStatus = 'pending' | 'approved' | 'rejected' | 'all';

export function PMApplicationsQueue({ onReviewPM }: PMApplicationsQueueProps) {
  const { language } = useI18n();
  const [applications, setApplications] = useState<TalentApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PMStatus>('pending');
  const [minExperience, setMinExperience] = useState<number>(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    loadPMApplications();
  }, []);

  const loadPMApplications = () => {
    const allApps = loadAllApplications();
    // Filter tylko aplikacje PM
    const pmApps = allApps.filter(app => app.applyingForPM === true);
    setApplications(pmApps);
  };

  // Filter and search
  const filteredApps = useMemo(() => {
    let result = applications;

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(app => 
        app.firstName.toLowerCase().includes(query) ||
        app.lastName.toLowerCase().includes(query) ||
        app.email.toLowerCase().includes(query)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(app => app.pmApplicationStatus === statusFilter);
    }

    // Experience filter
    if (minExperience > 0) {
      result = result.filter(app => (app.pmYearsExperience || 0) >= minExperience);
    }

    // Sort by newest
    return sortApplications(result, 'newest');
  }, [applications, searchQuery, statusFilter, minExperience]);

  // Stats
  const stats = useMemo(() => {
    const pending = applications.filter(a => a.pmApplicationStatus === 'pending').length;
    const approved = applications.filter(a => a.pmApplicationStatus === 'approved').length;
    const rejected = applications.filter(a => a.pmApplicationStatus === 'rejected').length;
    
    return { total: applications.length, pending, approved, rejected };
  }, [applications]);

  const getPMStatusBadge = (status: string | undefined) => {
    const badges = {
      pending: { label: language === 'pl' ? 'Oczekujący' : 'Pending', color: 'bg-yellow-100 text-yellow-700' },
      approved: { label: language === 'pl' ? 'Zatwierdzony' : 'Approved', color: 'bg-green-100 text-green-700' },
      rejected: { label: language === 'pl' ? 'Odrzucony' : 'Rejected', color: 'bg-red-100 text-red-700' },
    };
    return badges[status as keyof typeof badges] || badges.pending;
  };

  const handleSelectAll = () => {
    if (selectedIds.length === filteredApps.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredApps.map(app => app.id));
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(sid => sid !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Empty state
  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <Briefcase className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {language === 'pl' ? 'Brak aplikacji PM' : 'No PM Applications'}
        </h3>
        <p className="text-gray-500 text-center max-w-md">
          {language === 'pl' 
            ? 'Nikt jeszcze nie aplikował na Production Managera'
            : 'No one has applied for Production Manager yet'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Users className="w-8 h-8 text-blue-600" />
          {language === 'pl' ? 'Aplikacje Production Manager' : 'Production Manager Applications'}
        </h1>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Przeglądaj i oceniaj kandydatów na PM'
            : 'Review and evaluate PM candidates'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-medium text-gray-500">
              {language === 'pl' ? 'Wszystkie' : 'Total'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-yellow-600" />
            <span className="text-xs font-medium text-yellow-700">
              {language === 'pl' ? 'Oczekujące' : 'Pending'}
            </span>
          </div>
          <div className="text-2xl font-bold text-yellow-900">{stats.pending}</div>
        </div>

        <div className="bg-green-50 rounded-lg border border-green-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-xs font-medium text-green-700">
              {language === 'pl' ? 'Zatwierdzone' : 'Approved'}
            </span>
          </div>
          <div className="text-2xl font-bold text-green-900">{stats.approved}</div>
        </div>

        <div className="bg-red-50 rounded-lg border border-red-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <XCircle className="w-4 h-4 text-red-600" />
            <span className="text-xs font-medium text-red-700">
              {language === 'pl' ? 'Odrzucone' : 'Rejected'}
            </span>
          </div>
          <div className="text-2xl font-bold text-red-900">{stats.rejected}</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'pl' ? 'Szukaj po nazwisku, email...' : 'Search by name, email...'}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Status Filter */}
        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as PMStatus)}
            className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="all">{language === 'pl' ? 'Wszystkie statusy' : 'All statuses'}</option>
            <option value="pending">{language === 'pl' ? 'Oczekujące' : 'Pending'}</option>
            <option value="approved">{language === 'pl' ? 'Zatwierdzone' : 'Approved'}</option>
            <option value="rejected">{language === 'pl' ? 'Odrzucone' : 'Rejected'}</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>

        {/* Experience Filter */}
        <div className="relative">
          <select
            value={minExperience}
            onChange={(e) => setMinExperience(Number(e.target.value))}
            className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="0">{language === 'pl' ? 'Dowolne doświadczenie' : 'Any experience'}</option>
            <option value="2">{language === 'pl' ? 'Min. 2 lata' : 'Min. 2 years'}</option>
            <option value="3">{language === 'pl' ? 'Min. 3 lata' : 'Min. 3 years'}</option>
            <option value="5">{language === 'pl' ? 'Min. 5 lat' : 'Min. 5 years'}</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-blue-900">
            {language === 'pl' 
              ? `Wybrano ${selectedIds.length} kandydatów`
              : `${selectedIds.length} candidates selected`}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setSelectedIds([])}>
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredApps.length && filteredApps.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Kandydat' : 'Candidate'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Doświadczenie' : 'Experience'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Kompetencje' : 'Competencies'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Dostępność' : 'Availability'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Status' : 'Status'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Wysłano' : 'Submitted'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Akcje' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredApps.map(app => {
                const statusBadge = getPMStatusBadge(app.pmApplicationStatus);
                const hasDescription = app.pmProjectDescription && app.pmProjectDescription.length > 0;
                const hasAgreements = app.pmCommunicationAgreed && app.pmAvailabilityAgreed;
                
                return (
                  <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(app.id)}
                        onChange={() => handleSelectOne(app.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                          {app.firstName[0]}{app.lastName[0]}
                        </div>
                        <div>
                          <div className="font-medium text-gray-900">
                            {app.firstName} {app.lastName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {app.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <Award className="w-4 h-4 text-blue-600" />
                        <span className="font-semibold text-gray-900">
                          {app.pmYearsExperience || 0} {language === 'pl' ? 'lat' : 'years'}
                        </span>
                      </div>
                      {(app.pmYearsExperience || 0) < 2 && (
                        <Badge className="bg-red-100 text-red-700 text-xs mt-1">
                          {language === 'pl' ? 'Poniżej minimum' : 'Below minimum'}
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1">
                          {app.pmCommunicationAgreed ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="text-xs text-gray-600">
                            {language === 'pl' ? 'Komunikacja' : 'Communication'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {hasDescription ? (
                            <CheckCircle className="w-4 h-4 text-green-600" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-600" />
                          )}
                          <span className="text-xs text-gray-600">
                            {language === 'pl' ? 'Opis' : 'Description'}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="space-y-1">
                        <div className="text-sm font-medium text-gray-900">
                          {app.hoursPerWeek}h/{language === 'pl' ? 'tyg' : 'week'}
                        </div>
                        {app.pmAvailabilityAgreed ? (
                          <Badge className="bg-green-100 text-green-700 text-xs">
                            {language === 'pl' ? 'Rozszerzona' : 'Extended'}
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-600 text-xs">
                            {language === 'pl' ? 'Standardowa' : 'Standard'}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge className={statusBadge.color}>
                        {statusBadge.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm text-gray-600">
                        {new Date(app.submittedAt).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US')}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Button
                        size="sm"
                        onClick={() => onReviewPM(app)}
                        className="flex items-center gap-1"
                      >
                        <Eye className="w-4 h-4" />
                        {language === 'pl' ? 'Przejrzyj' : 'Review'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Empty filtered state */}
      {filteredApps.length === 0 && applications.length > 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Brak wyników' : 'No results'}
          </h3>
          <p className="text-gray-500 mb-4">
            {language === 'pl' 
              ? 'Nie znaleziono kandydatów pasujących do filtrów'
              : 'No candidates match your filters'}
          </p>
          <Button 
            onClick={() => { 
              setSearchQuery(''); 
              setStatusFilter('all'); 
              setMinExperience(0); 
            }} 
            variant="outline"
          >
            {language === 'pl' ? 'Wyczyść filtry' : 'Clear filters'}
          </Button>
        </div>
      )}
    </div>
  );
}
