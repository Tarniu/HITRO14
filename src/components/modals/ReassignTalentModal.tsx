import { useState, useEffect } from 'react';
import { OrderTask } from '../../App';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Badge } from '../ui/badge';
import { Users, AlertTriangle } from 'lucide-react';

type ReassignTalentModalProps = {
  isOpen: boolean;
  task: OrderTask | null;
  availableTalents: Array<{
    id: string;
    name: string;
    role: string;
    rate: number;
  }>;
  onClose: () => void;
  onUpdate: (updatedTask: OrderTask) => void;
};

export function ReassignTalentModal({ 
  isOpen, 
  task, 
  availableTalents, 
  onClose, 
  onUpdate 
}: ReassignTalentModalProps) {
  const [assignments, setAssignments] = useState<OrderTask['assignments']>([]);

  useEffect(() => {
    if (task) {
      setAssignments([...task.assignments]);
    }
  }, [task]);

  const handleChangeTalent = (assignmentIndex: number, newTalentId: string) => {
    const talent = availableTalents.find(t => t.id === newTalentId);
    if (!talent) return;

    const updatedAssignments = [...assignments];
    updatedAssignments[assignmentIndex] = {
      ...updatedAssignments[assignmentIndex],
      talentId: newTalentId,
      talentName: talent.name,
      talentRate: talent.rate,
    };

    setAssignments(updatedAssignments);
  };

  const handleRemoveAssignment = (assignmentIndex: number) => {
    const updatedAssignments = assignments.filter((_, idx) => idx !== assignmentIndex);
    setAssignments(updatedAssignments);
  };

  const handleAddAssignment = () => {
    if (availableTalents.length === 0) return;

    const firstTalent = availableTalents[0];
    const newAssignment = {
      id: `assignment-${Date.now()}`,
      talentId: firstTalent.id,
      talentName: firstTalent.name,
      role: task?.requiredRoles[0] || 'OTHER',
      talentRate: firstTalent.rate,
      status: 'ASSIGNED' as const,
      isOwnerRole: false,
    };

    setAssignments([...assignments, newAssignment]);
  };

  const handleSave = () => {
    if (!task) return;

    const updatedTask: OrderTask = {
      ...task,
      assignments,
    };

    onUpdate(updatedTask);
  };

  if (!task) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Reassign Talent</DialogTitle>
          <DialogDescription>
            Manage team assignments for: <span className="font-semibold">{task.name}</span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Task Info */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <p className="font-semibold text-blue-900 mb-1">{task.name}</p>
                <p className="text-sm text-blue-700">
                  Type: <span className="capitalize">{task.type.replace(/_/g, ' ')}</span> • 
                  Duration: {task.durationEstimate}h • 
                  Status: {task.status}
                </p>
              </div>
            </div>
          </div>

          {/* Required Roles */}
          {task.requiredRoles.length > 0 && (
            <div>
              <Label>Required Roles</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {task.requiredRoles.map((role) => (
                  <Badge key={role} variant="outline" className="capitalize">
                    {role.replace(/_/g, ' ')}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Current Assignments */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Team Assignments ({assignments.length})</Label>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={handleAddAssignment}
                disabled={availableTalents.length === 0}
              >
                + Add Team Member
              </Button>
            </div>

            {assignments.length === 0 ? (
              <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center">
                <AlertTriangle className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">No team members assigned</p>
                <p className="text-xs text-gray-500 mt-1">Click "Add Team Member" to assign talent</p>
              </div>
            ) : (
              assignments.map((assignment, idx) => (
                <div key={assignment.id} className="p-4 border rounded-lg bg-white space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold">
                        {assignment.talentName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold">{assignment.talentName}</p>
                        <p className="text-sm text-gray-500 capitalize">
                          {assignment.role.replace(/_/g, ' ')}
                          {assignment.isOwnerRole && ' (Lead)'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-green-700">
                        ${assignment.talentRate}/h
                      </Badge>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        onClick={() => handleRemoveAssignment(idx)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Remove
                      </Button>
                    </div>
                  </div>

                  {/* Talent Selector */}
                  <div className="space-y-2">
                    <Label htmlFor={`talent-${idx}`}>Change Talent</Label>
                    <Select
                      value={assignment.talentId}
                      onValueChange={(value) => handleChangeTalent(idx, value)}
                    >
                      <SelectTrigger id={`talent-${idx}`}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTalents.map((talent) => (
                          <SelectItem key={talent.id} value={talent.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{talent.name}</span>
                              <span className="text-xs text-gray-500 ml-4">
                                {talent.role} • ${talent.rate}/h
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Available Talents Info */}
          {availableTalents.length === 0 && (
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="font-semibold text-orange-900">No talents available</p>
                  <p className="text-sm text-orange-700 mt-1">
                    Add talents to the order first before assigning them to tasks.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-red-600 hover:bg-red-700">
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}