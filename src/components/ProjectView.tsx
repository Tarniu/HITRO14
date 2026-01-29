import { useState } from 'react';
import { ArrowLeft, Plus, DollarSign, Calendar, Users } from 'lucide-react';
import { Project, Talent, Task } from '../App';
import { TaskList } from './TaskList';
import { AssignTalentModal } from './AssignTalentModal';

type ProjectViewProps = {
  project: Project;
  talents: Talent[];
  onUpdateProject: (project: Project) => void;
  onBack: () => void;
};

export function ProjectView({ project, talents, onUpdateProject, onBack }: ProjectViewProps) {
  const [showAssignTalent, setShowAssignTalent] = useState(false);
  const projectTalents = talents.filter(t => project.talents.includes(t.id));

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    const updatedTasks = project.tasks.map(task =>
      task.id === taskId ? { ...task, ...updates } : task
    );
    
    const completedTasks = updatedTasks.filter(t => t.status === 'completed').length;
    const progress = Math.round((completedTasks / updatedTasks.length) * 100);
    
    const spent = updatedTasks
      .filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + (t.hours * t.rate), 0);
    
    onUpdateProject({ ...project, tasks: updatedTasks, progress, spent });
  };

  const handleAddTask = () => {
    const newTask: Task = {
      id: `t${Date.now()}`,
      title: 'New Task',
      assignedTo: null,
      status: 'pending',
      hours: 0,
      rate: 0,
    };
    onUpdateProject({ ...project, tasks: [...project.tasks, newTask] });
  };

  const handleAssignTalent = (talentId: string) => {
    if (!project.talents.includes(talentId)) {
      onUpdateProject({ 
        ...project, 
        talents: [...project.talents, talentId] 
      });
    }
    setShowAssignTalent(false);
  };

  const totalCost = project.tasks.reduce((sum, t) => sum + (t.hours * t.rate), 0);
  const daysUntilDeadline = Math.ceil(
    (new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="p-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Dashboard
      </button>

      <div className="bg-white rounded-lg p-8 mb-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl text-gray-900 mb-2">{project.title}</h2>
            <p className="text-gray-600">{project.client}</p>
          </div>
          <span className="px-4 py-2 bg-indigo-100 text-indigo-700 rounded-lg capitalize">
            {project.status.replace('-', ' ')}
          </span>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-green-50 rounded-lg">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Budget</p>
              <p className="text-2xl text-gray-900">${project.budget.toLocaleString()}</p>
              <p className="text-sm text-gray-500">
                ${project.spent.toLocaleString()} spent
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-blue-50 rounded-lg">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Deadline</p>
              <p className="text-2xl text-gray-900">{daysUntilDeadline} days</p>
              <p className="text-sm text-gray-500">
                {new Date(project.deadline).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Team</p>
              <p className="text-2xl text-gray-900">{projectTalents.length}</p>
              <p className="text-sm text-gray-500">talents assigned</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-600">Overall Progress</span>
            <span className="text-gray-900">{project.progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-indigo-600 h-3 rounded-full transition-all"
              style={{ width: `${project.progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Assigned Team */}
      <div className="bg-white rounded-lg p-6 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl text-gray-900">Assigned Team</h3>
          <button
            onClick={() => setShowAssignTalent(true)}
            className="flex items-center gap-2 px-3 py-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Talent
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectTalents.map((talent) => (
            <div key={talent.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
              <img
                src={talent.avatar}
                alt={talent.name}
                className="w-12 h-12 rounded-full"
              />
              <div className="flex-1">
                <p className="text-gray-900">{talent.name}</p>
                <p className="text-sm text-gray-500">{talent.role}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-900">${talent.rate}/hr</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <div className="bg-white rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl text-gray-900">Tasks & Time Allocation</h3>
          <button
            onClick={handleAddTask}
            className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Task
          </button>
        </div>

        <TaskList
          tasks={project.tasks}
          talents={projectTalents}
          onUpdateTask={handleUpdateTask}
        />

        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Total Project Cost</span>
            <span className="text-2xl text-gray-900">${totalCost.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {showAssignTalent && (
        <AssignTalentModal
          talents={talents.filter(t => !project.talents.includes(t.id))}
          onClose={() => setShowAssignTalent(false)}
          onAssign={handleAssignTalent}
        />
      )}
    </div>
  );
}
