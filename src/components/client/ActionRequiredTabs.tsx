import { useState } from 'react';
import { AlertCircle, CreditCard, MessageCircle, FileText, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { Order, User } from '../../App';
import { BriefConsultationCard } from './BriefConsultationCard';

type ActionRequiredTabsProps = {
  unpaidOrders: Order[];
  incompleteOrders: Order[];
  user: User;
  currencySymbol: string;
  onPayOrder: (order: Order) => void;
  onContactAdmin: (order: Order) => void;
  onEditBrief: (order: Order) => void;
  onScheduleConsultation: (order: Order) => void;
  onJoinMeeting: (order: Order) => void;
};

type TabType = 'payment' | 'brief' | 'all';

export function ActionRequiredTabs({
  unpaidOrders,
  incompleteOrders,
  user,
  currencySymbol,
  onPayOrder,
  onContactAdmin,
  onEditBrief,
  onScheduleConsultation,
  onJoinMeeting,
}: ActionRequiredTabsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [isExpanded, setIsExpanded] = useState(true);

  const totalActions = unpaidOrders.length + incompleteOrders.length;

  // Don't render if no actions needed
  if (totalActions === 0) return null;

  // Auto-select tab if only one type of action exists
  const effectiveTab = 
    unpaidOrders.length > 0 && incompleteOrders.length === 0 ? 'payment' :
    unpaidOrders.length === 0 && incompleteOrders.length > 0 ? 'brief' :
    activeTab;

  const showPaymentOrders = effectiveTab === 'all' || effectiveTab === 'payment';
  const showBriefOrders = effectiveTab === 'all' || effectiveTab === 'brief';

  return (
    <div className="mb-8">
      {isExpanded ? (
        <>
          {/* Tabs Header */}
          <div className="bg-white border-2 border-red-200 rounded-t-xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-red-100">
              <div className="flex items-center flex-1">
                {/* All Tab */}
                <button
                  onClick={() => setActiveTab('all')}
                  className={`flex-1 px-6 py-4 text-left transition-colors ${
                    effectiveTab === 'all'
                      ? 'bg-red-50 border-b-2 border-red-600 text-red-900'
                      : 'bg-white hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      effectiveTab === 'all' ? 'bg-red-100' : 'bg-gray-100'
                    }`}>
                      <AlertCircle className={`w-5 h-5 ${
                        effectiveTab === 'all' ? 'text-red-600' : 'text-gray-400'
                      }`} />
                    </div>
                    <div>
                      <p className={`font-medium ${effectiveTab === 'all' ? 'text-red-900' : 'text-gray-900'}`}>
                        Wszystkie akcje
                      </p>
                      <p className="text-xs text-gray-600">
                        Wymaga uwagi: {totalActions}
                      </p>
                    </div>
                  </div>
                </button>

                {/* Payment Tab */}
                {unpaidOrders.length > 0 && (
                  <button
                    onClick={() => setActiveTab('payment')}
                    className={`flex-1 px-6 py-4 text-left transition-colors border-l border-red-100 ${
                      effectiveTab === 'payment'
                        ? 'bg-orange-50 border-b-2 border-orange-600 text-orange-900'
                        : 'bg-white hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        effectiveTab === 'payment' ? 'bg-orange-100' : 'bg-gray-100'
                      }`}>
                        <CreditCard className={`w-5 h-5 ${
                          effectiveTab === 'payment' ? 'text-orange-600' : 'text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <p className={`font-medium ${effectiveTab === 'payment' ? 'text-orange-900' : 'text-gray-900'}`}>
                          Wymaga opłaty
                        </p>
                        <p className="text-xs text-gray-600">
                          Projektów: {unpaidOrders.length}
                        </p>
                      </div>
                    </div>
                  </button>
                )}

                {/* Brief Tab */}
                {incompleteOrders.length > 0 && (
                  <button
                    onClick={() => setActiveTab('brief')}
                    className={`flex-1 px-6 py-4 text-left transition-colors border-l border-red-100 ${
                      effectiveTab === 'brief'
                        ? 'bg-red-50 border-b-2 border-red-600 text-red-900'
                        : 'bg-white hover:bg-gray-50 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        effectiveTab === 'brief' ? 'bg-red-100' : 'bg-gray-100'
                      }`}>
                        <FileText className={`w-5 h-5 ${
                          effectiveTab === 'brief' ? 'text-red-600' : 'text-gray-400'
                        }`} />
                      </div>
                      <div>
                        <p className={`font-medium ${effectiveTab === 'brief' ? 'text-red-900' : 'text-gray-900'}`}>
                          Wymaga uzupełnienia
                        </p>
                        <p className="text-xs text-gray-600">
                          Briefów: {incompleteOrders.length}
                        </p>
                      </div>
                    </div>
                  </button>
                )}
              </div>
              
              {/* Collapse Button */}
              <button
                onClick={() => setIsExpanded(false)}
                className="px-4 py-4 text-gray-500 hover:text-gray-700 hover:bg-gray-50 transition-colors border-l border-red-100"
                title="Zwiń"
              >
                <ChevronUp className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-t-0 border-red-200 rounded-b-xl p-6">
            {/* Payment Orders */}
            {showPaymentOrders && unpaidOrders.length > 0 && (
              <div className="space-y-4 mb-6">
                {effectiveTab !== 'all' && (
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <p className="text-sm text-orange-900 font-medium">
                      {unpaidOrders.length} {unpaidOrders.length === 1 ? 'projekt wymaga' : 'projektów wymaga'} opłaty
                    </p>
                  </div>
                )}
                {unpaidOrders.map((order) => (
                  <div key={order.id} className="bg-white border border-orange-200 rounded-lg p-5">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <CreditCard className="w-5 h-5 text-orange-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-gray-900 font-medium mb-1">Wymagana opłata projektu</h4>
                        <p className="text-sm text-gray-600 mb-3">
                          Zamówienie <span className="font-mono font-semibold">#{order.id}</span> - {order.packageName}
                        </p>

                        <div className="bg-gray-50 rounded-lg p-3 mb-4">
                          <div className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <p className="text-gray-600 mb-1">Numer zamówienia</p>
                              <p className="font-mono font-bold text-gray-900">#{order.id}</p>
                            </div>
                            <div>
                              <p className="text-gray-600 mb-1">Data utworzenia</p>
                              <p className="text-gray-900">
                                {new Date(order.createdAt).toLocaleDateString('pl-PL')}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-600 mb-1">Status płatności</p>
                              <span className="inline-block px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                                Nieopłacone
                              </span>
                            </div>
                            <div className="text-right">
                              <p className="text-gray-600 mb-1">Kwota</p>
                              <p className="text-lg font-bold text-gray-900">
                                {currencySymbol}{order.totalPrice.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => onPayOrder(order)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium text-sm"
                          >
                            <CreditCard className="w-4 h-4" />
                            Przejdź do płatności
                          </button>
                          <button
                            onClick={() => onContactAdmin(order)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
                          >
                            <MessageCircle className="w-4 h-4" />
                            Zapytaj o płatność
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Brief Orders */}
            {showBriefOrders && incompleteOrders.length > 0 && (
              <div className="space-y-4">
                {effectiveTab !== 'all' && (
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-4 h-4 text-red-600" />
                    <p className="text-sm text-red-900 font-medium">
                      {incompleteOrders.length} {incompleteOrders.length === 1 ? 'brief wymaga' : 'briefów wymaga'} uzupełnienia
                    </p>
                  </div>
                )}
                {incompleteOrders.map((order) => (
                  <BriefConsultationCard
                    key={order.id}
                    order={order}
                    onEditBrief={() => onEditBrief(order)}
                    onScheduleConsultation={() => onScheduleConsultation(order)}
                    onJoinMeeting={() => onJoinMeeting(order)}
                  />
                ))}
              </div>
            )}

            {/* Separator between sections when showing all */}
            {effectiveTab === 'all' && unpaidOrders.length > 0 && incompleteOrders.length > 0 && showPaymentOrders && (
              <div className="my-6 border-t border-red-200" />
            )}
          </div>
        </>
      ) : (
        /* Collapsed View */
        <div 
          className="bg-white border-2 border-red-200 rounded-xl p-4 cursor-pointer hover:bg-red-50 transition-colors"
          onClick={() => setIsExpanded(true)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 flex-1">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <p className="font-medium text-red-900">Akcje wymagające uwagi</p>
                  <div className="flex items-center gap-2">
                    {unpaidOrders.length > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-orange-100 rounded-full">
                        <CreditCard className="w-3.5 h-3.5 text-orange-600" />
                        <span className="text-xs font-medium text-orange-900">{unpaidOrders.length}</span>
                      </div>
                    )}
                    {incompleteOrders.length > 0 && (
                      <div className="flex items-center gap-1.5 px-3 py-1 bg-red-100 rounded-full">
                        <FileText className="w-3.5 h-3.5 text-red-600" />
                        <span className="text-xs font-medium text-red-900">{incompleteOrders.length}</span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {totalActions} {totalActions === 1 ? 'element wymaga' : 'elementów wymaga'} Twojej uwagi - kliknij aby rozwinąć
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsExpanded(true);
                }}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                title="Rozwiń"
              >
                <ChevronDown className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}