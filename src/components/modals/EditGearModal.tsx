import { useState } from 'react';
import { X, Camera, Video, Mic, Sun, Box, Radio } from 'lucide-react';
import { GearCategory, TalentGearItem } from '../../types/userProfile';

type EditGearModalProps = {
  gear: TalentGearItem;
  onClose: () => void;
  onUpdate: (item: Omit<TalentGearItem, 'id' | 'createdAt'>) => void;
};

export function EditGearModal({ gear, onClose, onUpdate }: EditGearModalProps) {
  const [category, setCategory] = useState<GearCategory>(gear.category);
  const [brand, setBrand] = useState(gear.brand);
  const [model, setModel] = useState(gear.model);
  const [description, setDescription] = useState(gear.description || '');
  const [owned, setOwned] = useState(gear.owned);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!brand.trim() || !model.trim()) {
      alert('Please fill in brand and model');
      return;
    }

    onUpdate({
      category,
      brand: brand.trim(),
      model: model.trim(),
      description: description.trim() || undefined,
      owned,
    });
  };

  const categories: { value: GearCategory; label: string; icon: any }[] = [
    { value: 'CAMERA', label: 'Camera', icon: Camera },
    { value: 'LENS', label: 'Lens', icon: Video },
    { value: 'AUDIO', label: 'Audio', icon: Mic },
    { value: 'LIGHT', label: 'Lighting', icon: Sun },
    { value: 'STABILIZER', label: 'Stabilizer', icon: Box },
    { value: 'DRONE', label: 'Drone', icon: Radio },
    { value: 'ACCESSORY', label: 'Accessory', icon: Box },
    { value: 'OTHER', label: 'Other', icon: Box },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h3 className="text-gray-900">Edit gear</h3>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">Category</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      category === cat.value
                        ? 'border-red-600 bg-red-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <Icon className={`w-5 h-5 mx-auto mb-1 ${
                      category === cat.value ? 'text-red-600' : 'text-gray-600'
                    }`} />
                    <p className={`text-xs ${
                      category === cat.value ? 'text-red-900' : 'text-gray-700'
                    }`}>
                      {cat.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Brand */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Brand <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g., Sony, Canon, DJI"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          {/* Model */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Model <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="e.g., A7S III, Mavic 3 Pro"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional notes about this gear..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            />
          </div>

          {/* Owned */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="owned"
              checked={owned}
              onChange={(e) => setOwned(e.target.checked)}
              className="mt-1 w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
            />
            <div>
              <label htmlFor="owned" className="text-sm text-gray-900 cursor-pointer">
                I own this gear
              </label>
              <p className="text-xs text-gray-600 mt-1">
                Uncheck if you rent or borrow this equipment
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
