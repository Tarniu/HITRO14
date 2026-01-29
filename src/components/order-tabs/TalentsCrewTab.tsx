import { useState } from 'react';
import { Order, User } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Users, 
  Star, 
  MapPin, 
  DollarSign, 
  CheckCircle, 
  Clock,
  AlertTriangle,
  Mail,
  Phone,
  Zap,
  UserPlus,
  TrendingUp,
  TrendingDown,
  Truck
} from 'lucide-react';
import { ManualTalentAssignmentModal } from '../ManualTalentAssignmentModal';
import { useOrders } from '../../contexts/OrderContext';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { useUser } from '../../contexts/UserContext';
import { toast } from 'sonner';
import { performAutoAssignment, AutoAssignmentStrategy } from '../../utils/autoAssignmentEngine';
import { useI18n } from '../../contexts/I18nContext';
import { findAllSuggestedTalents, getTalentMatchingSummary, TalentMatch } from '../../utils/talentMatching';

type TalentsCrewTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function TalentsCrewTab({ order, viewMode }: TalentsCrewTabProps) {
  const { updateOrder } = useOrders();
  const { addActivity, addMessage } = useOrderCommunication();
  const { user, allUsers } = useUser();
  const { t, language } = useI18n();
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [showAutoAssignPanel, setShowAutoAssignPanel] = useState(false);

  // Get all talents from allUsers
  const allTalents = allUsers.filter((u: User) => u.type === 'talent');

  // Check if current user is the production manager
  const currentUserTalent = allTalents.find(t => t.userId === user?.id);
  const isProductionManager = viewMode === 'talent' && 
    currentUserTalent && 
    order.productionManagerId === currentUserTalent.id;

  const handleSaveAssignments = (updatedOrder: Order) => {
    // Count how many talents were assigned
    const totalAssignments = updatedOrder.tasks?.reduce(
      (count, task) => count + task.assignments.length, 
      0
    ) || 0;

    // Update order in global context
    updateOrder(order.id, {
      tasks: updatedOrder.tasks,
      status: updatedOrder.status
    });

    // Add activity event
    addActivity(
      order.id,
      'TALENT_MANUALLY_ASSIGNED',
      { 
        totalTalentsAssigned: totalAssignments,
        taskCount: updatedOrder.tasks?.length || 0
      },
      { 
        userName: 'Admin', 
        userType: 'ADMIN' 
      },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add system message to chat
    addMessage(
      order.id,
      `Admin manually assigned ${totalAssignments} talent${totalAssignments !== 1 ? 's' : ''} to ${updatedOrder.tasks?.length || 0} task${updatedOrder.tasks?.length !== 1 ? 's' : ''} in this production.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    // Close modal
    setIsAssignModalOpen(false);

    // Show success message
    toast.success('Talents assigned successfully!', {
      description: 'The crew has been manually assigned to this production.'
    });
  };

  const handleAssignClick = () => {
    // Check if order has tasks
    if (!order.tasks || order.tasks.length === 0) {
      toast.error('No tasks available', {
        description: 'This order does not have any tasks to assign talents to.'
      });
      return;
    }

    setIsAssignModalOpen(true);
  };

  const handleAutoAssignClick = () => {
    // Check if order has tasks
    if (!order.tasks || order.tasks.length === 0) {
      toast.error('No tasks available', {
        description: 'This order does not have any tasks to assign talents to.'
      });
      return;
    }

    setShowAutoAssignPanel(true);
  };

  const handleAutoAssignUniversal = () => {
    if (!order.tasks || order.tasks.length === 0) {
      toast.error('No tasks available');
      return;
    }

    // Use the logged in user as universal talent (for demo)
    // In production, you'd select a specific talent
    const universalTalent = allTalents[0]; // Pick first talent for demo

    if (!universalTalent) {
      toast.error('No talents available in database');
      return;
    }

    const result = performAutoAssignment(order, 'UNIVERSAL_TALENT', {
      universalTalent
    });

    if (result.success) {
      updateOrder(order.id, {
        tasks: result.updatedTasks
      });

      toast.success(
        language === 'pl' ? 'Przypisano uniwersalnego talenta' : 'Universal talent assigned',
        {
          description: language === 'pl'
            ? `${universalTalent.name} przypisany do wszystkich ${result.assignmentSummary.totalRoles} ról`
            : `${universalTalent.name} assigned to all ${result.assignmentSummary.totalRoles} roles`
        }
      );
    } else {
      toast.error('Auto-assignment failed', {
        description: result.warnings[0]?.message || 'Unknown error'
      });
    }
  };

  const handleAutoAssignBest = () => {
    if (!order.tasks || order.tasks.length === 0) {
      toast.error('No tasks available');
      return;
    }

    const result = performAutoAssignment(order, 'BEST_AVAILABLE', {
      availableTalents: allTalents
    });

    if (result.success) {
      updateOrder(order.id, {
        tasks: result.updatedTasks
      });

      toast.success(
        language === 'pl' ? 'Auto-przypisanie zakończone' : 'Auto-assignment completed',
        {
          description: language === 'pl'
            ? `Przypisano ${result.assignmentSummary.uniqueTalents} talentów do ${result.updatedTasks.length} zadań`
            : `Assigned ${result.assignmentSummary.uniqueTalents} talents to ${result.updatedTasks.length} tasks`
        }
      );
    } else {
      toast.warning('Auto-assignment partially completed', {
        description: `${result.unassignedTasks.length} tasks couldn't be assigned`
      });
    }
  };

  // Calculate assignment metrics
  const calculateMetrics = () => {
    if (!order.tasks || order.tasks.length === 0) {
      return {
        totalRoles: 0,
        uniqueTalents: 0,
        talentBreakdown: []
      };
    }

    const rolesSet = new Set<string>();
    const talentsSet = new Set<string>();
    const talentWorkload = new Map<string, {
      name: string;
      tasks: number;
      roles: Set<string>;
    }>();

    order.tasks.forEach(task => {
      task.requiredRoles?.forEach(role => rolesSet.add(role));
      
      task.assignments.forEach(assignment => {
        talentsSet.add(assignment.talentId);
        
        const current = talentWorkload.get(assignment.talentId) || {
          name: assignment.talentName,
          tasks: 0,
          roles: new Set<string>()
        };
        
        current.tasks += 1;
        current.roles.add(assignment.role);
        talentWorkload.set(assignment.talentId, current);
      });
    });

    const talentBreakdown = Array.from(talentWorkload.entries()).map(([id, data]) => ({
      id,
      name: data.name,
      tasks: data.tasks,
      roles: Array.from(data.roles)
    }));

    return {
      totalRoles: rolesSet.size,
      uniqueTalents: talentsSet.size,
      talentBreakdown
    };
  };

  const metrics = calculateMetrics();

  // Get suggested talents for this order
  const suggestedTalents = findAllSuggestedTalents(order, allTalents);
  const matchingSummary = getTalentMatchingSummary(order, suggestedTalents);

  // Get all talent assignments from tasks
  const allAssignments = order.tasks?.flatMap(task => task.assignments) || [];
  
  // Group by role
  const roleGroups = allAssignments.reduce((acc, assignment) => {
    if (!acc[assignment.role]) {
      acc[assignment.role] = [];
    }
    // Avoid duplicates (same talent in multiple tasks)
    if (!acc[assignment.role].find(a => a.talentId === assignment.talentId)) {
      acc[assignment.role].push(assignment);
    }
    return acc;
  }, {} as Record<string, typeof allAssignments>);

  const roleDisplayNames: Record<string, string> = {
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

  const statusColors: Record<string, string> = {
    PLANNED: 'bg-gray-100 text-gray-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-emerald-100 text-emerald-800',
    FAILED: 'bg-red-100 text-red-800'
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-2xl font-bold mb-2">Talents & Crew</h3>
        <p className="text-gray-600">Team members assigned to this production</p>
      </div>

      {/* 🎬 PRODUCTION MANAGER BADGE - Show for talent who is production manager */}
      {isProductionManager && (
        <Card className="p-6 bg-gradient-to-br from-amber-50 to-yellow-50 border-2 border-amber-300">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Star className="w-6 h-6 text-amber-600 fill-amber-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-bold text-amber-900 mb-2">
                {language === 'pl' ? '🎬 Jesteś opiekunem produkcji tego projektu' : '🎬 You are the Production Manager'}
              </h4>
              <p className="text-sm text-amber-700 mb-3">
                {language === 'pl' 
                  ? 'Jako opiekun produkcji odpowiadasz za terminowość, jakość wykonania oraz komunikację z klientem. To Ty jesteś główną osobą odpowiedzialną za sukces tego projektu.'
                  : 'As the production manager, you are responsible for timeliness, quality, and client communication. You are the main person accountable for this project\'s success.'}
              </p>
              <div className="flex items-center gap-3">
                <Badge className="bg-amber-600 text-white">
                  {language === 'pl' ? 'OPIEKUN PRODUKCJI' : 'PRODUCTION LEAD'}
                </Badge>
                <span className="text-sm text-amber-800">
                  {language === 'pl' ? 'Klient widzi Twoje dane kontaktowe' : 'Client sees your contact info'}
                </span>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Crew</p>
          <p className="text-2xl font-bold">{Object.keys(roleGroups).length}</p>
          <p className="text-xs text-gray-500 mt-1">roles filled</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Confirmed</p>
          <p className="text-2xl font-bold text-green-700">
            {allAssignments.filter(a => a.status === 'CONFIRMED').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">In Progress</p>
          <p className="text-2xl font-bold text-blue-700">
            {allAssignments.filter(a => a.status === 'IN_PROGRESS').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Completed</p>
          <p className="text-2xl font-bold text-emerald-700">
            {allAssignments.filter(a => a.status === 'COMPLETED').length}
          </p>
        </Card>
      </div>

      {/* 🎯 AUTO-ASSIGNMENT PANEL - Only for Admin */}
      {viewMode === 'admin' && (
        <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Zap className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h4 className="text-xl text-blue-900">
                  {language === 'pl' ? 'Auto-Przypisanie Talentów' : 'Auto-Assignment'}
                </h4>
                <p className="text-sm text-blue-700">
                  {language === 'pl' 
                    ? 'Automatyczne przypisywanie talentów do zadań' 
                    : 'Automatic talent assignment to tasks'}
                </p>
              </div>
            </div>
          </div>

          {/* Assignment Metrics */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-white rounded-lg p-4 border border-blue-200">
              <p className="text-sm text-gray-600 mb-1">
                {language === 'pl' ? 'Role w usłudze' : 'Roles in this order'}
              </p>
              <p className="text-3xl text-blue-600">{metrics.totalRoles}</p>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' ? 'unikalnych ról' : 'unique roles'}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-indigo-200">
              <p className="text-sm text-gray-600 mb-1">
                {language === 'pl' ? 'Wybrani talenty' : 'Selected talents'}
              </p>
              <p className="text-3xl text-indigo-600">{metrics.uniqueTalents}</p>
              <p className="text-xs text-gray-500 mt-1">
                {language === 'pl' ? 'unikalnych ludzi' : 'unique people'}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <p className="text-sm text-gray-600 mb-1">
                {language === 'pl' ? 'Rozmiar ekipy' : 'Crew size'}
              </p>
              <p className="text-3xl text-purple-600">{metrics.uniqueTalents}</p>
              <p className="text-xs text-gray-500 mt-1">
                {metrics.totalRoles} {language === 'pl' ? 'ról /' : 'roles /'} {metrics.uniqueTalents} {language === 'pl' ? 'talentów' : 'talents'}
              </p>
            </div>
          </div>

          {/* Talent Breakdown */}
          {metrics.talentBreakdown.length > 0 && (
            <div className="bg-white rounded-lg p-4 mb-4 border border-blue-200">
              <p className="text-sm text-gray-900 mb-3">
                <strong>{language === 'pl' ? 'Przydział zadań:' : 'Task assignments:'}</strong>
              </p>
              <div className="space-y-2">
                {metrics.talentBreakdown.map(talent => (
                  <div key={talent.id} className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-600" />
                      <span className="text-gray-900">{talent.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-gray-700">
                        <strong>{talent.tasks}</strong> {language === 'pl' ? 'zadań' : 'tasks'}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        ({talent.roles.join(', ')})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* What the system will do */}
          <div className="bg-blue-100 rounded-lg p-4 mb-4 border border-blue-300">
            <p className="text-sm text-blue-900 mb-2">
              <strong>{language === 'pl' ? '🤖 Co zrobi system:' : '🤖 What the system will do:'}</strong>
            </p>
            <ul className="text-sm text-blue-800 space-y-1 ml-4">
              <li>• {language === 'pl' 
                ? 'Dopasuje talenty do każdej roli na podstawie umiejętności' 
                : 'Match talents to each role based on skills'}</li>
              <li>• {language === 'pl' 
                ? 'Sprawdzi dostępność w kalendarzu' 
                : 'Check availability in calendar'}</li>
              <li>• {language === 'pl' 
                ? 'Uwzględni lokalizację i dystans (≤30km preferowany)' 
                : 'Consider location and distance (≤30km preferred)'}</li>
              <li>• {language === 'pl' 
                ? 'Przypisze konkretnych ludzi do konkretnych zadań' 
                : 'Assign specific people to specific tasks'}</li>
              <li>• {language === 'pl' 
                ? 'Zaplanuje pracę w czasie (start/end dates)' 
                : 'Schedule work in time (start/end dates)'}</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <Button
              onClick={handleAutoAssignUniversal}
              className="bg-purple-600 hover:bg-purple-700 text-white">
              <UserPlus className="w-4 h-4 mr-2" />
              {language === 'pl' ? 'Przypisz uniwersalnego talenta' : 'Assign universal talent'}
            </Button>
            <Button
              onClick={handleAutoAssignBest}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white">
              <Zap className="w-4 h-4 mr-2" />
              {language === 'pl' ? 'Przypisz najlepiej dopasowanych' : 'Assign best available'}
            </Button>
          </div>

          <div className="mt-3 text-xs text-blue-700">
            <strong>{language === 'pl' ? 'Uwaga:' : 'Note:'}</strong>{' '}
            {language === 'pl' 
              ? 'Po auto-przypisaniu możesz ręcznie dostosować przypisania w sekcji "Manually Assign"' 
              : 'After auto-assignment, you can manually adjust assignments in "Manually Assign" section'}
          </div>
        </Card>
      )}

      {/* Crew List by Role */}
      <div className="space-y-4">
        {Object.entries(roleGroups).map(([role, assignments]) => (
          <Card key={role} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-lg font-bold mb-1">{roleDisplayNames[role] || role}</h4>
                <p className="text-sm text-gray-600">
                  {assignments.length} {assignments.length === 1 ? 'person' : 'people'} assigned
                </p>
              </div>
              {viewMode === 'admin' && (
                <Button size="sm" variant="outline" onClick={handleAssignClick}>
                  Change Assignment
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {assignments.map((assignment) => (
                <div 
                  key={assignment.id}
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg"
                >
                  {/* Avatar */}
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                    {assignment.talentName.split(' ').map(n => n[0]).join('')}
                  </div>

                  {/* Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h5 className="font-bold text-lg">{assignment.talentName}</h5>
                        <div className="flex items-center gap-3 mt-1">
                          <Badge className={statusColors[assignment.status]}>
                            {assignment.status}
                          </Badge>
                          {assignment.isOwnerRole && (
                            <Badge className="bg-purple-100 text-purple-800">
                              Lead {roleDisplayNames[role]}
                            </Badge>
                          )}
                          {assignment.autoAssigned && (
                            <Badge variant="outline" className="text-xs">
                              Auto-matched
                            </Badge>
                          )}
                        </div>
                      </div>

                      {/* Rate - Only for Admin */}
                      {viewMode === 'admin' && (
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Day Rate</p>
                          <p className="text-xl font-bold text-green-700">
                            ${assignment.talentRate}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Matching Score */}
                    {assignment.matchingScore && (
                      <div className="mt-3">
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4 text-yellow-500" />
                          <span className="text-sm font-semibold">
                            Matching Score: {assignment.matchingScore}%
                          </span>
                        </div>
                        <div className="mt-1 w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-yellow-400 to-green-500 h-2 rounded-full"
                            style={{ width: `${assignment.matchingScore}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Notes */}
                    {assignment.notes && (
                      <div className="mt-3 p-2 bg-blue-50 rounded border border-blue-200">
                        <p className="text-sm text-gray-700">{assignment.notes}</p>
                      </div>
                    )}

                    {/* Contact - Only for Admin and assigned Talent */}
                    {(viewMode === 'admin' || viewMode === 'talent') && (
                      <div className="mt-3 flex gap-3">
                        <Button size="sm" variant="outline" className="text-xs">
                          <Mail className="w-3 h-3 mr-1" />
                          Email
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs">
                          <Phone className="w-3 h-3 mr-1" />
                          Call
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {Object.keys(roleGroups).length === 0 && (
        <Card className="p-12 text-center">
          <Users className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          <h4 className="text-xl font-bold text-gray-600 mb-2">No crew assigned yet</h4>
          <p className="text-gray-500 mb-4">
            Talents will be automatically assigned based on availability and matching score
          </p>
          {viewMode === 'admin' && (
            <div className="flex gap-3">
              <Button className="bg-red-600 hover:bg-red-700" onClick={handleAssignClick}>
                Assign Talents Manually
              </Button>
              <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAutoAssignClick}>
                Auto Assign Talents
              </Button>
            </div>
          )}
        </Card>
      )}

      {/* Owner Role Info */}
      {viewMode === 'admin' && (
        <Card className="p-4 bg-purple-50 border-2 border-purple-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-purple-900 mb-1">Owner Role Rules</p>
              <p className="text-sm text-purple-700">
                Roles marked as "Lead" (Director, Editor, Colorist) can only have ONE person assigned 
                as the main owner throughout the entire project. The same person can work across multiple 
                tasks, but no duplicate owners are allowed.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Manual Talent Assignment Modal */}
      {isAssignModalOpen && (
        <ManualTalentAssignmentModal
          order={order}
          onClose={() => setIsAssignModalOpen(false)}
          onSave={handleSaveAssignments}
        />
      )}
    </div>
  );
}