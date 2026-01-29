import { useState } from 'react';
import { Order } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { BookOpen, Plus, Edit, Clock, User, AlertCircle, CheckCircle } from 'lucide-react';

type ScreenplayTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ScreenplayTab({ order, viewMode }: ScreenplayTabProps) {
  // Find the screenplay task
  const screenplayTask = order.tasks?.find(
    task => task.executionModuleType === 'SCREENPLAY'
  );

  // Check if screenplay is completed
  const isCompleted = screenplayTask?.status === 'DONE';

  const [screenplay] = useState(`
FADE IN:

INT. MODERN OFFICE - DAY

The sun streams through floor-to-ceiling windows of a sleek, modern office space. JOHN SMITH (40s, confident CEO) walks purposefully through the open-plan workspace.

JOHN (V.O.)
In today's world, innovation isn't just about having the best idea. It's about executing with precision and passion.

John stops at a large window, gazing at the city skyline.

JOHN (V.O.)
That's what drives us every single day.

CUT TO:

INT. CONFERENCE ROOM - CONTINUOUS

John enters a bright conference room where his team is gathered around a table, laptops open, engaged in discussion.

JOHN
Let's talk about what makes us different...

[Treatment continues...]
  `.trim());

  const scenes = [
    { number: 1, name: 'Opening - Office Walk', duration: '0:15' },
    { number: 2, name: 'City Skyline Moment', duration: '0:08' },
    { number: 3, name: 'Team Conference', duration: '0:20' },
    { number: 4, name: 'Product Demo', duration: '0:30' },
    { number: 5, name: 'Closing Statement', duration: '0:12' }
  ];

  // If not completed, show task info
  if (!isCompleted && screenplayTask) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">Screenplay & Treatment</h3>
            <p className="text-gray-600">Script and creative direction for {order.packageName}</p>
          </div>
        </div>

        {/* Task Not Completed Notice */}
        <Card className="p-8 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-amber-600" />
              </div>
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-semibold text-amber-900 mb-2">
                Screenplay Not Yet Available
              </h4>
              <p className="text-amber-800 mb-4">
                The screenplay is currently being developed. This content will be available once the assigned talent completes the task.
              </p>

              {/* Task Details */}
              <div className="bg-white rounded-lg p-4 border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Task Name</p>
                    <p className="font-semibold text-gray-900">{screenplayTask.name}</p>
                  </div>
                  <Badge className={
                    screenplayTask.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                    screenplayTask.status === 'PLANNED' ? 'bg-gray-100 text-gray-800' :
                    screenplayTask.status === 'DELAYED' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }>
                    {screenplayTask.status}
                  </Badge>
                </div>

                {screenplayTask.ownerTalentName && (
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Assigned to</p>
                      <p className="font-medium text-gray-900">{screenplayTask.ownerTalentName}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Scheduled</p>
                    <p className="font-medium text-gray-900">
                      {new Date(screenplayTask.scheduledStart).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                      {' - '}
                      {new Date(screenplayTask.scheduledEnd).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                {screenplayTask.hardDeadline && (
                  <div className="flex items-center gap-2 pt-2 border-t">
                    <AlertCircle className="w-4 h-4 text-red-500" />
                    <div>
                      <p className="text-sm text-gray-500">Hard Deadline</p>
                      <p className="font-medium text-red-600">
                        {new Date(screenplayTask.hardDeadline).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress Info */}
              {screenplayTask.status === 'IN_PROGRESS' && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    ✍️ The talent is currently working on the screenplay. Check back soon for updates.
                  </p>
                </div>
              )}

              {screenplayTask.status === 'PLANNED' && (
                <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-700">
                    📅 The screenplay task is scheduled to begin on {new Date(screenplayTask.scheduledStart).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      </div>
    );
  }

  // If no task exists
  if (!screenplayTask) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold">Screenplay & Treatment</h3>
            <p className="text-gray-600">Script and creative direction for {order.packageName}</p>
          </div>
        </div>

        <Card className="p-8 bg-gray-50">
          <div className="text-center py-8">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              No screenplay task has been created for this order yet.
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // If completed, show screenplay content
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-2xl font-bold">Screenplay & Treatment</h3>
            <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
              <CheckCircle className="w-3 h-3" />
              Completed
            </Badge>
          </div>
          <p className="text-gray-600">Script and creative direction for {order.packageName}</p>
        </div>
        {viewMode === 'admin' && (
          <Button className="bg-red-600 hover:bg-red-700">
            <Edit className="w-4 h-4 mr-2" />
            Edit Script
          </Button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-4">
        {scenes.map((scene) => (
          <Card key={scene.number} className="p-4 cursor-pointer hover:border-red-300 transition-colors">
            <p className="text-sm text-gray-500">Scene {scene.number}</p>
            <p className="font-semibold mb-2">{scene.name}</p>
            <p className="text-xs text-gray-600">{scene.duration}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-6">
        <div className="col-span-1">
          <Card className="p-4 sticky top-4">
            <h4 className="font-semibold mb-3">Scenes</h4>
            <div className="space-y-2">
              {scenes.map((scene) => (
                <button
                  key={scene.number}
                  className="w-full text-left p-2 rounded hover:bg-gray-100 transition-colors"
                >
                  <p className="text-sm font-semibold">{scene.number}. {scene.name}</p>
                  <p className="text-xs text-gray-500">{scene.duration}</p>
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-3">
          <Card className="p-6">
            <div className="prose max-w-none">
              <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">
                {screenplay}
              </pre>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
