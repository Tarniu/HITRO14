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

type EditTaskModalProps = {
  isOpen: boolean;
  task: OrderTask | null;
  onClose: () => void;
  onUpdate: (updatedTask: OrderTask) => void;
};

export function EditTaskModal({ isOpen, task, onClose, onUpdate }: EditTaskModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    type: 'preproduction' as OrderTask['type'],
    durationEstimate: 0,
    buffer: 0,
    priority: 'medium' as OrderTask['priority'],
    notes: '',
  });

  useEffect(() => {
    if (task) {
      setFormData({
        name: task.name,
        type: task.type,
        durationEstimate: task.durationEstimate,
        buffer: task.buffer,
        priority: task.priority,
        notes: task.notes || '',
      });
    }
  }, [task]);

  const handleSave = () => {
    if (!task) return;

    const updatedTask: OrderTask = {
      ...task,
      name: formData.name,
      type: formData.type,
      durationEstimate: formData.durationEstimate,
      buffer: formData.buffer,
      priority: formData.priority,
      notes: formData.notes,
    };

    onUpdate(updatedTask);
  };

  if (!task) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
          <DialogDescription>
            Modify task parameters, duration, and priority
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Task Name */}
          <div className="space-y-2">
            <Label htmlFor="task-name">Task Name</Label>
            <Input
              id="task-name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g. Camera Setup & Lighting"
            />
          </div>

          {/* Task Type */}
          <div className="space-y-2">
            <Label htmlFor="task-type">Task Type</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value as OrderTask['type'] })}
            >
              <SelectTrigger id="task-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="preproduction">Pre-Production</SelectItem>
                <SelectItem value="shoot">Shooting</SelectItem>
                <SelectItem value="photo">Photography</SelectItem>
                <SelectItem value="edit">Editing</SelectItem>
                <SelectItem value="color">Color Grading</SelectItem>
                <SelectItem value="export">Export & Delivery</SelectItem>
                <SelectItem value="motion">Motion Graphics</SelectItem>
                <SelectItem value="sound">Sound Design</SelectItem>
                <SelectItem value="review">Review</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (hours)</Label>
              <Input
                id="duration"
                type="number"
                min="0"
                step="0.5"
                value={formData.durationEstimate}
                onChange={(e) => setFormData({ ...formData, durationEstimate: parseFloat(e.target.value) || 0 })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="buffer">Buffer (hours)</Label>
              <Input
                id="buffer"
                type="number"
                min="0"
                step="0.5"
                value={formData.buffer}
                onChange={(e) => setFormData({ ...formData, buffer: parseFloat(e.target.value) || 0 })}
              />
            </div>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <Label htmlFor="priority">Priority</Label>
            <Select
              value={formData.priority}
              onValueChange={(value) => setFormData({ ...formData, priority: value as OrderTask['priority'] })}
            >
              <SelectTrigger id="priority">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Additional notes about this task..."
              rows={3}
            />
          </div>

          {/* Read-only Info */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Task ID:</span> {task.id}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Status:</span> {task.status}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Assigned Team:</span> {task.assignments.length} member(s)
            </p>
          </div>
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