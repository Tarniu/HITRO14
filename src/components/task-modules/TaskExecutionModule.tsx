import { OrderTask, Order } from '../../App';
import { getExecutionModuleDisplayName, getExecutionModuleIcon } from '../../utils/taskExecutionModules';
import { ScreenplayModule } from './ScreenplayModule';
import { ShotListModule } from './ShotListModule';
import { BriefModule } from './BriefModule';
import { ShootDayModule } from './ShootDayModule';
import { EditingModule } from './EditingModule';
import { DeliveryExportModule } from './DeliveryExportModule';
import { ClientReviewModule } from './ClientReviewModule';
import { GenericModule } from './GenericModule';
import { Badge } from '../ui/badge';
import { X } from 'lucide-react';
import { Button } from '../ui/button';

type TaskExecutionModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  onClose: () => void;
};

export function TaskExecutionModule({ task, order, viewMode, onClose }: TaskExecutionModuleProps) {
  const moduleType = task.executionModuleType;
  const icon = getExecutionModuleIcon(moduleType);
  const displayName = getExecutionModuleDisplayName(moduleType);

  // Render specific module based on type
  const renderModule = () => {
    switch (moduleType) {
      case 'SCREENPLAY':
        return <ScreenplayModule task={task} order={order} viewMode={viewMode} />;
      
      case 'SHOT_LIST':
        return <ShotListModule task={task} order={order} viewMode={viewMode} />;
      
      case 'BRIEF':
      case 'MOODBOARD':
      case 'PRODUCTION_DOCS':
        return <BriefModule task={task} order={order} viewMode={viewMode} />;
      
      case 'SHOOT_DAY':
        return <ShootDayModule task={task} order={order} viewMode={viewMode} />;
      
      case 'EDITING':
      case 'COLOR_GRADING':
      case 'SOUND_DESIGN':
        return <EditingModule task={task} order={order} viewMode={viewMode} />;
      
      case 'DELIVERY_EXPORT':
        return <DeliveryExportModule task={task} order=  {order} viewMode={viewMode} />;
      
      case 'CLIENT_REVIEW':
        return <ClientReviewModule task={task} order={order} viewMode={viewMode} />;
      
      case 'GENERIC_CHECKLIST':
      case 'FILE_DELIVERY':
      case 'OTHER':
      default:
        return <GenericModule task={task} order={order} viewMode={viewMode} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-red-50 to-orange-50">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{icon}</span>
                <div>
                  <h2 className="text-2xl font-bold">{task.name}</h2>
                  <p className="text-sm text-gray-600 mt-1">{displayName}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mt-3">
                <Badge variant={task.status === 'DONE' ? 'default' : 'outline'} className="capitalize">
                  {task.status.replace('_', ' ')}
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {task.type}
                </Badge>
                {task.taskOwnerType === 'CLIENT' && (
                  <Badge className="bg-blue-600">Client Task</Badge>
                )}
                <Badge variant="outline">
                  {task.assignments.length} {task.assignments.length === 1 ? 'person' : 'people'} assigned
                </Badge>
              </div>

              {/* Assigned Team */}
              {task.assignments.length > 0 && (
                <div className="mt-3 flex items-center gap-2">
                  <span className="text-sm text-gray-600">Team:</span>
                  <div className="flex items-center gap-2">
                    {task.assignments.map(assignment => (
                      <div key={assignment.id} className="flex items-center gap-1">
                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                          {assignment.talentName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm">{assignment.talentName}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Button variant="ghost" size="sm" onClick={onClose} className="ml-4">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Module Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {renderModule()}
        </div>
      </div>
    </div>
  );
}
