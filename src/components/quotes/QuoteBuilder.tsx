/**
 * Quote Builder - Admin/PM creates offer with variants, pricing, add-ons
 * Replaces PDF offers with shareable portal link
 */

import { useState } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Eye, 
  Plus, 
  Trash2, 
  Check, 
  AlertCircle,
  Calendar,
  MapPin,
  Users,
  Package,
  Gift,
  DollarSign,
  ExternalLink
} from 'lucide-react';
import { Quote, QuoteVariant, QuoteParticipant, QuoteAddOn } from '../../types/quote';
import { MOCK_QUOTES } from '../../data/mockQuotes';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';

interface QuoteBuilderProps {
  quoteId?: string; // Edit existing or create new
  onBack: () => void;
  onSave: (quote: Quote) => void;
}

export function QuoteBuilder({ quoteId, onBack, onSave }: QuoteBuilderProps) {
  // Load existing quote or create new
  const [quote, setQuote] = useState<Quote>(() => {
    if (quoteId) {
      return MOCK_QUOTES.find(q => q.id === quoteId) || MOCK_QUOTES[0];
    }
    return MOCK_QUOTES[0]; // Default to first mock
  });

  const [activeTab, setActiveTab] = useState<'participants' | 'variants' | 'addons' | 'logistics' | 'summary'>('participants');

  const handleSendQuote = () => {
    const updatedQuote = { ...quote, status: 'SENT' as const };
    onSave(updatedQuote);
    alert(`Quote sent! Link: ${quote.publicUrl}`);
  };

  const handlePreview = () => {
    window.open(`/offers/${quote.shareableToken}`, '_blank');
  };

  const getStatusBadge = () => {
    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
      DRAFT: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Draft' },
      SENT: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Sent' },
      VIEWED: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Viewed' },
      IN_DECISION: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'In Decision' },
      ACCEPTED: { bg: 'bg-green-100', text: 'text-green-800', label: 'Accepted' },
      PAID: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Paid' },
      CONVERTED: { bg: 'bg-teal-100', text: 'text-teal-800', label: 'Converted' },
      EXPIRED: { bg: 'bg-red-100', text: 'text-red-800', label: 'Expired' },
      DECLINED: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Declined' }
    };
    const config = statusConfig[quote.status] || statusConfig.DRAFT;
    return (
      <Badge className={`${config.bg} ${config.text} text-xs font-semibold`}>
        {config.label}
      </Badge>
    );
  };

  const validDaysLeft = Math.ceil((new Date(quote.validUntil).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={onBack}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-xl font-semibold text-gray-900">{quote.projectName}</h1>
                  {getStatusBadge()}
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Created by {quote.createdByPMName} • Valid for {validDaysLeft} more days
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handlePreview}
                className="flex items-center gap-2"
              >
                <Eye className="w-4 h-4" />
                Preview
              </Button>
              <Button
                onClick={handleSendQuote}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <Send className="w-4 h-4" />
                Send Quote
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-6 mt-4 border-b border-gray-200 -mb-px">
            {[
              { id: 'participants', label: 'Participants', icon: Users },
              { id: 'variants', label: 'Variants', icon: Package },
              { id: 'addons', label: 'Add-ons', icon: Plus },
              { id: 'logistics', label: 'Logistics', icon: MapPin },
              { id: 'summary', label: 'Summary', icon: DollarSign }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'participants' && <ParticipantsTab quote={quote} />}
        {activeTab === 'variants' && <VariantsTab quote={quote} />}
        {activeTab === 'addons' && <AddOnsTab quote={quote} />}
        {activeTab === 'logistics' && <LogisticsTab quote={quote} />}
        {activeTab === 'summary' && <SummaryTab quote={quote} />}
      </div>
    </div>
  );
}

// ============================================================================
// PARTICIPANTS TAB
// ============================================================================

function ParticipantsTab({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Participants</h2>
          <p className="text-sm text-gray-600">People who will be recorded (per-person pricing)</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Participant
        </Button>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Name</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Role</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Email</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Selected Variant</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-700 uppercase">Price</th>
              <th className="w-20"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {quote.participants.map(participant => {
              const variant = quote.variants.find(v => v.id === participant.selectedVariantId);
              return (
                <tr key={participant.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-gray-900">{participant.name}</p>
                    {participant.notes && (
                      <p className="text-xs text-gray-500 mt-1">{participant.notes}</p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">{participant.role || '-'}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-600">{participant.email || '-'}</p>
                  </td>
                  <td className="px-6 py-4">
                    {variant && (
                      <Badge className="bg-blue-100 text-blue-800">
                        {variant.label} - {variant.name.en}
                      </Badge>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <p className="text-sm font-semibold text-gray-900">
                      {variant?.pricePerPerson} {variant?.currency}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2.5 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// VARIANTS TAB
// ============================================================================

function VariantsTab({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Pricing Variants</h2>
        <p className="text-sm text-gray-600">Configure A/B/C variants with deliverables and pricing</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {quote.variants.map(variant => (
          <div
            key={variant.id}
            className={`bg-white rounded-lg border-2 p-6 ${
              variant.isRecommended ? 'border-blue-500 ring-2 ring-blue-100' : 'border-gray-200'
            }`}
          >
            {variant.isRecommended && (
              <Badge className="bg-blue-600 text-white mb-3">Recommended</Badge>
            )}
            <div className="flex items-center justify-between mb-4">
              <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <span className="text-xl font-bold text-gray-900">{variant.label}</span>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-1">{variant.name.en}</h3>
            <p className="text-sm text-gray-600 mb-4">{variant.description.en}</p>

            <div className="mb-4">
              <p className="text-3xl font-bold text-gray-900">
                {variant.pricePerPerson} <span className="text-lg text-gray-600">{variant.currency}</span>
              </p>
              <p className="text-xs text-gray-500">per person</p>
            </div>

            <div className="space-y-2 mb-4">
              <p className="text-xs font-semibold text-gray-700 uppercase">Features:</p>
              {variant.features.en.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-gray-700">{feature}</p>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-xs text-gray-600">
                <strong>Best for:</strong> {variant.bestFor.en}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// ADD-ONS TAB
// ============================================================================

function AddOnsTab({ quote }: { quote: Quote }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Optional Add-ons</h2>
          <p className="text-sm text-gray-600">Extra services client can add to their order</p>
        </div>
        <Button className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Custom Add-on
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {quote.addOns.map(addon => (
          <div
            key={addon.id}
            className={`bg-white rounded-lg border-2 p-5 transition-all ${
              addon.isSelected 
                ? 'border-green-500 bg-green-50' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  addon.isSelected ? 'bg-green-100' : 'bg-gray-100'
                }`}>
                  <Gift className={`w-5 h-5 ${addon.isSelected ? 'text-green-600' : 'text-gray-600'}`} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">{addon.name.en}</h3>
                  <p className="text-xs text-gray-600">{addon.type}</p>
                </div>
              </div>
              {addon.isSelected && (
                <Badge className="bg-green-600 text-white">Selected</Badge>
              )}
            </div>

            <p className="text-sm text-gray-700 mb-3">{addon.description.en}</p>

            {addon.scope && (
              <p className="text-xs text-gray-600 mb-3 italic">{addon.scope.en}</p>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <p className="text-lg font-bold text-gray-900">
                {addon.price} {addon.currency}
              </p>
              <button className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// LOGISTICS TAB
// ============================================================================

function LogisticsTab({ quote }: { quote: Quote }) {
  const { logistics } = quote;
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Logistics & Scheduling</h2>
        <p className="text-sm text-gray-600">Location, dates, and logistics costs</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Location */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">Location</h3>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-xs font-semibold text-gray-700 mb-1">Type:</p>
              <Badge className="bg-gray-100 text-gray-800">{logistics.locationType}</Badge>
            </div>

            {logistics.locationName && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1">Name:</p>
                <p className="text-sm text-gray-900">{logistics.locationName}</p>
              </div>
            )}

            {logistics.locationAddress && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1">Address:</p>
                <p className="text-sm text-gray-600">{logistics.locationAddress}</p>
              </div>
            )}

            {logistics.studioName && (
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-1">Studio:</p>
                <p className="text-sm text-gray-900">{logistics.studioName}</p>
                <p className="text-xs text-gray-600">
                  {logistics.studioPriceRange?.min} - {logistics.studioPriceRange?.max} PLN
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Scheduling */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-600" />
            </div>
            <h3 className="text-base font-semibold text-gray-900">Scheduling</h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <p className="text-sm text-gray-700">Same day recording?</p>
              <Badge className={logistics.sameDay ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}>
                {logistics.sameDay ? 'Yes' : 'No (separate days)'}
              </Badge>
            </div>

            {!logistics.sameDay && logistics.separateDayFeePerPerson && (
              <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                <p className="text-sm text-orange-900">
                  <strong>Separate day fee:</strong> {logistics.separateDayFeePerPerson} PLN per person
                </p>
              </div>
            )}

            {logistics.travelRequired && (
              <div className="flex items-center justify-between py-2">
                <p className="text-sm text-gray-700">Travel fee:</p>
                <p className="text-sm font-semibold text-gray-900">{logistics.travelFee} PLN</p>
              </div>
            )}

            <div className="pt-3 border-t border-gray-200">
              <p className="text-xs font-semibold text-gray-700 mb-1">Total Logistics Cost:</p>
              <p className="text-2xl font-bold text-gray-900">
                {logistics.totalLogisticsCost} PLN
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUMMARY TAB
// ============================================================================

function SummaryTab({ quote }: { quote: Quote }) {
  const { pricingSummary } = quote;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Pricing Summary</h2>
        <p className="text-sm text-gray-600">Complete breakdown of costs</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Line Items */}
        <div className="col-span-2 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Line Items</h3>
          <div className="space-y-3">
            {pricingSummary.lineItems.map(item => (
              <div key={item.id} className="flex items-start justify-between py-2 border-b border-gray-100 last:border-0">
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.label.en}</p>
                  {item.description && (
                    <p className="text-xs text-gray-600">{item.description.en}</p>
                  )}
                  {item.quantity && item.quantity > 1 && (
                    <p className="text-xs text-gray-500">
                      {item.quantity} × {item.unitPrice} {pricingSummary.currency}
                    </p>
                  )}
                </div>
                <p className={`text-sm font-semibold ${
                  item.isDiscount ? 'text-green-600' : 'text-gray-900'
                }`}>
                  {item.isDiscount && '- '}{Math.abs(item.totalPrice)} {pricingSummary.currency}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Totals */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-900 mb-4">Totals</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2">
              <p className="text-sm text-gray-700">Base (variants)</p>
              <p className="text-sm font-medium text-gray-900">
                {pricingSummary.baseSubtotal} {pricingSummary.currency}
              </p>
            </div>

            <div className="flex items-center justify-between py-2">
              <p className="text-sm text-gray-700">Add-ons</p>
              <p className="text-sm font-medium text-gray-900">
                {pricingSummary.addOnsSubtotal} {pricingSummary.currency}
              </p>
            </div>

            <div className="flex items-center justify-between py-2">
              <p className="text-sm text-gray-700">Logistics</p>
              <p className="text-sm font-medium text-gray-900">
                {pricingSummary.logisticsSubtotal} {pricingSummary.currency}
              </p>
            </div>

            {pricingSummary.creditsDiscount > 0 && (
              <div className="flex items-center justify-between py-2">
                <p className="text-sm text-gray-700">Credits</p>
                <p className="text-sm font-medium text-green-600">
                  - {pricingSummary.creditsDiscount} {pricingSummary.currency}
                </p>
              </div>
            )}

            <div className="pt-3 border-t border-gray-200">
              <div className="flex items-center justify-between py-2">
                <p className="text-sm font-semibold text-gray-900">Subtotal</p>
                <p className="text-sm font-semibold text-gray-900">
                  {pricingSummary.subtotal} {pricingSummary.currency}
                </p>
              </div>

              {pricingSummary.vatAmount && (
                <div className="flex items-center justify-between py-2">
                  <p className="text-sm text-gray-700">VAT ({pricingSummary.vatRate}%)</p>
                  <p className="text-sm font-medium text-gray-900">
                    {pricingSummary.vatAmount} {pricingSummary.currency}
                  </p>
                </div>
              )}
            </div>

            <div className="pt-3 border-t-2 border-gray-900">
              <div className="flex items-center justify-between">
                <p className="text-base font-bold text-gray-900">TOTAL</p>
                <p className="text-2xl font-bold text-gray-900">
                  {pricingSummary.total} {pricingSummary.currency}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Credits Applied */}
      {quote.creditsApplied && quote.creditsApplied.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <Gift className="w-5 h-5 text-green-600" />
            <h3 className="text-base font-semibold text-green-900">Credits Applied</h3>
          </div>
          {quote.creditsApplied.map(credit => (
            <div key={credit.id} className="mb-2">
              <p className="text-sm font-medium text-green-900">{credit.name.en}</p>
              <p className="text-xs text-green-700">{credit.description.en}</p>
              {credit.reason && (
                <p className="text-xs text-green-600 italic">Reason: {credit.reason}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Share Link */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-3">
          <ExternalLink className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-semibold text-blue-900">Shareable Link</h3>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={quote.publicUrl}
            readOnly
            className="flex-1 px-4 py-2 bg-white border border-blue-300 rounded-lg text-sm text-gray-900"
          />
          <Button
            onClick={() => {
              navigator.clipboard.writeText(quote.publicUrl || '');
              alert('Link copied!');
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            Copy
          </Button>
        </div>
      </div>
    </div>
  );
}
