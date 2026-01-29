import { useState, useEffect } from 'react';
import { X, Save, AlertCircle } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { TaskTemplate, TaskCategory, TabType } from '../types/taskLibrary';

type TaskTemplateEditorModalProps = {
  template?: TaskTemplate | null; // null = create new, template = edit existing
  onSave: (template: TaskTemplate) => void;
  onClose: () => void;
};

const CATEGORIES: { value: TaskCategory; label: string }[] = [
  { value: 'screenplay', label: 'Screenplay' },
  { value: 'production', label: 'Production' },
  { value: 'shooting', label: 'Shooting' },
  { value: 'acting', label: 'Acting' },
  { value: 'editing', label: 'Editing' },
  { value: 'sound', label: 'Sound' },
  { value: 'color', label: 'Color Grading' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'review', label: 'Review' },
  { value: 'revision', label: 'Revision' },
];

const TAB_TYPES: { value: TabType; label: string }[] = [
  { value: 'screenplay', label: 'Screenplay' },
  { value: 'pre_production', label: 'Pre-Production' },
  { value: 'production', label: 'Production' },
  { value: 'post_production', label: 'Post-Production' },
  { value: 'delivery', label: 'Delivery' },
  { value: 'admin_tasks', label: 'Admin Tasks' },
];

const PRIORITIES: { value: 'low' | 'medium' | 'high' | 'critical'; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

const VISIBILITY_OPTIONS: { value: 'all' | 'admin_only' | 'client_hidden'; label: string }[] = [
  { value: 'all', label: 'Visible to all' },
  { value: 'admin_only', label: 'Admin only' },
  { value: 'client_hidden', label: 'Hidden from client' },
];

export function TaskTemplateEditorModal({ template, onSave, onClose }: TaskTemplateEditorModalProps) {
  const isEditMode = !!template;
  
  const [formData, setFormData] = useState<TaskTemplate>({
    id: template?.id || `template_${Date.now()}`,
    name: template?.name || '',
    category: template?.category || 'production',
    description: template?.description || '',
    defaultTabType: template?.defaultTabType || 'production',
    defaultDurationDays: template?.defaultDurationDays || 1,
    defaultAssigneeRole: template?.defaultAssigneeRole || 'producer',
    defaultPriority: template?.defaultPriority || 'medium',
    requiresApproval: template?.requiresApproval || false,
    requiresClientApproval: template?.requiresClientApproval || false,
    isOptional: template?.isOptional || false,
    visibility: template?.visibility || 'all',
    estimatedHours: template?.estimatedHours,
    tags: template?.tags || [],
    dependencies: template?.dependencies || [],
    deliverables: template?.deliverables || [],
  });

  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Task name is required';
    }

    if (formData.defaultDurationDays < 0.5 || formData.defaultDurationDays > 365) {
      newErrors.defaultDurationDays = 'Duration must be between 0.5 and 365 days';
    }

    if (formData.estimatedHours && (formData.estimatedHours < 0 || formData.estimatedHours > 1000)) {
      newErrors.estimatedHours = 'Estimated hours must be between 0 and 1000';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    onSave(formData);
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData({
        ...formData,
        tags: [...(formData.tags || []), tagInput.trim()],
      });
      setTagInput('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setFormData({
      ...formData,
      tags: formData.tags?.filter(t => t !== tag) || [],
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white">
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl text-gray-900">
              {isEditMode ? 'Edit Task Template' : 'Create New Task Template'}
            </h2>
            <p className="text-sm text-gray-600">
              {isEditMode ? 'Update template configuration' : 'Add a new task template to the library'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <h3 className="text-gray-900">Basic Information</h3>
            
            <div>
              <Label htmlFor="name">Task Name *</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Script Review & Feedback"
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
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what this task involves..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category *</Label>
                <select
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as TaskCategory })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="defaultTabType">Default Tab *</Label>
                <select
                  id="defaultTabType"
                  value={formData.defaultTabType}
                  onChange={(e) => setFormData({ ...formData, defaultTabType: e.target.value as TabType })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {TAB_TYPES.map((tab) => (
                    <option key={tab.value} value={tab.value}>
                      {tab.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Task Configuration */}
          <div className="space-y-4 pt-4 border-t border-gray-200">
            <h3 className="text-gray-900">Task Configuration</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="defaultDurationDays">Duration (days) *</Label>
                <Input
                  id="defaultDurationDays"
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="365"
                  value={formData.defaultDurationDays}
                  onChange={(e) => setFormData({ ...formData, defaultDurationDays: parseFloat(e.target.value) || 1 })}
                  className={errors.defaultDurationDays ? 'border-red-500' : ''}
                />
                {errors.defaultDurationDays && (
                  <p className="text-sm text-red-600 mt-1">{errors.defaultDurationDays}</p>
                )}
              </div>

              <div>
                <Label htmlFor="estimatedHours">Estimated Hours (optional)</Label>
                <Input
                  id="estimatedHours"
                  type="number"
                  step="0.5"
                  min="0"
                  max="1000"
                  value={formData.estimatedHours || ''}
                  onChange={(e) => setFormData({ ...formData, estimatedHours: parseFloat(e.target.value) || undefined })}
                  placeholder="e.g., 8"
                  className={errors.estimatedHours ? 'border-red-500' : ''}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="defaultAssigneeRole">Default Assignee Role</Label>
                <Input
                  id="defaultAssigneeRole"
                  type="text"
                  value={formData.defaultAssigneeRole || ''}
                  onChange={(e) => setFormData({ ...formData, defaultAssigneeRole: e.target.value })}
                  placeholder="e.g., producer, editor, cameraman"
                />
              </div>

              <div>
                <Label htmlFor="defaultPriority">Priority</Label>
                <select
                  id="defaultPriority"
                  value={formData.defaultPriority}
                  onChange={(e) => setFormData({ ...formData, defaultPriority: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {PRIORITIES.map((priority) => (
                    <option key={priority.value} value={priority.value}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <Label htmlFor="visibility">Visibility</Label>
              <select
                id="visibility"
                value={formData.visibility}
                onChange={(e) => setFormData({ ...formData, visibility: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {VISIBILITY_OPTIONS.map((vis) => (
                  <option key={vis.value} value={vis.value}>
                    {vis.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Flags */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <h3 className="text-gray-900">Task Flags</h3>

            <div className="space-y-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.requiresApproval}
                  onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm text-gray-900">Requires Approval</span>
                  <p className="text-xs text-gray-600">Task needs admin approval before completion</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.requiresClientApproval}
                  onChange={(e) => setFormData({ ...formData, requiresClientApproval: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm text-gray-900">Requires Client Approval</span>
                  <p className="text-xs text-gray-600">Client must approve this task</p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isOptional}
                  onChange={(e) => setFormData({ ...formData, isOptional: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                />
                <div>
                  <span className="text-sm text-gray-900">Optional Task</span>
                  <p className="text-xs text-gray-600">This task is optional and can be skipped</p>
                </div>
              </label>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <h3 className="text-gray-900">Tags</h3>
            
            <div className="flex gap-2">
              <Input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add tag..."
              />
              <Button type="button" onClick={handleAddTag} variant="outline">
                Add
              </Button>
            </div>

            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="flex items-center gap-1 cursor-pointer hover:bg-gray-200"
                    onClick={() => handleRemoveTag(tag)}
                  >
                    {tag}
                    <X className="w-3 h-3" />
                  </Badge>
                ))}
              </div>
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
            {isEditMode ? 'Update Template' : 'Create Template'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
