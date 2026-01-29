import { Location } from '../App';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Badge } from './ui/badge';
import { MapPin, DollarSign, Home, Users, Lock, Globe } from 'lucide-react';

interface LocationDetailsModalProps {
  isOpen: boolean;
  location: Location | undefined;
  onClose: () => void;
}

export function LocationDetailsModal({ isOpen, location, onClose }: LocationDetailsModalProps) {
  if (!location) return null;

  const getTypeIcon = () => {
    switch (location.type) {
      case 'studio':
        return <Home className="w-5 h-5" />;
      case 'outdoor':
        return <MapPin className="w-5 h-5" />;
      case 'venue':
        return <Users className="w-5 h-5" />;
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
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <span>{location.name}</span>
            <div className="flex gap-2">
              <Badge variant="secondary" className="flex items-center gap-1">
                {getTypeIcon()}
                {getTypeLabel()}
              </Badge>
              {location.isPublic ? (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                </Badge>
              ) : (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Private
                </Badge>
              )}
            </div>
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            Detailed information about the location.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image Gallery */}
          {location.images.length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {location.images.map((image, idx) => (
                <img
                  key={idx}
                  src={image}
                  alt={`${location.name} - ${idx + 1}`}
                  className={`rounded-lg object-cover ${
                    idx === 0 ? 'col-span-2 h-64' : 'h-32'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Address & Price */}
          <div className="space-y-3">
            <div className="flex items-start gap-2">
              <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Address</p>
                <p className="text-gray-900">{location.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-2">
              <DollarSign className="w-5 h-5 text-gray-500 mt-0.5" />
              <div>
                <p className="text-sm text-gray-500">Price</p>
                <p className="text-gray-900">
                  {location.pricePerHour === 0
                    ? 'Free'
                    : `$${location.pricePerHour} per hour`}
                </p>
              </div>
            </div>
          </div>

          {/* Coordinates */}
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-500 mb-2">Coordinates</p>
            <div className="flex gap-4 text-sm">
              <div>
                <span className="text-gray-500">Latitude:</span>{' '}
                <span className="text-gray-900">{location.lat}</span>
              </div>
              <div>
                <span className="text-gray-500">Longitude:</span>{' '}
                <span className="text-gray-900">{location.lng}</span>
              </div>
            </div>
          </div>

          {/* Amenities */}
          {location.amenities.length > 0 && (
            <div>
              <p className="text-sm text-gray-500 mb-3">Amenities</p>
              <div className="flex flex-wrap gap-2">
                {location.amenities.map((amenity, idx) => (
                  <Badge key={idx} variant="secondary">
                    {amenity}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Ownership Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm">
              {location.ownerId ? (
                <>
                  <span className="text-gray-600">Owned by:</span>{' '}
                  <span className="text-gray-900">User {location.ownerId}</span>
                </>
              ) : (
                <span className="text-gray-600">Platform location</span>
              )}
            </p>
            <p className="text-sm mt-1">
              <span className="text-gray-600">Visibility:</span>{' '}
              <span className="text-gray-900">
                {location.isPublic ? 'Public marketplace' : 'Private only'}
              </span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}