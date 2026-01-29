import { useState } from 'react';
import { 
  MapPin, 
  DollarSign, 
  Check, 
  Building2, 
  TreePine, 
  Home,
  Plus,
  Sparkles,
  Shield,
  Clock,
  Truck,
  Volume2,
  AlertCircle,
  Info,
  ExternalLink,
  Heart,
  Search,
  List,
  Map as MapIcon,
  HelpCircle
} from 'lucide-react';
import { Location, TalentProfile, User } from '../../App';
import { mockTalents } from '../../data/mockData';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';

type LocationTab = 'client' | 'recommended' | 'unsure';

type LocationSelectionV2Props = {
  locations: Location[];
  selectedLocationId: string | null;
  locationPreference?: 'request_proposals' | 'trust_producer' | 'client_location' | null;
  date: string;
  timeSlot: 'morning' | 'afternoon' | 'evening';
  packageType: 'photo' | 'video';
  user: User;
  onSelect: (location: Location) => void;
  onRequestProposals?: (details: { budget: string; style: string; requirements: string }) => void;
  onTrustProducer?: () => void;
  onAddClientLocation?: (location: Partial<Location>) => void;
};

// Calculate distance between two coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Check if talent is available for a specific time slot
function isTalentAvailableForTimeSlot(
  talent: TalentProfile,
  date: string,
  timeSlot: 'morning' | 'afternoon' | 'evening'
): boolean {
  const dayAvailability = talent.availability?.find(a => a.date === date);
  
  if (!dayAvailability || dayAvailability.isDayOff || !dayAvailability.blocks || dayAvailability.blocks.length === 0) {
    return false;
  }

  const timeSlotRanges: Record<'morning' | 'afternoon' | 'evening', { start: number; end: number }> = {
    morning: { start: 6 * 60, end: 12 * 60 },
    afternoon: { start: 12 * 60, end: 18 * 60 },
    evening: { start: 18 * 60, end: 23 * 60 }
  };

  const slotRange = timeSlotRanges[timeSlot];

  return dayAvailability.blocks.some(block => {
    const [startHour, startMin] = block.start.split(':').map(Number);
    const [endHour, endMin] = block.end.split(':').map(Number);
    
    const blockStart = startHour * 60 + startMin;
    const blockEnd = endHour * 60 + endMin;

    return blockStart < slotRange.end && blockEnd > slotRange.start;
  });
}

// Check if location has available talent
function hasAvailableTalent(
  location: Location, 
  date: string, 
  timeSlot: 'morning' | 'afternoon' | 'evening',
  packageType: 'photo' | 'video'
): { available: boolean; talentName: string | null; distance: number | null; setupTime: number } {
  const availableTalents = mockTalents.filter(talent => {
    const hasRightSkills = packageType === 'video' 
      ? talent.role.toLowerCase().includes('video')
      : true;

    if (!isTalentAvailableForTimeSlot(talent, date, timeSlot)) {
      return false;
    }

    const distance = calculateDistance(
      talent.location.lat,
      talent.location.lng,
      location.lat,
      location.lng
    );

    return hasRightSkills && distance <= talent.maxDistance;
  });

  if (availableTalents.length > 0) {
    const talent = availableTalents[0];
    const distance = calculateDistance(
      talent.location.lat,
      talent.location.lng,
      location.lat,
      location.lng
    );
    
    // Estimate setup time: 30min base + 2min per km
    const setupTime = 30 + Math.round(distance * 2);
    
    return { 
      available: true, 
      talentName: talent.name,
      distance: Math.round(distance * 10) / 10,
      setupTime
    };
  }

  return { available: false, talentName: null, distance: null, setupTime: 60 };
}

// Cost Shock Guard Component
function CostShockGuard({ 
  pricePerHour, 
  onShowCheaper 
}: { 
  pricePerHour: number; 
  onShowCheaper: () => void;
}) {
  if (pricePerHour <= 300) return null;
  
  return (
    <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3">
      <div className="flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-xs text-amber-900">
            Ta lokacja może podnieść koszt projektu. Chcesz zobaczyć tańsze alternatywy?
          </p>
          <button
            onClick={onShowCheaper}
            className="text-xs text-amber-700 underline mt-1 hover:text-amber-800"
          >
            Pokaż tańsze lokacje
          </button>
        </div>
      </div>
    </div>
  );
}

export function LocationSelectionV2({ 
  locations, 
  selectedLocationId,
  locationPreference,
  date,
  timeSlot,
  packageType,
  user,
  onSelect,
  onRequestProposals,
  onTrustProducer,
  onAddClientLocation
}: LocationSelectionV2Props) {
  const [activeTab, setActiveTab] = useState<LocationTab>('client');
  const [showAddLocationModal, setShowAddLocationModal] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [selectedDetailLocation, setSelectedDetailLocation] = useState<Location | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Filters state
  const [filters, setFilters] = useState({
    maxDistance: 50, // km
    maxPrice: 1000, // PLN
    locationType: 'all' as 'all' | 'studio' | 'outdoor' | 'venue',
    showFilters: false
  });
  
  // Add location form state
  const [newLocationData, setNewLocationData] = useState({
    name: '',
    address: '',
    type: 'venue' as Location['type'],
    notes: '',
    size: '',
    floor: '',
    entrance: '',
    hasElevator: false,
    accessibility: '',
    images: [] as string[]
  });

  // Mock client locations (w produkcji z user.profile.locations)
  const clientLocations = locations.filter(loc => loc.id.startsWith('client-'));
  const hasClientLocations = clientLocations.length > 0;

  const getLocationIcon = (type: Location['type']) => {
    switch (type) {
      case 'studio':
        return Building2;
      case 'outdoor':
        return TreePine;
      case 'venue':
        return Home;
    }
  };

  // Filter locations based on search and filters
  const filteredLocations = locations.filter(loc => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchesSearch = 
        loc.name.toLowerCase().includes(query) ||
        loc.address.toLowerCase().includes(query) ||
        loc.amenities.some(a => a.toLowerCase().includes(query));
      if (!matchesSearch) return false;
    }
    
    // Price filter
    if (loc.pricePerHour > filters.maxPrice) return false;
    
    // Type filter
    if (filters.locationType !== 'all' && loc.type !== filters.locationType) return false;
    
    // Distance filter - calculate distance to first available talent
    const { distance } = hasAvailableTalent(loc, date, timeSlot, packageType);
    if (distance !== null && distance > filters.maxDistance) return false;
    
    return true;
  });

  const displayLocations = activeTab === 'client' 
    ? filteredLocations.filter(loc => loc.id.startsWith('client-'))
    : filteredLocations.filter(loc => !loc.id.startsWith('client-'));

  const handleOpenDetails = (location: Location) => {
    setSelectedDetailLocation(location);
    setShowDetailsDrawer(true);
  };

  const handleToggleFavorite = (locationId: string) => {
    if (favorites.includes(locationId)) {
      setFavorites(favorites.filter(id => id !== locationId));
    } else {
      setFavorites([...favorites, locationId]);
    }
  };

  const handleAddLocation = () => {
    if (onAddClientLocation && newLocationData.name && newLocationData.address) {
      // Create new client location
      const newLocation: Partial<Location> = {
        id: `client-${Date.now()}`,
        name: newLocationData.name,
        address: newLocationData.address,
        type: newLocationData.type,
        lat: 51.1079, // Mock - w produkcji geocode address
        lng: 17.0385,
        pricePerHour: 0, // Client locations are free
        capacity: 10,
        amenities: ['Private', 'Client location'],
        images: [], // No default image - will show placeholder
        availability: []
      };
      
      onAddClientLocation(newLocation);
      setShowAddLocationModal(false);
      setNewLocationData({ name: '', address: '', type: 'venue', notes: '', size: '', floor: '', entrance: '', hasElevator: false, accessibility: '', images: [] });
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('client')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'client'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Home className="w-4 h-4" />
            Twoje lokacje
            {clientLocations.length > 0 && (
              <Badge variant="secondary" className="ml-1">{clientLocations.length}</Badge>
            )}
          </div>
        </button>
        <button
          onClick={() => setActiveTab('recommended')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'recommended'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Polecane lokacje
          </div>
        </button>
        <button
          onClick={() => setActiveTab('unsure')}
          className={`px-4 py-2 border-b-2 transition-colors ${
            activeTab === 'unsure'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-600 hover:text-gray-900'
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Nie wiem jeszcze
          </div>
        </button>
      </div>

      {/* Search bar + Filters + View Toggle (pokazuj tylko w client i recommended) */}
      {(activeTab === 'client' || activeTab === 'recommended') && (
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                type="text"
                placeholder="Szukaj adresu, nazwy miejsca, dzielnicy..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            {/* View Toggle */}
            <div className="flex border border-gray-300 rounded-lg overflow-hidden">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-2 flex items-center gap-2 transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-2 flex items-center gap-2 transition-colors border-l border-gray-300 ${
                  viewMode === 'map' 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                <MapIcon className="w-4 h-4" />
              </button>
            </div>
            
            <Button
              variant="outline"
              onClick={() => setFilters({ ...filters, showFilters: !filters.showFilters })}
              className={filters.showFilters ? 'bg-indigo-50 border-indigo-300' : ''}
            >
              Filtry
            </Button>
          </div>
          
          {/* Tooltip: Dlaczego prosimy o lokację? */}
          <div className="flex items-start gap-2 text-xs text-gray-600">
            <HelpCircle className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <button className="text-left hover:text-indigo-600 transition-colors">
              <span className="underline">Dlaczego prosimy o lokację?</span>
              {' '}— Wpływa na dostępność ekipy, logistykę i koszty. Chcemy być fair i przewidywalni.
            </button>
          </div>
          
          {/* Filters Panel */}
          {filters.showFilters && (
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Distance filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">Max dystans ekipy</Label>
                  <select
                    value={filters.maxDistance}
                    onChange={(e) => setFilters({ ...filters, maxDistance: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value={10}>Do 10 km</option>
                    <option value={20}>Do 20 km</option>
                    <option value={30}>Do 30 km</option>
                    <option value={50}>Do 50 km</option>
                    <option value={100}>Do 100 km</option>
                  </select>
                </div>
                
                {/* Price filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">Max cena za godzinę</Label>
                  <select
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value={0}>Tylko darmowe</option>
                    <option value={100}>Do 100 PLN</option>
                    <option value={200}>Do 200 PLN</option>
                    <option value={500}>Do 500 PLN</option>
                    <option value={1000}>Do 1000 PLN</option>
                    <option value={9999}>Dowolna</option>
                  </select>
                </div>
                
                {/* Type filter */}
                <div>
                  <Label className="text-xs text-gray-600 mb-2">Typ lokacji</Label>
                  <select
                    value={filters.locationType}
                    onChange={(e) => setFilters({ ...filters, locationType: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value="all">Wszystkie</option>
                    <option value="studio">Studio</option>
                    <option value="outdoor">Outdoor</option>
                    <option value="venue">Biuro / Venue</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setFilters({
                    maxDistance: 50,
                    maxPrice: 1000,
                    locationType: 'all',
                    showFilters: true
                  })}
                >
                  Resetuj filtry
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* CLIENT TAB */}
      {activeTab === 'client' && (
        <div className="space-y-4">
          {/* Info Banner - Cost Savings */}
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-6 h-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">
                  Nagranie w Twojej lokacji często obniża koszty
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  Mniej logistyki, krótszy setup, zwykle mniej opłat zewnętrznych. 
                  Jeśli masz biuro, salon lub zakład — dodaj je teraz.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={() => setShowAddLocationModal(true)}
                    className="bg-emerald-600 hover:bg-emerald-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Dodaj lokację firmy
                  </Button>
                  <Button variant="ghost" className="text-gray-600">
                    Nie teraz
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Empty state */}
          {!hasClientLocations && displayLocations.length === 0 && (
            <div className="text-center py-12 px-4 bg-gray-50 rounded-xl border-2 border-dashed border-gray-300">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Home className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Nie masz jeszcze dodanej lokacji
              </h3>
              <p className="text-sm text-gray-600 mb-6 max-w-md mx-auto">
                Jeśli nagrywasz w swojej firmie, dodaj adres — to zwykle najszybsza i najtańsza opcja.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => setShowAddLocationModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Dodaj lokację firmy
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActiveTab('recommended')}
                >
                  Zobacz polecane lokacje
                </Button>
              </div>
              <button
                onClick={() => setActiveTab('unsure')}
                className="text-sm text-indigo-600 hover:text-indigo-700 mt-4 inline-flex items-center gap-1"
              >
                Nie wiem jeszcze — pomóż mi wybrać
                <ExternalLink className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Location cards or Map view */}
          {displayLocations.length > 0 && (
            <>
              {viewMode === 'map' ? (
                /* Map View - Placeholder */
                <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                  <MapIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Widok mapy
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Integracja z Google Maps / Mapbox będzie dostępna wkrótce.
                    <br />
                    Na razie wybierz lokację z listy powyżej.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setViewMode('list')}
                  >
                    Powrót do listy
                  </Button>
                  
                  {/* Quick location list in map mode */}
                  <div className="mt-6 max-w-md mx-auto text-left">
                    <p className="text-xs text-gray-500 mb-2">Szybki wybór:</p>
                    <div className="space-y-2">
                      {displayLocations.slice(0, 3).map((loc) => (
                        <button
                          key={loc.id}
                          onClick={() => onSelect(loc)}
                          className="w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:border-indigo-300 transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{loc.name}</p>
                              <p className="text-xs text-gray-500 truncate">{loc.address}</p>
                            </div>
                            <span className="text-xs text-gray-600">
                              {loc.pricePerHour === 0 ? 'Free' : `${loc.pricePerHour} PLN/h`}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* List View */
                <div className="grid grid-cols-1 gap-4">
                  {displayLocations.map((location) => {
                    const isSelected = selectedLocationId === location.id;
                    const isFavorite = favorites.includes(location.id);
                    const Icon = getLocationIcon(location.type);
                    const { available, talentName, distance, setupTime } = hasAvailableTalent(
                      location, 
                      date, 
                      timeSlot, 
                      packageType
                    );
                    const isClientLocation = location.id.startsWith('client-');

                    return (
                      <div
                        key={location.id}
                        className={`border-2 rounded-lg transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50'
                            : available || isClientLocation
                            ? 'border-gray-200 hover:border-indigo-300'
                            : 'border-gray-200 bg-gray-50 opacity-60'
                        }`}
                      >
                        <div className="p-4">
                          <div className="flex gap-4">
                            {/* Location Image or Placeholder */}
                            {location.images && location.images.length > 0 ? (
                              <img
                                src={location.images[0]}
                                alt={location.name}
                                className="w-24 h-24 object-cover rounded-lg"
                              />
                            ) : (
                              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                                <Icon className="w-10 h-10 text-gray-400" />
                              </div>
                            )}

                            <div className="flex-1">
                              <div className="flex justify-between items-start mb-2">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Icon className="w-4 h-4 text-gray-500" />
                                    <h3 className="font-semibold text-gray-900">{location.name}</h3>
                                    {isSelected && (
                                      <Check className="w-5 h-5 text-indigo-600" />
                                    )}
                                    {isClientLocation && (
                                      <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
                                        <Shield className="w-3 h-3 mr-1" />
                                        Private
                                      </Badge>
                                    )}
                                  </div>
                                  <div className="flex items-start gap-2">
                                    <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                    <p className="text-sm text-gray-600">{location.address}</p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap gap-2 mb-3">
                                {location.amenities.slice(0, 3).map((amenity, index) => (
                                  <span
                                    key={index}
                                    className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                                  >
                                    {amenity}
                                  </span>
                                ))}
                              </div>

                              {/* Logistics Mini Row - HIDE FOR CLIENT LOCATIONS */}
                              {!isClientLocation && (
                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                                  <div className="flex items-center gap-1">
                                    <DollarSign className="w-3 h-3" />
                                    <span className="font-medium">
                                      {location.pricePerHour === 0 ? 'Free' : `${location.pricePerHour} PLN/h`}
                                    </span>
                                  </div>
                                  {distance !== null && (
                                    <div className="flex items-center gap-1">
                                      <Truck className="w-3 h-3" />
                                      <span>Dojazd: ~{distance} km</span>
                                    </div>
                                  )}
                                  <div className="flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    <span>Setup: ~{setupTime} min</span>
                                  </div>
                                </div>
                              )}
                              
                              {/* Simplified info for client locations */}
                              {isClientLocation && (
                                <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                                  <div className="flex items-center gap-1">
                                    <DollarSign className="w-3 h-3" />
                                    <span className="font-medium text-emerald-600">Bezpłatnie</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Shield className="w-3 h-3" />
                                    <span>Twoja lokacja</span>
                                  </div>
                                </div>
                              )}

                              {/* Availability - HIDE FOR CLIENT LOCATIONS */}
                              {!isClientLocation && (
                                <div className="flex items-center justify-between">
                                  {available ? (
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                      <span className="text-sm text-green-700">
                                        {talentName} dostępny
                                      </span>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                      <span className="text-sm text-red-700">Brak dostępnych talentów</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Cost Shock Guard */}
                          <CostShockGuard
                            pricePerHour={location.pricePerHour}
                            onShowCheaper={() => {
                              setFilters({ ...filters, maxPrice: 300, showFilters: true });
                              setSearchQuery('');
                            }}
                          />

                          {/* Action buttons */}
                          <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
                            <Button
                              onClick={() => onSelect(location)}
                              variant={isSelected ? 'default' : 'outline'}
                              className="flex-1"
                            >
                              {isSelected ? (
                                <>
                                  <Check className="w-4 h-4 mr-2" />
                                  Wybrano
                                </>
                              ) : (
                                'Wybierz'
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleToggleFavorite(location.id)}
                              className={isFavorite ? 'text-pink-600' : 'text-gray-400'}
                            >
                              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-pink-600' : ''}`} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDetails(location)}
                            >
                              Szczegóły
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* RECOMMENDED TAB */}
      {activeTab === 'recommended' && (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>Smart Matching:</strong> Lokacje pokazują dostępnych talentów w promieniu 30km 
              na wybrany termin i godzinę.
            </p>
          </div>

          {displayLocations.length === 0 && searchQuery && (
            <div className="text-center py-12 px-4">
              <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Brak wyników dla "{searchQuery}"
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Spróbuj innych słów kluczowych lub wyczyść wyszukiwanie.
              </p>
              <Button variant="outline" onClick={() => setSearchQuery('')}>
                Wyczyść wyszukiwanie
              </Button>
            </div>
          )}

          {displayLocations.length > 0 && (
            <div className="grid grid-cols-1 gap-4">
              {displayLocations.map((location) => {
                const isSelected = selectedLocationId === location.id;
                const Icon = getLocationIcon(location.type);
                const { available, talentName, distance, setupTime } = hasAvailableTalent(
                  location, 
                  date, 
                  timeSlot, 
                  packageType
                );

                return (
                  <div
                    key={location.id}
                    className={`border-2 rounded-lg transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50'
                        : available
                        ? 'border-gray-200 hover:border-indigo-300'
                        : 'border-gray-200 bg-gray-50 opacity-60'
                    }`}
                  >
                    <div className="p-4">
                      <div className="flex gap-4">
                        {/* Location Image or Placeholder */}
                        {location.images && location.images.length > 0 ? (
                          <img
                            src={location.images[0]}
                            alt={location.name}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center">
                            <Icon className="w-10 h-10 text-gray-400" />
                          </div>
                        )}

                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <Icon className="w-4 h-4 text-gray-500" />
                                <h3 className="font-semibold text-gray-900">{location.name}</h3>
                                {isSelected && (
                                  <Check className="w-5 h-5 text-indigo-600" />
                                )}
                              </div>
                              <div className="flex items-start gap-2">
                                <MapPin className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-gray-600">{location.address}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 mb-3">
                            {location.amenities.slice(0, 3).map((amenity, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                              >
                                {amenity}
                              </span>
                            ))}
                          </div>

                          {/* Logistics Mini Row */}
                          <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              <span className="font-medium">
                                {location.pricePerHour === 0 ? 'Free' : `${location.pricePerHour} PLN/h`}
                              </span>
                            </div>
                            {distance !== null && (
                              <div className="flex items-center gap-1">
                                <Truck className="w-3 h-3" />
                                <span>Dojazd: ~{distance} km</span>
                              </div>
                            )}
                            <div className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              <span>Setup: ~{setupTime} min</span>
                            </div>
                          </div>

                          {/* Availability */}
                          <div className="flex items-center justify-between">
                            {available ? (
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                <span className="text-sm text-green-700">
                                  {talentName} dostępny
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                <span className="text-sm text-red-700">Brak dostępnych talentów</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Cost Shock Guard */}
                      <CostShockGuard
                        pricePerHour={location.pricePerHour}
                        onShowCheaper={() => {
                          setFilters({ ...filters, maxPrice: 300, showFilters: true });
                          setSearchQuery('');
                        }}
                      />

                      {/* Action buttons */}
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
                        <Button
                          onClick={() => onSelect(location)}
                          variant={isSelected ? 'default' : 'outline'}
                          className="flex-1"
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Wybrano
                            </>
                          ) : (
                            'Wybierz'
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDetails(location)}
                        >
                          Szczegóły
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* UNSURE TAB - Decision Cards */}
      {activeTab === 'unsure' && (
        <div className="space-y-6">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-amber-900">
                  <strong>Nie musisz decydować teraz.</strong> Możesz wybrać jedną z opcji poniżej, 
                  a Twój opiekun produkcji pomoże Ci w wyborze najlepszej lokacji.
                </p>
              </div>
            </div>
          </div>

          {/* Decision Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: Zaproponuj mi 3 */}
            <div className={`border-2 rounded-xl p-6 transition-colors ${
              locationPreference === 'request_proposals'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-gray-200 hover:border-indigo-300'
            }`}>
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Zaproponuj mi 3 najlepsze lokacje
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Na podstawie briefu, stylu i budżetu dobierzemy miejsca pasujące do Twojej marki.
              </p>
              <Button
                onClick={() => {
                  if (onRequestProposals) {
                    onRequestProposals({
                      budget: 'standard',
                      style: 'modern',
                      requirements: 'Audio-friendly, natural light'
                    });
                  }
                }}
                className="w-full"
                variant={locationPreference === 'request_proposals' ? 'default' : 'outline'}
              >
                {locationPreference === 'request_proposals' ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Zapisano
                  </>
                ) : (
                  'Poproś o propozycje'
                )}
              </Button>
            </div>

            {/* Card 2: Zaufaj producentowi */}
            <div className={`border-2 rounded-xl p-6 transition-colors ${
              locationPreference === 'trust_producer'
                ? 'border-emerald-600 bg-emerald-50'
                : 'border-gray-200 hover:border-indigo-300'
            }`}>
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-emerald-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Zaufaj producentowi
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Opiekun dobierze lokację i poprosi Cię o szybkie zatwierdzenie.
              </p>
              <Button
                onClick={() => {
                  if (onTrustProducer) {
                    onTrustProducer();
                  }
                }}
                className="w-full"
                variant={locationPreference === 'trust_producer' ? 'default' : 'outline'}
              >
                {locationPreference === 'trust_producer' ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Zapisano
                  </>
                ) : (
                  'Zaufaj producentowi'
                )}
              </Button>
            </div>

            {/* Card 3: Nagramy u Ciebie */}
            <div className="border-2 border-indigo-200 bg-indigo-50 rounded-xl p-6 hover:border-indigo-300 transition-colors">
              <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                <Home className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                Nagramy u Ciebie — dodaj adres
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Najczęściej najtaniej i najszybciej.
              </p>
              <Button
                onClick={() => setShowAddLocationModal(true)}
                className="w-full bg-indigo-600 hover:bg-indigo-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Dodaj lokację firmy
              </Button>
            </div>
          </div>

          {/* Soft Gate Note */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-gray-700">
                  Możesz iść dalej bez lokacji, ale harmonogram i ekipa będą finalne po jej potwierdzeniu.
                </p>
                <div className="mt-2">
                  <Badge variant="secondary" className="bg-amber-100 text-amber-700">
                    <Clock className="w-3 h-3 mr-1" />
                    Status lokacji: Oczekuje potwierdzenia
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Location Modal */}
      <Dialog open={showAddLocationModal} onOpenChange={setShowAddLocationModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Dodaj lokację firmy</DialogTitle>
            <DialogDescription>
              Podaj podstawowe informacje o miejscu, w którym chcesz nagrywać. 
              Opiekun produkcji skontaktuje się z Tobą, aby potwierdzić szczegóły.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="location-name">Nazwa lokacji *</Label>
              <Input
                id="location-name"
                placeholder="np. Biuro główne, Salon sprzedaży..."
                value={newLocationData.name}
                onChange={(e) => setNewLocationData({ ...newLocationData, name: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="location-address">Adres *</Label>
              <Input
                id="location-address"
                placeholder="ul. Przykładowa 123, Wrocław"
                value={newLocationData.address}
                onChange={(e) => setNewLocationData({ ...newLocationData, address: e.target.value })}
              />
            </div>

            <div>
              <Label htmlFor="location-type">Typ lokacji</Label>
              <select
                id="location-type"
                value={newLocationData.type}
                onChange={(e) => setNewLocationData({ ...newLocationData, type: e.target.value as Location['type'] })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              >
                <option value="venue">Biuro / Zakład</option>
                <option value="studio">Studio</option>
                <option value="outdoor">Na zewnątrz</option>
              </select>
            </div>
            
            {/* NEW FIELDS */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="location-size">Powierzchnia (m²)</Label>
                <Input
                  id="location-size"
                  type="number"
                  placeholder="np. 50"
                  value={newLocationData.size}
                  onChange={(e) => setNewLocationData({ ...newLocationData, size: e.target.value })}
                />
              </div>
              
              <div>
                <Label htmlFor="location-floor">Piętro</Label>
                <Input
                  id="location-floor"
                  placeholder="np. 2, parter"
                  value={newLocationData.floor}
                  onChange={(e) => setNewLocationData({ ...newLocationData, floor: e.target.value })}
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="location-entrance">Wejście / Dojazd</Label>
              <Input
                id="location-entrance"
                placeholder="np. Od strony parkingu, przez główne wejście"
                value={newLocationData.entrance}
                onChange={(e) => setNewLocationData({ ...newLocationData, entrance: e.target.value })}
              />
            </div>
            
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="location-elevator"
                checked={newLocationData.hasElevator}
                onChange={(e) => setNewLocationData({ ...newLocationData, hasElevator: e.target.checked })}
                className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
              />
              <Label htmlFor="location-elevator" className="cursor-pointer">
                Dostępna winda
              </Label>
            </div>
            
            <div>
              <Label htmlFor="location-accessibility">Utrudnienia logistyczne</Label>
              <Textarea
                id="location-accessibility"
                placeholder="np. Wąskie schody, brak parkingu, ograniczony dostęp po 18:00..."
                value={newLocationData.accessibility}
                onChange={(e) => setNewLocationData({ ...newLocationData, accessibility: e.target.value })}
                rows={2}
              />
            </div>

            <div>
              <Label htmlFor="location-notes">Dodatkowe informacje (opcjonalnie)</Label>
              <Textarea
                id="location-notes"
                placeholder="np. Dostęp przez recepcję, parking przed budynkiem..."
                value={newLocationData.notes}
                onChange={(e) => setNewLocationData({ ...newLocationData, notes: e.target.value })}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowAddLocationModal(false)}>
              Anuluj
            </Button>
            <Button 
              onClick={handleAddLocation}
              disabled={!newLocationData.name || !newLocationData.address}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Dodaj lokację
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Location Details Drawer */}
      <Dialog open={showDetailsDrawer} onOpenChange={setShowDetailsDrawer}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedDetailLocation && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedDetailLocation.name}</DialogTitle>
                <DialogDescription>
                  Szczegółowe informacje o lokacji
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Images Gallery */}
                <div className="grid grid-cols-2 gap-2">
                  {selectedDetailLocation.images.map((img, idx) => (
                    <img
                      key={idx}
                      src={img}
                      alt={`${selectedDetailLocation.name} ${idx + 1}`}
                      className="w-full h-40 object-cover rounded-lg"
                    />
                  ))}
                </div>

                {/* Address */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Adres</h4>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-gray-400 mt-1" />
                    <p className="text-gray-600">{selectedDetailLocation.address}</p>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Udogodnienia</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedDetailLocation.amenities.map((amenity, idx) => (
                      <Badge key={idx} variant="secondary">
                        {amenity}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Pricing */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Koszt</h4>
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-gray-400" />
                    <span className="text-lg font-medium">
                      {selectedDetailLocation.pricePerHour === 0 
                        ? 'Bezpłatnie' 
                        : `${selectedDetailLocation.pricePerHour} PLN/godzinę`
                      }
                    </span>
                  </div>
                </div>

                {/* Capacity */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Pojemność</h4>
                  <p className="text-gray-600">
                    Do {selectedDetailLocation.capacity} osób
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowDetailsDrawer(false)}>
                  Zamknij
                </Button>
                <Button 
                  onClick={() => {
                    onSelect(selectedDetailLocation);
                    setShowDetailsDrawer(false);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Wybierz tę lokację
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}