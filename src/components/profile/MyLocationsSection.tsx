import { useState } from 'react';
import { MapPin, Plus, Edit, Trash2, Star } from 'lucide-react';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { UserLocation } from '../../types/userProfile';
import { toast } from 'sonner';

export function MyLocationsSection() {
  const { currentUser, addLocation, updateLocation, deleteLocation } = useUser();
  const { language } = useI18n();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [label, setLabel] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [notes, setNotes] = useState('');

  const myLocations = currentUser?.profile?.myLocations || [];

  const resetForm = () => {
    setLabel('');
    setAddressLine1('');
    setAddressLine2('');
    setCity('');
    setPostalCode('');
    setCountry('');
    setNotes('');
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSave = () => {
    if (!label.trim() || !city.trim()) {
      toast.error(language === 'pl' ? 'Podaj nazwę i miasto' : 'Enter label and city');
      return;
    }

    const locationData: Omit<UserLocation, 'id'> = {
      label: label.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      postalCode: postalCode.trim() || undefined,
      country: country.trim() || undefined,
      notes: notes.trim() || undefined,
    };

    if (editingId) {
      updateLocation(editingId, locationData);
      toast.success(language === 'pl' ? 'Lokalizacja zaktualizowana' : 'Location updated');
    } else {
      addLocation({
        id: `loc-${Date.now()}`,
        ...locationData,
      });
      toast.success(language === 'pl' ? 'Lokalizacja dodana' : 'Location added');
    }

    resetForm();
  };

  const handleEdit = (location: UserLocation) => {
    setLabel(location.label);
    setAddressLine1(location.addressLine1);
    setAddressLine2(location.addressLine2 || '');
    setCity(location.city);
    setPostalCode(location.postalCode || '');
    setCountry(location.country || '');
    setNotes(location.notes || '');
    setEditingId(location.id);
    setIsAdding(true);
  };

  const handleDelete = (locationId: string) => {
    if (window.confirm(language === 'pl' ? 'Usunąć tę lokalizację?' : 'Delete this location?')) {
      deleteLocation(locationId);
      toast.success(language === 'pl' ? 'Lokalizacja usunięta' : 'Location deleted');
    }
  };

  const handleSetDefault = (locationId: string) => {
    // Unset all defaults first
    myLocations.forEach(loc => {
      if (loc.isDefaultShootLocation) {
        updateLocation(loc.id, { isDefaultShootLocation: false });
      }
    });
    // Set this one as default
    updateLocation(locationId, { isDefaultShootLocation: true });
    toast.success(language === 'pl' ? 'Ustawiono jako domyślną' : 'Set as default');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg text-gray-900">My Locations</h3>
          <p className="text-sm text-gray-600 mt-1">
            {language === 'pl'
              ? 'Zarządzaj swoimi lokalizacjami do zdjęć'
              : 'Manage your shooting locations'}
          </p>
        </div>
        {!isAdding && (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
          >
            <Plus className="w-4 h-4" />
            {language === 'pl' ? 'Dodaj lokalizację' : 'Add location'}
          </button>
        )}
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-4">
          <h4 className="text-gray-900">
            {editingId
              ? (language === 'pl' ? 'Edytuj lokalizację' : 'Edit location')
              : (language === 'pl' ? 'Nowa lokalizacja' : 'New location')}
          </h4>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Nazwa (np. "Biuro Wrocław")' : 'Label (e.g., "Office Wrocław")'}
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Adres (linia 1)' : 'Address line 1'}
              </label>
              <input
                type="text"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Adres (linia 2)' : 'Address line 2'}
              </label>
              <input
                type="text"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Miasto' : 'City'}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Kod pocztowy' : 'Postal code'}
              </label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Kraj' : 'Country'}
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="col-span-2">
              <label className="block text-sm text-gray-700 mb-1">
                {language === 'pl' ? 'Notatki' : 'Notes'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              {language === 'pl' ? 'Zapisz' : 'Save'}
            </button>
            <button
              onClick={resetForm}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              {language === 'pl' ? 'Anuluj' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      {/* Locations List */}
      {myLocations.length === 0 && !isAdding ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">
            {language === 'pl' ? 'Brak zapisanych lokalizacji' : 'No saved locations'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {myLocations.map((location) => (
            <div
              key={location.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-gray-900">{location.label}</h4>
                    {location.isDefaultShootLocation && (
                      <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {location.addressLine1}
                    {location.addressLine2 && `, ${location.addressLine2}`}
                  </p>
                  <p className="text-sm text-gray-600">
                    {location.city}
                    {location.postalCode && `, ${location.postalCode}`}
                    {location.country && `, ${location.country}`}
                  </p>
                  {location.notes && (
                    <p className="text-xs text-gray-500 mt-2">💡 {location.notes}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {!location.isDefaultShootLocation && (
                    <button
                      onClick={() => handleSetDefault(location.id)}
                      className="p-2 text-yellow-600 hover:bg-yellow-50 rounded-lg"
                      title={language === 'pl' ? 'Ustaw jako domyślną' : 'Set as default'}
                    >
                      <Star className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    onClick={() => handleEdit(location)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(location.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
