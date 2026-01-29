import { Inbox } from 'lucide-react';
import { Badge } from '../ui/badge';

type ApprovalInboxButtonProps = {
  pendingCount: number;
  onClick: () => void;
  active?: boolean;
};

export function ApprovalInboxButton({ pendingCount, onClick, active }: ApprovalInboxButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-indigo-600 text-white'
          : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
      }`}
    >
      <Inbox className="w-4 h-4" />
      <span>Approvals</span>
      {pendingCount > 0 && (
        <Badge className={`${active ? 'bg-white text-indigo-600' : 'bg-red-600 text-white'} text-xs px-1.5 py-0.5 min-w-[20px] h-5 flex items-center justify-center`}>
          {pendingCount > 99 ? '99+' : pendingCount}
        </Badge>
      )}
    </button>
  );
}
