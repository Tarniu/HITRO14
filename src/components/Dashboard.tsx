import { useState } from 'react';
import { Plus, TrendingUp, DollarSign, Clock, Users } from 'lucide-react';
import { Project, Talent } from '../App';
import { ProjectCard } from './ProjectCard';
import { StatsCard } from './StatsCard';
import { NewProjectModal } from './NewProjectModal';

type DashboardProps = {
  projects: Project[];
  talents: Talent[];
  onViewProject: (projectId: string) => void;
  onAddProject: (project: Project) => void;
};

export function Dashboard({ projects, talents, onViewProject, onAddProject }: DashboardProps) {
  const [showNewProject, setShowNewProject] = useState(false);
  const [filter, setFilter] = useState<'all' | 'photo' | 'film'>('all');

  const totalBudget = projects.reduce((sum, p) => sum + p.budget, 0);
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const activeProjects = projects.filter(p => p.status === 'in-progress').length;
  const availableTalents = talents.filter(t => t.availability === 'available').length;

  const filteredProjects = filter === 'all' 
    ? projects 
    : projects.filter(p => p.type === filter);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl text-gray-900">Dashboard</h2>
          <p className="text-gray-600 mt-1">Manage your production projects</p>
        </div>
        <button
          onClick={() => setShowNewProject(true)}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          New Project
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          icon={TrendingUp}
          label="Active Projects"
          value={activeProjects.toString()}
          color="blue"
        />
        <StatsCard
          icon={DollarSign}
          label="Total Budget"
          value={`$${totalBudget.toLocaleString()}`}
          color="green"
        />
        <StatsCard
          icon={Clock}
          label="Budget Spent"
          value={`$${totalSpent.toLocaleString()}`}
          subValue={`${Math.round((totalSpent / totalBudget) * 100)}%`}
          color="orange"
        />
        <StatsCard
          icon={Users}
          label="Available Talents"
          value={availableTalents.toString()}
          subValue={`of ${talents.length} total`}
          color="purple"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          All Projects
        </button>
        <button
          onClick={() => setFilter('photo')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'photo'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Photo
        </button>
        <button
          onClick={() => setFilter('film')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'film'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Film
        </button>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            talents={talents}
            onClick={() => onViewProject(project.id)}
          />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-500">No projects found</p>
        </div>
      )}

      {showNewProject && (
        <NewProjectModal
          onClose={() => setShowNewProject(false)}
          onSubmit={onAddProject}
        />
      )}
    </div>
  );
}
