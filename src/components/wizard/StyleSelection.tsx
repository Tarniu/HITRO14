import { Check } from 'lucide-react';
import { Package } from '../../App';

type StyleSelectionProps = {
  package: Package;
  selectedStyle: string | null;
  selectedVibe: string | null;
  onSelectStyle: (style: string) => void;
  onSelectVibe: (vibe: string) => void;
};

export function StyleSelection({ 
  package: pkg, 
  selectedStyle, 
  selectedVibe, 
  onSelectStyle, 
  onSelectVibe 
}: StyleSelectionProps) {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg text-gray-900 mb-2">Choose Your Style</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select the creative direction for your {pkg.type === 'photo' ? 'photoshoot' : 'video'}
        </p>

        <div className="grid grid-cols-2 gap-3">
          {pkg.styles.map((style) => {
            const isSelected = selectedStyle === style;
            return (
              <button
                key={style}
                onClick={() => onSelectStyle(style)}
                className={`p-4 border-2 rounded-lg transition-all text-left ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-gray-900">{style}</span>
                  {isSelected && (
                    <Check className="w-5 h-5 text-indigo-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg text-gray-900 mb-2">Choose Your Vibe</h3>
        <p className="text-sm text-gray-600 mb-4">
          Set the mood and atmosphere for your content
        </p>

        <div className="grid grid-cols-2 gap-3">
          {pkg.vibes.map((vibe) => {
            const isSelected = selectedVibe === vibe;
            return (
              <button
                key={vibe}
                onClick={() => onSelectVibe(vibe)}
                className={`p-4 border-2 rounded-lg transition-all text-left ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex justify-between items-center">
                  <span className="text-gray-900">{vibe}</span>
                  {isSelected && (
                    <Check className="w-5 h-5 text-indigo-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
