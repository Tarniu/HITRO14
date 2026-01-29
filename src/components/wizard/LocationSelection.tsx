import { MapPin, DollarSign, Check, Building2, TreePine, Home } from 'lucide-react';
import { Location, TalentProfile } from '../../App';
import { mockTalents } from '../../data/mockData';

type LocationSelectionProps = {
  locations: Location[];
  selectedLocationId: string | null;
  date: string;
  timeSlot: 'morning' | 'afternoon' | 'evening';
  packageType: 'photo' | 'video';
  onSelect: (location: Location) => void;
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

  // Define time slot ranges
  const timeSlotRanges: Record<'morning' | 'afternoon' | 'evening', { start: number; end: number }> = {
    morning: { start: 6 * 60, end: 12 * 60 },    // 06:00-12:00
    afternoon: { start: 12 * 60, end: 18 * 60 }, // 12:00-18:00
    evening: { start: 18 * 60, end: 23 * 60 }    // 18:00-23:00
  };

  const slotRange = timeSlotRanges[timeSlot];

  // Check if any time block overlaps with the requested time slot
  return dayAvailability.blocks.some(block => {
    const [startHour, startMin] = block.start.split(':').map(Number);
    const [endHour, endMin] = block.end.split(':').map(Number);
    
    const blockStart = startHour * 60 + startMin;
    const blockEnd = endHour * 60 + endMin;

    // Check if there's any overlap between the block and the time slot
    return blockStart < slotRange.end && blockEnd > slotRange.start;
  });
}

// Check if location has available talent
function hasAvailableTalent(
  location: Location, 
  date: string, 
  timeSlot: 'morning' | 'afternoon' | 'evening',
  packageType: 'photo' | 'video'
): { available: boolean; talentName: string | null; distance: number | null } {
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
    return { 
      available: true, 
      talentName: talent.name,
      distance: Math.round(distance * 10) / 10
    };
  }

  return { available: false, talentName: null, distance: null };
}

export function LocationSelection({ 
  locations, 
  selectedLocationId, 
  date,
  timeSlot,
  packageType,
  onSelect 
}: LocationSelectionProps) {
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

  return (
    <div className="space-y-4">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <p className="text-sm text-blue-900">
          <strong>Smart Matching:</strong> Locations show which talents are available within 30km on your selected date and time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {locations.map((location) => {
          const isSelected = selectedLocationId === location.id;
          const Icon = getLocationIcon(location.type);
          const { available, talentName, distance } = hasAvailableTalent(location, date, timeSlot, packageType);

          return (
            <button
              key={location.id}
              onClick={() => onSelect(location)}
              className={`text-left p-4 border-2 rounded-lg transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-50'
                  : available
                  ? 'border-gray-200 hover:border-indigo-300'
                  : 'border-gray-200 bg-gray-50 opacity-60'
              }`}
            >
              <div className="flex gap-4">
                <img
                  src={location.images[0]}
                  alt={location.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-4 h-4 text-gray-500" />
                        <h3 className="text-gray-900">{location.name}</h3>
                        {isSelected && (
                          <Check className="w-5 h-5 text-indigo-600" />
                        )}
                      </div>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                        <p className="text-sm text-gray-600">{location.address}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-2">
                    {location.amenities.slice(0, 3).map((amenity, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                      >
                        {amenity}
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="text-gray-700">
                        {location.pricePerHour === 0 ? 'Free' : `$${location.pricePerHour}/hr`}
                      </span>
                    </div>

                    {available ? (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm text-green-700">
                          {talentName} available ({distance}km away)
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-sm text-red-700">No talent available</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}