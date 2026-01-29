import { Calendar, DollarSign, Camera, Film } from 'lucide-react';
import { Project, Talent } from '../App';

type ProjectCardProps = {
  project: Project;
  talents: Talent[];
  onClick: () => void;
};

export function ProjectCard({ project, talents, onClick }: ProjectCardProps) {
  const projectTalents = talents.filter(t => project.talents.includes(t.id));
  const daysUntilDeadline = Math.ceil(
    (new Date(project.deadline).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  const statusColors = {
    planning: 'bg-blue-100 text-blue-700',
    'in-progress': 'bg-yellow-100 text-yellow-700',
    review: 'bg-purple-100 text-purple-700',
    completed: 'bg-green-100 text-green-700',
  };

  const statusLabels = {
    planning: 'Planning',
    'in-progress': 'In Progress',
    review: 'Review',
    completed: 'Completed',
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all cursor-pointer"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${project.type === 'photo' ? 'bg-pink-50' : 'bg-indigo-50'}`}>
            {project.type === 'photo' ? (
              <Camera className={`w-5 h-5 ${project.type === 'photo' ? 'text-pink-600' : 'text-indigo-600'}`} />
            ) : (
              <Film className={`w-5 h-5 ${project.type === 'photo' ? 'text-pink-600' : 'text-indigo-600'}`} />
            )}
          </div>
          <div>
            <h3 className="text-gray-900">{project.title}</h3>
            <p className="text-sm text-gray-500">{project.client}</p>
          </div>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs ${statusColors[project.status]}`}>
          {statusLabels[project.status]}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-gray-600">Progress</span>
          <span className="text-gray-900">{project.progress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-indigo-600 h-2 rounded-full transition-all"
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>

      {/* Budget */}
      <div className="flex items-center gap-2 mb-3 text-sm">
        <DollarSign className="w-4 h-4 text-gray-400" />
        <span className="text-gray-600">
          ${project.spent.toLocaleString()} / ${project.budget.toLocaleString()}
        </span>
      </div>

      {/* Deadline */}
      <div className="flex items-center gap-2 mb-4 text-sm">
        <Calendar className="w-4 h-4 text-gray-400" />
        <span className={`${daysUntilDeadline < 7 ? 'text-red-600' : 'text-gray-600'}`}>
          {daysUntilDeadline > 0 ? `${daysUntilDeadline} days left` : 'Overdue'}
        </span>
      </div>

      {/* Assigned Talents */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {projectTalents.slice(0, 3).map((talent) => (
            <img
              key={talent.id}
              src={talent.avatar}
              alt={talent.name}
              className="w-8 h-8 rounded-full border-2 border-white"
            />
          ))}
        </div>
        {projectTalents.length > 3 && (
          <span className="text-sm text-gray-500">+{projectTalents.length - 3}</span>
        )}
      </div>
    </div>
  );
}
