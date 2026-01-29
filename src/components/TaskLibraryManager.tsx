import { useState, useMemo } from 'react';
import { TaskTemplate, TaskCategory, TabType } from '../types/taskLibrary';
import { allTaskTemplates as initialTaskTemplates, getTaskTemplatesByCategory } from '../data/taskTemplates';
import { packages as initialPackages } from '../data/packages'; // 🎯 Import packages
import { Package } from '../App'; // 🎯 Import Package type
import { PackageTasksEditor } from './PackageTasksEditor';
import { PackageLibraryManager } from './PackageLibraryManager'; // 🎯 NEW: Package CRUD
import { TaskTemplateEditorModal } from './TaskTemplateEditorModal'; // 🎯 NEW: Editor modal
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle,
  Clock,
  Tag,
  Filter,
  FileText,
  Database,
  Package as PackageIcon
} from 'lucide-react';

type TaskLibraryManagerProps = {
  onSelectTemplate?: (template: TaskTemplate) => void;
  selectionMode?: boolean; // If true, clicking selects template
};

export function TaskLibraryManager({ 
  onSelectTemplate, 
  selectionMode = false 
}: TaskLibraryManagerProps) {
  const [view, setView] = useState<'library' | 'packageTasks' | 'packageManager'>('library');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTabType, setSelectedTabType] = useState<string>('all');
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);
  
  // 🎯 NEW: State management for templates
  const [allTaskTemplates, setAllTaskTemplates] = useState<TaskTemplate[]>(initialTaskTemplates);
  const [editingTemplate, setEditingTemplate] = useState<TaskTemplate | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);

  // 🎯 NEW: Shared state for packages (used by both PackageLibraryManager and PackageTasksEditor)
  const [allPackages, setAllPackages] = useState<Package[]>(initialPackages);

  // Filter templates
  const filteredTemplates = useMemo(() => {
    return allTaskTemplates.filter(template => {
      const matchesSearch = 
        searchQuery === '' ||
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory = 
        selectedCategory === 'all' || template.category === selectedCategory;

      const matchesTab = 
        selectedTabType === 'all' || template.defaultTabType === selectedTabType;

      return matchesSearch && matchesCategory && matchesTab;
    });
  }, [searchQuery, selectedCategory, selectedTabType]);

  // Get unique categories and tab types
  const categories = useMemo(() => {
    const cats = new Set(allTaskTemplates.map(t => t.category));
    return Array.from(cats).sort();
  }, []);

  const tabTypes = useMemo(() => {
    const tabs = new Set(allTaskTemplates.map(t => t.defaultTabType));
    return Array.from(tabs).sort();
  }, []);

  // Category colors
  const getCategoryColor = (category: TaskCategory): string => {
    const colors: Record<TaskCategory, string> = {
      screenplay: 'bg-purple-100 text-purple-800 border-purple-200',
      production: 'bg-blue-100 text-blue-800 border-blue-200',
      shooting: 'bg-orange-100 text-orange-800 border-orange-200',
      acting: 'bg-pink-100 text-pink-800 border-pink-200',
      editing: 'bg-green-100 text-green-800 border-green-200',
      sound: 'bg-teal-100 text-teal-800 border-teal-200',
      color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      delivery: 'bg-cyan-100 text-cyan-800 border-cyan-200',
      review: 'bg-amber-100 text-amber-800 border-amber-200',
      revision: 'bg-red-100 text-red-800 border-red-200',
      other: 'bg-gray-100 text-gray-800 border-gray-200',
    };
    return colors[category] || colors.other;
  };

  const handleTemplateClick = (template: TaskTemplate) => {
    if (selectionMode && onSelectTemplate) {
      onSelectTemplate(template);
    } else {
      setExpandedTemplateId(expandedTemplateId === template.id ? null : template.id);
    }
  };

  // 🎯 NEW: CRUD Handlers
  const handleSaveTemplate = (template: TaskTemplate) => {
    if (isCreatingNew) {
      // Add new template
      setAllTaskTemplates([...allTaskTemplates, template]);
      console.log('✅ Created new template:', template);
    } else {
      // Update existing template
      setAllTaskTemplates(
        allTaskTemplates.map(t => t.id === template.id ? template : t)
      );
      console.log('✅ Updated template:', template);
    }
    setIsCreatingNew(false);
    setEditingTemplate(null);
  };

  const handleEditTemplate = (template: TaskTemplate, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTemplate(template);
    setIsCreatingNew(false);
  };

  const handleDeleteTemplate = (template: TaskTemplate, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${template.name}"?`)) {
      setAllTaskTemplates(allTaskTemplates.filter(t => t.id !== template.id));
      console.log('🗑️ Deleted template:', template);
    }
  };

  const handleCreateNew = () => {
    setIsCreatingNew(true);
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-6">
      {/* Header with View Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
            <Database className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-gray-900">
              {view === 'library' ? 'Task Library' : 'Package Configuration'}
            </h2>
            <p className="text-sm text-gray-600">
              {view === 'library' 
                ? `${filteredTemplates.length} of ${allTaskTemplates.length} templates${selectionMode ? ' - Click to select' : ''}`
                : 'Assign tasks to packages'
              }
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {/* View Toggle */}
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            <button
              onClick={() => setView('library')}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                view === 'library'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Database className="w-4 h-4 inline mr-2" />
              Library
            </button>
            <button
              onClick={() => setView('packageTasks')}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                view === 'packageTasks'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <PackageIcon className="w-4 h-4 inline mr-2" />
              Package Tasks
            </button>
            <button
              onClick={() => setView('packageManager')}
              className={`px-4 py-2 rounded-md text-sm transition-colors ${
                view === 'packageManager'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <PackageIcon className="w-4 h-4 inline mr-2" />
              Package Manager
            </button>
          </div>
          
          {!selectionMode && view === 'library' && (
            <Button onClick={handleCreateNew}>
              <Plus className="w-4 h-4 mr-2" />
              New Template
            </Button>
          )}
        </div>
      </div>

      {/* Content: Library or Package Editor */}
      {view === 'packageManager' ? (
        <PackageLibraryManager 
          allPackages={allPackages}
          setAllPackages={setAllPackages}
        />
      ) : view === 'packageTasks' ? (
        <PackageTasksEditor 
          allPackages={allPackages}
        />
      ) : (
        <>
          {/* Filters */}
          <Card className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search templates..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Category Filter */}
              <div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat.charAt(0).toUpperCase() + cat.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tab Type Filter */}
              <div>
                <select
                  value={selectedTabType}
                  onChange={(e) => setSelectedTabType(e.target.value)}
                  className="w-full h-10 px-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Tabs</option>
                  {tabTypes.map(tab => (
                    <option key={tab} value={tab}>
                      {tab.charAt(0).toUpperCase() + tab.slice(1).replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 gap-3">
            {filteredTemplates.length === 0 ? (
              <Card className="p-12 text-center">
                <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-600">No templates found</p>
                <p className="text-sm text-gray-500 mt-1">
                  Try adjusting your filters
                </p>
              </Card>
            ) : (
              filteredTemplates.map((template) => (
                <Card 
                  key={template.id} 
                  className={`p-4 transition-all ${
                    selectionMode 
                      ? 'cursor-pointer hover:shadow-md hover:border-blue-300' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => handleTemplateClick(template)}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon based on category */}
                    <div className="pt-1">
                      <FileText className="w-5 h-5 text-gray-400" />
                    </div>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex-1">
                          <h3 className="text-gray-900 mb-1">{template.name}</h3>
                          {template.description && (
                            <p className="text-sm text-gray-600 mb-2">
                              {template.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge className={getCategoryColor(template.category)}>
                              {template.category}
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              → {template.defaultTabType.replace('_', ' ')}
                            </Badge>
                            {template.isClientVisible && (
                              <Badge variant="secondary" className="text-xs flex items-center gap-1">
                                <Eye className="w-3 h-3" />
                                Client Visible
                              </Badge>
                            )}
                            {template.requiresClientApproval && (
                              <Badge variant="secondary" className="text-xs flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Approval Required
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="text-right text-sm">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Clock className="w-3 h-3" />
                            <span>{template.defaultDurationDays}d</span>
                          </div>
                          {template.estimatedHours && (
                            <p className="text-xs text-gray-500 mt-1">
                              ~{template.estimatedHours}h
                            </p>
                          )}
                          {/* 🎯 Quick Actions - Always visible */}
                          {!selectionMode && (
                            <div className="flex gap-1 mt-3">
                              <button
                                onClick={(e) => handleEditTemplate(template, e)}
                                className="p-2.5 hover:bg-gray-100 rounded-lg transition-colors"
                                title="Edit template"
                              >
                                <Edit2 className="w-4 h-4 text-gray-600" />
                              </button>
                              <button
                                onClick={(e) => handleDeleteTemplate(template, e)}
                                className="p-2.5 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete template"
                              >
                                <Trash2 className="w-4 h-4 text-red-600" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Metadata */}
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        {template.defaultAssigneeRole && (
                          <span>Role: {template.defaultAssigneeRole}</span>
                        )}
                        {template.tags && template.tags.length > 0 && (
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            {template.tags.join(', ')}
                          </span>
                        )}
                      </div>

                      {/* Expanded Details */}
                      {expandedTemplateId === template.id && (
                        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
                          {template.notesInternal && (
                            <div>
                              <p className="text-xs text-gray-600 mb-1">Internal Notes:</p>
                              <p className="text-sm text-gray-800">{template.notesInternal}</p>
                            </div>
                          )}
                          {template.typicalDependencies && template.typicalDependencies.length > 0 && (
                            <div>
                              <p className="text-xs text-gray-600 mb-1">Typical Dependencies:</p>
                              <div className="flex flex-wrap gap-1">
                                {template.typicalDependencies.map(depId => (
                                  <Badge key={depId} variant="secondary" className="text-xs">
                                    {depId}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {!selectionMode && (
                            <div className="flex gap-2 pt-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={(e) => handleEditTemplate(template, e)}
                              >
                                <Edit2 className="w-3 h-3 mr-2" />
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="text-red-600 border-red-200 hover:bg-red-50"
                                onClick={(e) => handleDeleteTemplate(template, e)}
                              >
                                <Trash2 className="w-3 h-3 mr-2" />
                                Delete
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>

          {/* Stats Footer */}
          <Card className="p-4 bg-gray-50">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-2xl text-gray-900">{allTaskTemplates.length}</p>
                <p className="text-xs text-gray-600">Total Templates</p>
              </div>
              <div>
                <p className="text-2xl text-gray-900">{categories.length}</p>
                <p className="text-xs text-gray-600">Categories</p>
              </div>
              <div>
                <p className="text-2xl text-gray-900">{tabTypes.length}</p>
                <p className="text-xs text-gray-600">Tab Types</p>
              </div>
              <div>
                <p className="text-2xl text-gray-900">
                  {allTaskTemplates.filter(t => t.isClientVisible).length}
                </p>
                <p className="text-xs text-gray-600">Client Visible</p>
              </div>
            </div>
          </Card>
        </>
      )}

      {/* 🎯 NEW: Editor Modal */}
      {(isCreatingNew || editingTemplate) && (
        <TaskTemplateEditorModal
          template={editingTemplate}
          onSave={handleSaveTemplate}
          onClose={() => {
            setIsCreatingNew(false);
            setEditingTemplate(null);
          }}
        />
      )}
    </div>
  );
}