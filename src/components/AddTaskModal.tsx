import { useState } from 'react';
import { X, Plus, Search, FileText, Zap } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { TaskTemplate, TabType, OrderTaskExtended } from '../types/taskLibrary';
import { allTaskTemplates } from '../data/taskTemplates';
import { createManualTask } from '../utils/taskGeneration';

type AddTaskModalProps = {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  userId: string;
  onAddTask: (task: OrderTaskExtended) => void;
  availableTabs: Array<{ type: TabType; name: string }>;
};

type TaskCreationMode = 'from_template' | 'custom';

export function AddTaskModal({
  isOpen,
  onClose,
  orderId,
  userId,
  onAddTask,
  availableTabs
}: AddTaskModalProps) {
  const [mode, setMode] = useState<TaskCreationMode>('from_template');
  const [selectedTemplate, setSelectedTemplate] = useState<TaskTemplate | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form state for custom task
  const [customTaskData, setCustomTaskData] = useState({
    name: '',
    description: '',
    tabType: 'overview' as TabType,
    durationDays: 1,
    assigneeRole: '',
    isClientVisible: true,
    priority: 'medium' as 'low' | 'medium' | 'high' | 'urgent',
    notes: '',
  });

  // Filter templates
  const filteredTemplates = allTaskTemplates.filter(template =>
    searchQuery === '' ||
    template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    template.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectTemplate = (template: TaskTemplate) => {
    setSelectedTemplate(template);
  };

  const handleAddFromTemplate = () => {
    if (!selectedTemplate) return;

    const task = createManualTask({
      orderId,
      templateId: selectedTemplate.id,
      tabType: selectedTemplate.defaultTabType,
      createdBy: userId,
    });

    onAddTask(task);
    handleClose();
  };

  const handleAddCustom = () => {
    if (!customTaskData.name.trim()) return;

    const task = createManualTask({
      orderId,
      customName: customTaskData.name,
      tabType: customTaskData.tabType,
      createdBy: userId,
      assigneeRole: customTaskData.assigneeRole || undefined,
      durationDays: customTaskData.durationDays,
      isClientVisible: customTaskData.isClientVisible,
      priority: customTaskData.priority,
      notes: customTaskData.notes || undefined,
    });

    onAddTask(task);
    handleClose();
  };

  const handleClose = () => {
    setSelectedTemplate(null);
    setSearchQuery('');
    setCustomTaskData({
      name: '',
      description: '',
      tabType: 'overview',
      durationDays: 1,
      assigneeRole: '',
      isClientVisible: true,
      priority: 'medium',
      notes: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl text-gray-900">Add Task</h2>
              <p className="text-sm text-gray-500 mt-1">
                Add a new task to this order
              </p>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setMode('from_template')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm transition-colors ${
                mode === 'from_template'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-200'
                  : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <FileText className="w-4 h-4 inline mr-2" />
              From Library
            </button>
            <button
              onClick={() => setMode('custom')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm transition-colors ${
                mode === 'custom'
                  ? 'bg-blue-50 text-blue-700 border-2 border-blue-200'
                  : 'bg-gray-50 text-gray-600 border-2 border-transparent hover:bg-gray-100'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-2" />
              Custom Task
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {mode === 'from_template' ? (
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search task templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Templates List */}
              <div className="space-y-2">
                {filteredTemplates.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600">No templates found</p>
                  </div>
                ) : (
                  filteredTemplates.map((template) => (
                    <Card
                      key={template.id}
                      className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                        selectedTemplate?.id === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'hover:border-gray-300'
                      }`}
                      onClick={() => handleSelectTemplate(template)}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-gray-900 mb-1">{template.name}</h3>
                          {template.description && (
                            <p className="text-sm text-gray-600 mb-2">
                              {template.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                              {template.category}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              → {template.defaultTabType.replace('_', ' ')}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {template.defaultDurationDays}d
                            </span>
                          </div>
                        </div>
                        {selectedTemplate?.id === template.id && (
                          <div className="w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Custom Task Form */}
              <div>
                <Label htmlFor="taskName">Task Name *</Label>
                <Input
                  id="taskName"
                  type="text"
                  placeholder="e.g., Additional TikTok vertical cut"
                  value={customTaskData.name}
                  onChange={(e) => setCustomTaskData({ ...customTaskData, name: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  placeholder="Optional description..."
                  value={customTaskData.description}
                  onChange={(e) => setCustomTaskData({ ...customTaskData, description: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="tab">Tab *</Label>
                  <select
                    id="tab"
                    value={customTaskData.tabType}
                    onChange={(e) => setCustomTaskData({ ...customTaskData, tabType: e.target.value as TabType })}
                    className="w-full mt-1 h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {availableTabs.map(tab => (
                      <option key={tab.type} value={tab.type}>
                        {tab.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (days) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={customTaskData.durationDays}
                    onChange={(e) => setCustomTaskData({ ...customTaskData, durationDays: parseFloat(e.target.value) || 1 })}
                    className="mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="role">Assignee Role</Label>
                  <Input
                    id="role"
                    type="text"
                    placeholder="e.g., editor, director"
                    value={customTaskData.assigneeRole}
                    onChange={(e) => setCustomTaskData({ ...customTaskData, assigneeRole: e.target.value })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <select
                    id="priority"
                    value={customTaskData.priority}
                    onChange={(e) => setCustomTaskData({ ...customTaskData, priority: e.target.value as any })}
                    className="w-full mt-1 h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customTaskData.isClientVisible}
                    onChange={(e) => setCustomTaskData({ ...customTaskData, isClientVisible: e.target.checked })}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">Visible to client</span>
                </label>
              </div>

              <div>
                <Label htmlFor="notes">Internal Notes</Label>
                <textarea
                  id="notes"
                  placeholder="Internal notes for team..."
                  value={customTaskData.notes}
                  onChange={(e) => setCustomTaskData({ ...customTaskData, notes: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={2}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 flex justify-between">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button
            onClick={mode === 'from_template' ? handleAddFromTemplate : handleAddCustom}
            disabled={mode === 'from_template' ? !selectedTemplate : !customTaskData.name.trim()}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Task
          </Button>
        </div>
      </div>
    </div>
  );
}
