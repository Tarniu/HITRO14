import { useState } from 'react';
import { Order, BriefConsultation, ConsultationPackage } from '../../types/core';
import { X, Sparkles, CheckCircle } from 'lucide-react';
import { ConsultationPackageSelector } from './consultation-wizard/ConsultationPackageSelector';
import { ConsultationScheduler } from './consultation-wizard/ConsultationScheduler';
import { ConsultationPayment } from './consultation-wizard/ConsultationPayment';
import { generateMeetingLink } from '../../services/unifiedProjectService';
import { useOrders } from '../../contexts/OrderContext';

type WizardStep = 'package' | 'schedule' | 'payment' | 'success';

type ConsultationWizardProps = {
  order: Order;
  onClose: () => void;
  onComplete: (consultation: BriefConsultation) => void;
  existingConsultation?: BriefConsultation; // NEW: For reschedule mode
};

export function BriefConsultationWizard({ order, onClose, onComplete, existingConsultation }: ConsultationWizardProps) {
  const { updateOrder } = useOrders();
  const [currentStep, setCurrentStep] = useState<WizardStep>('package');
  
  // Detect if this is a reschedule (existing paid consultation)
  const isReschedule = !!existingConsultation && existingConsultation.paymentStatus === 'PAID';
  const paidPackage = existingConsultation?.package;
  const paidDuration = existingConsultation?.duration;
  const paidPrice = existingConsultation?.price;
  
  // Wizard state
  const [selectedPackage, setSelectedPackage] = useState<ConsultationPackage | null>(paidPackage || null);
  const [clientNotes, setClientNotes] = useState(existingConsultation?.clientNotes || '');
  const [selectedLeaderId, setSelectedLeaderId] = useState<string>('');
  const [selectedLeaderName, setSelectedLeaderName] = useState<string>('');
  const [scheduledStart, setScheduledStart] = useState<string>('');
  const [scheduledEnd, setScheduledEnd] = useState<string>('');

  const handlePackageSelected = (pkg: ConsultationPackage, notes: string) => {
    setSelectedPackage(pkg);
    setClientNotes(notes);
    setCurrentStep('schedule');
  };

  const handleScheduleSelected = (
    leaderId: string,
    leaderName: string,
    startTime: string,
    endTime: string
  ) => {
    setSelectedLeaderId(leaderId);
    setSelectedLeaderName(leaderName);
    setScheduledStart(startTime);
    setScheduledEnd(endTime);
    
    // RESCHEDULE LOGIC: If same package as paid, skip payment
    if (isReschedule && selectedPackage?.duration === paidDuration) {
      // Same package - no payment needed, go straight to success
      handlePaymentSuccess('already_paid');
    } else {
      // Different package or first time - go to payment
      setCurrentStep('payment');
    }
  };

  const handlePaymentSuccess = async (paymentMethod: string) => {
    console.log('🟢 handlePaymentSuccess called with method:', paymentMethod);
    
    if (!selectedPackage) {
      console.error('❌ No package selected!');
      return;
    }

    // Create consultation object
    const consultation: BriefConsultation = {
      id: `consultation-${Date.now()}`,
      projectId: order.id,
      orderId: order.orderNumber,
      duration: selectedPackage.duration,
      package: selectedPackage,
      clientNotes: clientNotes || undefined,
      status: 'SCHEDULED',
      leaderId: selectedLeaderId,
      leaderName: selectedLeaderName,
      scheduledStart,
      scheduledEnd,
      meetingLink: undefined, // Will be generated
      paymentStatus: 'PAID',
      price: selectedPackage.price,
      paidAt: new Date().toISOString(),
      paymentMethod,
      createdAt: new Date().toISOString(),
      createdBy: order.clientId,
    };

    console.log('🟢 Created consultation object:', consultation);

    try {
      // Generate meeting link automatically
      console.log('🟢 Generating meeting link...');
      const meetingLink = await generateMeetingLink(consultation, 'zoom');
      consultation.meetingLink = meetingLink;
      
      console.log('✅ Meeting link generated:', meetingLink);
      
      // Update order with consultation using OrderContext
      console.log('🟢 Updating order with consultation...');
      updateOrder(order.id, {
        consultation,
        updatedAt: new Date().toISOString(),
      });
      
      console.log('✅ Order updated successfully');
      
      // Call onComplete callback
      console.log('🟢 Calling onComplete callback...');
      onComplete(consultation);
      
      // Show success screen
      console.log('🟢 Setting step to success...');
      setCurrentStep('success');
      
      // Auto-close modal after showing success for 3 seconds
      console.log('🟢 Scheduling modal close in 3 seconds...');
      setTimeout(() => {
        console.log('🟢 Closing modal now...');
        onClose();
      }, 3000);
    } catch (error) {
      console.error('❌ Error scheduling consultation:', error);
      alert('Wystąpił błąd podczas rezerwacji konsultacji. Spróbuj ponownie.');
    }
  };

  const stepTitles = {
    package: 'Wybierz długość konsultacji',
    schedule: 'Wybierz termin',
    payment: 'Płatność',
    success: 'Gotowe!',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-gradient-to-r from-purple-50 to-indigo-50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Konsultacja briefu</h2>
              <p className="text-sm text-gray-600">{stepTitles[currentStep]}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/50 transition-colors"
          >
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        {/* Progress bar */}
        {currentStep !== 'success' && (
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-600">
                Krok {currentStep === 'package' ? 1 : currentStep === 'schedule' ? 2 : 3} z 3
              </span>
              <span className="text-xs text-gray-500">Projekt: {order.packageName}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-600 to-indigo-600 h-2 rounded-full transition-all duration-300"
                style={{
                  width:
                    currentStep === 'package'
                      ? '33%'
                      : currentStep === 'schedule'
                      ? '66%'
                      : '100%',
                }}
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          {currentStep === 'package' && (
            <ConsultationPackageSelector
              order={order}
              onNext={handlePackageSelected}
              onBack={onClose}
              isReschedule={isReschedule}
              paidDuration={paidDuration}
              paidPrice={paidPrice}
            />
          )}

          {currentStep === 'schedule' && selectedPackage && (
            <ConsultationScheduler
              order={order}
              duration={selectedPackage.duration}
              onNext={handleScheduleSelected}
              onBack={() => setCurrentStep('package')}
            />
          )}

          {currentStep === 'payment' && selectedPackage && (
            <ConsultationPayment
              order={order}
              package={selectedPackage}
              leaderName={selectedLeaderName}
              scheduledStart={scheduledStart}
              scheduledEnd={scheduledEnd}
              onSuccess={handlePaymentSuccess}
              onBack={() => setCurrentStep('schedule')}
            />
          )}

          {currentStep === 'success' && (
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">
                Konsultacja zarezerwowana!
              </h3>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Potwierdzenie zostało wysłane na Twój email. Producent skontaktuje się z Tobą
                w ciągu 24h roboczych z linkiem do spotkania.
              </p>
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200 rounded-lg p-6 max-w-md mx-auto mb-6">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-700">Data:</span>
                    <span className="font-bold text-gray-900">
                      {new Date(scheduledStart).toLocaleDateString('pl-PL', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Godzina:</span>
                    <span className="font-bold text-gray-900">
                      {new Date(scheduledStart).toLocaleTimeString('pl-PL', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Długość:</span>
                    <span className="font-bold text-gray-900">
                      {selectedPackage?.duration} minut
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-700">Prowadzący:</span>
                    <span className="font-bold text-gray-900">{selectedLeaderName}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all font-bold"
              >
                Zamknij
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}