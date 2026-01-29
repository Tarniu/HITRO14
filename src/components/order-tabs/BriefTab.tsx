import { Order } from '../../types/core';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Film, Target, Users, Palette, AlertCircle, CheckCircle, Sparkles, Edit, Plus, Calendar as CalendarIcon, Clock, Download, XCircle, Copy, FileDown } from 'lucide-react';
import { useState, useMemo } from 'react';
import { EditBriefModal } from '../modals/EditBriefModal';
import { BriefConsultationWizard } from '../modals/BriefConsultationWizard';
import { BriefVerificationPanel } from '../brief/BriefVerificationPanel';
import { generateConsultationICS, cancelConsultation } from '../../services/unifiedProjectService';
import { copyBriefToClipboard, generateBriefPDF } from '../../utils/briefExport';
import { useOrders } from '../../contexts/OrderContext';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { useUser } from '../../contexts/UserContext';
import { toast } from 'sonner';

type BriefTabProps = {
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
  autoOpenConsultationWizard?: boolean; // NEW: Auto-open consultation wizard
  onSwitchTab?: (tabId: string) => void; // NEW: Callback to switch tabs
};

export function BriefTab({ order, viewMode, autoOpenConsultationWizard, onSwitchTab }: BriefTabProps) {
  const { orders, updateOrder } = useOrders();
  const { addActivity, addMessage } = useOrderCommunication();
  const { currentUser } = useUser();
  const [showConsultationUpsell, setShowConsultationUpsell] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConsultationWizard, setShowConsultationWizard] = useState(autoOpenConsultationWizard || false);

  // DEBUG: Log autoOpenConsultationWizard value
  console.log('🔍 BriefTab autoOpenConsultationWizard:', autoOpenConsultationWizard);
  console.log('🔍 BriefTab showConsultationWizard initial state:', autoOpenConsultationWizard || false);

  // Get live order from context
  const liveOrder = useMemo(() => {
    const liveOrderData = orders.find(o => o.id === order.id) || order;

    // PATCH: If PM is assigned but email/phone is missing, get it from talent profile
    if (
      liveOrderData.productionManagerId && 
      liveOrderData.productionManagerType === 'TALENT' &&
      (!liveOrderData.productionManagerEmail || !liveOrderData.productionManagerPhone)
    ) {
      // Import mockTalents to get contact info
      import('../../data/mockTalents').then(({ mockTalents }) => {
        const talent = mockTalents.find(t => t.userId === liveOrderData.productionManagerId);
        if (talent && (talent.email || talent.phone)) {
          console.log(`📞 Patching PM contact info for ${liveOrderData.orderNumber}:`, {
            email: talent.email,
            phone: talent.phone
          });
          // Update order with contact info
          updateOrder(liveOrderData.id, {
            productionManagerEmail: talent.email,
            productionManagerPhone: talent.phone,
          });
        }
      });
    }

    return liveOrderData;
  }, [order, orders, updateOrder]);

  const brief = liveOrder.brief;
  const completeness = brief?.completenessScore || 0;
  const isIncomplete = completeness < 60;
  const isMinimal = completeness >= 60 && completeness < 80;
  const isGood = completeness >= 80 && completeness < 100;
  const isPerfect = completeness === 100;

  // Check if project has started
  const hasProjectStarted = liveOrder.status === 'in_progress' || 
                            liveOrder.status === 'completed' || 
                            liveOrder.status === 'delivered';

  // Show consultation upsell if brief is incomplete and client hasn't requested it yet
  const shouldShowUpsell = viewMode === 'client' && 
                           completeness < 70 && 
                           !liveOrder.consultation;

  // Consultation is scheduled
  const hasScheduledConsultation = liveOrder.consultation && 
                                   (liveOrder.consultation.status === 'SCHEDULED' || liveOrder.consultation.status === 'TO_SCHEDULE');

  // Handle download ICS calendar file
  const handleDownloadICS = () => {
    const icsContent = generateConsultationICS(liveOrder);
    if (!icsContent) {
      alert('Nie można wygenerować pliku kalendarza');
      return;
    }

    // Create blob and download
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `HITRO-Consultation-${liveOrder.orderNumber}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Handle cancel consultation
  const handleCancelConsultation = () => {
    if (!liveOrder.consultation || !liveOrder.consultation.scheduledStart) return;

    // Check if there's at least 2 hours until consultation
    const now = new Date();
    const scheduledStart = new Date(liveOrder.consultation.scheduledStart);
    const hoursUntilConsultation = (scheduledStart.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursUntilConsultation < 2) {
      toast.error('Nie można anulować konsultacji', {
        description: 'Do rozpoczęcia spotkania zostało mniej niż 2 godziny.'
      });
      return;
    }

    const confirmation = confirm(
      `Czy na pewno chcesz anulować konsultację zaplanowaną na ${scheduledStart.toLocaleDateString('pl-PL')} o ${scheduledStart.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}?\n\n` +
      `Jeśli konsultacja została opłacona, otrzymasz zwrot środków.`
    );
    if (!confirmation) return;

    // Update consultation status
    const updatedConsultation = {
      ...liveOrder.consultation,
      status: 'CANCELLED' as const,
      cancelledAt: new Date().toISOString(),
      cancellationReason: 'Anulowanie przez klienta'
    };

    // Process refund if paid
    if (liveOrder.consultation.paymentStatus === 'PAID') {
      updatedConsultation.paymentStatus = 'REFUNDED';
    }

    // Update order with cancelled consultation
    updateOrder(liveOrder.id, {
      consultation: updatedConsultation
    });

    // Add activity log
    addActivity(
      liveOrder.id,
      'CONSULTATION_CANCELLED',
      {
        scheduledDate: scheduledStart.toISOString(),
        reason: 'Anulowanie przez klienta',
        refunded: liveOrder.consultation.paymentStatus === 'PAID'
      },
      { userName: 'Klient', userType: 'CLIENT' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add chat message
    addMessage(
      liveOrder.id,
      `Konsultacja briefu zaplanowana na ${scheduledStart.toLocaleDateString('pl-PL')} została anulowana przez klienta.${
        liveOrder.consultation.paymentStatus === 'PAID' ? ' Środki zostaną zwrócone.' : ''
      }`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Konsultacja anulowana', {
      description: liveOrder.consultation.paymentStatus === 'PAID' 
        ? 'Otrzymasz zwrot środków w ciągu 5-7 dni roboczych.' 
        : 'Konsultacja została anulowana.'
    });
  };

  // Check if cancellation is allowed (at least 2 hours before consultation)
  const canCancelConsultation = () => {
    if (!liveOrder.consultation || !liveOrder.consultation.scheduledStart) return false;
    
    const now = new Date();
    const scheduledStart = new Date(liveOrder.consultation.scheduledStart);
    const hoursUntilConsultation = (scheduledStart.getTime() - now.getTime()) / (1000 * 60 * 60);
    
    return hoursUntilConsultation >= 2;
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-2xl font-bold">Brief & Production Docs</h3>
        <p className="text-gray-600">Project brief and key documents</p>
      </div>

      {/* Production Manager Status Card - NEW DYNAMIC SYSTEM */}
      {liveOrder.productionManagerAssignmentStatus === 'PENDING' && viewMode === 'client' && (
        <Card className="p-6 bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center animate-pulse">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-bold text-gray-900 mb-2">Przypisujemy opiekuna produkcji…</h4>
              <p className="text-gray-700">
                Za chwilę zostanie wyznaczona osoba, która będzie prowadziła Twój projekt od A do Z.
                To główna osoba kontaktowa, która dba o terminy, ekipę i jakość produkcji.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Production Manager Card - REMOVED: Now shown in compact header at top */}
      {false && liveOrder.productionManagerAssignmentStatus === 'ASSIGNED' && liveOrder.productionManagerId && (
        <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0">
              {liveOrder.productionManagerAvatar ? (
                <img 
                  src={liveOrder.productionManagerAvatar} 
                  alt={liveOrder.productionManagerName}
                  className="w-16 h-16 rounded-full border-2 border-green-300"
                />
              ) : (
                <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center">
                  <Users className="w-8 h-8 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="text-xl font-bold text-gray-900">Twój opiekun produkcji</h4>
                <Badge className="bg-green-600 text-white">
                  {liveOrder.productionManagerType === 'TALENT' ? 'Certyfikowany talent' : 'Admin HITRO'}
                </Badge>
              </div>
              <p className="text-lg font-semibold text-gray-800 mb-1">{liveOrder.productionManagerName}</p>
              <p className="text-sm text-gray-600 mb-1">{liveOrder.productionManagerRole || 'Kierownik produkcji'}</p>
              <p className="text-gray-700 mb-4">
                To główna osoba odpowiedzialna za prowadzenie Twojego projektu od A do Z. 
                {liveOrder.productionManagerType === 'TALENT' 
                  ? ' Certyfikowany przez HITRO talent z doświadczeniem w zarządzaniu produkcjami filmowymi.' 
                  : ' Doświadczony producent z zespołu HITRO.'}
              </p>
              
              {/* Contact Information - Detailed View */}
              {(liveOrder.productionManagerEmail || liveOrder.productionManagerPhone) && (
                <div className="p-3 bg-white/60 rounded-lg border border-green-200 mb-4">
                  <p className="text-xs font-semibold text-gray-600 mb-2">Dane kontaktowe</p>
                  <div className="space-y-2">
                    {liveOrder.productionManagerEmail && (
                      <a 
                        href={`mailto:${liveOrder.productionManagerEmail}`}
                        className="flex items-center gap-2 text-sm text-gray-800 hover:text-green-700 transition-colors group"
                      >
                        <svg className="w-4 h-4 text-gray-500 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        <span className="underline">{liveOrder.productionManagerEmail}</span>
                      </a>
                    )}
                    {liveOrder.productionManagerPhone && (
                      <a 
                        href={`tel:${liveOrder.productionManagerPhone}`}
                        className="flex items-center gap-2 text-sm text-gray-800 hover:text-green-700 transition-colors group"
                      >
                        <svg className="w-4 h-4 text-gray-500 group-hover:text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="underline">{liveOrder.productionManagerPhone}</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
              
              {viewMode === 'client' && (
                <button 
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center gap-2"
                  onClick={() => {
                    if (onSwitchTab) {
                      onSwitchTab('activity');
                      toast.success('Przełączono do czatu', {
                        description: 'Możesz teraz napisać do opiekuna produkcji.'
                      });
                    } else {
                      toast.info('Funkcja czatu', {
                        description: 'Za chwilę będziesz mógł napisać bezpośrednio do opiekuna produkcji.'
                      });
                    }
                  }}
                >
                  <Users className="w-4 h-4" />
                  Napisz do opiekuna w czacie projektu
                </button>
              )}
            </div>
          </div>
        </Card>
      )}

      {liveOrder.productionManagerAssignmentStatus === 'FAILED' && (
        <>
          {viewMode === 'client' ? (
            <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-gray-900 mb-2">Trwa przypisywanie opiekuna produkcji</h4>
                  <p className="text-gray-700">
                    Jeden z producentów HITRO wkrótce przejmie Twój projekt. Nie musisz nic robić – 
                    poinformujemy Cię w czacie, gdy tylko opiekun zostanie przypisany.
                  </p>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-6 bg-gradient-to-r from-red-50 to-rose-50 border-2 border-red-300">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 bg-red-600 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="text-xl font-bold text-gray-900 mb-2">
                    ⚠️ AUTO-PRZYPISANIE OPIEKUNA NIE POWIODŁO SIĘ
                  </h4>
                  <p className="text-gray-700 mb-4">
                    Nie udało się automatycznie przypisać opiekuna produkcji do projektu {liveOrder.orderNumber}.
                    Wybierz ręcznie osobę, która poprowadzi ten projekt.
                  </p>
                  <div className="flex gap-3">
                    <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all">
                      Przypisz opiekuna produkcji ręcznie
                    </button>
                    <button className="px-4 py-2 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all">
                      Uruchom auto-przypisanie ponownie
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </>
      )}

      {/* Completeness Score Card */}
      {brief && (
        <Card className={`p-4 border-2 ${
          isPerfect ? 'bg-green-50 border-green-200' :
          isGood ? 'bg-blue-50 border-blue-200' :
          isMinimal ? 'bg-orange-50 border-orange-200' :
          'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isPerfect && <CheckCircle className="w-6 h-6 text-green-600" />}
              {isGood && <CheckCircle className="w-6 h-6 text-blue-600" />}
              {isMinimal && <AlertCircle className="w-6 h-6 text-orange-600" />}
              {isIncomplete && <AlertCircle className="w-6 h-6 text-red-600" />}
              <div>
                <p className="font-bold text-gray-900">Kompletność briefu: {completeness}%</p>
                <p className="text-sm text-gray-600">
                  {isPerfect && 'Perfekcyjny brief! Mamy wszystkie potrzebne informacje.'}
                  {isGood && 'Dobry brief. Można dodać więcej detali dla idealnego dopasowania.'}
                  {isMinimal && 'Brief jest minimalny - rozważ uzupełnienie dla lepszych rezultatów.'}
                  {isIncomplete && 'Brief jest niepełny. Uzupełnij podstawowe informacje.'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              {/* Export buttons - for all roles */}
              <button
                className="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2"
                onClick={async () => {
                  const success = await copyBriefToClipboard(liveOrder);
                  if (success) {
                    toast.success('Brief skopiowany!', {
                      description: 'Brief został skopiowany do schowka. Możesz go wkleić w mailu, dokumencie lub czacie.'
                    });
                  } else {
                    toast.error('Błąd kopiowania', {
                      description: 'Nie udało się skopiować briefu do schowka.'
                    });
                  }
                }}
              >
                <Copy className="w-4 h-4" />
                Kopiuj
              </button>
              <button
                className="px-3 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all flex items-center gap-2"
                onClick={() => {
                  generateBriefPDF(liveOrder);
                  toast.success('Generowanie PDF...', {
                    description: 'Brief zostanie otwarty w nowym oknie do pobrania.'
                  });
                }}
              >
                <FileDown className="w-4 h-4" />
                PDF
              </button>
              {viewMode === 'client' && !hasProjectStarted && (
                <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center gap-2" onClick={() => setShowEditModal(true)}>
                  <Edit className="w-4 h-4" />
                  Edytuj brief
                </button>
              )}
              {viewMode === 'client' && hasProjectStarted && (
                <button className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-all flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  Zgłoś zmianę
                </button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Brief Verification Panel - FOR PRODUCTION MANAGER / ADMIN */}
      {(viewMode === 'admin' || (currentUser && liveOrder.productionManagerId === currentUser.id)) && (
        <BriefVerificationPanel
          order={liveOrder}
          viewMode={viewMode as any}
          onMarkAsVerified={() => {
            // Mark brief as verified
            updateOrder(liveOrder.id, {
              brief: {
                ...liveOrder.brief,
                verified: true,
                verifiedAt: new Date().toISOString(),
                verifiedBy: currentUser?.id
              }
            });

            // Add activity log
            addActivity(
              liveOrder.id,
              'BRIEF_VERIFIED',
              {
                verifiedBy: currentUser?.name || 'Production Manager',
                completeness: completeness
              },
              { userName: currentUser?.name || 'Production Manager', userType: viewMode === 'admin' ? 'ADMIN' : 'TALENT' },
              ['CLIENT', 'ADMIN', 'TALENT']
            );

            // Add chat message
            addMessage(
              liveOrder.id,
              `✅ ${currentUser?.name || 'Opiekun produkcji'} zweryfikował(a) brief projektu. Możemy przejść do kolejnych kroków!`,
              'SYSTEM',
              'system',
              'System',
              'SYSTEM_INFO'
            );

            toast.success('Brief zweryfikowany!', {
              description: 'Brief został oznaczony jako zweryfikowany. Możesz przejść do kolejnych kroków w Action Center.'
            });
          }}
          onSendMessageToClient={(message, templateId) => {
            // Send message to client
            addMessage(
              liveOrder.id,
              message,
              'BRIEF_QUESTION',
              currentUser?.id || 'pm',
              currentUser?.name || 'Production Manager',
              'BRIEF_DISCUSSION',
              ['CLIENT', 'ADMIN', 'TALENT']
            );

            // Add activity log
            addActivity(
              liveOrder.id,
              'BRIEF_QUESTION_SENT',
              {
                sentBy: currentUser?.name || 'Production Manager',
                templateId: templateId
              },
              { userName: currentUser?.name || 'Production Manager', userType: viewMode === 'admin' ? 'ADMIN' : 'TALENT' },
              ['CLIENT', 'ADMIN']
            );

            toast.success('Wiadomość wysłana!', {
              description: 'Klient otrzyma powiadomienie o pytaniu dotyczącym briefu.'
            });
          }}
          onOpenBriefEdit={() => {
            setShowEditModal(true);
          }}
          language={currentUser?.language || 'pl'}
        />
      )}

      {/* Consultation Upsell Card */}
      {shouldShowUpsell && (
        <Card className="p-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-bold text-gray-900 mb-2">Twój brief jest niepełny</h4>
              <p className="text-gray-700 mb-4">
                Możemy pomóc Ci go doprecyzować. Umów <strong>płatną konsultację briefu</strong> – 
                30-120 minut rozmowy z producentem, podczas której wspólnie opiszemy dokładnie 
                Twoje potrzeby, cele i styl filmu. To pozwoli uniknąć nieporozumień i przyspieszy realizację.
              </p>
              <div className="flex gap-3">
                <button className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all font-medium" onClick={() => setShowConsultationWizard(true)}>
                  Chcę dopracować brief z producentem
                </button>
                <button className="px-6 py-2 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all">
                  Uzupełnię samodzielnie później
                </button>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Consultation Scheduled Card */}
      {hasScheduledConsultation && liveOrder.consultation && (
        <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 bg-green-600 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-xl font-bold text-gray-900 mb-2">Konsultacja briefu zaplanowana</h4>
              <p className="text-gray-700 mb-4">
                Masz umówioną konsultację briefu z producentem. Przed spotkaniem otrzymasz link do spotkania online.
              </p>
              
              {/* Payment status banner */}
              {liveOrder.consultation.paymentStatus === 'PAID' && (
                <div className="mb-4 p-3 bg-white/70 rounded-lg border border-green-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <p className="text-sm font-semibold text-green-900">
                      Konsultacja opłacona – możesz zmieniać termin bez dodatkowych kosztów
                    </p>
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2 mb-1">
                    <CalendarIcon className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Data</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">
                    {liveOrder.consultation.scheduledStart
                      ? new Date(liveOrder.consultation.scheduledStart).toLocaleDateString('pl-PL', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })
                      : 'Do ustalenia'}
                  </p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Godzina</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">
                    {liveOrder.consultation.scheduledStart
                      ? new Date(liveOrder.consultation.scheduledStart).toLocaleTimeString('pl-PL', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '--:--'}
                  </p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Długość</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{liveOrder.consultation.duration} min</p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-green-200">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Prowadzący</span>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{liveOrder.consultation.leaderName}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Badge className="bg-green-600 text-white">
                  {liveOrder.consultation.paymentStatus === 'PAID' ? 'Opłacona' : 'Oczekuje płatności'}
                </Badge>
                <Badge variant="outline" className="bg-white">
                  {liveOrder.consultation.status === 'SCHEDULED' ? 'Zaplanowana' : 'Do ustalenia terminu'}
                </Badge>
              </div>

              {viewMode === 'client' && liveOrder.consultation.status !== 'TO_SCHEDULE' && (() => {
                const canCancel = canCancelConsultation();
                const canReschedule = canCancelConsultation(); // Same logic for rescheduling
                const now = new Date();
                const scheduledStart = liveOrder.consultation.scheduledStart ? new Date(liveOrder.consultation.scheduledStart) : null;
                const hoursUntil = scheduledStart ? (scheduledStart.getTime() - now.getTime()) / (1000 * 60 * 60) : 0;
                
                return (
                  <div className="flex gap-3">
                    <button 
                      className="px-4 py-2 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:border-gray-400 transition-all text-sm" 
                      onClick={handleDownloadICS}
                    >
                      Dodaj do kalendarza
                    </button>
                    <div className="relative group">
                      <button 
                        className={`px-4 py-2 border-2 rounded-lg transition-all text-sm flex items-center gap-2 ${
                          canReschedule 
                            ? 'bg-white text-gray-700 border-gray-300 hover:border-gray-400 cursor-pointer' 
                            : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                        }`}
                        onClick={canReschedule ? () => {
                          setShowConsultationWizard(true);
                          
                          // Show different message based on payment status
                          if (liveOrder.consultation?.paymentStatus === 'PAID') {
                            toast.info('Zmiana terminu opłaconej konsultacji', {
                              description: 'Konsultacja jest już opłacona – możesz wybrać tylko nowy termin.'
                            });
                          } else {
                            toast.info('Zmiana konsultacji', {
                              description: 'Możesz wybrać nowy wariant i termin konsultacji briefu.'
                            });
                          }
                        } : undefined}
                        disabled={!canReschedule}
                      >
                        <CalendarIcon className="w-4 h-4" />
                        Zmień czas konsultacji
                      </button>
                      {!canReschedule && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-gray-900 text-white text-xs rounded-lg p-3 z-10">
                          <div className="text-center">
                            Nie można zmienić czasu konsultacji - do rozpoczęcia zostało {hoursUntil > 0 ? `${hoursUntil.toFixed(1)} godz.` : 'mniej niż godzina'}
                            <br />
                            <span className="text-gray-300">Zmiana terminu możliwa do 2h przed spotkaniem</span>
                          </div>
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                    <div className="relative group">
                      <button 
                        className={`px-4 py-2 border-2 rounded-lg transition-all text-sm flex items-center gap-2 ${
                          canCancel 
                            ? 'bg-white text-red-700 border-red-300 hover:border-red-400 hover:bg-red-50' 
                            : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                        }`}
                        onClick={canCancel ? handleCancelConsultation : undefined}
                        disabled={!canCancel}
                      >
                        <XCircle className="w-4 h-4" />
                        Anuluj konsultację
                      </button>
                      {!canCancel && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block w-64 bg-gray-900 text-white text-xs rounded-lg p-3 z-10">
                          <div className="text-center">
                            Nie można anulować konsultacji - do rozpoczęcia zostało {hoursUntil > 0 ? `${hoursUntil.toFixed(1)} godz.` : 'mniej niż godzina'}
                            <br />
                            <span className="text-gray-300">Anulowanie możliwe do 2h przed spotkaniem</span>
                          </div>
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </Card>
      )}

      {/* Main Brief Card */}
      <Card className="p-6 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200">
        <h4 className="text-xl font-bold mb-4">Project Brief</h4>
        
        <div className="space-y-6">
          {/* Project Goal */}
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">Cel projektu</p>
            {brief?.projectGoal ? (
              <p className="text-gray-800">{brief.projectGoal}</p>
            ) : (
              <div className="flex items-center gap-2 text-gray-500">
                <AlertCircle className="w-4 h-4" />
                <span className="italic">Nie określono</span>
                {viewMode === 'client' && (
                  <button 
                    className="ml-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium cursor-pointer"
                    onClick={() => setShowEditModal(true)}
                  >
                    [Uzupełnij teraz]
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Target Audience */}
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">Grupa docelowa</p>
            {brief?.targetAudience ? (
              <p className="text-gray-800">{brief.targetAudience}</p>
            ) : (
              <div className="flex items-center gap-2 text-gray-500">
                <AlertCircle className="w-4 h-4" />
                <span className="italic">Nie określono</span>
                {viewMode === 'client' && (
                  <button 
                    className="ml-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium cursor-pointer"
                    onClick={() => setShowEditModal(true)}
                  >
                    [Uzupełnij teraz]
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Key Messages */}
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">Kluczowe przekazy</p>
            {brief?.keyMessages && brief.keyMessages.length > 0 ? (
              <ul className="list-disc list-inside space-y-1 text-gray-800">
                {brief.keyMessages.map((msg, idx) => (
                  <li key={idx}>{msg}</li>
                ))}
              </ul>
            ) : (
              <div className="flex items-center gap-2 text-gray-500">
                <AlertCircle className="w-4 h-4" />
                <span className="italic">Nie określono</span>
                {viewMode === 'client' && (
                  <button 
                    className="ml-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium cursor-pointer"
                    onClick={() => setShowEditModal(true)}
                  >
                    [Uzupełnij teraz]
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Distribution Channels */}
          <div>
            <p className="text-sm font-semibold text-gray-600 mb-2">Kanały dystrybucji</p>
            {brief?.distributionChannels && brief.distributionChannels.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {brief.distributionChannels.map((channel, idx) => (
                  <Badge key={idx} variant="outline" className="bg-white">
                    {channel}
                  </Badge>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-gray-500">
                <AlertCircle className="w-4 h-4" />
                <span className="italic">Nie określono</span>
                {viewMode === 'client' && (
                  <button 
                    className="ml-2 text-indigo-600 hover:text-indigo-700 text-sm font-medium cursor-pointer"
                    onClick={() => setShowEditModal(true)}
                  >
                    [Uzupełnij teraz]
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Visual Style & Format */}
      <div className="grid grid-cols-2 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Palette className="w-6 h-6 text-purple-600" />
            <h4 className="font-bold">Styl wizualny</h4>
          </div>
          {brief?.visualStyle ? (
            <p className="text-sm text-gray-700 whitespace-pre-wrap">{brief.visualStyle}</p>
          ) : (
            <div className="flex items-center gap-2 text-gray-500">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm italic">Nie określono</span>
            </div>
          )}
          {viewMode === 'client' && !brief?.visualStyle && (
            <button 
              className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 cursor-pointer"
              onClick={() => setShowEditModal(true)}
            >
              <Plus className="w-4 h-4" />
              Dodaj opis stylu
            </button>
          )}
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Film className="w-6 h-6 text-blue-600" />
            <h4 className="font-bold">Format & specyfikacja</h4>
          </div>
          {brief?.formatSpecs ? (
            <div className="space-y-1 text-sm">
              {brief.formatSpecs.duration && (
                <p className="text-gray-700">Długość: <span className="font-semibold">{brief.formatSpecs.duration}</span></p>
              )}
              {brief.formatSpecs.aspectRatio && (
                <p className="text-gray-700">Proporcje: <span className="font-semibold">{brief.formatSpecs.aspectRatio}</span></p>
              )}
              {brief.formatSpecs.resolution && (
                <p className="text-gray-700">Rozdzielczość: <span className="font-semibold">{brief.formatSpecs.resolution}</span></p>
              )}
              {!brief.formatSpecs.duration && !brief.formatSpecs.aspectRatio && !brief.formatSpecs.resolution && (
                <div className="flex items-center gap-2 text-gray-500">
                  <AlertCircle className="w-4 h-4" />
                  <span className="italic">Nie określono</span>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-gray-500">
              <AlertCircle className="w-4 h-4" />
              <span className="text-sm italic">Nie określono</span>
            </div>
          )}
          {viewMode === 'client' && (!brief?.formatSpecs || !brief.formatSpecs.duration) && (
            <button 
              className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 cursor-pointer"
              onClick={() => setShowEditModal(true)}
            >
              <Plus className="w-4 h-4" />
              Dodaj specyfikację
            </button>
          )}
        </Card>
      </div>

      {/* Client Notes */}
      <Card className="p-6">
        <h4 className="font-bold mb-4">Dodatkowe uwagi klienta</h4>
        {brief?.clientNotes ? (
          <p className="text-gray-700 whitespace-pre-wrap">{brief.clientNotes}</p>
        ) : (
          <div className="flex items-center gap-2 text-gray-500">
            <AlertCircle className="w-4 h-4" />
            <span className="italic">Brak dodatkowych uwag</span>
          </div>
        )}
        {viewMode === 'client' && (
          <button 
            className="mt-3 text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1 cursor-pointer"
            onClick={() => setShowEditModal(true)}
          >
            <Plus className="w-4 h-4" />
            {brief?.clientNotes ? 'Edytuj uwagi' : 'Dodaj uwagi'}
          </button>
        )}
      </Card>

      {/* Legacy data fallback - only show if no modern brief exists */}
      {!brief && (
        <Card className="p-6 bg-yellow-50 border-2 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-yellow-900 mb-2">Brief niedostępny</h4>
              <p className="text-sm text-yellow-800 mb-3">
                To zamówienie zostało utworzone przed wprowadzeniem nowego systemu briefów. 
                Możesz uzupełnić brief teraz, aby mieć wszystkie informacje w jednym miejscu.
              </p>
              {viewMode === 'client' && (
                <button 
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-all cursor-pointer"
                  onClick={() => setShowEditModal(true)}
                >
                  Uzupełnij brief projektu
                </button>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Edit Warning for In-Progress Projects */}
      {hasProjectStarted && viewMode === 'client' && (
        <Card className="p-4 bg-blue-50 border border-blue-200">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-900">
              <strong>Uwaga:</strong> Projekt jest w trakcie realizacji. Zmiany w briefie wymagają zatwierdzenia przez producenta 
              i mogą wpłynąć na koszty oraz terminy. Możesz zgłosić zmianę klikając "Zgłoś zmianę" powyżej.
            </p>
          </div>
        </Card>
      )}

      {/* Modals */}
      {showEditModal && (
        <EditBriefModal
          order={liveOrder}
          onClose={() => setShowEditModal(false)}
          onSave={(updatedBrief) => {
            console.log('💾 Saving brief:', updatedBrief);
            
            // Calculate completeness score
            let score = 0;
            if (updatedBrief.projectGoal) score += 20;
            if (updatedBrief.targetAudience) score += 20;
            if (updatedBrief.keyMessages && updatedBrief.keyMessages.length > 0) score += 15;
            if (updatedBrief.visualStyle) score += 15;
            if (updatedBrief.formatDuration) score += 10;
            if (updatedBrief.formatAspectRatio) score += 5;
            if (updatedBrief.formatResolution) score += 5;
            if (updatedBrief.distributionChannels && updatedBrief.distributionChannels.length > 0) score += 10;

            // Update order in OrderContext
            updateOrder(liveOrder.id, {
              brief: {
                projectGoal: updatedBrief.projectGoal,
                targetAudience: updatedBrief.targetAudience,
                keyMessages: updatedBrief.keyMessages,
                visualStyle: updatedBrief.visualStyle,
                formatSpecs: {
                  duration: updatedBrief.formatDuration,
                  aspectRatio: updatedBrief.formatAspectRatio,
                  resolution: updatedBrief.formatResolution,
                },
                distributionChannels: updatedBrief.distributionChannels,
                clientNotes: updatedBrief.clientNotes,
                completenessScore: score,
              }
            });

            // Add activity log
            addActivity(
              liveOrder.id,
              'BRIEF_UPDATED',
              {
                completenessScore: score,
                updatedBy: 'client'
              },
              { userName: 'Klient', userType: 'CLIENT' },
              ['CLIENT', 'ADMIN']
            );

            // Add chat message
            addMessage(
              liveOrder.id,
              `Brief projektu został zaktualizowany. Nowy wynik kompletności: ${score}%`,
              'SYSTEM',
              'system',
              'System',
              'SYSTEM_INFO'
            );

            toast.success('Brief zapisany', {
              description: `Kompletność briefu: ${score}%`
            });

            setShowEditModal(false);
          }}
          onSubmitChangeRequest={(updatedBrief) => {
            console.log('📝 Submitting change request:', updatedBrief);
            
            // For now, just update the brief and notify admin
            // In production: create proper change request workflow
            
            // Calculate completeness score
            let score = 0;
            if (updatedBrief.projectGoal) score += 20;
            if (updatedBrief.targetAudience) score += 20;
            if (updatedBrief.keyMessages && updatedBrief.keyMessages.length > 0) score += 15;
            if (updatedBrief.visualStyle) score += 15;
            if (updatedBrief.formatDuration) score += 10;
            if (updatedBrief.formatAspectRatio) score += 5;
            if (updatedBrief.formatResolution) score += 5;
            if (updatedBrief.distributionChannels && updatedBrief.distributionChannels.length > 0) score += 10;

            // Update order with change request pending flag
            updateOrder(liveOrder.id, {
              brief: {
                projectGoal: updatedBrief.projectGoal,
                targetAudience: updatedBrief.targetAudience,
                keyMessages: updatedBrief.keyMessages,
                visualStyle: updatedBrief.visualStyle,
                formatSpecs: {
                  duration: updatedBrief.formatDuration,
                  aspectRatio: updatedBrief.formatAspectRatio,
                  resolution: updatedBrief.formatResolution,
                },
                distributionChannels: updatedBrief.distributionChannels,
                clientNotes: updatedBrief.clientNotes,
                completenessScore: score,
              },
              // Mark that there's a pending change request
              changeRequestPending: true
            });

            // Add activity log
            addActivity(
              liveOrder.id,
              'CHANGE_REQUEST_SUBMITTED',
              {
                type: 'brief_update',
                completenessScore: score,
                requestedBy: 'client'
              },
              { userName: 'Klient', userType: 'CLIENT' },
              ['CLIENT', 'ADMIN', 'PRODUCER']
            );

            // Add chat message
            addMessage(
              liveOrder.id,
              `⚠️ Klient zgłosił prośbę o zmianę w briefie projektu. Wymaga zatwierdzenia przez producenta.`,
              'SYSTEM',
              'system',
              'System',
              'SYSTEM_ALERT'
            );

            toast.success('Prośba o zmianę wysłana', {
              description: 'Producent musi zatwierdzić zmiany w briefie.'
            });

            setShowEditModal(false);
          }}
        />
      )}

      {showConsultationWizard && (
        <BriefConsultationWizard
          order={liveOrder}
          onClose={() => setShowConsultationWizard(false)}
          onComplete={(consultation) => {
            console.log('✅ Consultation booked successfully:', consultation);
            // Wizard will handle page reload after showing success screen
            // Just close the modal here
            setShowConsultationWizard(false);
          }}
          existingConsultation={liveOrder.consultation} // Pass existing consultation for reschedule mode
        />
      )}
    </div>
  );
}