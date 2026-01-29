import { useState, useEffect } from 'react';
import { X, Users, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Order, OrderTask, TaskAssignment, RoleName } from '../App';
import { mockTalents, getTalentById } from '../data/mockTalents';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';

type ManualTalentAssignmentModalProps = {
  order: Order;
  onClose: () => void;
  onSave: (updatedOrder: Order) => void;
};

type RoleAssignment = {
  taskId: string;
  taskName: string;
  role: RoleName;
  talentId: string | null;
  isOwnerRole: boolean;
};

const roleDisplayNames: Record<RoleName, string> = {
  director: 'Director',
  camera_operator: 'Camera Operator / DOP',
  editor: 'Editor',
  colorist: 'Colorist',
  sound_engineer: 'Sound Engineer',
  photographer: 'Photographer',
  motion_designer: 'Motion Designer',
  gaffer: 'Gaffer',
  grip: 'Grip',
  producer: 'Producer'
};

const ownerRoles: RoleName[] = ['director', 'editor', 'colorist'];

export function ManualTalentAssignmentModal({ 
  order, 
  onClose, 
  onSave 
}: ManualTalentAssignmentModalProps) {
  const [assignments, setAssignments] = useState<RoleAssignment[]>([]);
  const [ownerRoleWarning, setOwnerRoleWarning] = useState<string | null>(null);

  // Initialize assignments from order tasks
  useEffect(() => {
    const roleAssignments: RoleAssignment[] = [];

    order.tasks?.forEach(task => {
      task.requiredRoles.forEach(role => {
        // Check if this role already has an assignment in the task
        const existingAssignment = task.assignments.find(a => a.role === role);
        
        roleAssignments.push({
          taskId: task.id,
          taskName: task.name,
          role: role,
          talentId: existingAssignment?.talentId || null,
          isOwnerRole: ownerRoles.includes(role)
        });
      });
    });

    setAssignments(roleAssignments);
  }, [order]);

  const handleAssignmentChange = (index: number, talentId: string) => {
    setAssignments(prev => {
      const updated = [...prev];
      // Handle "UNASSIGNED" special value
      updated[index].talentId = talentId === 'UNASSIGNED' ? null : talentId;

      // Check for owner role conflicts
      const currentRole = updated[index].role;
      if (ownerRoles.includes(currentRole)) {
        const sameTalentInRole = updated.filter(
          (a, i) => i !== index && a.role === currentRole && a.talentId === talentId
        );
        
        if (sameTalentInRole.length > 0) {
          setOwnerRoleWarning(null); // Same talent across multiple tasks is OK
        }

        // Check if different talents assigned to same owner role
        const differentTalentsInRole = updated
          .filter(a => a.role === currentRole && a.talentId)
          .map(a => a.talentId);
        
        const uniqueTalents = new Set(differentTalentsInRole);
        if (uniqueTalents.size > 1) {
          setOwnerRoleWarning(
            `Warning: Role "${roleDisplayNames[currentRole]}" has multiple different talents assigned. Only ONE person should handle this role across all tasks.`
          );
        } else {
          setOwnerRoleWarning(null);
        }
      }

      return updated;
    });
  };

  const handleAutoAssignUniversalTalent = () => {
    // Find the universal talent (talent1)
    const universalTalent = mockTalents.find(t => t.id === 'talent1');
    if (!universalTalent) return;

    setAssignments(prev => 
      prev.map(assignment => ({
        ...assignment,
        talentId: universalTalent.id
      }))
    );
    setOwnerRoleWarning(null);
  };

  const handleSave = () => {
    // Validate owner roles
    const ownerRoleIssues: string[] = [];
    ownerRoles.forEach(role => {
      const talentsInRole = assignments
        .filter(a => a.role === role && a.talentId)
        .map(a => a.talentId);
      const uniqueTalents = new Set(talentsInRole);
      
      if (uniqueTalents.size > 1) {
        ownerRoleIssues.push(roleDisplayNames[role]);
      }
    });

    if (ownerRoleIssues.length > 0) {
      alert(
        `Cannot save: The following roles can only have ONE person assigned across all tasks:\\n\\n${ownerRoleIssues.join(', ')}\\n\\nPlease assign the same person to all tasks for these roles.`
      );
      return;
    }

    // Build updated tasks with new assignments
    const updatedTasks = order.tasks?.map(task => {
      const taskAssignments = assignments.filter(a => a.taskId === task.id);
      
      const newAssignments: TaskAssignment[] = taskAssignments
        .filter(a => a.talentId) // Only include if talent is assigned
        .map(a => {
          const talent = getTalentById(a.talentId!);
          if (!talent) return null;

          // Check if assignment already exists
          const existingAssignment = task.assignments.find(
            existing => existing.role === a.role
          );

          return {
            id: existingAssignment?.id || `assignment-${Date.now()}-${Math.random()}`,
            taskId: task.id,
            role: a.role,
            talentId: talent.id,
            talentName: talent.name,
            talentRate: talent.rate,
            isOwnerRole: a.isOwnerRole,
            status: existingAssignment?.status || 'PLANNED',
            matchingScore: existingAssignment?.matchingScore,
            autoAssigned: false, // Manual assignment
            confirmedAt: existingAssignment?.confirmedAt,
            notes: 'Manually assigned by admin'
          } as TaskAssignment;
        })
        .filter((a): a is TaskAssignment => a !== null);

      return {
        ...task,
        assignments: newAssignments
      };
    }) || [];

    const updatedOrder: Order = {
      ...order,
      tasks: updatedTasks,
      status: updatedTasks.some(t => t.assignments.length > 0) 
        ? 'confirmed' 
        : order.status
    };

    onSave(updatedOrder);
  };

  const getAvailableTalentsForRole = (role: RoleName) => {
    return mockTalents.filter(talent => 
      talent.skills.some(skill => {
        const normalizedSkill = skill.toLowerCase().replace(/[_\s-\/]/g, '');
        const normalizedRole = roleDisplayNames[role].toLowerCase().replace(/[_\s-\/]/g, '');
        return normalizedSkill.includes(normalizedRole) || normalizedRole.includes(normalizedSkill);
      })
    );
  };

  const unassignedCount = assignments.filter(a => !a.talentId).length;
  const assignedCount = assignments.filter(a => a.talentId).length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-5xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-2xl mb-2">Assign Talents Manually</h3>
              <p className="text-gray-600">
                Order: <span className="font-semibold">{order.packageName}</span> - {order.clientName}
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Stats & Actions */}
          <div className="flex items-center justify-between gap-4 mt-4">
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" />
                <span className="text-sm">
                  <span className="font-bold text-green-700">{assignedCount}</span> assigned
                </span>
              </div>
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                <span className="text-sm">
                  <span className="font-bold text-orange-700">{unassignedCount}</span> unassigned
                </span>
              </div>
            </div>

            <Button
              onClick={handleAutoAssignUniversalTalent}
              variant="outline"
              size="sm"
              className="text-xs"
            >
              <Users className="w-4 h-4 mr-1" />
              Auto-assign Universal Talent to All
            </Button>
          </div>

          {/* Owner Role Warning */}
          {ownerRoleWarning && (
            <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-orange-800">{ownerRoleWarning}</p>
            </div>
          )}
        </div>

        {/* Assignment List */}
        <div className="flex-1 overflow-y-auto p-6">
          {mockTalents.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">
                No talents available. Please add talents in the Admin Panel first.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Group by task */}
              {order.tasks?.map(task => {
                const taskAssignments = assignments.filter(a => a.taskId === task.id);
                if (taskAssignments.length === 0) return null;

                return (
                  <Card key={task.id} className="p-4">
                    <div className="mb-4">
                      <h4 className="font-bold text-lg">{task.name}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {task.type}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {task.taskType}
                        </Badge>
                        <span className="text-sm text-gray-600">
                          {task.durationEstimate}h duration
                        </span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {taskAssignments.map((assignment, index) => {
                        const globalIndex = assignments.findIndex(
                          a => a.taskId === assignment.taskId && a.role === assignment.role
                        );
                        const availableTalents = getAvailableTalentsForRole(assignment.role);

                        return (
                          <div 
                            key={`${assignment.taskId}-${assignment.role}`}
                            className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <p className="font-semibold">
                                  {roleDisplayNames[assignment.role]}
                                </p>
                                {assignment.isOwnerRole && (
                                  <Badge className="bg-purple-100 text-purple-800 text-xs">
                                    Lead Role - One Person Only
                                  </Badge>
                                )}
                              </div>

                              <Select
                                value={assignment.talentId || 'UNASSIGNED'}
                                onValueChange={(value) => handleAssignmentChange(globalIndex, value)}
                              >
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select talent..." />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="UNASSIGNED">
                                    <span className="text-gray-400">-- Unassigned --</span>
                                  </SelectItem>
                                  {availableTalents.map(talent => (
                                    <SelectItem key={talent.id} value={talent.id}>
                                      <div className="flex items-center gap-2">
                                        <span className="font-semibold">{talent.name}</span>
                                        <span className="text-gray-500 text-sm">
                                          - ${talent.rate}/day
                                        </span>
                                        <span className="text-gray-400 text-xs">
                                          ({talent.location.address})
                                        </span>
                                      </div>
                                    </SelectItem>
                                  ))}
                                  {availableTalents.length === 0 && (
                                    <SelectItem value="none" disabled>
                                      <span className="text-gray-400">
                                        No talents available for this role
                                      </span>
                                    </SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                            </div>

                            {assignment.talentId && (
                              <div className="text-right">
                                <p className="text-sm text-gray-600">Selected:</p>
                                <p className="font-bold">
                                  {getTalentById(assignment.talentId)?.name}
                                </p>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            {unassignedCount > 0 && (
              <span>
                💡 Tip: You can leave some roles unassigned if not needed
              </span>
            )}
          </div>
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              className="bg-red-600 hover:bg-red-700"
              disabled={ownerRoleWarning !== null}
            >
              Save Assignments
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}