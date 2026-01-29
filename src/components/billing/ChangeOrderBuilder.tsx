import { useState } from 'react';
import { X, DollarSign, Calendar, Clock, Sparkles, AlertCircle, Send, Save } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

type ChangeOrder = {
  id?: string;
  title: string;
  description: string;
  category: 'scope_increase' | 'client_delay' | 'external_cost' | 'quality_upgrade' | 'rush';
  cost: number;
  currency: string;
  paymentRule: 'pay_now' | 'pay_before_stage' | 'add_to_invoice';
  deadline: string;
  autoAcceptEnabled: boolean;
  termImpact: string;
  termImpactDays: number;
  attachments?: string[];
  fairCopyRequired: boolean;
};

type ChangeOrderBuilderProps = {
  orderId: string;
  existingOrder?: ChangeOrder | null;
  onClose: () => void;
  onSave: (order: ChangeOrder) => void;
};

export function ChangeOrderBuilder({ orderId, existingOrder, onClose, onSave }: ChangeOrderBuilderProps) {
  const [formData, setFormData] = useState<ChangeOrder>(
    existingOrder || {
      title: '',
      description: '',
      category: 'scope_increase',
      cost: 0,
      currency: 'PLN',
      paymentRule: 'pay_before_stage',
      deadline: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      autoAcceptEnabled: true,
      termImpact: 'no change',
      termImpactDays: 0,
      attachments: [],
      fairCopyRequired: true
    }
  );

  const [showImpactSuggestion, setShowImpactSuggestion] = useState(false);
  const [generatedMessage, setGeneratedMessage] = useState('');

  const handleSuggestImpact = () => {
    // Simulate impact calculation
    setShowImpactSuggestion(true);
    
    // Mock impact based on category
    let suggestedDays = 0;
    switch (formData.category) {
      case 'scope_increase':
        suggestedDays = 3;
        break;
      case 'quality_upgrade':
        suggestedDays = 2;
        break;
      case 'rush':
        suggestedDays = -1;
        break;
      default:
        suggestedDays = 0;
    }

    setFormData({
      ...formData,
      termImpactDays: suggestedDays,
      termImpact: suggestedDays === 0 ? 'no change' : `${suggestedDays > 0 ? '+' : ''}${suggestedDays} days`
    });
  };

  const handleGenerateMessage = () => {
    // Generate concierge-level client message
    const messages: Record<string, string> = {
      scope_increase: `Hi! Great news – we can accommodate your request for additional scope. This will enhance the project quality and require an adjustment of ${formData.cost} ${formData.currency}. The delivery timeline will shift by ${formData.termImpact}. Please review and confirm by ${new Date(formData.deadline).toLocaleDateString()}. Happy to discuss any questions!`,
      
      client_delay: `Hi! We understand things come up. To accommodate the schedule change, we'll need to adjust the timeline and costs (${formData.cost} ${formData.currency} for crew rescheduling). We're committed to delivering the same quality. Please confirm by ${new Date(formData.deadline).toLocaleDateString()}.`,
      
      external_cost: `Hi! During planning, we identified an additional requirement (${formData.title}) to ensure project success. Cost: ${formData.cost} ${formData.currency}. Timeline impact: ${formData.termImpact}. This is essential for the outcome you're aiming for. Let's discuss if you have questions!`,
      
      quality_upgrade: `Hi! We'd love to offer you an upgrade: ${formData.title}. This will significantly enhance the final result for ${formData.cost} ${formData.currency}. Timeline: ${formData.termImpact}. Completely optional, but highly recommended. Please let us know by ${new Date(formData.deadline).toLocaleDateString()}!`,
      
      rush: `Hi! We can prioritize your project for rush delivery. Rush fee: ${formData.cost} ${formData.currency}. We'll compress the timeline by working extended hours. Please confirm ASAP so we can lock in the team.`
    };

    setGeneratedMessage(messages[formData.category] || '');
  };

  const handleSave = (sendToClient: boolean) => {
    if (!formData.title.trim() || formData.cost <= 0) {
      alert('Please fill in required fields');
      return;
    }

    onSave(formData);

    if (sendToClient) {
      // TODO: Send to client via in-app notification + email
      console.log('Sending to client:', formData, generatedMessage);
    }
  };

  const categories = [
    { value: 'scope_increase', label: 'Scope Increase', description: 'Additional work/features' },
    { value: 'client_delay', label: 'Client Delay', description: 'Client-caused schedule change' },
    { value: 'external_cost', label: 'External Cost', description: 'Third-party services/licenses' },
    { value: 'quality_upgrade', label: 'Quality Upgrade', description: 'Optional enhancements' },
    { value: 'rush', label: 'Rush', description: 'Expedited delivery' }
  ];

  const paymentRules = [
    { value: 'pay_now', label: 'Pay Now', description: 'Immediate payment required' },
    { value: 'pay_before_stage', label: 'Pay Before Next Stage', description: 'Payment before production starts' },
    { value: 'add_to_invoice', label: 'Add to Invoice', description: 'Include in next invoice' }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex items-center justify-between z-10">
          <div>
            <h2 className="text-xl text-gray-900">
              {existingOrder ? 'Edit Change Order' : 'Create Change Order'}
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Order #{orderId} • Minimize clicks, maximize clarity
            </p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Additional shooting day for outdoor scenes"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
            />
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {categories.map((cat) => (
                <button
                  key={cat.value}
                  onClick={() => setFormData({ ...formData, category: cat.value as any })}
                  className={`p-3 text-left border rounded-lg transition-colors ${
                    formData.category === cat.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900">{cat.label}</p>
                  <p className="text-xs text-gray-600 mt-1">{cat.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed explanation of what this change order covers..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm resize-none"
            />
          </div>

          {/* Cost & Currency */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Cost <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="number"
                  value={formData.cost}
                  onChange={(e) => setFormData({ ...formData, cost: parseFloat(e.target.value) })}
                  placeholder="0"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-2">
                Currency
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="PLN">PLN</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          {/* Payment Rule */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Payment Rule
            </label>
            <div className="space-y-2">
              {paymentRules.map((rule) => (
                <button
                  key={rule.value}
                  onClick={() => setFormData({ ...formData, paymentRule: rule.value as any })}
                  className={`w-full p-3 text-left border rounded-lg transition-colors ${
                    formData.paymentRule === rule.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900">{rule.label}</p>
                  <p className="text-xs text-gray-600 mt-1">{rule.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Deadline */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Client Decision Deadline
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="datetime-local"
                value={formData.deadline.slice(0, 16)}
                onChange={(e) => setFormData({ ...formData, deadline: new Date(e.target.value).toISOString() })}
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Default: 48h • Client needs time to review but project shouldn't pause indefinitely
            </p>
          </div>

          {/* Term Impact */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Timeline Impact
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.termImpact}
                onChange={(e) => setFormData({ ...formData, termImpact: e.target.value })}
                placeholder="e.g., +2 days, no change"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <Button
                variant="outline"
                onClick={handleSuggestImpact}
                className="flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Suggest Impact
              </Button>
            </div>
            {showImpactSuggestion && (
              <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-900">
                ✨ Based on project tasks, this change will impact: <strong>{formData.termImpact}</strong>
                <br />
                Affected tasks: Pre-production (+1d), Shooting (+1d), Post-production (+1d)
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={formData.autoAcceptEnabled}
                onChange={(e) => setFormData({ ...formData, autoAcceptEnabled: e.target.checked })}
                className="w-4 h-4"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Enable Auto-Accept</p>
                <p className="text-xs text-gray-600 mt-1">
                  Fair default: If client doesn't respond by deadline, change is auto-accepted
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="checkbox"
                checked={formData.fairCopyRequired}
                onChange={(e) => setFormData({ ...formData, fairCopyRequired: e.target.checked })}
                className="w-4 h-4"
              />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Require Fair Copy</p>
                <p className="text-xs text-gray-600 mt-1">
                  Generate clear, respectful message for client (recommended)
                </p>
              </div>
            </label>
          </div>

          {/* Generate Message */}
          {formData.fairCopyRequired && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-900">
                  Client Message
                </label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateMessage}
                  className="flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate Message
                </Button>
              </div>
              {generatedMessage && (
                <div className="p-3 bg-green-50 border border-green-200 rounded text-sm text-gray-900">
                  {generatedMessage}
                </div>
              )}
            </div>
          )}

          {/* Info Box */}
          <div className="p-3 bg-purple-50 border border-purple-200 rounded flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
            <div className="text-xs text-purple-900">
              <p className="font-medium mb-1">💡 Best Practices</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Be transparent about why the change is needed</li>
                <li>Give client reasonable time to decide (48h is fair)</li>
                <li>Auto-accept prevents project delays from slow responses</li>
                <li>Clear timeline impact helps client make informed decisions</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-between">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => handleSave(false)}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save Draft
            </Button>
            <Button
              onClick={() => handleSave(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Send className="w-4 h-4" />
              Save & Send to Client
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
