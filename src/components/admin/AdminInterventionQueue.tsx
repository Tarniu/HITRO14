/**
 * ADMIN INTERVENTION QUEUE
 * 
 * List of projects requiring manual PM assignment (3x reject / no candidates)
 */

import { useState } from 'react';
import { AlertCircle, Clock, DollarSign, User, Phone, Mail, Calendar } from 'lucide-react';
import { Order } from '../../types/core';
import { mockTalents } from '../../data/mockTalents';

type AdminInterventionQueueProps = {
  orders: Order[];
  language: 'pl' | 'en';
};

export function AdminInterventionQueue({ orders, language }: AdminInterventionQueueProps) {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="text-lg font-medium text-gray-900 mb-2">
          {language === 'pl' ? 'Brak projektów wymagających interwencji' : 'No projects require intervention'}
        </div>
        <div className="text-sm text-gray-500">
          {language === 'pl' 
            ? 'Wszystkie projekty zostały automatycznie przypisane do opiekunów produkcji'
            : 'All projects were automatically assigned to production managers'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Alert Banner */}
      <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
        <div>
          <div className="font-medium text-orange-900">
            {language === 'pl' 
              ? `${orders.length} ${orders.length === 1 ? 'projekt wymaga' : 'projekty wymagają'} ręcznego przypisania PM`
              : `${orders.length} project${orders.length === 1 ? '' : 's'} require${orders.length === 1 ? 's' : ''} manual PM assignment`}
          </div>
          <div className="text-sm text-orange-700 mt-1">
            {language === 'pl'
              ? 'Te projekty zostały odrzucone 3x lub brak dostępnych opiekunów. Przypisz ręcznie lub skontaktuj się z PM telefonicznie.'
              : 'These projects were rejected 3x or no PMs available. Manually assign or contact PMs by phone.'}
          </div>
        </div>
      </div>

      {/* Queue List */}
      <div className="space-y-3">
        {orders.map((order, index) => (
          <InterventionCard
            key={order.id}
            order={order}
            position={index + 1}
            language={language}
            onSelect={() => setSelectedOrder(order)}
          />
        ))}
      </div>

      {/* Manual Assignment Modal */}
      {selectedOrder && (
        <ManualAssignmentModal
          order={selectedOrder}
          language={language}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}

function InterventionCard({
  order,
  position,
  language,
  onSelect
}: {
  order: Order;
  position: number;
  language: 'pl' | 'en';
  onSelect: () => void;
}) {
  // Calculate urgency (how long waiting)
  const createdAt = new Date(order.createdAt || Date.now());
  const now = new Date();
  const hoursWaiting = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60));

  // Get rejection history
  const rejections = order.pmAssignmentHistory?.filter(e => e.decision === 'REJECTED') || [];
  const rejectionCount = rejections.length;

  return (
    <div className="bg-white rounded-lg border-2 border-orange-200 p-6 hover:border-orange-300 transition-colors">
      <div className="flex items-start gap-4">
        {/* Position Badge */}
        <div className="flex-shrink-0">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold ${
            hoursWaiting > 24 ? 'bg-red-100 text-red-700' :
            hoursWaiting > 12 ? 'bg-orange-100 text-orange-700' :
            'bg-yellow-100 text-yellow-700'
          }`}>
            {position}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-start justify-between mb-3">
            <div>
              <h4 className="text-lg font-semibold text-gray-900">
                {order.packageName}
              </h4>
              <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                <span className="font-mono">{order.orderNumber}</span>
                <span>•</span>
                <span>{order.clientName}</span>
              </div>
            </div>

            {/* Urgency Badge */}
            <div className={`px-3 py-1 rounded-full text-xs font-semibold ${
              hoursWaiting > 24 ? 'bg-red-100 text-red-700' :
              hoursWaiting > 12 ? 'bg-orange-100 text-orange-700' :
              'bg-yellow-100 text-yellow-700'
            }`}>
              {language === 'pl' ? `Czeka ${hoursWaiting}h` : `Waiting ${hoursWaiting}h`}
            </div>
          </div>

          {/* Info Grid */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center gap-2 text-sm">
              <DollarSign className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">
                {new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
                  style: 'currency',
                  currency: order.currency || 'PLN'
                }).format(order.totalPrice || 0)}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-600">
                {order.shootDate ? new Date(order.shootDate).toLocaleDateString(language === 'pl' ? 'pl-PL' : 'en-US') : 'TBD'}
              </span>
            </div>
          </div>

          {/* Rejection History */}
          {rejectionCount > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <div className="text-sm font-medium text-red-900 mb-2">
                {language === 'pl' 
                  ? `${rejectionCount}x odrzucone przez:`
                  : `${rejectionCount}x rejected by:`}
              </div>
              <div className="space-y-1">
                {rejections.map((rejection, idx) => (
                  <div key={idx} className="text-xs text-red-700 flex items-start gap-2">
                    <span className="font-medium">{rejection.talentName}</span>
                    <span className="text-red-500">—</span>
                    <span className="flex-1">
                      {rejection.declineReasonText || getDeclineReasonLabel(rejection.declineReason || 'OTHER', language)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={onSelect}
              className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800 transition-colors"
            >
              {language === 'pl' ? 'Przypisz ręcznie' : 'Assign Manually'}
            </button>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">
              {language === 'pl' ? 'Zobacz projekt' : 'View Project'}
            </button>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Phone className="w-4 h-4" />
              {language === 'pl' ? 'Zadzwoń do klienta' : 'Call Client'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ManualAssignmentModal({
  order,
  language,
  onClose
}: {
  order: Order;
  language: 'pl' | 'en';
  onClose: () => void;
}) {
  // Get available PMs
  const availablePMs = mockTalents.filter(t => 
    t.roles?.includes('PRODUCTION_MANAGER') &&
    t.certifications?.includes('production_management')
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 sticky top-0 bg-white">
          <h3 className="text-lg font-semibold text-gray-900">
            {language === 'pl' ? 'Ręczne przypisanie PM' : 'Manual PM Assignment'}
          </h3>
          <p className="text-sm text-gray-500 mt-1">{order.packageName} • {order.orderNumber}</p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600">
            {language === 'pl'
              ? 'Wybierz opiekuna produkcji z listy lub skontaktuj się telefonicznie:'
              : 'Select a production manager from the list or contact by phone:'}
          </p>

          {availablePMs.map(pm => (
            <div key={pm.userId} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {pm.avatar && (
                    <img src={pm.avatar} alt={pm.name} className="w-12 h-12 rounded-full object-cover" />
                  )}
                  <div>
                    <div className="font-medium text-gray-900">{pm.name}</div>
                    <div className="text-sm text-gray-500">{pm.specialties?.join(', ')}</div>
                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                      {pm.phone && (
                        <div className="flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {pm.phone}
                        </div>
                      )}
                      {pm.email && (
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {pm.email}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <button className="px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-gray-800">
                  {language === 'pl' ? 'Przypisz' : 'Assign'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
          >
            {language === 'pl' ? 'Anuluj' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}

function getDeclineReasonLabel(reason: string, language: 'pl' | 'en'): string {
  const labels: Record<string, { pl: string; en: string }> = {
    'TIME_UNAVAILABLE': { pl: 'Brak dostępności', en: 'Time unavailable' },
    'PROJECT_CONFLICT': { pl: 'Konflikt projektów', en: 'Project conflict' },
    'DEADLINE_TOO_SHORT': { pl: 'Za krótki deadline', en: 'Deadline too short' },
    'BUDGET_TOO_LOW': { pl: 'Niski budżet', en: 'Budget too low' },
    'SCOPE_UNCLEAR': { pl: 'Niejasny scope', en: 'Unclear scope' },
    'OTHER': { pl: 'Inny', en: 'Other' }
  };
  return labels[reason]?.[language] || reason;
}
