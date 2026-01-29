import { Location } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { MapPin, DollarSign, Home, Users, Lock, Eye } from 'lucide-react';

interface LocationCardProps {
  location: Location;
  onSelect?: (location: Location) => void;
  onEdit?: (location: Location) => void;
  onDelete?: (locationId: string) => void;
  onViewDetails?: (location: Location) => void;
  showActions?: boolean;
  isOwner?: boolean;
}

export function LocationCard({ 
  location, 
  onSelect, 
  onEdit, 
  onDelete,
  onViewDetails,
  showActions = false,
  isOwner = false 
}: LocationCardProps) {
  const getTypeIcon = () => {
    switch (location.type) {
      case 'studio':
        return <Home className="w-4 h-4" />;
      case 'outdoor':
        return <MapPin className="w-4 h-4" />;
      case 'venue':
        return <Users className="w-4 h-4" />;
    }
  };

  const getTypeLabel = () => {
    switch (location.type) {
      case 'studio':
        return 'Studio';
      case 'outdoor':
        return 'Outdoor';
      case 'venue':
        return 'Venue';
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
      <div className="relative h-48 overflow-hidden" onClick={() => onSelect?.(location)}>
        <img 
          src={location.images[0]} 
          alt={location.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3 flex gap-2">
          <Badge variant="secondary" className="bg-white/90 backdrop-blur">
            <span className="mr-1">{getTypeIcon()}</span>
            {getTypeLabel()}
          </Badge>
          {!location.isPublic && (
            <Badge variant="secondary" className="bg-white/90 backdrop-blur">
              <Lock className="w-3 h-3 mr-1" />
              Private
            </Badge>
          )}
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="font-semibold mb-1">{location.name}</h3>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <MapPin className="w-3 h-3" />
              {location.address}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <div className="flex items-center gap-1 text-sm">
            <DollarSign className="w-4 h-4 text-green-600" />
            <span className="font-medium">
              {location.pricePerHour === 0 ? 'Free' : `$${location.pricePerHour}/hr`}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1 mb-3">
          {location.amenities.slice(0, 3).map((amenity, idx) => (
            <Badge key={idx} variant="outline" className="text-xs">
              {amenity}
            </Badge>
          ))}
          {location.amenities.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{location.amenities.length - 3} more
            </Badge>
          )}
        </div>

        {showActions && isOwner && (
          <div className="flex gap-2 pt-3 border-t">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit?.(location);
              }}
              className="flex-1 px-3 py-1.5 text-sm border rounded-md hover:bg-accent transition-colors"
            >
              Edit
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.(location.id);
              }}
              className="flex-1 px-3 py-1.5 text-sm border border-red-200 text-red-600 rounded-md hover:bg-red-50 transition-colors"
            >
              Delete
            </button>
          </div>
        )}

        {onSelect && !showActions && (
          <button
            onClick={() => onSelect(location)}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            Select Location
          </button>
        )}

        {onViewDetails && !showActions && (
          <button
            onClick={() => onViewDetails(location)}
            className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
          >
            View Details
          </button>
        )}
      </div>
    </Card>
  );
}