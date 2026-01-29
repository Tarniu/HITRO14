import { Check } from 'lucide-react';

type FunctionalitySelectionProps = {
  selectedFunctionality: string[];
  notes: string;
  onToggleFunctionality: (func: string) => void;
  onNotesChange: (notes: string) => void;
};

const functionalityOptions = [
  'Social Media Content',
  'Website',
  'Marketing Campaign',
  'Personal Branding',
  'Product Launch',
  'Event Coverage',
  'Portfolio',
  'E-commerce',
  'LinkedIn Profile',
  'Press Kit',
  'Advertising',
  'Editorial'
];

export function FunctionalitySelection({ 
  selectedFunctionality, 
  notes,
  onToggleFunctionality,
  onNotesChange
}: FunctionalitySelectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg text-gray-900 mb-2">Where will you use this content?</h3>
        <p className="text-sm text-gray-600 mb-4">
          Select all that apply. This helps us understand your needs better.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {functionalityOptions.map((func) => {
            const isSelected = selectedFunctionality.includes(func);
            return (
              <button
                key={func}
                onClick={() => onToggleFunctionality(func)}
                className={`p-4 border-2 rounded-lg transition-all text-left ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 hover:border-indigo-300'
                }`}
              >
                <div className="flex justify-between items-start">
                  <span className="text-sm text-gray-900">{func}</span>
                  {isSelected && (
                    <Check className="w-5 h-5 text-indigo-600 flex-shrink-0 ml-2" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-lg text-gray-900 mb-2">Additional Notes (Optional)</h3>
        <p className="text-sm text-gray-600 mb-4">
          Share any specific details about your product, target audience, or video goals
        </p>

        <textarea
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Example: Our SaaS helps sales teams automate outreach. Target audience: B2B sales managers. Key message: show how our AI saves 10h/week. Need to emphasize dashboard UI and integration with Salesforce..."
          className="w-full h-32 px-4 py-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    </div>
  );
}