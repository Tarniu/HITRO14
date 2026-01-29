import { X, Star, DollarSign } from 'lucide-react';
import { Talent } from '../App';

type AssignTalentModalProps = {
  talents: Talent[];
  onClose: () => void;
  onAssign: (talentId: string) => void;
};

export function AssignTalentModal({ talents, onClose, onAssign }: AssignTalentModalProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full p-6 max-h-[80vh] overflow-auto">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl text-gray-900">Assign Talent</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {talents.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            All available talents have been assigned to this project.
          </div>
        ) : (
          <div className="space-y-3">
            {talents.map((talent) => (
              <button
                key={talent.id}
                onClick={() => onAssign(talent.id)}
                className="w-full flex items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-indigo-300 hover:bg-indigo-50 transition-all text-left"
              >
                <img
                  src={talent.avatar}
                  alt={talent.name}
                  className="w-12 h-12 rounded-full"
                />
                <div className="flex-1">
                  <p className="text-gray-900">{talent.name}</p>
                  <p className="text-sm text-gray-600">{talent.role}</p>
                  <div className="flex gap-2 mt-1">
                    {talent.skills.slice(0, 3).map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm text-gray-900 mb-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    {talent.rating}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    {talent.rate}/hr
                  </div>
                  <span
                    className={`inline-block mt-1 px-2 py-1 rounded text-xs capitalize ${
                      talent.availability === 'available'
                        ? 'bg-green-100 text-green-700'
                        : talent.availability === 'busy'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {talent.availability}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
