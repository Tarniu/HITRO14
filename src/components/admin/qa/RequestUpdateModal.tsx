import { useState } from 'react';
import { TalentQAProfile, getMessageTemplate } from '../../../utils/qaEngine';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '../../ui/dialog';
import { Button } from '../../ui/button';
import { Textarea } from '../../ui/textarea';
import { Checkbox } from '../../ui/checkbox';
import { Label } from '../../ui/label';
import { Send, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface RequestUpdateModalProps {
  isOpen: boolean;
  onClose: () => void;
  talent: TalentQAProfile;
  preSelectedMissingId?: string;
}

export function RequestUpdateModal({ isOpen, onClose, talent, preSelectedMissingId }: RequestUpdateModalProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>(
    preSelectedMissingId ? [preSelectedMissingId] : talent.missingItems.map(i => i.id)
  );
  
  // Generate dynamic message based on selection
  const generateMessage = () => {
    if (selectedItems.length === 0) return '';
    const firstItem = talent.missingItems.find(i => i.id === selectedItems[0]);
    if (!firstItem) return '';
    return getMessageTemplate(firstItem.type, talent.name.split(' ')[0]);
  };

  const [message, setMessage] = useState(generateMessage());
  const [deadline, setDeadline] = useState('48h');

  const handleSend = () => {
    console.log('Sending QA Request:', { talentId: talent.id, items: selectedItems, message, deadline });
    toast.success(`Request sent to ${talent.name}`);
    onClose();
  };

  const toggleItem = (id: string) => {
    const newSelection = selectedItems.includes(id) 
      ? selectedItems.filter(i => i !== id)
      : [...selectedItems, id];
    
    setSelectedItems(newSelection);
    
    // Update template if message wasn't manually heavily edited (simplified check)
    if (newSelection.length > 0) {
        const firstItem = talent.missingItems.find(i => i.id === newSelection[0]);
        if (firstItem) setMessage(getMessageTemplate(firstItem.type, talent.name.split(' ')[0]));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request Profile Update</DialogTitle>
          <DialogDescription>
            Send a concierge message to {talent.name} to fix blocking issues.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-6">
          {/* Missing Items Selection */}
          <div className="space-y-3">
            <Label className="text-xs font-bold uppercase text-gray-500">Select items to request</Label>
            {talent.missingItems.length === 0 ? (
               <p className="text-sm text-gray-500 italic">No missing items detected.</p>
            ) : (
                <div className="grid grid-cols-1 gap-2">
                {talent.missingItems.map(item => (
                    <div key={item.id} className="flex items-center space-x-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                    <Checkbox 
                        id={item.id} 
                        checked={selectedItems.includes(item.id)}
                        onCheckedChange={() => toggleItem(item.id)}
                    />
                    <label
                        htmlFor={item.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1 flex justify-between"
                    >
                        <span>{item.label}</span>
                        {item.isHardGate && (
                            <span className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">HARD GATE</span>
                        )}
                    </label>
                    </div>
                ))}
                </div>
            )}
          </div>

          {/* Message Template */}
          <div className="space-y-2">
             <div className="flex justify-between">
                <Label className="text-xs font-bold uppercase text-gray-500">Message Preview</Label>
                <div className="flex gap-2">
                    {['24h', '48h', '7d'].map(d => (
                        <button 
                            key={d}
                            onClick={() => setDeadline(d)}
                            className={`text-[10px] px-2 py-0.5 rounded-full border ${deadline === d ? 'bg-black text-white border-black' : 'bg-white text-gray-500 border-gray-200'}`}
                        >
                            {d}
                        </button>
                    ))}
                </div>
             </div>
             <Textarea 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-[100px] text-sm"
             />
             <p className="text-xs text-gray-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Response expected within {deadline}.
             </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSend} disabled={selectedItems.length === 0} className="gap-2">
            <Send className="w-4 h-4" />
            Send Request
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}