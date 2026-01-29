import { useState } from 'react';
import { Settings, CheckCircle, Users, Clock, Edit } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ApprovalRule, TeamMember, rolePermissions } from '../../types/teamPermissions';
import { useI18n } from '../../contexts/I18nContext';

type ApprovalRulesCardProps = {
  approvalRules: ApprovalRule[];
  members: TeamMember[];
  onUpdateRule: (rule: ApprovalRule) => void;
};

export function ApprovalRulesCard({ approvalRules, members, onUpdateRule }: ApprovalRulesCardProps) {
  const { language } = useI18n();
  const [editingRule, setEditingRule] = useState<string | null>(null);

  const getRuleTitle = (type: ApprovalRule['type']) => {
    const titles = {
      change_orders: language === 'pl' ? 'Change Orders' : 'Change Orders',
      licensing: language === 'pl' ? 'Licensing Fees' : 'Licensing Fees',
      outcome_plan: language === 'pl' ? 'Outcome Plan' : 'Outcome Plan',
      brief_lock: language === 'pl' ? 'Brief Lock' : 'Brief Lock'
    };
    return titles[type];
  };

  const getModeDescription = (mode: ApprovalRule['mode'], minimumApprovals?: number) => {
    if (mode === 'single_approver') {
      return language === 'pl' ? 'Wystarczy jeden Billing Approver' : 'Any Billing Approver';
    }
    if (mode === 'dual_approval') {
      return language === 'pl' ? 'Billing Approver + Final Decision Maker' : 'Billing Approver + Final Decision Maker';
    }
    if (mode === 'any_of_x') {
      return language === 'pl' 
        ? `Wymaga ${minimumApprovals} z ${members.length} osób` 
        : `Requires ${minimumApprovals} of ${members.length} approvals`;
    }
    return mode;
  };

  const getEligibleApprovers = (rule: ApprovalRule) => {
    return members.filter(m => {
      const perms = rolePermissions[m.role];
      if (rule.type === 'change_orders' || rule.type === 'licensing') {
        return perms.canApproveBilling || perms.canFinalDecision;
      }
      if (rule.type === 'outcome_plan' || rule.type === 'brief_lock') {
        return perms.canApprove;
      }
      return false;
    });
  };

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-gray-700" />
        <h3 className="text-lg text-gray-900">
          {language === 'pl' ? 'Reguły zatwierdzania' : 'Approval Rules'}
        </h3>
      </div>

      <div className="space-y-3">
        {approvalRules.map((rule) => {
          const eligibleApprovers = getEligibleApprovers(rule);
          const isEditing = editingRule === rule.id;

          return (
            <div
              key={rule.id}
              className="p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-medium text-gray-900">
                      {getRuleTitle(rule.type)}
                    </h4>
                    <Badge variant="outline" className="text-xs">
                      {getModeDescription(rule.mode, rule.minimumApprovals)}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {eligibleApprovers.length} {language === 'pl' ? 'osób uprawnionych' : 'eligible approvers'}
                    </span>
                    {rule.autoAcceptAfterHours && (
                      <span className="flex items-center gap-1 text-amber-600">
                        <Clock className="w-3 h-3" />
                        Auto-accept: {rule.autoAcceptAfterHours}h
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditingRule(isEditing ? null : rule.id)}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>

              {/* Eligible Approvers List */}
              {eligibleApprovers.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {eligibleApprovers.map((approver) => (
                    <div
                      key={approver.id}
                      className="flex items-center gap-1.5 px-2 py-1 bg-white border border-gray-200 rounded text-xs"
                    >
                      <div className="w-4 h-4 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-[10px]">
                        {approver.name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <span className="text-gray-900">{approver.name || approver.email}</span>
                      <Badge className={`${rolePermissions[approver.role].color} text-[10px] px-1 py-0`}>
                        {rolePermissions[approver.role].name}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {eligibleApprovers.length === 0 && (
                <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-900">
                  ⚠️ {language === 'pl' 
                    ? 'Brak osób z wymaganymi uprawnieniami. Zaproś Billing Approver.' 
                    : 'No members with required permissions. Invite a Billing Approver.'}
                </div>
              )}

              {/* Edit Mode */}
              {isEditing && (
                <div className="mt-3 p-3 bg-white border border-gray-300 rounded-lg">
                  <p className="text-xs font-medium text-gray-900 mb-2">
                    {language === 'pl' ? 'Wybierz tryb zatwierdzania:' : 'Select approval mode:'}
                  </p>
                  <div className="space-y-2">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={rule.mode === 'single_approver'}
                        onChange={() => onUpdateRule({ ...rule, mode: 'single_approver' })}
                        className="mt-0.5"
                      />
                      <div>
                        <p className="text-xs font-medium text-gray-900">Single Approver</p>
                        <p className="text-[10px] text-gray-600">
                          {language === 'pl' ? 'Wystarczy jeden Billing Approver' : 'Any Billing Approver can approve'}
                        </p>
                      </div>
                    </label>

                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={rule.mode === 'dual_approval'}
                        onChange={() => onUpdateRule({ ...rule, mode: 'dual_approval' })}
                        className="mt-0.5"
                      />
                      <div>
                        <p className="text-xs font-medium text-gray-900">Dual Approval</p>
                        <p className="text-[10px] text-gray-600">
                          {language === 'pl' 
                            ? 'Wymaga Billing Approver + Final Decision Maker' 
                            : 'Requires Billing Approver + Final Decision Maker'}
                        </p>
                      </div>
                    </label>

                    {(rule.type === 'change_orders' || rule.type === 'licensing') && (
                      <div className="mt-2 pt-2 border-t border-gray-200">
                        <label className="flex items-center gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={!!rule.autoAcceptAfterHours}
                            onChange={(e) => onUpdateRule({
                              ...rule,
                              autoAcceptAfterHours: e.target.checked ? 48 : undefined
                            })}
                          />
                          <span className="text-gray-900">
                            {language === 'pl' ? 'Włącz auto-akceptację po' : 'Enable auto-accept after'}
                          </span>
                          {rule.autoAcceptAfterHours && (
                            <input
                              type="number"
                              value={rule.autoAcceptAfterHours}
                              onChange={(e) => onUpdateRule({
                                ...rule,
                                autoAcceptAfterHours: parseInt(e.target.value)
                              })}
                              className="w-12 px-1 py-0.5 border border-gray-300 rounded text-xs"
                              min="1"
                              max="168"
                            />
                          )}
                          <span className="text-gray-600">
                            {language === 'pl' ? 'godzinach' : 'hours'}
                          </span>
                        </label>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => setEditingRule(null)}
                      className="text-xs"
                    >
                      {language === 'pl' ? 'Gotowe' : 'Done'}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Info */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
        💡 <strong>{language === 'pl' ? 'Jak to działa?' : 'How it works?'}</strong><br />
        {language === 'pl' 
          ? 'Reguły zatwierdzania określają, kto i w jaki sposób musi zaakceptować zmiany w projekcie. Licensing zawsze wymaga Dual Approval ze względu na aspekty prawne.' 
          : 'Approval rules determine who and how must approve changes. Licensing always requires Dual Approval due to legal aspects.'}
      </div>
    </Card>
  );
}
