import { useState } from 'react';
import { Camera, Plus, Edit2, Trash2, Mic, Sun, Video, Radio, Box } from 'lucide-react';
import { TalentGearItem, GearCategory } from '../../types/userProfile';
import { AddGearModal } from '../modals/AddGearModal';
import { EditGearModal } from '../modals/EditGearModal';
import { useUser } from '../../contexts/UserContext';
import { useI18n } from '../../contexts/I18nContext';
import { toast } from 'sonner';

export function MyGearSection() {
  const { currentUser, addGear, updateGear, deleteGear } = useUser();
  const { language } = useI18n();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGear, setEditingGear] = useState<TalentGearItem | null>(null);

  if (!currentUser) return null;

  const gear = currentUser.profile?.myGear || [];

  const handleAddGear = (item: Omit<TalentGearItem, 'id' | 'createdAt'>) => {
    const newGear: TalentGearItem = {
      ...item,
      id: `gear_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };

    addGear(newGear);
    toast.success(language === 'pl' ? 'Sprzęt dodany pomyślnie!' : 'Gear added successfully!');
  };

  const handleUpdateGear = (id: string, item: Omit<TalentGearItem, 'id' | 'createdAt'>) => {
    updateGear(id, item);
    toast.success(language === 'pl' ? 'Sprzęt zaktualizowany!' : 'Gear updated successfully!');
  };

  const handleDeleteGear = (id: string) => {
    deleteGear(id);
    toast.success(language === 'pl' ? 'Sprzęt usunięty!' : 'Gear deleted successfully!');
  };

  const getCategoryIcon = (category: GearCategory) => {
    switch (category) {
      case 'CAMERA': return Camera;
      case 'LENS': return Video;
      case 'AUDIO': return Mic;
      case 'LIGHT': return Sun;
      case 'STABILIZER': return Box;
      case 'DRONE': return Radio;
      case 'ACCESSORY': return Box;
      case 'OTHER': return Box;
    }
  };

  const getCategoryLabel = (category: GearCategory) => {
    switch (category) {
      case 'CAMERA': return 'Camera';
      case 'LENS': return 'Lens';
      case 'AUDIO': return 'Audio';
      case 'LIGHT': return 'Lighting';
      case 'STABILIZER': return 'Stabilizer';
      case 'DRONE': return 'Drone';
      case 'ACCESSORY': return 'Accessory';
      case 'OTHER': return 'Other';
    }
  };

  const groupedGear = gear.reduce((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {} as Record<GearCategory, TalentGearItem[]>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-gray-900">My Gear</h3>
          <p className="text-sm text-gray-600 mt-1">
            Equipment and gear you own or have access to
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add gear
        </button>
      </div>

      {/* Gear list */}
      {gear.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h4 className="text-gray-900 mb-2">No gear added yet</h4>
          <p className="text-sm text-gray-600 mb-4">
            Add your cameras, lenses, audio equipment and other gear
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Add your first gear
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedGear).map(([category, items]) => {
            const Icon = getCategoryIcon(category as GearCategory);
            return (
              <div key={category} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center gap-2">
                  <Icon className="w-5 h-5 text-gray-600" />
                  <h4 className="text-sm text-gray-900">{getCategoryLabel(category as GearCategory)}</h4>
                  <span className="text-xs text-gray-500 ml-auto">{items.length} items</span>
                </div>
                <div className="divide-y divide-gray-200">
                  {items.map((item) => (
                    <div key={item.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h5 className="text-gray-900">{item.brand} {item.model}</h5>
                            {item.owned && (
                              <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                                Owned
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="text-sm text-gray-600">{item.description}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 ml-4">
                          <button
                            onClick={() => setEditingGear(item)}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this gear item?')) {
                                handleDeleteGear(item.id);
                              }
                            }}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals */}
      {showAddModal && (
        <AddGearModal
          onClose={() => setShowAddModal(false)}
          onAdd={(item) => {
            handleAddGear(item);
            setShowAddModal(false);
          }}
        />
      )}

      {editingGear && (
        <EditGearModal
          gear={editingGear}
          onClose={() => setEditingGear(null)}
          onUpdate={(item) => {
            handleUpdateGear(editingGear.id, item);
            setEditingGear(null);
          }}
        />
      )}
    </div>
  );
}