import { useState } from 'react';
import { X, Save, AlertCircle, Plus, Trash2, DollarSign, Clock, Package as PackageIcon } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Package, PackageTask, RoleName } from '../App';

type PackageEditorModalProps = {
  pkg?: Package | null; // null = create new, pkg = edit existing
  onSave: (pkg: Package) => void;
  onClose: () => void;
};

const PACKAGE_TYPES: { value: 'photo' | 'video'; label: string }[] = [
  { value: 'video', label: 'Video Production' },
  { value: 'photo', label: 'Photo Shoot' },
];

const ROLE_OPTIONS: RoleName[] = [
  'director',
  'camera_operator',
  'editor',
  'colorist',
  'sound_engineer',
  'photographer',
  'motion_designer',
  'gaffer',
  'grip',
  'producer',
];

const TASK_TYPES = [
  'preproduction',
  'shoot',
  'edit',
  'color',
  'sound',
  'motion',
  'delivery',
  'admin',
];

export function PackageEditorModal({ pkg, onSave, onClose }: PackageEditorModalProps) {
  const isEditMode = !!pkg;

  const [formData, setFormData] = useState<Package>({
    id: pkg?.id || `pkg_${Date.now()}`,
    name: pkg?.name || '',
    type: pkg?.type || 'video',
    description: pkg?.description || '',
    duration: pkg?.duration || 1,
    price: pkg?.price || 1000,
    deliverables: pkg?.deliverables || [],
    styles: pkg?.styles || [],
    vibes: pkg?.vibes || [],
    defaultTasks: pkg?.defaultTasks || [],
    defaultLocationIds: pkg?.defaultLocationIds || [],
  });

  const [deliverableInput, setDeliverableInput] = useState('');
  const [styleInput, setStyleInput] = useState('');
  const [vibeInput, setVibeInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Package name is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (formData.duration <= 0 || formData.duration > 365) {
      newErrors.duration = 'Duration must be between 0 and 365 days';
    }

    if (formData.price < 0) {
      newErrors.price = 'Price must be positive';
    }

    if (formData.deliverables.length === 0) {
      newErrors.deliverables = 'At least one deliverable is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    onSave(formData);
  };

  // Array management helpers
  const handleAddDeliverable = () => {
    if (deliverableInput.trim() && !formData.deliverables.includes(deliverableInput.trim())) {
      setFormData({
        ...formData,
        deliverables: [...formData.deliverables, deliverableInput.trim()],
      });
      setDeliverableInput('');
    }
  };

  const handleRemoveDeliverable = (item: string) => {
    setFormData({
      ...formData,
      deliverables: formData.deliverables.filter(d => d !== item),
    });
  };

  const handleAddStyle = () => {
    if (styleInput.trim() && !formData.styles.includes(styleInput.trim())) {
      setFormData({
        ...formData,
        styles: [...formData.styles, styleInput.trim()],
      });
      setStyleInput('');
    }
  };

  const handleRemoveStyle = (item: string) => {
    setFormData({
      ...formData,
      styles: formData.styles.filter(s => s !== item),
    });
  };

  const handleAddVibe = () => {
    if (vibeInput.trim() && !formData.vibes.includes(vibeInput.trim())) {
      setFormData({
        ...formData,
        vibes: [...formData.vibes, vibeInput.trim()],
      });
      setVibeInput('');
    }
  };

  const handleRemoveVibe = (item: string) => {
    setFormData({
      ...formData,
      vibes: formData.vibes.filter(v => v !== item),
    });
  };

  // Task management
  const handleAddTask = () => {
    const newTask: PackageTask = {
      id: `task_${Date.now()}`,
      name: 'New Task',
      roleNeeded: 'producer',
      durationEstimateHours: 4,
      type: 'preproduction',
      baseInternalCost: 200,
      priority: 'medium',
    };
    setFormData({
      ...formData,
      defaultTasks: [...formData.defaultTasks, newTask],
    });
  };

  const handleUpdateTask = (index: number, updates: Partial<PackageTask>) => {
    const newTasks = [...formData.defaultTasks];
    newTasks[index] = { ...newTasks[index], ...updates };
    setFormData({
      ...formData,
      defaultTasks: newTasks,
    });
  };

  const handleRemoveTask = (index: number) => {
    setFormData({
      ...formData,
      defaultTasks: formData.defaultTasks.filter((_, i) => i !== index),
    });
  };

  const totalEstimatedCost = formData.defaultTasks.reduce(
    (sum, task) => sum + (task.baseInternalCost || 0),
    0
  );

  const totalEstimatedHours = formData.defaultTasks.reduce(
    (sum, task) => sum + (task.durationEstimateHours || 0),
    0
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-6xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl text-gray-900">
              {isEditMode ? 'Edit Package' : 'Create New Package'}
            </h2>
            <p className="text-sm text-gray-600">
              {isEditMode ? 'Update package configuration' : 'Add a new film production package'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Basic Information */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
                <PackageIcon className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-gray-900">Basic Information</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Package Name *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Explainer Video 90s"
                  className={errors.name ? 'border-red-500' : ''}
                />
                {errors.name && (
                  <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="type">Type *</Label>
                <select
                  id="type"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'photo' | 'video' })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {PACKAGE_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="description">Description *</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this package includes..."
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px] ${
                  errors.description ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.description && (
                <p className="text-sm text-red-600 mt-1">{errors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="duration">Duration (days) *</Label>
                <Input
                  id="duration"
                  type="number"
                  step="0.5"
                  min="0"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: parseFloat(e.target.value) || 1 })}
                  className={errors.duration ? 'border-red-500' : ''}
                />
                {errors.duration && (
                  <p className="text-sm text-red-600 mt-1">{errors.duration}</p>
                )}
              </div>

              <div>
                <Label htmlFor="price">Price (PLN) *</Label>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="100"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                  className={errors.price ? 'border-red-500' : ''}
                />
                {errors.price && (
                  <p className="text-sm text-red-600 mt-1">{errors.price}</p>
                )}
              </div>
            </div>
          </div>

          {/* Deliverables */}
          <div className="space-y-3 pt-6 border-t border-gray-200">
            <h3 className="text-gray-900">Deliverables *</h3>
            
            <div className="flex gap-2">
              <Input
                type="text"
                value={deliverableInput}
                onChange={(e) => setDeliverableInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddDeliverable())}
                placeholder="e.g., 90-second explainer video"
              />
              <Button type="button" onClick={handleAddDeliverable} variant="outline">
                <Plus className="w-4 h-4" />
              </Button>
            </div>

            {errors.deliverables && (
              <p className="text-sm text-red-600">{errors.deliverables}</p>
            )}

            {formData.deliverables.length > 0 && (
              <div className="space-y-2">
                {formData.deliverables.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg group">
                    <span className="text-sm text-gray-700 flex-1">{item}</span>
                    <button
                      onClick={() => handleRemoveDeliverable(item)}
                      className="p-1 text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Styles & Vibes */}
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-gray-200">
            <div className="space-y-3">
              <h3 className="text-gray-900">Styles</h3>
              
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={styleInput}
                  onChange={(e) => setStyleInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddStyle())}
                  placeholder="e.g., Explainer"
                />
                <Button type="button" onClick={handleAddStyle} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.styles.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.styles.map((item) => (
                    <Badge
                      key={item}
                      variant="secondary"
                      className="cursor-pointer hover:bg-gray-200"
                      onClick={() => handleRemoveStyle(item)}
                    >
                      {item}
                      <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-gray-900">Vibes</h3>
              
              <div className="flex gap-2">
                <Input
                  type="text"
                  value={vibeInput}
                  onChange={(e) => setVibeInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddVibe())}
                  placeholder="e.g., Professional"
                />
                <Button type="button" onClick={handleAddVibe} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {formData.vibes.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.vibes.map((item) => (
                    <Badge
                      key={item}
                      variant="secondary"
                      className="cursor-pointer hover:bg-gray-200"
                      onClick={() => handleRemoveVibe(item)}
                    >
                      {item}
                      <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Default Tasks */}
          <div className="space-y-4 pt-6 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-900">Default Tasks</h3>
                <p className="text-sm text-gray-600">
                  Tasks that will be added to orders using this package
                </p>
              </div>
              <Button type="button" onClick={handleAddTask} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Task
              </Button>
            </div>

            {formData.defaultTasks.length > 0 && (
              <div className="space-y-3">
                {formData.defaultTasks.map((task, index) => (
                  <Card key={task.id} className="p-4 bg-gray-50">
                    <div className="grid grid-cols-12 gap-3">
                      <div className="col-span-3">
                        <Label className="text-xs">Task Name</Label>
                        <Input
                          type="text"
                          value={task.name}
                          onChange={(e) => handleUpdateTask(index, { name: e.target.value })}
                          className="h-8 text-sm"
                        />
                      </div>

                      <div className="col-span-2">
                        <Label className="text-xs">Role</Label>
                        <select
                          value={task.roleNeeded}
                          onChange={(e) => handleUpdateTask(index, { roleNeeded: e.target.value as RoleName })}
                          className="w-full h-8 px-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {ROLE_OPTIONS.map((role) => (
                            <option key={role} value={role}>
                              {role.replace('_', ' ')}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <Label className="text-xs">Type</Label>
                        <select
                          value={task.type}
                          onChange={(e) => handleUpdateTask(index, { type: e.target.value })}
                          className="w-full h-8 px-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {TASK_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-span-2">
                        <Label className="text-xs">Hours</Label>
                        <Input
                          type="number"
                          step="0.5"
                          min="0"
                          value={task.durationEstimateHours}
                          onChange={(e) => handleUpdateTask(index, { durationEstimateHours: parseFloat(e.target.value) || 0 })}
                          className="h-8 text-sm"
                        />
                      </div>

                      <div className="col-span-2">
                        <Label className="text-xs">Cost (PLN)</Label>
                        <Input
                          type="number"
                          min="0"
                          value={task.baseInternalCost || 0}
                          onChange={(e) => handleUpdateTask(index, { baseInternalCost: parseFloat(e.target.value) || 0 })}
                          className="h-8 text-sm"
                        />
                      </div>

                      <div className="col-span-1 flex items-end">
                        <button
                          onClick={() => handleRemoveTask(index)}
                          className="w-8 h-8 flex items-center justify-center text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Task Summary */}
            {formData.defaultTasks.length > 0 && (
              <Card className="p-4 bg-blue-50 border-blue-200">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-sm text-gray-600">Total Tasks</p>
                    <p className="text-xl text-gray-900">{formData.defaultTasks.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Est. Hours</p>
                    <p className="text-xl text-gray-900 flex items-center justify-center gap-1">
                      <Clock className="w-4 h-4" />
                      {totalEstimatedHours}h
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Est. Internal Cost</p>
                    <p className="text-xl text-gray-900 flex items-center justify-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      {totalEstimatedCost.toLocaleString()} PLN
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-300">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">Package Price:</span>
                    <span className="text-gray-900">{formData.price.toLocaleString()} PLN</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-700">Estimated Margin:</span>
                    <span className={`${
                      formData.price - totalEstimatedCost > 0 ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {(formData.price - totalEstimatedCost).toLocaleString()} PLN
                      ({Math.round(((formData.price - totalEstimatedCost) / formData.price) * 100)}%)
                    </span>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 border-t border-gray-200 px-6 py-4 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>
            <Save className="w-4 h-4 mr-2" />
            {isEditMode ? 'Update Package' : 'Create Package'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
