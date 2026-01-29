import { useState } from 'react';
import { Location, User } from '../App';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { LocationCard } from './LocationCard';
import { AddLocationModal } from './AddLocationModal';
import { LocationDetailsModal } from './LocationDetailsModal';
import { MapPin, Plus, Search, Globe, Lock } from 'lucide-react';
import { mockLocations } from '../data/mockData';
import { Badge } from './ui/badge';

interface LocationManagerProps {
  user: User;
}

export function LocationManager({ user }: LocationManagerProps) {
  const [locations, setLocations] = useState<Location[]>(mockLocations);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<Location | undefined>();
  const [viewingLocation, setViewingLocation] = useState<Location | undefined>();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'studio' | 'outdoor' | 'venue'>('all');

  // User's own locations (both public and private)
  const myLocations = locations.filter(loc => loc.ownerId === user.id);
  
  // Public marketplace locations (all public locations including user's own)
  const publicLocations = locations.filter(loc => loc.isPublic);

  const filterLocations = (locs: Location[]) => {
    return locs.filter(loc => {
      const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          loc.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || loc.type === typeFilter;
      return matchesSearch && matchesType;
    });
  };

  const handleAddLocation = (locationData: Omit<Location, 'id'>) => {
    const newLocation: Location = {
      ...locationData,
      id: `l${Date.now()}`
    };
    setLocations([...locations, newLocation]);
  };

  const handleEditLocation = (locationData: Omit<Location, 'id'>) => {
    if (editingLocation) {
      setLocations(locations.map(loc => 
        loc.id === editingLocation.id 
          ? { ...locationData, id: editingLocation.id }
          : loc
      ));
      setEditingLocation(undefined);
    }
  };

  const handleDeleteLocation = (locationId: string) => {
    if (confirm('Are you sure you want to delete this location?')) {
      setLocations(locations.filter(loc => loc.id !== locationId));
    }
  };

  const openEditModal = (location: Location) => {
    setEditingLocation(location);
    setIsAddModalOpen(true);
  };

  const openViewModal = (location: Location) => {
    setViewingLocation(location);
  };

  const closeModal = () => {
    setIsAddModalOpen(false);
    setEditingLocation(undefined);
    setViewingLocation(undefined);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2">
            <MapPin className="w-6 h-6" />
            Location Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your locations and browse the marketplace
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Location
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={(value: any) => setTypeFilter(value)}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="studio">Studios</SelectItem>
              <SelectItem value="outdoor">Outdoor</SelectItem>
              <SelectItem value="venue">Venues</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="my-locations" className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="my-locations" className="flex items-center gap-2">
            <Lock className="w-4 h-4" />
            My Locations ({myLocations.length})
          </TabsTrigger>
          <TabsTrigger value="marketplace" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Marketplace ({publicLocations.length})
          </TabsTrigger>
        </TabsList>

        {/* My Locations Tab */}
        <TabsContent value="my-locations" className="space-y-4">
          {myLocations.length === 0 ? (
            <Card className="p-12 text-center">
              <MapPin className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold mb-2">No locations yet</h3>
              <p className="text-muted-foreground mb-4">
                Add your first location to get started
              </p>
              <Button onClick={() => setIsAddModalOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Location
              </Button>
            </Card>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline">
                  {filterLocations(myLocations).filter(loc => loc.isPublic).length} Public
                </Badge>
                <Badge variant="outline">
                  {filterLocations(myLocations).filter(loc => !loc.isPublic).length} Private
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filterLocations(myLocations).map(location => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    showActions
                    isOwner
                    onEdit={openEditModal}
                    onDelete={handleDeleteLocation}
                    onView={openViewModal}
                  />
                ))}
              </div>
              {filterLocations(myLocations).length === 0 && (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No locations match your search criteria
                  </p>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Marketplace Tab */}
        <TabsContent value="marketplace" className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <h3 className="font-semibold mb-1">Public Marketplace</h3>
            <p className="text-sm text-muted-foreground">
              Browse and use public locations shared by the community and platform
            </p>
          </div>

          {publicLocations.length === 0 ? (
            <Card className="p-12 text-center">
              <Globe className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <h3 className="font-semibold mb-2">No public locations available</h3>
              <p className="text-muted-foreground">
                Be the first to share a location with the community
              </p>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filterLocations(publicLocations).map(location => (
                  <LocationCard
                    key={location.id}
                    location={location}
                    showActions={location.ownerId === user.id}
                    isOwner={location.ownerId === user.id}
                    onEdit={openEditModal}
                    onDelete={handleDeleteLocation}
                    onView={openViewModal}
                  />
                ))}
              </div>
              {filterLocations(publicLocations).length === 0 && (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No locations match your search criteria
                  </p>
                </Card>
              )}
            </>
          )}
        </TabsContent>
      </Tabs>

      {/* Add/Edit Location Modal */}
      <AddLocationModal
        isOpen={isAddModalOpen}
        onClose={closeModal}
        onSave={editingLocation ? handleEditLocation : handleAddLocation}
        userId={user.id}
        editingLocation={editingLocation}
      />

      {/* View Location Modal */}
      <LocationDetailsModal
        isOpen={viewingLocation !== undefined}
        onClose={closeModal}
        location={viewingLocation}
      />
    </div>
  );
}