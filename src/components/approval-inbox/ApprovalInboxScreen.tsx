import { useState } from 'react';
import { Inbox, Filter, Search, Bell, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ApprovalItem, InboxFilter, ProjectGate, InboxSLA, sortApprovalItems } from '../../types/approvalInbox';
import { ApprovalItemCard } from './ApprovalItemCard';
import { ApprovalDetailsDrawer } from './ApprovalDetailsDrawer';
import { ProjectGatesWidget } from './ProjectGatesWidget';
import { InboxSLAWidget } from './InboxSLAWidget';
import { useI18n } from '../../contexts/I18nContext';

type ApprovalInboxScreenProps = {
  approvalItems: ApprovalItem[];
  projectGates: ProjectGate[];
  slaInfo: InboxSLA;
  currentUserId: string;
  currentUserRole: string;
  onApprove: (itemId: string, optionId?: string, comment?: string) => void;
  onReject: (itemId: string, reason: string) => void;
  onApproveAndPay: (itemId: string, optionId: string | undefined, paymentMethod: string) => void;
  onDelegate: (itemId: string, toUserId: string, keepAsObserver: boolean, comment?: string) => void;
  onAskPM: (itemId: string, question: string) => void;
  onSendReminder: (itemId: string, toUserId: string) => void;
  onContactPM: () => void;
};

export function ApprovalInboxScreen({
  approvalItems,
  projectGates,
  slaInfo,
  currentUserId,
  currentUserRole,
  onApprove,
  onReject,
  onApproveAndPay,
  onDelegate,
  onAskPM,
  onSendReminder,
  onContactPM
}: ApprovalInboxScreenProps) {
  const { language } = useI18n();
  const [activeFilter, setActiveFilter] = useState<InboxFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<ApprovalItem | null>(null);

  // Filter items
  const filteredItems = approvalItems.filter(item => {
    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!item.title.toLowerCase().includes(query) && 
          !item.reason.toLowerCase().includes(query)) {
        return false;
      }
    }

    // Status filter
    if (activeFilter === 'needs_my_action') {
      return item.status === 'pending' && 
             (!item.currentApprover || item.currentApprover.userId === currentUserId);
    }
    if (activeFilter === 'waiting_on_others') {
      return item.status === 'pending' && 
             item.currentApprover && 
             item.currentApprover.userId !== currentUserId;
    }
    if (activeFilter === 'completed') {
      return item.status === 'approved' || item.status === 'paid' || item.status === 'rejected';
    }

    return true;
  });

  // Sort items
  const sortedItems = sortApprovalItems(filteredItems);

  // Count by filter
  const counts = {
    all: approvalItems.length,
    needs_my_action: approvalItems.filter(i => 
      i.status === 'pending' && (!i.currentApprover || i.currentApprover.userId === currentUserId)
    ).length,
    waiting_on_others: approvalItems.filter(i => 
      i.status === 'pending' && i.currentApprover && i.currentApprover.userId !== currentUserId
    ).length,
    completed: approvalItems.filter(i => 
      i.status === 'approved' || i.status === 'paid' || i.status === 'rejected'
    ).length
  };

  const hasAtRiskGates = projectGates.some(g => g.status === 'at_risk');
  const hasPendingItems = counts.needs_my_action > 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Inbox className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl text-gray-900">
                  {language === 'pl' ? 'Twoja skrzynka decyzji' : 'Your Approval Inbox'}
                </h1>
                <p className="text-sm text-gray-600">
                  {language === 'pl' 
                    ? 'Wszystkie rzeczy wymagające Twojej uwagi w jednym miejscu' 
                    : 'Everything that needs your attention in one place'}
                </p>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={onContactPM}
              className="flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              {language === 'pl' ? 'Napisz do opiekuna' : 'Contact Your Manager'}
            </Button>
          </div>

          {/* Quick Stats + SLA */}
          <div className="grid grid-cols-4 gap-3">
            <Card className={`p-3 ${hasPendingItems ? 'border-blue-500 bg-blue-50' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {language === 'pl' ? 'Wymaga akcji' : 'Needs Action'}
                </span>
                <Badge className={counts.needs_my_action > 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'}>
                  {counts.needs_my_action}
                </Badge>
              </div>
            </Card>

            <Card className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {language === 'pl' ? 'Czeka na innych' : 'Waiting on Others'}
                </span>
                <Badge variant="outline">
                  {counts.waiting_on_others}
                </Badge>
              </div>
            </Card>

            <Card className={`p-3 ${hasAtRiskGates ? 'border-red-500 bg-red-50' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {language === 'pl' ? 'Bramki projektu' : 'Project Gates'}
                </span>
                <Badge className={hasAtRiskGates ? 'bg-red-600 text-white' : 'bg-green-100 text-green-800'}>
                  {projectGates.filter(g => g.status === 'ready').length}/{projectGates.length}
                </Badge>
              </div>
            </Card>

            <Card className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  {language === 'pl' ? 'Ukończone' : 'Completed'}
                </span>
                <Badge className="bg-green-100 text-green-800">
                  {counts.completed}
                </Badge>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="grid grid-cols-3 gap-6">
          {/* Left Column: Inbox List */}
          <div className="col-span-2 space-y-4">
            {/* Filters & Search */}
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Filter className="w-4 h-4 text-gray-400" />
                <div className="flex gap-2 flex-1">
                  {(['all', 'needs_my_action', 'waiting_on_others', 'completed'] as InboxFilter[]).map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                        activeFilter === filter
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {filter === 'all' && (language === 'pl' ? 'Wszystkie' : 'All')}
                      {filter === 'needs_my_action' && (language === 'pl' ? 'Wymaga akcji' : 'Needs Action')}
                      {filter === 'waiting_on_others' && (language === 'pl' ? 'Czeka na innych' : 'Waiting')}
                      {filter === 'completed' && (language === 'pl' ? 'Ukończone' : 'Completed')}
                      {' '}({counts[filter]})
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder={language === 'pl' ? 'Szukaj...' : 'Search...'}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </Card>

            {/* Approval Items List */}
            {sortedItems.length === 0 ? (
              <Card className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {language === 'pl' 
                    ? 'Na ten moment nic nie wymaga Twojej decyzji' 
                    : 'Nothing needs your decision right now'}
                </h3>
                <p className="text-sm text-gray-600 mb-4">
                  {language === 'pl' 
                    ? 'Zespół pracuje nad projektem. Poinformujemy Cię, gdy będzie potrzebna Twoja akcja.' 
                    : 'Team is working on the project. We'll notify you when your action is needed.'}
                </p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button variant="outline" size="sm">
                    {language === 'pl' ? 'Dodaj asset' : 'Add Asset'}
                  </Button>
                  <Button variant="outline" size="sm">
                    {language === 'pl' ? 'Zaproś współpracownika' : 'Invite Teammate'}
                  </Button>
                  <Button variant="outline" size="sm">
                    {language === 'pl' ? 'Umów konsultację' : 'Book Consultation'}
                  </Button>
                </div>
              </Card>
            ) : (
              <div className="space-y-3">
                {sortedItems.map((item) => (
                  <ApprovalItemCard
                    key={item.id}
                    item={item}
                    currentUserId={currentUserId}
                    onClick={() => setSelectedItem(item)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Widgets */}
          <div className="space-y-4">
            {/* SLA Widget */}
            <InboxSLAWidget slaInfo={slaInfo} onContactPM={onContactPM} />

            {/* Project Gates */}
            <ProjectGatesWidget gates={projectGates} />

            {/* Help Card */}
            <Card className="p-4 bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
              <h4 className="text-sm font-medium text-gray-900 mb-2">
                💡 {language === 'pl' ? 'Jak to działa?' : 'How it works?'}
              </h4>
              <ul className="text-xs text-gray-700 space-y-1.5">
                <li>
                  <strong>Approve:</strong> {language === 'pl' ? 'Zatwierdzasz zmianę' : 'Accept the change'}
                </li>
                <li>
                  <strong>Approve & Pay:</strong> {language === 'pl' ? '1 klik → gotowe' : '1 click → done'}
                </li>
                <li>
                  <strong>Delegate:</strong> {language === 'pl' ? 'Przekaż decyzję komuś z zespołu' : 'Pass decision to teammate'}
                </li>
                <li>
                  <strong>Ask PM:</strong> {language === 'pl' ? 'Zadaj pytanie opiekunowi' : 'Ask your manager'}
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </div>

      {/* Approval Details Drawer */}
      {selectedItem && (
        <ApprovalDetailsDrawer
          item={selectedItem}
          currentUserId={currentUserId}
          currentUserRole={currentUserRole}
          onClose={() => setSelectedItem(null)}
          onApprove={onApprove}
          onReject={onReject}
          onApproveAndPay={onApproveAndPay}
          onDelegate={onDelegate}
          onAskPM={onAskPM}
          onSendReminder={onSendReminder}
        />
      )}
    </div>
  );
}
