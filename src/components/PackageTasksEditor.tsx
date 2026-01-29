import { useState } from 'react';
import { Search, Plus, Trash2, Edit2, Save, X, ChevronUp, ChevronDown, FileText, Package as PackageIcon } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { allTaskTemplates } from '../data/taskTemplates';
import { getPackageTasks } from '../data/packageTasks'; // 🎯 FIX: Use helper function
import { TaskTemplate, TabType } from '../types/taskLibrary';
import { Package } from '../App'; // 🎯 Import Package type

type PackageTaskAssignment = {
  id: string;
  taskTemplateId: string;
  orderIndex: number;
  quantity: number;
  customName?: string;
  customDurationDays?: number;
  customAssigneeRole?: string;
};

type PackageTasksEditorProps = {
  allPackages: Package[];
};

export function PackageTasksEditor({ allPackages = [] }: PackageTasksEditorProps) {
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [packageTasks, setPackageTasks] = useState<PackageTaskAssignment[]>([]);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TaskTemplate | null>(null);

  // Load tasks from packageTasksMap
  const loadPackageTasks = (packageId: string) => {
    const tasks = getPackageTasks(packageId) || []; // 🎯 FIX: Use helper function
    setPackageTasks(tasks as PackageTaskAssignment[]);
    setSelectedPackage(packageId);
    setIsAddingTask(false);
  };

  // Filter templates
  const filteredTemplates = allTaskTemplates.filter(template =>
    searchQuery === '' ||
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddTask = () => {
    if (!selectedTemplate || !selectedPackage) return;

    const newTask: PackageTaskAssignment = {
      id: `${selectedPackage}_${selectedTemplate.id}_${Date.now()}`,
      taskTemplateId: selectedTemplate.id,
      orderIndex: packageTasks.length,
      quantity: 1,
    };

    setPackageTasks([...packageTasks, newTask]);
    setIsAddingTask(false);
    setSelectedTemplate(null);
    setSearchQuery('');
  };

  const handleRemoveTask = (taskId: string) => {
    setPackageTasks(packageTasks.filter(t => t.id !== taskId));
  };

  const handleMoveTask = (taskId: string, direction: 'up' | 'down') => {
    const index = packageTasks.findIndex(t => t.id === taskId);
    if (index === -1) return;
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === packageTasks.length - 1) return;

    const newTasks = [...packageTasks];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    [newTasks[index], newTasks[swapIndex]] = [newTasks[swapIndex], newTasks[index]];

    // Update orderIndex
    newTasks.forEach((task, idx) => {
      task.orderIndex = idx;
    });

    setPackageTasks(newTasks);
  };

  const handleUpdateQuantity = (taskId: string, quantity: number) => {
    setPackageTasks(packageTasks.map(task =>
      task.id === taskId ? { ...task, quantity: Math.max(1, quantity) } : task
    ));
  };

  const handleSave = () => {
    // In real app, this would save to backend/state
    console.log('💾 Saving package tasks:', { packageId: selectedPackage, tasks: packageTasks });
    alert('Package configuration saved! (This is a demo - in production this would save to backend)');
  };

  const getTemplateById = (templateId: string): TaskTemplate | undefined => {
    return allTaskTemplates.find(t => t.id === templateId);
  };

  const selectedPackageData = allPackages.find(p => p.id === selectedPackage);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-xl text-gray-900 mb-2">Package Tasks Configuration</h3>
        <p className="text-sm text-gray-600">
          Configure which tasks are included in each package and their order
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Package Selector */}
        <Card className="p-6">
          <h4 className="text-gray-900 mb-4">Select Package</h4>
          <div className="space-y-2">
            {allPackages.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => loadPackageTasks(pkg.id)}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  selectedPackage === pkg.id
                    ? 'bg-blue-50 border-2 border-blue-500 text-blue-900'
                    : 'bg-gray-50 border-2 border-transparent hover:bg-gray-100 text-gray-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <PackageIcon className="w-4 h-4" />
                  <span className="font-medium">{pkg.name}</span>
                </div>
                {selectedPackage === pkg.id && (
                  <p className="text-xs text-blue-600 mt-1">
                    {packageTasks.length} tasks configured
                  </p>
                )}
              </button>
            ))}
          </div>
        </Card>

        {/* Right: Task Configuration */}
        <Card className="p-6 lg:col-span-2">
          {!selectedPackage ? (
            <div className="text-center py-12">
              <PackageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">Select a package to configure its tasks</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Header with Actions */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div>
                  <h4 className="text-gray-900">{selectedPackageData?.name}</h4>
                  <p className="text-sm text-gray-600">
                    {packageTasks.length} tasks • {packageTasks.reduce((sum, t) => sum + t.quantity, 0)} total items
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddingTask(true)}
                    disabled={isAddingTask}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Task
                  </Button>
                  <Button onClick={handleSave} disabled={packageTasks.length === 0}>
                    <Save className="w-4 h-4 mr-2" />
                    Save
                  </Button>
                </div>
              </div>

              {/* Add Task Panel */}
              {isAddingTask && (
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <h5 className="text-gray-900 mb-1">Add Task from Library</h5>
                      <p className="text-sm text-gray-600">Search and select a task template</p>
                    </div>
                    <button
                      onClick={() => {
                        setIsAddingTask(false);
                        setSelectedTemplate(null);
                        setSearchQuery('');
                      }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="relative mb-3">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Search task templates..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>

                  <div className="max-h-64 overflow-y-auto space-y-2">
                    {filteredTemplates.map((template) => (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplate(template)}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedTemplate?.id === template.id
                            ? 'bg-blue-100 border-2 border-blue-500'
                            : 'bg-white border-2 border-transparent hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="text-sm text-gray-900">{template.name}</p>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="secondary" className="text-xs">
                                {template.category}
                              </Badge>
                              <span className="text-xs text-gray-500">{template.defaultDurationDays}d</span>
                            </div>
                          </div>
                          {selectedTemplate?.id === template.id && (
                            <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-blue-200">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setIsAddingTask(false);
                        setSelectedTemplate(null);
                        setSearchQuery('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button onClick={handleAddTask} disabled={!selectedTemplate}>
                      Add to Package
                    </Button>
                  </div>
                </Card>
              )}

              {/* Task List */}
              {packageTasks.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-600 mb-2">No tasks configured</p>
                  <p className="text-sm text-gray-500">Click "Add Task" to start building this package</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {packageTasks.map((task, index) => {
                    const template = getTemplateById(task.taskTemplateId);
                    if (!template) return null;

                    return (
                      <Card key={task.id} className="p-4">
                        <div className="flex items-start gap-3">
                          {/* Order Controls */}
                          <div className="flex flex-col gap-1">
                            <button
                              onClick={() => handleMoveTask(task.id, 'up')}
                              disabled={index === 0}
                              className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <ChevronUp className="w-4 h-4" />
                            </button>
                            <span className="text-xs text-gray-500 text-center">{index + 1}</span>
                            <button
                              onClick={() => handleMoveTask(task.id, 'down')}
                              disabled={index === packageTasks.length - 1}
                              className="p-1 text-gray-400 hover:text-gray-700 disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                              <ChevronDown className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Task Info */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex-1">
                                <p className="text-gray-900">{task.customName || template.name}</p>
                                {template.description && (
                                  <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                                )}
                                <div className="flex flex-wrap gap-2 mt-2">
                                  <Badge variant="secondary" className="text-xs">
                                    {template.category}
                                  </Badge>
                                  <Badge variant="secondary" className="text-xs">
                                    → {template.defaultTabType.replace('_', ' ')}
                                  </Badge>
                                  <span className="text-xs text-gray-500">
                                    {task.customDurationDays || template.defaultDurationDays}d duration
                                  </span>
                                </div>
                              </div>

                              {/* Quantity */}
                              <div className="flex items-center gap-2">
                                <Label className="text-xs text-gray-600">Qty:</Label>
                                <Input
                                  type="number"
                                  min="1"
                                  max="10"
                                  value={task.quantity}
                                  onChange={(e) => handleUpdateQuantity(task.id, parseInt(e.target.value) || 1)}
                                  className="w-16 h-8 text-sm"
                                />
                              </div>

                              {/* Remove */}
                              <button
                                onClick={() => handleRemoveTask(task.id)}
                                className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}