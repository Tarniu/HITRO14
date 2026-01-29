/**
 * RULE BUILDER
 * 
 * Visual rule creation interface with drag-and-drop conditions and actions
 */

import React, { useState } from 'react';
import {
  Zap,
  Plus,
  Trash2,
  Play,
  Save,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { useI18n } from '../../contexts/I18nContext';
import {
  Rule,
  RuleCondition,
  RuleActionConfig,
  RuleTrigger,
  ConditionOperator,
  RuleAction,
} from '../../types/rules';

export function RuleBuilder() {
  const { locale } = useI18n();
  const [rule, setRule] = useState<Partial<Rule>>({
    name: '',
    nameEn: '',
    type: 'AUTOMATION',
    trigger: 'ON_CREATE',
    entityType: 'EXPENSE',
    conditions: [],
    actions: [],
    priority: 1,
    isActive: true,
    isSystem: false,
    executionCount: 0,
    successCount: 0,
    failureCount: 0,
  });

  function addCondition() {
    const newCondition: RuleCondition = {
      id: `cond-${Date.now()}`,
      field: 'amount',
      operator: 'GREATER_THAN',
      value: 0,
    };

    setRule({
      ...rule,
      conditions: [...(rule.conditions || []), newCondition],
    });
  }

  function updateCondition(id: string, updates: Partial<RuleCondition>) {
    setRule({
      ...rule,
      conditions: rule.conditions?.map(c =>
        c.id === id ? { ...c, ...updates } : c
      ),
    });
  }

  function removeCondition(id: string) {
    setRule({
      ...rule,
      conditions: rule.conditions?.filter(c => c.id !== id),
    });
  }

  function addAction() {
    const newAction: RuleActionConfig = {
      id: `act-${Date.now()}`,
      action: 'SEND_NOTIFICATION',
      parameters: {},
    };

    setRule({
      ...rule,
      actions: [...(rule.actions || []), newAction],
    });
  }

  function updateAction(id: string, updates: Partial<RuleActionConfig>) {
    setRule({
      ...rule,
      actions: rule.actions?.map(a =>
        a.id === id ? { ...a, ...updates } : a
      ),
    });
  }

  function removeAction(id: string) {
    setRule({
      ...rule,
      actions: rule.actions?.filter(a => a.id !== id),
    });
  }

  function handleSave() {
    console.log('💾 Saving rule:', rule);
    alert(locale === 'pl' ? 'Reguła zapisana!' : 'Rule saved!');
  }

  function handleTest() {
    console.log('🧪 Testing rule:', rule);
    alert(locale === 'pl' ? 'Test zakończony' : 'Test completed');
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {locale === 'pl' ? 'Kreator Reguł' : 'Rule Builder'}
          </h1>
          <p className="text-gray-600 mt-1">
            {locale === 'pl'
              ? 'Stwórz zaawansowane reguły automatyzacji'
              : 'Create advanced automation rules'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleTest}>
            <Play className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Testuj' : 'Test'}
          </Button>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Zapisz' : 'Save'}
          </Button>
        </div>
      </div>

      {/* Basic Info */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">
          {locale === 'pl' ? 'Podstawowe informacje' : 'Basic Information'}
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>{locale === 'pl' ? 'Nazwa reguły' : 'Rule Name'}</Label>
            <Input
              value={rule.name}
              onChange={(e) => setRule({ ...rule, name: e.target.value })}
              placeholder={locale === 'pl' ? 'np. Auto-zatwierdź małe koszty' : 'e.g. Auto-approve small expenses'}
            />
          </div>

          <div>
            <Label>{locale === 'pl' ? 'Typ' : 'Type'}</Label>
            <Select
              value={rule.type}
              onValueChange={(value: any) => setRule({ ...rule, type: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AUTOMATION">
                  {locale === 'pl' ? 'Automatyzacja' : 'Automation'}
                </SelectItem>
                <SelectItem value="VALIDATION">
                  {locale === 'pl' ? 'Walidacja' : 'Validation'}
                </SelectItem>
                <SelectItem value="NOTIFICATION">
                  {locale === 'pl' ? 'Powiadomienie' : 'Notification'}
                </SelectItem>
                <SelectItem value="APPROVAL">
                  {locale === 'pl' ? 'Zatwierdzenie' : 'Approval'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>{locale === 'pl' ? 'Wyzwalacz' : 'Trigger'}</Label>
            <Select
              value={rule.trigger}
              onValueChange={(value: RuleTrigger) => setRule({ ...rule, trigger: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ON_CREATE">
                  {locale === 'pl' ? 'Przy tworzeniu' : 'On Create'}
                </SelectItem>
                <SelectItem value="ON_UPDATE">
                  {locale === 'pl' ? 'Przy aktualizacji' : 'On Update'}
                </SelectItem>
                <SelectItem value="ON_SUBMIT">
                  {locale === 'pl' ? 'Przy zgłoszeniu' : 'On Submit'}
                </SelectItem>
                <SelectItem value="ON_STATUS_CHANGE">
                  {locale === 'pl' ? 'Zmiana statusu' : 'Status Change'}
                </SelectItem>
                <SelectItem value="ON_SCHEDULE">
                  {locale === 'pl' ? 'Według harmonogramu' : 'On Schedule'}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>{locale === 'pl' ? 'Priorytet' : 'Priority'}</Label>
            <Input
              type="number"
              value={rule.priority}
              onChange={(e) => setRule({ ...rule, priority: parseInt(e.target.value) })}
              min={1}
              max={10}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <Switch
            checked={rule.isActive}
            onCheckedChange={(checked) => setRule({ ...rule, isActive: checked })}
          />
          <Label>{locale === 'pl' ? 'Aktywna' : 'Active'}</Label>
        </div>
      </Card>

      {/* Conditions */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {locale === 'pl' ? 'Warunki' : 'Conditions'}
            </h2>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? 'Wszystkie warunki muszą być spełnione (AND)' : 'All conditions must be met (AND)'}
            </p>
          </div>
          <Button onClick={addCondition} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Dodaj warunek' : 'Add Condition'}
          </Button>
        </div>

        {rule.conditions && rule.conditions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {locale === 'pl' ? 'Brak warunków - reguła będzie wykonywana zawsze' : 'No conditions - rule will always execute'}
          </div>
        ) : (
          <div className="space-y-3">
            {rule.conditions?.map((condition, idx) => (
              <ConditionEditor
                key={condition.id}
                condition={condition}
                index={idx}
                locale={locale}
                onUpdate={(updates) => updateCondition(condition.id, updates)}
                onRemove={() => removeCondition(condition.id)}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Actions */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {locale === 'pl' ? 'Akcje' : 'Actions'}
            </h2>
            <p className="text-sm text-gray-600">
              {locale === 'pl' ? 'Co ma się wydarzyć gdy warunki są spełnione' : 'What happens when conditions are met'}
            </p>
          </div>
          <Button onClick={addAction} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            {locale === 'pl' ? 'Dodaj akcję' : 'Add Action'}
          </Button>
        </div>

        {rule.actions && rule.actions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            {locale === 'pl' ? 'Brak akcji - dodaj przynajmniej jedną' : 'No actions - add at least one'}
          </div>
        ) : (
          <div className="space-y-3">
            {rule.actions?.map((action, idx) => (
              <ActionEditor
                key={action.id}
                action={action}
                index={idx}
                locale={locale}
                onUpdate={(updates) => updateAction(action.id, updates)}
                onRemove={() => removeAction(action.id)}
              />
            ))}
          </div>
        )}
      </Card>

      {/* Preview */}
      {rule.conditions && rule.conditions.length > 0 && rule.actions && rule.actions.length > 0 && (
        <Card className="p-6 bg-indigo-50 border-2 border-indigo-200">
          <div className="flex items-start gap-3">
            <Zap className="h-6 w-6 text-indigo-600 flex-shrink-0" />
            <div>
              <h3 className="font-semibold text-indigo-900 mb-2">
                {locale === 'pl' ? 'Podgląd reguły' : 'Rule Preview'}
              </h3>
              <p className="text-sm text-indigo-800">
                {locale === 'pl' ? 'Gdy' : 'When'}{' '}
                <Badge className="bg-indigo-200 text-indigo-900">{getTriggerLabel(rule.trigger!, locale)}</Badge>
                {' '}{locale === 'pl' ? 'i' : 'and'}{' '}
                <Badge className="bg-indigo-200 text-indigo-900">{rule.conditions.length} {locale === 'pl' ? 'warunki są spełnione' : 'conditions are met'}</Badge>
                {', '}{locale === 'pl' ? 'wykonaj' : 'execute'}{' '}
                <Badge className="bg-indigo-200 text-indigo-900">{rule.actions.length} {locale === 'pl' ? 'akcje' : 'actions'}</Badge>
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// ============================================================================
// CONDITION EDITOR
// ============================================================================

interface ConditionEditorProps {
  condition: RuleCondition;
  index: number;
  locale: string;
  onUpdate: (updates: Partial<RuleCondition>) => void;
  onRemove: () => void;
}

function ConditionEditor({ condition, index, locale, onUpdate, onRemove }: ConditionEditorProps) {
  return (
    <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
      <Badge variant="secondary" className="flex-shrink-0">
        {index === 0 ? (locale === 'pl' ? 'JEŚLI' : 'IF') : 'AND'}
      </Badge>

      <Select
        value={condition.field}
        onValueChange={(value) => onUpdate({ field: value })}
      >
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="amount">{locale === 'pl' ? 'Kwota' : 'Amount'}</SelectItem>
          <SelectItem value="status">{locale === 'pl' ? 'Status' : 'Status'}</SelectItem>
          <SelectItem value="category">{locale === 'pl' ? 'Kategoria' : 'Category'}</SelectItem>
          <SelectItem value="userId">{locale === 'pl' ? 'Użytkownik' : 'User'}</SelectItem>
          <SelectItem value="createdAt">{locale === 'pl' ? 'Data utworzenia' : 'Created Date'}</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={condition.operator}
        onValueChange={(value: ConditionOperator) => onUpdate({ operator: value })}
      >
        <SelectTrigger className="w-48">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="EQUALS">=</SelectItem>
          <SelectItem value="NOT_EQUALS">≠</SelectItem>
          <SelectItem value="GREATER_THAN">&gt;</SelectItem>
          <SelectItem value="LESS_THAN">&lt;</SelectItem>
          <SelectItem value="CONTAINS">{locale === 'pl' ? 'zawiera' : 'contains'}</SelectItem>
          <SelectItem value="IS_EMPTY">{locale === 'pl' ? 'jest puste' : 'is empty'}</SelectItem>
        </SelectContent>
      </Select>

      {!['IS_EMPTY', 'IS_NOT_EMPTY', 'IS_NULL', 'IS_NOT_NULL'].includes(condition.operator) && (
        <Input
          value={condition.value}
          onChange={(e) => onUpdate({ value: e.target.value })}
          placeholder={locale === 'pl' ? 'Wartość...' : 'Value...'}
          className="flex-1"
        />
      )}

      <Button variant="ghost" size="sm" onClick={onRemove}>
        <Trash2 className="h-4 w-4 text-red-600" />
      </Button>
    </div>
  );
}

// ============================================================================
// ACTION EDITOR
// ============================================================================

interface ActionEditorProps {
  action: RuleActionConfig;
  index: number;
  locale: string;
  onUpdate: (updates: Partial<RuleActionConfig>) => void;
  onRemove: () => void;
}

function ActionEditor({ action, index, locale, onUpdate, onRemove }: ActionEditorProps) {
  return (
    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
      <div className="flex items-center gap-3 mb-3">
        <Badge className="bg-green-600 text-white flex-shrink-0">
          {index + 1}
        </Badge>

        <Select
          value={action.action}
          onValueChange={(value: RuleAction) => onUpdate({ action: value })}
        >
          <SelectTrigger className="flex-1">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="SEND_NOTIFICATION">
              {locale === 'pl' ? '📧 Wyślij powiadomienie' : '📧 Send Notification'}
            </SelectItem>
            <SelectItem value="SEND_EMAIL">
              {locale === 'pl' ? '📨 Wyślij email' : '📨 Send Email'}
            </SelectItem>
            <SelectItem value="AUTO_APPROVE">
              {locale === 'pl' ? '✅ Auto-zatwierdź' : '✅ Auto-approve'}
            </SelectItem>
            <SelectItem value="AUTO_REJECT">
              {locale === 'pl' ? '❌ Auto-odrzuć' : '❌ Auto-reject'}
            </SelectItem>
            <SelectItem value="ASSIGN_TO">
              {locale === 'pl' ? '👤 Przypisz do' : '👤 Assign To'}
            </SelectItem>
            <SelectItem value="ADD_TAG">
              {locale === 'pl' ? '🏷️ Dodaj tag' : '🏷️ Add Tag'}
            </SelectItem>
          </SelectContent>
        </Select>

        <Button variant="ghost" size="sm" onClick={onRemove}>
          <Trash2 className="h-4 w-4 text-red-600" />
        </Button>
      </div>

      {/* Action Parameters */}
      {action.action === 'SEND_NOTIFICATION' && (
        <Textarea
          value={action.parameters.message || ''}
          onChange={(e) => onUpdate({ parameters: { ...action.parameters, message: e.target.value } })}
          placeholder={locale === 'pl' ? 'Treść powiadomienia...' : 'Notification message...'}
          rows={2}
        />
      )}

      {action.action === 'AUTO_APPROVE' && (
        <Input
          value={action.parameters.reason || ''}
          onChange={(e) => onUpdate({ parameters: { ...action.parameters, reason: e.target.value } })}
          placeholder={locale === 'pl' ? 'Powód zatwierdzenia...' : 'Approval reason...'}
        />
      )}

      {action.action === 'ADD_TAG' && (
        <Input
          value={action.parameters.tag || ''}
          onChange={(e) => onUpdate({ parameters: { ...action.parameters, tag: e.target.value } })}
          placeholder={locale === 'pl' ? 'Nazwa tagu...' : 'Tag name...'}
        />
      )}
    </div>
  );
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getTriggerLabel(trigger: RuleTrigger, locale: string): string {
  const labels: Record<RuleTrigger, { pl: string; en: string }> = {
    ON_CREATE: { pl: 'tworzenie', en: 'create' },
    ON_UPDATE: { pl: 'aktualizacja', en: 'update' },
    ON_DELETE: { pl: 'usunięcie', en: 'delete' },
    ON_STATUS_CHANGE: { pl: 'zmiana statusu', en: 'status change' },
    ON_AMOUNT_CHANGE: { pl: 'zmiana kwoty', en: 'amount change' },
    ON_SUBMIT: { pl: 'zgłoszenie', en: 'submit' },
    ON_APPROVE: { pl: 'zatwierdzenie', en: 'approve' },
    ON_REJECT: { pl: 'odrzucenie', en: 'reject' },
    ON_SCHEDULE: { pl: 'harmonogram', en: 'schedule' },
    MANUAL: { pl: 'ręczne', en: 'manual' },
  };

  return locale === 'pl' ? labels[trigger].pl : labels[trigger].en;
}
