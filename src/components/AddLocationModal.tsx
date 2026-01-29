import { useState } from 'react';
import { Location } from '../App';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { X } from 'lucide-react';

interface AddLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (location: Omit<Location, 'id'>) => void;
  userId: string;
  editingLocation?: Location;
}

export function AddLocationModal({ 
  isOpen, 
  onClose, 
  onSave, 
  userId,
  editingLocation 
}: AddLocationModalProps) {
  const [formData, setFormData] = useState<Omit<Location, 'id'>>({
    name: editingLocation?.name || '',
    address: editingLocation?.address || '',
    type: editingLocation?.type || 'studio',
    lat: editingLocation?.lat || 40.7128,
    lng: editingLocation?.lng || -74.0060,
    images: editingLocation?.images || [],
    pricePerHour: editingLocation?.pricePerHour || 0,
    amenities: editingLocation?.amenities || [],
    ownerId: userId,
    isPublic: editingLocation?.isPublic ?? true
  });

  const [currentAmenity, setCurrentAmenity] = useState('');
  const [currentImageUrl, setCurrentImageUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
    // Reset form
    setFormData({
      name: '',
      address: '',
      type: 'studio',
      lat: 40.7128,
      lng: -74.0060,
      images: [],
      pricePerHour: 0,
      amenities: [],
      ownerId: userId,
      isPublic: true
    });
  };

  const addAmenity = () => {
    if (currentAmenity.trim() && !formData.amenities.includes(currentAmenity.trim())) {
      setFormData({
        ...formData,
        amenities: [...formData.amenities, currentAmenity.trim()]
      });
      setCurrentAmenity('');
    }
  };

  const removeAmenity = (amenity: string) => {
    setFormData({
      ...formData,
      amenities: formData.amenities.filter(a => a !== amenity)
    });
  };

  const addImage = () => {
    if (currentImageUrl.trim() && !formData.images.includes(currentImageUrl.trim())) {
      setFormData({
        ...formData,
        images: [...formData.images, currentImageUrl.trim()]
      });
      setCurrentImageUrl('');
    }
  };

  const removeImage = (imageUrl: string) => {
    setFormData({
      ...formData,
      images: formData.images.filter(img => img !== imageUrl)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingLocation ? 'Edit Location' : 'Add New Location'}
          </DialogTitle>
          <DialogDescription>
            {editingLocation ? 'Make changes to your location.' : 'Add a new location to your profile.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Location Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., My Creative Studio"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="123 Main Street, New York, NY 10001"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="lat">Latitude *</Label>
              <Input
                id="lat"
                type="number"
                step="any"
                value={formData.lat}
                onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lng">Longitude *</Label>
              <Input
                id="lng"
                type="number"
                step="any"
                value={formData.lng}
                onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Location Type *</Label>
            <Select 
              value={formData.type} 
              onValueChange={(value: 'studio' | 'outdoor' | 'venue') => 
                setFormData({ ...formData, type: value })
              }
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="studio">Studio</SelectItem>
                <SelectItem value="outdoor">Outdoor</SelectItem>
                <SelectItem value="venue">Venue</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price Per Hour ($)</Label>
            <Input
              id="price"
              type="number"
              min="0"
              value={formData.pricePerHour}
              onChange={(e) => setFormData({ ...formData, pricePerHour: parseFloat(e.target.value) || 0 })}
              placeholder="0 for free locations"
            />
          </div>

          <div className="space-y-2">
            <Label>Images</Label>
            <div className="flex gap-2">
              <Input
                value={currentImageUrl}
                onChange={(e) => setCurrentImageUrl(e.target.value)}
                placeholder="Enter image URL"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addImage();
                  }
                }}
              />
              <Button type="button" onClick={addImage} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.images.map((img, idx) => (
                <div key={idx} className="relative group">
                  <img src={img} alt="" className="w-20 h-20 object-cover rounded-md" />
                  <button
                    type="button"
                    onClick={() => removeImage(img)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Amenities</Label>
            <div className="flex gap-2">
              <Input
                value={currentAmenity}
                onChange={(e) => setCurrentAmenity(e.target.value)}
                placeholder="e.g., WiFi, Natural Light"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addAmenity();
                  }
                }}
              />
              <Button type="button" onClick={addAmenity} variant="outline">
                Add
              </Button>
            </div>
            <div className="flex flex-wrap gap-2 mt-2">
              {formData.amenities.map((amenity, idx) => (
                <Badge key={idx} variant="secondary" className="gap-1">
                  {amenity}
                  <button
                    type="button"
                    onClick={() => removeAmenity(amenity)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between p-4 bg-accent/50 rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="public-toggle">Make Location Public</Label>
              <p className="text-sm text-muted-foreground">
                Public locations are visible in the marketplace for all users
              </p>
            </div>
            <Switch
              id="public-toggle"
              checked={formData.isPublic}
              onCheckedChange={(checked) => setFormData({ ...formData, isPublic: checked })}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {editingLocation ? 'Save Changes' : 'Add Location'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}