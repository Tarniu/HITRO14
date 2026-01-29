/**
 * Talent Active Projects
 * 
 * Shows all active projects where talent is assigned
 * with clear status indicators and task breakdowns
 */

import { Order } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { 
  Calendar, 
  Clock, 
  AlertCircle,
  CheckCircle,
  Users,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import {
  getProjectStatus,
  getProjectStatusLabel,
  getProjectStatusColor,
  getTaskCountsByStatus,
} from '../../utils/projectStatusHelpers';

type TalentActiveProjectsProps = {
  orders: Order[];
  talentId: string;
  talentAvailability?: any;
  onViewTasks: (orderId: string) => void;
  language?: 'pl' | 'en';
};

export function TalentActiveProjects({
  orders,
  talentId,
  talentAvailability,
  onViewTasks,
  language = 'pl',
}: TalentActiveProjectsProps) {
  
  // Filter active projects where talent is assigned
  const activeProjects = orders.filter(order => {
    const projectStatus = getProjectStatus(order);
    const activeStatuses = ['PENDING_PAYMENT', 'PENDING_PRODUCER_REVIEW', 'SCHEDULED', 'IN_PROGRESS', 'ON_HOLD'];
    
    if (!activeStatuses.includes(projectStatus)) return false;
    
    // Check if talent is assigned to any task
    const tasks = order.tasks || [];
    return tasks.some(task =>
      task.ownerTalentId === talentId ||
      task.supportingTalentIds?.includes(talentId) ||
      task.assignments?.some(a => a.talentId === talentId)
    );
  });
  
  if (activeProjects.length === 0) {
    return (
      <Card className="p-12 text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <Calendar className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg text-gray-900 mb-2">
          {language === 'pl' ? 'Brak aktywnych projektów' : 'No active projects'}
        </h3>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Gdy zostaniesz przypisany do projektu, pojawi się on tutaj'
            : 'When you are assigned to a project, it will appear here'}
        </p>
      </Card>
    );
  }
  
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-2xl text-gray-900">
            {language === 'pl' ? 'Aktywne projekty' : 'Active Projects'}
          </h2>
          <p className="text-gray-600 text-sm">
            {language === 'pl' 
              ? `${activeProjects.length} ${activeProjects.length === 1 ? 'projekt' : 'projektów'} w toku`
              : `${activeProjects.length} project${activeProjects.length === 1 ? '' : 's'} in progress`}
          </p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 gap-4">
        {activeProjects.map(order => (
          <ProjectCard
            key={order.id}
            order={order}
            talentId={talentId}
            talentAvailability={talentAvailability}
            onViewTasks={onViewTasks}
            language={language}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================
// PROJECT CARD
// ============================================

function ProjectCard({
  order,
  talentId,
  talentAvailability,
  onViewTasks,
  language = 'pl',
}: {
  order: Order;
  talentId: string;
  talentAvailability?: any;
  onViewTasks: (orderId: string) => void;
  language?: 'pl' | 'en';
}) {
  const projectStatus = getProjectStatus(order);
  const statusLabel = getProjectStatusLabel(projectStatus, language);
  const statusColor = getProjectStatusColor(projectStatus);
  
  const taskCounts = getTaskCountsByStatus(order, talentId, talentAvailability);
  
  // Determine if there are any actionable tasks
  const hasActionableTasks = taskCounts.readyToStart > 0 || taskCounts.inProgress > 0;
  
  return (
    <Card className={`p-5 hover:shadow-lg transition-all ${hasActionableTasks ? 'border-l-4 border-l-purple-500' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          {/* Project name and client */}
          <div className="mb-3">
            <h3 className="text-lg text-gray-900 mb-1">{order.packageName}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Users className="w-4 h-4" />
              <span>{order.clientName}</span>
            </div>
          </div>
          
          {/* Project details */}
          <div className="flex flex-wrap items-center gap-3 mb-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{order.date}</span>
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{order.locationName}</span>
            </div>
            {order.isRushProject && (
              <Badge variant="destructive" className="text-xs">
                ⚡ RUSH
              </Badge>
            )}
          </div>
          
          {/* Status badge */}
          <div className="mb-4">
            <Badge className={statusColor}>
              {statusLabel}
            </Badge>
          </div>
          
          {/* Task breakdown */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {taskCounts.readyToStart > 0 && (
              <div className="bg-purple-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                  <span className="text-xs text-gray-600">
                    {language === 'pl' ? 'Gotowe do startu' : 'Ready to start'}
                  </span>
                </div>
                <p className="text-xl text-purple-700">{taskCounts.readyToStart}</p>
              </div>
            )}
            
            {taskCounts.inProgress > 0 && (
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-3 h-3 text-blue-600" />
                  <span className="text-xs text-gray-600">
                    {language === 'pl' ? 'W trakcie' : 'In progress'}
                  </span>
                </div>
                <p className="text-xl text-blue-700">{taskCounts.inProgress}</p>
              </div>
            )}
            
            {taskCounts.waitingForClient > 0 && (
              <div className="bg-orange-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-3 h-3 text-orange-600" />
                  <span className="text-xs text-gray-600">
                    {language === 'pl' ? 'Czeka na klienta' : 'Waiting for client'}
                  </span>
                </div>
                <p className="text-xl text-orange-700">{taskCounts.waitingForClient}</p>
              </div>
            )}
            
            {taskCounts.done > 0 && (
              <div className="bg-green-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle className="w-3 h-3 text-green-600" />
                  <span className="text-xs text-gray-600">
                    {language === 'pl' ? 'Ukończone' : 'Done'}
                  </span>
                </div>
                <p className="text-xl text-green-700">{taskCounts.done}</p>
              </div>
            )}
            
            {taskCounts.blocked > 0 && (
              <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-1">
                  <AlertCircle className="w-3 h-3 text-gray-600" />
                  <span className="text-xs text-gray-600">
                    {language === 'pl' ? 'Zablokowane' : 'Blocked'}
                  </span>
                </div>
                <p className="text-xl text-gray-700">{taskCounts.blocked}</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Action button */}
        <div className="flex-shrink-0">
          <Button
            onClick={() => onViewTasks(order.id)}
            variant={hasActionableTasks ? 'default' : 'outline'}
            size="sm"
            className="whitespace-nowrap"
          >
            {language === 'pl' ? 'Zobacz zadania' : 'View tasks'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
