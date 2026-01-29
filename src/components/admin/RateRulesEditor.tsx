/**
 * RATE RULES EDITOR
 * 
 * Admin panel for managing rate/surcharge rules
 * Features:
 * - List all rules with filters
 * - Create/edit/delete rules
 * - Preview rule calculations
 * - Statistics dashboard
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Filter,
  Edit2,
  Trash2,
  Calendar,
  Moon,
  Zap,
  TrendingDown,
  Clock,
  Star,
  AlertCircle,
  CheckCircle2,
  Info,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Switch } from '../ui/switch';
import { Checkbox } from '../ui/checkbox';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../ui/tabs';
import {
  RateRule,
  RateRuleFormData,
  RateRuleType,
  RateRuleStatus,
  DayOfWeek,
  RateRuleStats,
  RATE_RULE_TYPE_LABELS,
  RATE_RULE_TYPE_COLORS,
  RATE_RULE_STATUS_LABELS,
  DAY_OF_WEEK_LABELS,
  DEFAULT_MULTIPLIERS,
} from '../../types/rateRules';
import {
  getRateRules,
  createRateRule,
  updateRateRule,
  deleteRateRule,
  getRateRuleStats,
  calculateApplicableRates,
} from '../../services/rateRulesService';
import { useI18n } from '../../contexts/I18nContext';

const ICON_MAP: Record<RateRuleType, React.ComponentType<any>> = {
  WEEKEND: Calendar,
  NIGHT: Moon,
  RUSH: Zap,
  EARLY_BIRD: TrendingDown,
  OVERTIME: Clock,
  CUSTOM: Star,
};

export default function RateRulesEditor() {
  const { t, locale } = useI18n();
  const [rules, setRules] = useState<RateRule[]>([]);
  const [stats, setStats] = useState<RateRuleStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<RateRuleType | 'ALL'>('ALL');
  const [filterStatus, setFilterStatus] = useState<RateRuleStatus | 'ALL'>('ALL');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<RateRule | null>(null);
  const [deletingRuleId, setDeletingRuleId] = useState<string | null>(null);
  
  // Expanded rules (for details)
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());

  // Load data
  useEffect(() => {
    loadRules();
    loadStats();
  }, []);

  async function loadRules() {
    setLoading(true);
    try {
      const filters: any = {};
      if (filterType !== 'ALL') filters.type = filterType;
      if (filterStatus !== 'ALL') filters.status = filterStatus;
      if (searchQuery) filters.search = searchQuery;
      
      const data = await getRateRules(filters);
      setRules(data);
    } catch (error) {
      console.error('Failed to load rate rules:', error);
    } finally {
      setLoading(false);
    }
  }

  async function loadStats() {
    try {
      const data = await getRateRuleStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  useEffect(() => {
    loadRules();
  }, [filterType, filterStatus, searchQuery]);

  function handleCreateNew() {
    setEditingRule(null);
    setIsFormOpen(true);
  }

  function handleEdit(rule: RateRule) {
    setEditingRule(rule);
    setIsFormOpen(true);
  }

  function handleDeleteClick(ruleId: string) {
    setDeletingRuleId(ruleId);
    setIsDeleteConfirmOpen(true);
  }

  async function handleDeleteConfirm() {
    if (!deletingRuleId) return;
    
    try {
      await deleteRateRule(deletingRuleId);
      await loadRules();
      await loadStats();
      setIsDeleteConfirmOpen(false);
      setDeletingRuleId(null);
    } catch (error) {
      console.error('Failed to delete rule:', error);
      alert('Failed to delete rule');
    }
  }

  function toggleExpanded(ruleId: string) {
    const newExpanded = new Set(expandedRules);
    if (newExpanded.has(ruleId)) {
      newExpanded.delete(ruleId);
    } else {
      newExpanded.add(ruleId);
    }
    setExpandedRules(newExpanded);
  }

  function getTypeIcon(type: RateRuleType) {
    const Icon = ICON_MAP[type];
    return <Icon className="h-4 w-4" />;
  }

  function getTypeColor(type: RateRuleType): string {
    const colorMap: Record<RateRuleType, string> = {
      WEEKEND: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',
      NIGHT: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
      RUSH: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',
      EARLY_BIRD: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
      OVERTIME: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
      CUSTOM: 'bg-gray-100 text-gray-700 dark:bg-gray-900 dark:text-gray-300',
    };
    return colorMap[type];
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Rate Rules Manager</h2>
          <p className="text-sm text-muted-foreground">
            Manage surcharge rules for weekends, nights, rush orders, and more
          </p>
        </div>
        <Button onClick={handleCreateNew} className="gap-2">
          <Plus className="h-4 w-4" />
          New Rule
        </Button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Rules</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <Star className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600">{stats.byStatus.ACTIVE || 0}</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Inactive</p>
                <p className="text-2xl font-bold text-gray-600">{stats.byStatus.INACTIVE || 0}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-gray-600" />
            </div>
          </Card>
          
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Multiplier</p>
                <p className="text-2xl font-bold">+{stats.averageMultiplier}%</p>
              </div>
              <TrendingDown className="h-8 w-8 text-muted-foreground" />
            </div>
          </Card>
        </div>
      )}

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search rules..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          
          <Select value={filterType} onValueChange={(v) => setFilterType(v as any)}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Types</SelectItem>
              <SelectItem value="WEEKEND">Weekend</SelectItem>
              <SelectItem value="NIGHT">Night Shift</SelectItem>
              <SelectItem value="RUSH">Rush</SelectItem>
              <SelectItem value="EARLY_BIRD">Early Bird</SelectItem>
              <SelectItem value="OVERTIME">Overtime</SelectItem>
              <SelectItem value="CUSTOM">Custom</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={filterStatus} onValueChange={(v) => setFilterStatus(v as any)}>
            <SelectTrigger className="w-full md:w-[200px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
              <SelectItem value="SCHEDULED">Scheduled</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Rules List */}
      <div className="space-y-3">
        {loading ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">Loading rules...</p>
          </Card>
        ) : rules.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No rules found</p>
          </Card>
        ) : (
          rules.map((rule) => (
            <RuleCard
              key={rule.id}
              rule={rule}
              isExpanded={expandedRules.has(rule.id)}
              onToggleExpand={() => toggleExpanded(rule.id)}
              onEdit={() => handleEdit(rule)}
              onDelete={() => handleDeleteClick(rule.id)}
              getTypeIcon={getTypeIcon}
              getTypeColor={getTypeColor}
              locale={locale}
            />
          ))
        )}
      </div>

      {/* Form Modal */}
      <RuleFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        editingRule={editingRule}
        onSave={async () => {
          await loadRules();
          await loadStats();
          setIsFormOpen(false);
        }}
        locale={locale}
      />

      {/* Delete Confirmation */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Rate Rule</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this rate rule? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteConfirm}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================================
// RULE CARD COMPONENT
// ============================================================================

interface RuleCardProps {
  rule: RateRule;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
  getTypeIcon: (type: RateRuleType) => React.ReactNode;
  getTypeColor: (type: RateRuleType) => string;
  locale: string;
}

function RuleCard({
  rule,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
  getTypeIcon,
  getTypeColor,
  locale,
}: RuleCardProps) {
  return (
    <Card className="overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded ${getTypeColor(rule.type)}`}>
                {getTypeIcon(rule.type)}
              </div>
              
              <div className="flex-1">
                <h3 className="font-semibold">
                  {locale === 'pl' ? rule.name : (rule.nameEn || rule.name)}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'pl' ? rule.description : (rule.descriptionEn || rule.description)}
                </p>
              </div>
              
              <div className="flex items-center gap-2">
                <Badge variant={rule.multiplierPercentage >= 0 ? 'default' : 'secondary'}>
                  {rule.multiplierPercentage >= 0 ? '+' : ''}{rule.multiplierPercentage}%
                </Badge>
                
                <Badge variant={rule.status === 'ACTIVE' ? 'default' : 'secondary'}>
                  {RATE_RULE_STATUS_LABELS[rule.status][locale as 'pl' | 'en']}
                </Badge>
              </div>
            </div>
            
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span>Priority: {rule.priority}</span>
              <span>•</span>
              <span>{rule.isStackable ? 'Stackable' : 'Not stackable'}</span>
              {rule.timeConditions && (
                <>
                  <span>•</span>
                  <span>
                    {rule.timeConditions.allDay
                      ? 'All day'
                      : `${rule.timeConditions.startTime || ''}-${rule.timeConditions.endTime || ''}`}
                  </span>
                </>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={onEdit}>
              <Edit2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onDelete}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onToggleExpand}>
              {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        
        {isExpanded && (
          <div className="mt-4 pt-4 border-t space-y-3">
            {rule.timeConditions?.daysOfWeek && (
              <div>
                <p className="text-sm font-medium mb-1">Days of Week:</p>
                <div className="flex gap-2">
                  {rule.timeConditions.daysOfWeek.map((day) => (
                    <Badge key={day} variant="outline">
                      {DAY_OF_WEEK_LABELS[day].short}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            {rule.dateConditions && (
              <div>
                <p className="text-sm font-medium mb-1">Date Range:</p>
                <p className="text-sm text-muted-foreground">
                  {rule.dateConditions.validFrom || 'Start'} → {rule.dateConditions.validTo || 'No end'}
                </p>
              </div>
            )}
            
            {rule.maxStackableMultiplier && (
              <div>
                <p className="text-sm font-medium mb-1">Stacking Cap:</p>
                <p className="text-sm text-muted-foreground">
                  Maximum {rule.maxStackableMultiplier}% when combined with other rules
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

// ============================================================================
// RULE FORM MODAL COMPONENT
// ============================================================================

interface RuleFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingRule: RateRule | null;
  onSave: () => void;
  locale: string;
}

function RuleFormModal({ isOpen, onClose, editingRule, onSave, locale }: RuleFormModalProps) {
  const [formData, setFormData] = useState<RateRuleFormData>({
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    type: 'CUSTOM',
    multiplierPercentage: 50,
    priority: 50,
    isStackable: true,
    maxStackableMultiplier: 200,
    status: 'ACTIVE',
  });
  
  const [hasTimeConditions, setHasTimeConditions] = useState(false);
  const [hasDateConditions, setHasDateConditions] = useState(false);
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingRule) {
      setFormData({
        name: editingRule.name,
        nameEn: editingRule.nameEn,
        description: editingRule.description,
        descriptionEn: editingRule.descriptionEn,
        type: editingRule.type,
        multiplierPercentage: editingRule.multiplierPercentage,
        priority: editingRule.priority,
        isStackable: editingRule.isStackable,
        maxStackableMultiplier: editingRule.maxStackableMultiplier,
        status: editingRule.status,
        startTime: editingRule.timeConditions?.startTime,
        endTime: editingRule.timeConditions?.endTime,
        allDay: editingRule.timeConditions?.allDay,
        validFrom: editingRule.dateConditions?.validFrom,
        validTo: editingRule.dateConditions?.validTo,
      });
      setHasTimeConditions(!!editingRule.timeConditions);
      setHasDateConditions(!!editingRule.dateConditions);
      setSelectedDays(editingRule.timeConditions?.daysOfWeek || []);
    } else {
      // Reset form
      setFormData({
        name: '',
        nameEn: '',
        description: '',
        descriptionEn: '',
        type: 'CUSTOM',
        multiplierPercentage: 50,
        priority: 50,
        isStackable: true,
        maxStackableMultiplier: 200,
        status: 'ACTIVE',
      });
      setHasTimeConditions(false);
      setHasDateConditions(false);
      setSelectedDays([]);
    }
  }, [editingRule, isOpen]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    
    try {
      const submitData: RateRuleFormData = {
        ...formData,
        hasTimeConditions,
        hasDateConditions,
        daysOfWeek: hasTimeConditions ? selectedDays : undefined,
      };
      
      if (editingRule) {
        await updateRateRule(editingRule.id, submitData);
      } else {
        await createRateRule(submitData);
      }
      
      onSave();
    } catch (error: any) {
      console.error('Failed to save rule:', error);
      alert(error.message || 'Failed to save rule');
    } finally {
      setSaving(false);
    }
  }

  const allDays: DayOfWeek[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editingRule ? 'Edit Rate Rule' : 'Create New Rate Rule'}</DialogTitle>
          <DialogDescription>
            Define a surcharge or discount rule for specific conditions
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Info */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name (Polish) *</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  placeholder="Dopłata weekendowa"
                />
              </div>
              
              <div>
                <Label>Name (English)</Label>
                <Input
                  value={formData.nameEn || ''}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  placeholder="Weekend Premium"
                />
              </div>
            </div>
            
            <div>
              <Label>Description (Polish)</Label>
              <Textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Opis reguły..."
              />
            </div>
            
            <div>
              <Label>Description (English)</Label>
              <Textarea
                value={formData.descriptionEn || ''}
                onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
                placeholder="Rule description..."
              />
            </div>
          </div>
          
          {/* Type & Multiplier */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>Type *</Label>
              <Select
                value={formData.type}
                onValueChange={(v) => setFormData({ ...formData, type: v as RateRuleType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="WEEKEND">Weekend</SelectItem>
                  <SelectItem value="NIGHT">Night Shift</SelectItem>
                  <SelectItem value="RUSH">Rush</SelectItem>
                  <SelectItem value="EARLY_BIRD">Early Bird</SelectItem>
                  <SelectItem value="OVERTIME">Overtime</SelectItem>
                  <SelectItem value="CUSTOM">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Multiplier % *</Label>
              <Input
                type="number"
                value={formData.multiplierPercentage}
                onChange={(e) => setFormData({ ...formData, multiplierPercentage: parseInt(e.target.value) })}
                min={-50}
                max={200}
                required
              />
              <p className="text-xs text-muted-foreground mt-1">
                -50% to +200% (negative = discount)
              </p>
            </div>
            
            <div>
              <Label>Priority</Label>
              <Input
                type="number"
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                min={1}
                max={100}
              />
              <p className="text-xs text-muted-foreground mt-1">
                1-100 (higher = applied first)
              </p>
            </div>
          </div>
          
          {/* Stacking */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={formData.isStackable}
                onCheckedChange={(checked) => setFormData({ ...formData, isStackable: checked })}
              />
              <Label>Allow stacking with other rules</Label>
            </div>
            
            {formData.isStackable && (
              <div>
                <Label>Max Stackable Multiplier %</Label>
                <Input
                  type="number"
                  value={formData.maxStackableMultiplier}
                  onChange={(e) => setFormData({ ...formData, maxStackableMultiplier: parseInt(e.target.value) })}
                  min={0}
                  max={500}
                />
              </div>
            )}
          </div>
          
          {/* Time Conditions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={hasTimeConditions}
                onCheckedChange={setHasTimeConditions}
              />
              <Label>Add time conditions</Label>
            </div>
            
            {hasTimeConditions && (
              <div className="space-y-3 pl-4 border-l-2">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={formData.allDay}
                    onCheckedChange={(checked) => setFormData({ ...formData, allDay: checked })}
                  />
                  <Label>All day</Label>
                </div>
                
                {!formData.allDay && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time (HH:mm)</Label>
                      <Input
                        type="time"
                        value={formData.startTime || ''}
                        onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      />
                    </div>
                    
                    <div>
                      <Label>End Time (HH:mm)</Label>
                      <Input
                        type="time"
                        value={formData.endTime || ''}
                        onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      />
                    </div>
                  </div>
                )}
                
                <div>
                  <Label className="mb-2 block">Days of Week</Label>
                  <div className="flex flex-wrap gap-2">
                    {allDays.map((day) => (
                      <label key={day} className="flex items-center gap-2 cursor-pointer">
                        <Checkbox
                          checked={selectedDays.includes(day)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setSelectedDays([...selectedDays, day]);
                            } else {
                              setSelectedDays(selectedDays.filter(d => d !== day));
                            }
                          }}
                        />
                        <span className="text-sm">{DAY_OF_WEEK_LABELS[day].short}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
          
          {/* Date Conditions */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Switch
                checked={hasDateConditions}
                onCheckedChange={setHasDateConditions}
              />
              <Label>Add date range</Label>
            </div>
            
            {hasDateConditions && (
              <div className="grid grid-cols-2 gap-4 pl-4 border-l-2">
                <div>
                  <Label>Valid From</Label>
                  <Input
                    type="date"
                    value={formData.validFrom || ''}
                    onChange={(e) => setFormData({ ...formData, validFrom: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label>Valid To</Label>
                  <Input
                    type="date"
                    value={formData.validTo || ''}
                    onChange={(e) => setFormData({ ...formData, validTo: e.target.value })}
                  />
                </div>
              </div>
            )}
          </div>
          
          {/* Status */}
          <div>
            <Label>Status</Label>
            <Select
              value={formData.status}
              onValueChange={(v) => setFormData({ ...formData, status: v as RateRuleStatus })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="INACTIVE">Inactive</SelectItem>
                <SelectItem value="SCHEDULED">Scheduled</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : (editingRule ? 'Update Rule' : 'Create Rule')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
