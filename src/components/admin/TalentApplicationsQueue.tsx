import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  TalentApplication, 
  ApplicationStatus, 
  ApplicationFilters, 
  ApplicationSort,
  RiskFlag,
  VerificationLevel 
} from '../../types/talentApplication';
import {
  loadAllApplications,
  filterApplications,
  sortApplications,
  getApplicationStats
} from '../../services/talentApplicationService';
import { 
  Search, 
  Filter, 
  ChevronDown, 
  UserCheck, 
  UserX, 
  AlertCircle,
  Mail,
  Calendar,
  MapPin,
  Briefcase,
  Shield,
  TrendingUp,
  CheckCircle,
  XCircle,
  Clock,
  Eye
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface TalentApplicationsQueueProps {
  onReviewApplication: (application: TalentApplication) => void;
}

export function TalentApplicationsQueue({ onReviewApplication }: TalentApplicationsQueueProps) {
  const { language } = useI18n();
  const [applications, setApplications] = useState<TalentApplication[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<ApplicationFilters>({});
  const [sort, setSort] = useState<ApplicationSort>('newest');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  // Load applications
  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    const apps = loadAllApplications();
    setApplications(apps);
  };

  // Filter and sort
  const filteredAndSorted = useMemo(() => {
    let result = applications;

    // Search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(app => 
        app.firstName.toLowerCase().includes(query) ||
        app.lastName.toLowerCase().includes(query) ||
        app.email.toLowerCase().includes(query) ||
        app.city.toLowerCase().includes(query) ||
        app.selectedRoles.some(role => role.toLowerCase().includes(query))
      );
    }

    // Filters
    result = filterApplications(result, filters);

    // Sort
    result = sortApplications(result, sort);

    return result;
  }, [applications, searchQuery, filters, sort]);

  // Stats
  const stats = useMemo(() => getApplicationStats(), [applications]);

  // Get unique values for filters
  const uniqueRoles = useMemo(() => {
    const roles = new Set<string>();
    applications.forEach(app => app.selectedRoles.forEach(role => roles.add(role)));
    return Array.from(roles).sort();
  }, [applications]);

  const uniqueCities = useMemo(() => {
    const cities = new Set<string>();
    applications.forEach(app => cities.add(app.city));
    return Array.from(cities).sort();
  }, [applications]);

  const handleSelectAll = () => {
    if (selectedIds.length === filteredAndSorted.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredAndSorted.map(app => app.id));
    }
  };

  const handleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(sid => sid !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const getStatusBadge = (status: ApplicationStatus) => {
    const badges = {
      new: { label: language === 'pl' ? 'Nowy' : 'New', color: 'bg-blue-100 text-blue-700' },
      in_review: { label: language === 'pl' ? 'W trakcie' : 'In Review', color: 'bg-yellow-100 text-yellow-700' },
      awaiting_talent: { label: language === 'pl' ? 'Czeka na talent' : 'Awaiting Talent', color: 'bg-orange-100 text-orange-700' },
      approved: { label: language === 'pl' ? 'Zatwierdzony' : 'Approved', color: 'bg-green-100 text-green-700' },
      rejected: { label: language === 'pl' ? 'Odrzucony' : 'Rejected', color: 'bg-red-100 text-red-700' },
    };
    return badges[status];
  };

  const getRiskFlagBadge = (flag: RiskFlag) => {
    const badges = {
      no_portfolio: { label: language === 'pl' ? 'Brak portfolio' : 'No portfolio', color: 'bg-red-50 text-red-600' },
      no_availability: { label: language === 'pl' ? 'Brak dostępności' : 'No availability', color: 'bg-orange-50 text-orange-600' },
      low_rate: { label: language === 'pl' ? 'Niska stawka' : 'Low rate', color: 'bg-yellow-50 text-yellow-600' },
      identity_pending: { label: language === 'pl' ? 'Brak weryfikacji' : 'Identity pending', color: 'bg-purple-50 text-purple-600' },
      incomplete_profile: { label: language === 'pl' ? 'Niepełny profil' : 'Incomplete profile', color: 'bg-gray-50 text-gray-600' },
      suspicious_data: { label: language === 'pl' ? 'Podejrzane dane' : 'Suspicious data', color: 'bg-red-50 text-red-600' },
    };
    return badges[flag];
  };

  const getVerificationBadge = (level: VerificationLevel) => {
    const badges = {
      0: { label: 'L0', color: 'bg-gray-100 text-gray-600', icon: '○' },
      1: { label: 'L1', color: 'bg-blue-100 text-blue-700', icon: '◔' },
      2: { label: 'L2', color: 'bg-green-100 text-green-700', icon: '◑' },
      3: { label: 'L3', color: 'bg-purple-100 text-purple-700', icon: '●' },
    };
    return badges[level];
  };

  // Empty state
  if (applications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <UserCheck className="w-16 h-16 text-gray-300 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {language === 'pl' ? 'Brak nowych aplikacji' : 'No new applications'}
        </h3>
        <p className="text-gray-500 text-center max-w-md">
          {language === 'pl' 
            ? 'Wszystkie aplikacje zostały przetworzone. Jesteś na bieżąco! 🎉'
            : 'All applications have been processed. You\'re up to date! 🎉'}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {language === 'pl' ? 'Aplikacje Talentów' : 'Talent Applications'}
        </h1>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Przeglądaj i zarządzaj wnioskami talentów'
            : 'Review and manage talent applications'}
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-xs font-medium text-gray-500">
              {language === 'pl' ? 'Wszystkie' : 'Total'}
            </span>
          </div>
          <div className="text-2xl font-bold text-gray-900">{stats.total}</div>
        </div>

        <div className="bg-blue-50 rounded-lg border border-blue-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-blue-600" />
            <span className="text-xs font-medium text-blue-700">
              {language === 'pl' ? 'Nowe' : 'New'}
            </span>
          </div>
          <div className="text-2xl font-bold text-blue-900">{stats.new}</div>
        </div>

        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Eye className="w-4 h-4 text-yellow-600" />
            <span className="text-xs font-medium text-yellow-700">
              {language === 'pl' ? 'W trakcie' : 'In Review'}
            </span>
          </div>
          <div className="text-2xl font-bold text-yellow-900">{stats.inReview}</div>
        </div>

        <div className="bg-orange-50 rounded-lg border border-orange-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Mail className="w-4 h-4 text-orange-600" />
            <span className="text-xs font-medium text-orange-700">
              {language === 'pl' ? 'Czekające' : 'Awaiting'}
            </span>
          </div>
          <div className="text-2xl font-bold text-orange-900">{stats.awaitingTalent}</div>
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
            placeholder={language === 'pl' ? 'Szukaj po nazwisku, email, mieście...' : 'Search by name, email, city...'}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Sort */}
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as ApplicationSort)}
            className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
          >
            <option value="newest">{language === 'pl' ? '↓ Najnowsze' : '↓ Newest'}</option>
            <option value="oldest">{language === 'pl' ? '↑ Najstarsze' : '↑ Oldest'}</option>
            <option value="highest_potential">{language === 'pl' ? '⭐ Najwyższy potencjał' : '⭐ Highest Potential'}</option>
            <option value="highest_risk">{language === 'pl' ? '⚠️ Najwyższe ryzyko' : '⚠️ Highest Risk'}</option>
            <option value="profile_completeness">{language === 'pl' ? '✓ Kompletność profilu' : '✓ Profile Completeness'}</option>
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
        </div>

        {/* Filter toggle */}
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant={showFilters ? 'default' : 'outline'}
          className="flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          {language === 'pl' ? 'Filtry' : 'Filters'}
        </Button>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Status filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Status' : 'Status'}
              </label>
              <div className="space-y-2">
                {(['new', 'in_review', 'awaiting_talent', 'approved', 'rejected'] as ApplicationStatus[]).map(status => (
                  <label key={status} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.status?.includes(status) || false}
                      onChange={(e) => {
                        const newStatuses = e.target.checked
                          ? [...(filters.status || []), status]
                          : (filters.status || []).filter(s => s !== status);
                        setFilters({ ...filters, status: newStatuses.length > 0 ? newStatuses : undefined });
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">{getStatusBadge(status).label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Verification level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Poziom weryfikacji' : 'Verification Level'}
              </label>
              <div className="space-y-2">
                {([0, 1, 2, 3] as VerificationLevel[]).map(level => (
                  <label key={level} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.verificationLevels?.includes(level) || false}
                      onChange={(e) => {
                        const newLevels = e.target.checked
                          ? [...(filters.verificationLevels || []), level]
                          : (filters.verificationLevels || []).filter(l => l !== level);
                        setFilters({ ...filters, verificationLevels: newLevels.length > 0 ? newLevels : undefined });
                      }}
                      className="rounded border-gray-300"
                    />
                    <span className="text-sm">Level {level}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* PM Application */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {language === 'pl' ? 'Aplikacja PM' : 'PM Application'}
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={filters.applyingForPM === true}
                    onChange={(e) => setFilters({ ...filters, applyingForPM: e.target.checked ? true : undefined })}
                    className="rounded border-gray-300"
                  />
                  <span className="text-sm">{language === 'pl' ? 'Tylko PM' : 'PM only'}</span>
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button
              onClick={() => setFilters({})}
              variant="outline"
              size="sm"
            >
              {language === 'pl' ? 'Wyczyść filtry' : 'Clear filters'}
            </Button>
          </div>
        </div>
      )}

      {/* Bulk actions */}
      {selectedIds.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
          <span className="text-sm font-medium text-blue-900">
            {language === 'pl' 
              ? `Wybrano ${selectedIds.length} aplikacji`
              : `${selectedIds.length} applications selected`}
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setSelectedIds([])}>
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </Button>
            {/* TODO: Bulk actions */}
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
                    checked={selectedIds.length === filteredAndSorted.length && filteredAndSorted.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Talent' : 'Talent'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Role' : 'Roles'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Weryfikacja' : 'Verification'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Profil' : 'Profile'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Stawka' : 'Rate'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Portfolio' : 'Portfolio'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  PM
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Status' : 'Status'}
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                  {language === 'pl' ? 'Akcje' : 'Actions'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAndSorted.map(app => {
                const statusBadge = getStatusBadge(app.status);
                const verificationBadge = getVerificationBadge(app.verificationLevel);
                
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
                          <div className="text-sm text-gray-500 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {app.city}, {app.country}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-1">
                        {app.selectedRoles.slice(0, 2).map(role => (
                          <Badge key={role} className="bg-purple-100 text-purple-700 text-xs">
                            {role}
                          </Badge>
                        ))}
                        {app.selectedRoles.length > 2 && (
                          <Badge className="bg-gray-100 text-gray-600 text-xs">
                            +{app.selectedRoles.length - 2}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      <Badge className={verificationBadge.color}>
                        {verificationBadge.icon} {verificationBadge.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              app.profileCompleteness >= 80 ? 'bg-green-500' :
                              app.profileCompleteness >= 60 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${app.profileCompleteness}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-700">
                          {app.profileCompleteness}%
                        </span>
                      </div>
                      {app.riskFlags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {app.riskFlags.slice(0, 2).map(flag => {
                            const flagBadge = getRiskFlagBadge(flag);
                            return (
                              <Badge key={flag} className={`${flagBadge.color} text-xs`}>
                                {flagBadge.label}
                              </Badge>
                            );
                          })}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {app.expectedHourlyRate ? (
                        <div className="text-sm font-medium text-gray-900">
                          {app.expectedHourlyRate} PLN/h
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="text-sm font-medium text-gray-900">
                        {app.portfolioLinks.length} {language === 'pl' ? 'prac' : 'works'}
                      </div>
                    </td>
                    <td className="px-4 py-4">
                      {app.applyingForPM ? (
                        <Badge className="bg-blue-100 text-blue-700 text-xs">
                          ✓ PM
                        </Badge>
                      ) : (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <Badge className={statusBadge.color}>
                        {statusBadge.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-4">
                      <Button
                        size="sm"
                        onClick={() => onReviewApplication(app)}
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
      {filteredAndSorted.length === 0 && applications.length > 0 && (
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {language === 'pl' ? 'Brak wyników' : 'No results'}
          </h3>
          <p className="text-gray-500 mb-4">
            {language === 'pl' 
              ? 'Nie znaleziono aplikacji pasujących do filtrów'
              : 'No applications match your filters'}
          </p>
          <Button onClick={() => { setSearchQuery(''); setFilters({}); }} variant="outline">
            {language === 'pl' ? 'Wyczyść filtry' : 'Clear filters'}
          </Button>
        </div>
      )}
    </div>
  );
}