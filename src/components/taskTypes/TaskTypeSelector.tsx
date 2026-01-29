import { Task } from '../../App';
import { Code, Lightbulb, Info } from 'lucide-react';

type TaskTypeSelectorProps = {
  task: Task;
  onChange: (taskType: 'PRODUCTION' | 'EXPLORATION') => void;
  disabled?: boolean;
};

export function TaskTypeSelector({ task, onChange, disabled }: TaskTypeSelectorProps) {
  const taskType = task.taskType || 'PRODUCTION';

  return (
    <div className="space-y-3">
      <label className="block text-sm text-gray-700">
        Task Type
      </label>
      
      <div className="grid grid-cols-2 gap-3">
        {/* PRODUCTION */}
        <button
          onClick={() => onChange('PRODUCTION')}
          disabled={disabled}
          className={`
            p-4 rounded-lg border-2 transition-all text-left
            ${taskType === 'PRODUCTION'
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-start gap-3">
            <div className={`
              w-10 h-10 rounded-lg flex items-center justify-center
              ${taskType === 'PRODUCTION' ? 'bg-blue-500' : 'bg-gray-200'}
            `}>
              <Code className={`w-5 h-5 ${taskType === 'PRODUCTION' ? 'text-white' : 'text-gray-600'}`} />
            </div>
            <div className="flex-1">
              <h4 className={`text-sm mb-1 ${taskType === 'PRODUCTION' ? 'text-blue-900' : 'text-gray-900'}`}>
                Production
              </h4>
              <p className="text-xs text-gray-600">
                Delivery work with clear definition of done and checkpoints
              </p>
            </div>
          </div>
        </button>

        {/* EXPLORATION */}
        <button
          onClick={() => onChange('EXPLORATION')}
          disabled={disabled}
          className={`
            p-4 rounded-lg border-2 transition-all text-left
            ${taskType === 'EXPLORATION'
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <div className="flex items-start gap-3">
            <div className={`
              w-10 h-10 rounded-lg flex items-center justify-center
              ${taskType === 'EXPLORATION' ? 'bg-purple-500' : 'bg-gray-200'}
            `}>
              <Lightbulb className={`w-5 h-5 ${taskType === 'EXPLORATION' ? 'text-white' : 'text-gray-600'}`} />
            </div>
            <div className="flex-1">
              <h4 className={`text-sm mb-1 ${taskType === 'EXPLORATION' ? 'text-purple-900' : 'text-gray-900'}`}>
                Exploration
              </h4>
              <p className="text-xs text-gray-600">
                R&D / Learning spike with timebox and research question
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Info box */}
      <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
        <p className="text-xs text-blue-900">
          {taskType === 'PRODUCTION' 
            ? 'Production tasks require estimation (min/likely/max), done definition, and progress checkpoints.'
            : 'Exploration tasks use timebox approach with research question and required outcome (decision/recommendation/POC).'
          }
        </p>
      </div>
    </div>
  );
}
