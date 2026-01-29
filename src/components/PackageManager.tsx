import { useState } from 'react';
import { Package, PackageTask, RoleName } from '../App';
import { packages as centralPackages } from '../data/packages'; // CENTRALIZED PACKAGES
import { mockLocations } from '../data/mockData';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Checkbox } from './ui/checkbox';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Save, 
  X, 
  Edit2, 
  Trash2,
  MapPin 
} from 'lucide-react';

type PackageManagerProps = {
  onSave?: (packages: Package[]) => void;
};

type TaskFormData = {
  id: string;
  name: string;
  description: string;
  roleNeeded: RoleName;
  additionalRoles: RoleName[];
  durationEstimateHours: number;
  type: PackageTask['type'];
  baseInternalCost: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
};

export function PackageManager({ onSave }: PackageManagerProps) {
  const [packages, setPackages] = useState<Package[]>(centralPackages); // USE CENTRALIZED
  const [expandedPackage, setExpandedPackage] = useState<string | null>(null);
  const [editingTask, setEditingTask] = useState<{packageId: string, taskIndex: number} | null>(null);
  const [isAddingTask, setIsAddingTask] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<string | null>(null);
  const [editingLocations, setEditingLocations] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);
  const [tempLocationIds, setTempLocationIds] = useState<string[]>([]);

  const toggleExpand = (packageId: string) => {
    setExpandedPackage(expandedPackage === packageId ? null : packageId);
  };

  const getRoleDisplayName = (role: RoleName): string => {
    const roleMap: Record<RoleName, string> = {
      director: 'Director',
      camera_operator: 'Camera Op',
      editor: 'Editor',
      colorist: 'Colorist',
      sound_engineer: 'Sound',
      photographer: 'Photo',
      motion_designer: 'Motion',
      gaffer: 'Gaffer',
      grip: 'Grip',
      producer: 'Producer'
    };
    return roleMap[role] || role;
  };

  const getTypeColor = (type: PackageTask['type']): string => {
    const colorMap: Record<PackageTask['type'], string> = {
      preproduction: 'bg-blue-100 text-blue-700',
      shoot: 'bg-red-100 text-red-700',
      edit: 'bg-purple-100 text-purple-700',
      color: 'bg-pink-100 text-pink-700',
      sound: 'bg-orange-100 text-orange-700',
      delivery: 'bg-green-100 text-green-700',
      photo: 'bg-yellow-100 text-yellow-700',
      motion: 'bg-indigo-100 text-indigo-700',
      review: 'bg-gray-100 text-gray-700',
      export: 'bg-teal-100 text-teal-700',
      other: 'bg-slate-100 text-slate-700'
    };
    return colorMap[type] || 'bg-gray-100 text-gray-700';
  };

  const handleDeleteTask = (packageId: string, taskIndex: number) => {
    if (!confirm('Czy na pewno chcesz usunąć ten task?')) return;
    
    setPackages(packages.map(pkg => {
      if (pkg.id === packageId) {
        const newTasks = [...pkg.defaultTasks];
        newTasks.splice(taskIndex, 1);
        return { ...pkg, defaultTasks: newTasks };
      }
      return pkg;
    }));
  };

  const handleSaveTask = (packageId: string, taskIndex: number, taskData: TaskFormData) => {
    setPackages(packages.map(pkg => {
      if (pkg.id === packageId) {
        const newTasks = [...pkg.defaultTasks];
        newTasks[taskIndex] = {
          ...taskData,
          additionalRoles: taskData.additionalRoles.length > 0 ? taskData.additionalRoles : undefined
        };
        return { ...pkg, defaultTasks: newTasks };
      }
      return pkg;
    }));
    setEditingTask(null);
  };

  const handleAddTask = (packageId: string, taskData: TaskFormData) => {
    setPackages(packages.map(pkg => {
      if (pkg.id === packageId) {
        const newTask: PackageTask = {
          ...taskData,
          id: `pt_${packageId}_${pkg.defaultTasks.length + 1}`,
          additionalRoles: taskData.additionalRoles.length > 0 ? taskData.additionalRoles : undefined
        };
        return { ...pkg, defaultTasks: [...pkg.defaultTasks, newTask] };
      }
      return pkg;
    }));
    setIsAddingTask(null);
  };

  const TaskForm = ({ 
    initialData, 
    onSave, 
    onCancel 
  }: { 
    initialData?: PackageTask, 
    onSave: (data: TaskFormData) => void, 
    onCancel: () => void 
  }) => {
    const [formData, setFormData] = useState<TaskFormData>(initialData ? {
      id: initialData.id,
      name: initialData.name,
      description: initialData.description || '',
      roleNeeded: initialData.roleNeeded,
      additionalRoles: initialData.additionalRoles || [],
      durationEstimateHours: initialData.durationEstimateHours,
      type: initialData.type,
      baseInternalCost: initialData.baseInternalCost || 0,
      priority: initialData.priority || 'medium'
    } : {
      id: '',
      name: '',
      description: '',
      roleNeeded: 'editor',
      additionalRoles: [],
      durationEstimateHours: 1,
      type: 'edit',
      baseInternalCost: 0,
      priority: 'medium'
    });

    const allRoles: RoleName[] = ['director', 'camera_operator', 'editor', 'colorist', 'sound_engineer', 'photographer', 'motion_designer', 'gaffer', 'grip', 'producer'];
    const taskTypes: PackageTask['type'][] = ['preproduction', 'shoot', 'edit', 'color', 'sound', 'delivery', 'photo', 'motion', 'review', 'export', 'other'];

    return (
      <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Nazwa taska</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="np. Montaż wstępny"
            />
          </div>
          <div>
            <Label>Typ</Label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as PackageTask['type'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {taskTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <Label>Opis (opcjonalnie)</Label>
          <Input
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Krótki opis zadania"
          />
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <Label>Główna rola</Label>
            <select
              value={formData.roleNeeded}
              onChange={(e) => setFormData({ ...formData, roleNeeded: e.target.value as RoleName })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {allRoles.map(role => (
                <option key={role} value={role}>{getRoleDisplayName(role)}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Czas (h)</Label>
            <Input
              type="number"
              step="0.5"
              value={formData.durationEstimateHours}
              onChange={(e) => setFormData({ ...formData, durationEstimateHours: parseFloat(e.target.value) })}
            />
          </div>
          <div>
            <Label>Koszt wew. ($)</Label>
            <Input
              type="number"
              value={formData.baseInternalCost}
              onChange={(e) => setFormData({ ...formData, baseInternalCost: parseInt(e.target.value) })}
            />
          </div>
        </div>

        <div>
          <Label>Priorytet</Label>
          <select
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value as 'low' | 'medium' | 'high' | 'critical' })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => onSave(formData)} className="flex-1">
            <Save className="w-4 h-4 mr-2" />
            Zapisz
          </Button>
          <Button variant="outline" onClick={onCancel}>
            <X className="w-4 h-4 mr-2" />
            Anuluj
          </Button>
        </div>
      </div>
    );
  };

  const calculatePackageCost = (pkg: Package): number => {
    return pkg.defaultTasks.reduce((sum, task) => sum + (task.baseInternalCost || 0), 0);
  };

  const calculateMargin = (pkg: Package): { amount: number, percent: number } => {
    const cost = calculatePackageCost(pkg);
    const margin = pkg.price - cost;
    const percent = pkg.price > 0 ? (margin / pkg.price) * 100 : 0;
    return { amount: margin, percent };
  };

  const startEditPrice = (pkg: Package) => {
    setEditingPrice(pkg.id);
    setTempPrice(pkg.price);
  };

  const savePrice = (packageId: string) => {
    setPackages(packages.map(pkg => 
      pkg.id === packageId ? { ...pkg, price: tempPrice } : pkg
    ));
    setEditingPrice(null);
  };

  const startEditLocations = (pkg: Package) => {
    setEditingLocations(pkg.id);
    setTempLocationIds(pkg.defaultLocationIds || []);
  };

  const saveLocations = (packageId: string) => {
    setPackages(packages.map(pkg => 
      pkg.id === packageId ? { ...pkg, defaultLocationIds: tempLocationIds } : pkg
    ));
    setEditingLocations(null);
  };

  const toggleLocation = (locationId: string) => {
    if (tempLocationIds.includes(locationId)) {
      setTempLocationIds(tempLocationIds.filter(id => id !== locationId));
    } else {
      setTempLocationIds([...tempLocationIds, locationId]);
    }
  };

  const getLocationName = (locationId: string): string => {
    return mockLocations.find(l => l.id === locationId)?.name || locationId;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl text-gray-900">Package Manager</h2>
          <p className="text-sm text-gray-500 mt-1">
            Zarządzaj pakietami i ich domyślnymi taskami
          </p>
        </div>
        {onSave && (
          <Button onClick={() => onSave(packages)}>
            <Save className="w-4 h-4 mr-2" />
            Zapisz wszystkie zmiany
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {packages.map((pkg) => {
          const isExpanded = expandedPackage === pkg.id;
          const margin = calculateMargin(pkg);
          const totalCost = calculatePackageCost(pkg);

          return (
            <Card key={pkg.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl text-gray-900">{pkg.name}</h3>
                    <Badge variant="outline">{pkg.type}</Badge>
                    <Badge className={margin.percent > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                      Marża: {margin.percent.toFixed(1)}%
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{pkg.description}</p>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="text-gray-600">
                      Cena: <strong className="text-gray-900">${pkg.price}</strong>
                    </span>
                    <span className="text-gray-600">
                      Koszt wew.: <strong className="text-gray-900">${totalCost}</strong>
                    </span>
                    <span className="text-gray-600">
                      Marża: <strong className={margin.amount >= 0 ? 'text-green-600' : 'text-red-600'}>
                        ${margin.amount}
                      </strong>
                    </span>
                    <span className="text-gray-600">
                      Tasków: <strong className="text-gray-900">{pkg.defaultTasks.length}</strong>
                    </span>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  onClick={() => toggleExpand(pkg.id)}
                >
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </Button>
              </div>

              {isExpanded && (
                <div className="mt-6 border-t border-gray-200 pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-gray-900">Default Tasks</h4>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsAddingTask(pkg.id)}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Dodaj task
                    </Button>
                  </div>

                  {isAddingTask === pkg.id && (
                    <div className="mb-4">
                      <TaskForm
                        onSave={(data) => handleAddTask(pkg.id, data)}
                        onCancel={() => setIsAddingTask(null)}
                      />
                    </div>
                  )}

                  <div className="space-y-3">
                    {pkg.defaultTasks.map((task, index) => {
                      const isEditing = editingTask?.packageId === pkg.id && editingTask?.taskIndex === index;

                      return (
                        <div key={task.id}>
                          {isEditing ? (
                            <TaskForm
                              initialData={task}
                              onSave={(data) => handleSaveTask(pkg.id, index, data)}
                              onCancel={() => setEditingTask(null)}
                            />
                          ) : (
                            <div className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-sm text-gray-500">#{index + 1}</span>
                                    <span className="text-gray-900">{task.name}</span>
                                    <Badge className={getTypeColor(task.type)} variant="outline">
                                      {task.type}
                                    </Badge>
                                    <Badge variant="outline">{getRoleDisplayName(task.roleNeeded)}</Badge>
                                    {task.additionalRoles && task.additionalRoles.length > 0 && (
                                      <span className="text-xs text-gray-500">
                                        +{task.additionalRoles.map(r => getRoleDisplayName(r)).join(', ')}
                                      </span>
                                    )}
                                  </div>
                                  {task.description && (
                                    <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                  )}
                                  <div className="flex gap-4 text-sm text-gray-600">
                                    <span>Czas: <strong>{task.durationEstimateHours}h</strong></span>
                                    <span>Koszt: <strong>${task.baseInternalCost || 0}</strong></span>
                                    <span>Priorytet: <strong>{task.priority || 'medium'}</strong></span>
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setEditingTask({ packageId: pkg.id, taskIndex: index })}
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleDeleteTask(pkg.id, index)}
                                  >
                                    <Trash2 className="w-4 h-4 text-red-600" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-6">
                    <h4 className="text-gray-900">Cena</h4>
                    {editingPrice === pkg.id ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          value={tempPrice}
                          onChange={(e) => setTempPrice(parseFloat(e.target.value))}
                          className="w-24"
                        />
                        <Button
                          size="sm"
                          onClick={() => savePrice(pkg.id)}
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Zapisz
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setEditingPrice(null)}
                        >
                          <X className="w-4 h-4 mr-2" />
                          Anuluj
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-gray-600">
                          Cena: <strong className="text-gray-900">${pkg.price}</strong>
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEditPrice(pkg)}
                        >
                          <Edit2 className="w-4 h-4" />
                          Edytuj
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="mt-6">
                    <h4 className="text-gray-900">Lokalizacje</h4>
                    {editingLocations === pkg.id ? (
                      <div className="space-y-2">
                        {mockLocations.map(location => (
                          <div key={location.id} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={tempLocationIds.includes(location.id)}
                              onChange={() => toggleLocation(location.id)}
                            />
                            <span className="text-gray-600">{location.name}</span>
                          </div>
                        ))}
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => saveLocations(pkg.id)}
                          >
                            <Save className="w-4 h-4 mr-2" />
                            Zapisz
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingLocations(null)}
                          >
                            <X className="w-4 h-4 mr-2" />
                            Anuluj
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {pkg.defaultLocationIds?.map(locationId => (
                          <div key={locationId} className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-gray-500" />
                            <span className="text-gray-600">{getLocationName(locationId)}</span>
                          </div>
                        ))}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEditLocations(pkg)}
                        >
                          <Edit2 className="w-4 h-4" />
                          Edytuj
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}