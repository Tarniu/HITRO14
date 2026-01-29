import { useState } from 'react';
import { Star, DollarSign, Briefcase, Filter } from 'lucide-react';
import { Talent, Project } from '../App';

type TalentPoolProps = {
  talents: Talent[];
  projects: Project[];
};

export function TalentPool({ talents, projects }: TalentPoolProps) {
  const [filter, setFilter] = useState<'all' | 'available' | 'busy' | 'booked'>('all');

  const filteredTalents = filter === 'all' 
    ? talents 
    : talents.filter(t => t.availability === filter);

  const getAvailabilityColor = (availability: Talent['availability']) => {
    switch (availability) {
      case 'available':
        return 'bg-green-100 text-green-700';
      case 'busy':
        return 'bg-yellow-100 text-yellow-700';
      case 'booked':
        return 'bg-red-100 text-red-700';
    }
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-3xl text-gray-900">Talent Pool</h2>
        <p className="text-gray-600 mt-1">Browse and manage available talents</p>
      </div>

      {/* Filter Buttons */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'all'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          All Talents
        </button>
        <button
          onClick={() => setFilter('available')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'available'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Available
        </button>
        <button
          onClick={() => setFilter('busy')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'busy'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Busy
        </button>
        <button
          onClick={() => setFilter('booked')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            filter === 'booked'
              ? 'bg-indigo-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50'
          }`}
        >
          Booked
        </button>
      </div>

      {/* Talents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTalents.map((talent) => {
          const talentProjects = projects.filter(p => p.talents.includes(talent.id));
          
          return (
            <div
              key={talent.id}
              className="bg-white rounded-lg p-6 border border-gray-200 hover:border-indigo-300 hover:shadow-lg transition-all"
            >
              <div className="flex items-start gap-4 mb-4">
                <img
                  src={talent.avatar}
                  alt={talent.name}
                  className="w-16 h-16 rounded-full"
                />
                <div className="flex-1">
                  <h3 className="text-lg text-gray-900">{talent.name}</h3>
                  <p className="text-sm text-gray-600">{talent.role}</p>
                  <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs capitalize ${getAvailabilityColor(talent.availability)}`}>
                    {talent.availability}
                  </span>
                </div>
              </div>

              {/* Skills */}
              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {talent.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <div>
                    <p className="text-sm text-gray-900">{talent.rating}</p>
                    <p className="text-xs text-gray-500">Rating</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-sm text-gray-900">${talent.rate}/hr</p>
                    <p className="text-xs text-gray-500">Rate</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4">
                <Briefcase className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-900">{talent.completedProjects} projects</p>
                  <p className="text-xs text-gray-500">Completed</p>
                </div>
              </div>

              {/* Current Projects */}
              {talentProjects.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-600 mb-2">Current Projects</p>
                  <div className="space-y-1">
                    {talentProjects.slice(0, 2).map((project) => (
                      <p key={project.id} className="text-xs text-gray-700 truncate">
                        • {project.title}
                      </p>
                    ))}
                    {talentProjects.length > 2 && (
                      <p className="text-xs text-gray-500">+{talentProjects.length - 2} more</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filteredTalents.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg">
          <p className="text-gray-500">No talents found</p>
        </div>
      )}
    </div>
  );
}
