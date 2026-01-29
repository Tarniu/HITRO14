import { useState, useMemo } from 'react';
import { User } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { 
  Users, 
  Star, 
  MapPin, 
  Camera,
  Search,
  Filter,
  CheckCircle,
  Award,
  Youtube,
  Instagram,
  ExternalLink,
  Mail,
  Phone,
  Globe,
  Package
} from 'lucide-react';
import { useUser } from '../contexts/UserContext';

type TalentDirectoryViewProps = {
  onTalentClick?: (talent: User) => void;
};

type RatingLevel = 'all' | 'verified' | 'senior' | 'mid' | 'junior';

export function TalentDirectoryView({ onTalentClick }: TalentDirectoryViewProps) {
  const { allUsers } = useUser();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedRating, setSelectedRating] = useState<RatingLevel>('all');

  // Get all talents
  const allTalents = allUsers.filter((u: User) => u.type === 'talent');

  // Extract unique roles and locations
  const uniqueRoles = useMemo(() => {
    const roles = new Set<string>();
    allTalents.forEach(talent => {
      if (talent.profile?.portfolio?.imdbUrl) {
        roles.add('Director');
      }
      // Add roles from gear (infer from equipment)
      talent.profile?.myGear?.forEach(gear => {
        if (gear.category === 'CAMERA') roles.add('Camera Operator');
        if (gear.category === 'AUDIO') roles.add('Sound Engineer');
        if (gear.category === 'LIGHT') roles.add('Gaffer');
        if (gear.category === 'DRONE') roles.add('Drone Operator');
      });
    });
    return Array.from(roles).sort();
  }, [allTalents]);

  const uniqueLocations = useMemo(() => {
    const locations = new Set<string>();
    allTalents.forEach(talent => {
      if (talent.profile?.myLocations && talent.profile.myLocations.length > 0) {
        talent.profile.myLocations.forEach(loc => {
          if (loc.city) locations.add(loc.city);
        });
      } else if (talent.personalAddress?.city) {
        locations.add(talent.personalAddress.city);
      }
    });
    return Array.from(locations).sort();
  }, [allTalents]);

  // Get rating level for talent (mock calculation based on profile completeness)
  const getTalentRating = (talent: User): RatingLevel => {
    let score = 0;
    
    // Check profile completeness
    if (talent.profile?.bio) score += 1;
    if (talent.profile?.myGear && talent.profile.myGear.length > 0) score += 1;
    if (talent.profile?.portfolio?.showreelUrl) score += 1;
    if (talent.profile?.myLocations && talent.profile.myLocations.length > 0) score += 1;
    if (talent.phoneNumber) score += 1;
    
    if (score >= 4) return 'verified';
    if (score >= 3) return 'senior';
    if (score >= 2) return 'mid';
    return 'junior';
  };

  // Get primary location for talent
  const getTalentLocation = (talent: User): string => {
    if (talent.profile?.myLocations && talent.profile.myLocations.length > 0) {
      const defaultLoc = talent.profile.myLocations.find(loc => loc.isDefaultShootLocation);
      if (defaultLoc) return `${defaultLoc.city}, ${defaultLoc.country || ''}`;
      return `${talent.profile.myLocations[0].city}, ${talent.profile.myLocations[0].country || ''}`;
    }
    if (talent.personalAddress?.city) {
      return `${talent.personalAddress.city}, ${talent.personalAddress.country || ''}`;
    }
    return 'Location not set';
  };

  // Get key gear for talent
  const getKeyGear = (talent: User): string => {
    if (!talent.profile?.myGear || talent.profile.myGear.length === 0) {
      return 'No gear listed';
    }
    
    const cameras = talent.profile.myGear.filter(g => g.category === 'CAMERA');
    if (cameras.length > 0) {
      const mainCamera = cameras[0];
      return `${mainCamera.brand} ${mainCamera.model}`;
    }
    
    const gear = talent.profile.myGear[0];
    return `${gear.brand} ${gear.model}`;
  };

  // Get talent roles (inferred from gear and profile)
  const getTalentRoles = (talent: User): string[] => {
    const roles: string[] = [];
    
    if (talent.profile?.portfolio?.imdbUrl) {
      roles.push('Director');
    }
    
    if (talent.profile?.myGear) {
      const hasCamera = talent.profile.myGear.some(g => g.category === 'CAMERA');
      const hasAudio = talent.profile.myGear.some(g => g.category === 'AUDIO');
      const hasLight = talent.profile.myGear.some(g => g.category === 'LIGHT');
      const hasDrone = talent.profile.myGear.some(g => g.category === 'DRONE');
      
      if (hasCamera) roles.push('Camera Operator');
      if (hasAudio) roles.push('Sound Engineer');
      if (hasLight) roles.push('Gaffer');
      if (hasDrone) roles.push('Drone Operator');
    }
    
    if (roles.length === 0) {
      roles.push('General Crew');
    }
    
    return roles;
  };

  // Filter talents
  const filteredTalents = useMemo(() => {
    return allTalents.filter(talent => {
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const name = `${talent.firstName || ''} ${talent.lastName || ''}`.toLowerCase();
        const email = talent.email.toLowerCase();
        if (!name.includes(query) && !email.includes(query)) {
          return false;
        }
      }

      // Role filter
      if (selectedRole !== 'all') {
        const roles = getTalentRoles(talent);
        if (!roles.includes(selectedRole)) {
          return false;
        }
      }

      // Location filter
      if (selectedLocation !== 'all') {
        const location = getTalentLocation(talent);
        if (!location.includes(selectedLocation)) {
          return false;
        }
      }

      // Rating filter
      if (selectedRating !== 'all') {
        const rating = getTalentRating(talent);
        if (rating !== selectedRating) {
          return false;
        }
      }

      return true;
    });
  }, [allTalents, searchQuery, selectedRole, selectedLocation, selectedRating]);

  const getRatingColor = (rating: RatingLevel) => {
    switch (rating) {
      case 'verified':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'senior':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'mid':
        return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'junior':
        return 'bg-gray-100 text-gray-800 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getRatingIcon = (rating: RatingLevel) => {
    switch (rating) {
      case 'verified':
        return <CheckCircle className="w-4 h-4" />;
      case 'senior':
        return <Award className="w-4 h-4" />;
      case 'mid':
        return <Star className="w-4 h-4" />;
      case 'junior':
        return <Users className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Talent Directory</h2>
        <p className="text-gray-600">
          Complete database of all talents with their skills, gear, location and availability
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{allTalents.length}</p>
              <p className="text-sm text-gray-600">Total Talents</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {allTalents.filter(t => getTalentRating(t) === 'verified').length}
              </p>
              <p className="text-sm text-gray-600">Verified</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <MapPin className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">{uniqueLocations.length}</p>
              <p className="text-sm text-gray-600">Locations</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-orange-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {allTalents.reduce((sum, t) => sum + (t.profile?.myGear?.length || 0), 0)}
              </p>
              <p className="text-sm text-gray-600">Gear Items</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Role Filter */}
          <div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="all">All Roles</option>
              {uniqueRoles.map(role => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="all">All Locations</option>
              {uniqueLocations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Rating Filter */}
        <div className="flex items-center gap-2 mt-4">
          <Filter className="w-4 h-4 text-gray-500" />
          <span className="text-sm text-gray-600">Rating:</span>
          <div className="flex gap-2">
            {(['all', 'verified', 'senior', 'mid', 'junior'] as RatingLevel[]).map(rating => (
              <button
                key={rating}
                onClick={() => setSelectedRating(rating)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                  selectedRating === rating
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {rating === 'all' ? 'All' : rating.charAt(0).toUpperCase() + rating.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Results count */}
      <div className="text-sm text-gray-600">
        Showing {filteredTalents.length} of {allTalents.length} talents
      </div>

      {/* Talent Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTalents.map((talent) => {
          const rating = getTalentRating(talent);
          const location = getTalentLocation(talent);
          const keyGear = getKeyGear(talent);
          const roles = getTalentRoles(talent);

          return (
            <Card 
              key={talent.id} 
              className="p-5 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => onTalentClick?.(talent)}
            >
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                <img
                  src={talent.avatarUrl || talent.avatar}
                  alt={`${talent.firstName} ${talent.lastName}`}
                  className="w-16 h-16 rounded-full object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900 truncate">
                    {talent.firstName} {talent.lastName}
                  </h3>
                  <p className="text-sm text-gray-600 truncate">{talent.email}</p>
                  
                  {/* Rating Badge */}
                  <Badge className={`mt-2 border ${getRatingColor(rating)}`}>
                    {getRatingIcon(rating)}
                    <span className="ml-1 capitalize">{rating}</span>
                  </Badge>
                </div>
              </div>

              {/* Roles */}
              <div className="mb-3">
                <div className="flex flex-wrap gap-1">
                  {roles.map(role => (
                    <Badge key={role} variant="outline" className="text-xs">
                      {role}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Location */}
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                <MapPin className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{location}</span>
              </div>

              {/* Key Gear */}
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                <Camera className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{keyGear}</span>
              </div>

              {/* Contact & Portfolio */}
              <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                {talent.phoneNumber && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Phone className="w-4 h-4" />
                  </button>
                )}
                {talent.email && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Mail className="w-4 h-4" />
                  </button>
                )}
                {talent.profile?.portfolio?.showreelUrl && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Youtube className="w-4 h-4" />
                  </button>
                )}
                {talent.profile?.portfolio?.instagramHandle && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Instagram className="w-4 h-4" />
                  </button>
                )}
                {talent.social?.instagram && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Instagram className="w-4 h-4" />
                  </button>
                )}
                {talent.company?.websiteUrl && (
                  <button className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors">
                    <Globe className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* View Profile Button */}
              <Button 
                className="w-full mt-3 bg-red-600 hover:bg-red-700"
                onClick={(e) => {
                  e.stopPropagation();
                  onTalentClick?.(talent);
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                View Full Profile
              </Button>
            </Card>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredTalents.length === 0 && (
        <Card className="p-12 text-center">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-600 mb-2">No talents found</h3>
          <p className="text-gray-500">Try adjusting your filters or search query</p>
        </Card>
      )}
    </div>
  );
}
