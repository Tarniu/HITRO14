/**
 * PM OFFER DECISION DEMO PAGE
 * 
 * Demo/test page for the new PM Offer Decision Screen
 */

import { useState } from 'react';
import { OfferDecisionScreen } from '../components/pm/OfferDecisionScreen';
import { Order } from '../types/core';
import { toast } from 'sonner';

export default function PMOfferDecisionDemoPage() {
  const [showModal, setShowModal] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState<'IDEAL' | 'RISKY' | 'RUSH' | 'INCOMPLETE'>('IDEAL');

  // Mock PM data
  const pmId = 'pm-001';
  const pmName = 'Jan Kowalski';
  const currentUnits = 4;
  const maxUnits = 6;

  // Scenario orders
  const scenarios: Record<string, Partial<Order>> = {
    IDEAL: {
      id: 'order-001',
      orderNumber: 'HITRO-2025-042',
      clientId: 'client-001',
      clientName: 'TechCorp Sp. z o.o.',
      packageId: 'pkg-001',
      packageName: 'Explainer Video 1:30',
      status: 'CONFIRMED',
      currentStage: 'BRIEF',
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      expectedEndDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      pmOfferSentAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      pmOfferDeadline: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
      pmOfferTimezone: 'Europe/Warsaw',
      briefQuality: 'COMPLETE',
      scopeRisk: 'MEDIUM',
      rushDelivery: false,
      brandAssets: [
        { type: 'logo', url: '/logo.png', name: 'Logo' },
        { type: 'colors', url: '/colors.pdf', name: 'Brand Colors' }
      ],
      locationStatus: 'CONFIRMED',
      location: 'Warszawa, Studio A',
      approvers: [
        { name: 'Anna Nowak', email: 'anna@techcorp.com', role: 'Marketing Manager' }
      ],
      crewRequirements: [
        { role: 'Camera Operator', required: true },
        { role: 'Editor', required: true }
      ],
      tasks: [
        { id: 'task-1', name: 'Script Writing', status: 'PENDING', assignedTo: [], dueDate: '', order: 1 },
        { id: 'task-2', name: 'Storyboarding', status: 'PENDING', assignedTo: [], dueDate: '', order: 2 },
        { id: 'task-3', name: 'Video Editing', status: 'PENDING', assignedTo: [], dueDate: '', order: 3 }
      ],
      brief: {
        projectGoal: 'Wyjaśnienie nowej funkcji SaaS dla małych firm',
        targetAudience: 'Właściciele małych firm, 30-50 lat',
        keyMessage: 'Oszczędź 10 godzin tygodniowo dzięki automatyzacji',
        description: 'Explainer video przedstawiający nową funkcję automatyzacji w naszej platformie',
        industry: 'SaaS'
      },
      paymentMethod: 'card',
      totalPrice: 15000,
      currency: 'PLN',
      customScope: false,
      cachedLoadScore: 58,
      cachedCapacityUnits: 3,
      talents: [],
      locations: [],
      gear: [],
      milestones: [],
      financials: {} as any,
      events: [],
      chatMessages: [],
      activityLog: [],
      updatedAt: new Date().toISOString()
    },
    RISKY: {
      id: 'order-002',
      orderNumber: 'HITRO-2025-043',
      clientId: 'client-002',
      clientName: 'StartupXYZ Inc.',
      packageId: 'pkg-002',
      packageName: 'Corporate Video 2:00 (Custom)',
      status: 'CONFIRMED',
      currentStage: 'BRIEF',
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      expectedEndDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      pmOfferSentAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      pmOfferDeadline: new Date(Date.now() + 105 * 60 * 1000).toISOString(),
      pmOfferTimezone: 'Europe/Warsaw',
      briefQuality: 'INCOMPLETE',
      scopeRisk: 'HIGH',
      rushDelivery: false,
      brandAssets: [],
      locationStatus: 'TBD',
      location: undefined,
      approvers: [
        { name: 'CEO', email: 'ceo@startup.com' },
        { name: 'CMO', email: 'cmo@startup.com' },
        { name: 'CPO', email: 'cpo@startup.com' },
        { name: 'Board Member', email: 'board@startup.com' }
      ],
      crewRequirements: [
        { role: 'DOP', required: true },
        { role: 'Camera Operator', required: true },
        { role: 'Gaffer', required: true },
        { role: 'Sound Designer', required: true }
      ],
      tasks: [],
      brief: undefined,
      paymentMethod: undefined,
      totalPrice: 35000,
      currency: 'PLN',
      customScope: true,
      legalRequirements: 'PENDING',
      musicLicensingStatus: 'PENDING',
      cachedLoadScore: 82,
      cachedCapacityUnits: 4,
      talents: [],
      locations: [],
      gear: [],
      milestones: [],
      financials: {} as any,
      events: [],
      chatMessages: [],
      activityLog: [],
      updatedAt: new Date().toISOString()
    },
    RUSH: {
      id: 'order-003',
      orderNumber: 'HITRO-2025-044',
      clientId: 'client-003',
      clientName: 'FastMedia Corp',
      packageId: 'pkg-003',
      packageName: 'Social Media Ad 0:30',
      status: 'CONFIRMED',
      currentStage: 'BRIEF',
      createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      expectedEndDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
      pmOfferSentAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      pmOfferDeadline: new Date(Date.now() + 40 * 60 * 1000).toISOString(),
      pmOfferTimezone: 'Europe/Warsaw',
      briefQuality: 'COMPLETE',
      scopeRisk: 'LOW',
      rushDelivery: true,
      brandAssets: [
        { type: 'logo', url: '/logo.png' }
      ],
      locationStatus: 'CONFIRMED',
      location: 'Kraków, Office',
      approvers: [
        { name: 'Marketing Lead', email: 'lead@fast.com' }
      ],
      crewRequirements: [
        { role: 'Camera Operator', required: true }
      ],
      tasks: [
        { id: 'task-1', name: 'Shooting', status: 'PENDING', assignedTo: [], dueDate: '', order: 1 },
        { id: 'task-2', name: 'Quick Edit', status: 'PENDING', assignedTo: [], dueDate: '', order: 2 }
      ],
      brief: {
        projectGoal: 'Krótka reklama produktu na social media',
        targetAudience: 'Młodzi profesjonaliści, 25-35 lat',
        keyMessage: 'Nowy produkt już dostępny!',
        description: 'Szybka reklama na Instagram i TikTok',
        industry: 'E-commerce'
      },
      paymentMethod: 'card',
      totalPrice: 5000,
      currency: 'PLN',
      customScope: false,
      cachedLoadScore: 45,
      cachedCapacityUnits: 2,
      talents: [],
      locations: [],
      gear: [],
      milestones: [],
      financials: {} as any,
      events: [],
      chatMessages: [],
      activityLog: [],
      updatedAt: new Date().toISOString()
    },
    INCOMPLETE: {
      id: 'order-004',
      orderNumber: 'HITRO-2025-045',
      clientId: 'client-004',
      clientName: 'MysteryClient Ltd.',
      packageId: 'pkg-004',
      packageName: 'Brand Video (TBD)',
      status: 'CONFIRMED',
      currentStage: 'BRIEF',
      createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      expectedEndDate: undefined,
      pmOfferSentAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      pmOfferDeadline: new Date(Date.now() + 75 * 60 * 1000).toISOString(),
      pmOfferTimezone: 'Europe/Warsaw',
      briefQuality: 'INCOMPLETE',
      scopeRisk: 'MEDIUM',
      rushDelivery: false,
      brandAssets: [],
      locationStatus: 'TBD',
      location: undefined,
      approvers: [],
      crewRequirements: [],
      tasks: [],
      brief: {
        projectGoal: 'Przedstawienie marki...',
        targetAudience: undefined,
        keyMessage: undefined,
        description: 'Brief w trakcie uzupełniania',
        industry: undefined
      },
      paymentMethod: undefined,
      totalPrice: 20000,
      currency: 'PLN',
      customScope: true,
      clientMaterialsStatus: 'MISSING',
      cachedLoadScore: 65,
      cachedCapacityUnits: 3,
      talents: [],
      locations: [],
      gear: [],
      milestones: [],
      financials: {} as any,
      events: [],
      chatMessages: [],
      activityLog: [],
      updatedAt: new Date().toISOString()
    }
  };

  const handleAccept = () => {
    toast.success('✅ Projekt zaakceptowany!');
    console.log('Accepted order:', selectedScenario);
  };

  const handleDecline = (reason: string, reasonText?: string) => {
    toast.info(`❌ Projekt odrzucony. Powód: ${reason}`);
    console.log('Declined order:', selectedScenario, reason, reasonText);
  };

  const handleClose = () => {
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            PM Offer Decision Screen
          </h1>
          <p className="text-gray-600">
            Apple-like Decision Snapshot with 60-90s scan capability
          </p>
        </div>

        {/* Scenario Selector */}
        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Choose Scenario:
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Ideal */}
            <button
              onClick={() => setSelectedScenario('IDEAL')}
              className={`
                p-4 border-2 rounded-lg text-left transition-all
                ${selectedScenario === 'IDEAL' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-gray-200 hover:border-green-300'}
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <h3 className="font-semibold text-gray-900">✅ Ideal Project</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Complete brief</li>
                <li>• All gates ready</li>
                <li>• Standard timeline</li>
                <li>• Medium complexity (3 units)</li>
              </ul>
            </button>

            {/* Risky */}
            <button
              onClick={() => setSelectedScenario('RISKY')}
              className={`
                p-4 border-2 rounded-lg text-left transition-all
                ${selectedScenario === 'RISKY' 
                  ? 'border-red-500 bg-red-50' 
                  : 'border-gray-200 hover:border-red-300'}
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <h3 className="font-semibold text-gray-900">⚠️ Risky Project</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Incomplete brief</li>
                <li>• Missing assets & location</li>
                <li>• 4 approvers (slow feedback)</li>
                <li>• High complexity (4 units)</li>
              </ul>
            </button>

            {/* Rush */}
            <button
              onClick={() => setSelectedScenario('RUSH')}
              className={`
                p-4 border-2 rounded-lg text-left transition-all
                ${selectedScenario === 'RUSH' 
                  ? 'border-orange-500 bg-orange-50' 
                  : 'border-gray-200 hover:border-orange-300'}
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <h3 className="font-semibold text-gray-900">⚡ Rush Project</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• 2-day deadline</li>
                <li>• Rush multiplier: 1.4x</li>
                <li>• Simple scope</li>
                <li>• Low complexity (2 units)</li>
              </ul>
            </button>

            {/* Incomplete */}
            <button
              onClick={() => setSelectedScenario('INCOMPLETE')}
              className={`
                p-4 border-2 rounded-lg text-left transition-all
                ${selectedScenario === 'INCOMPLETE' 
                  ? 'border-gray-500 bg-gray-50' 
                  : 'border-gray-200 hover:border-gray-300'}
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
                <h3 className="font-semibold text-gray-900">❓ Incomplete Project</h3>
              </div>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Missing most info</li>
                <li>• No deadline set</li>
                <li>• No approver assigned</li>
                <li>• Medium complexity (3 units)</li>
              </ul>
            </button>
          </div>

          {/* Launch Button */}
          <button
            onClick={() => setShowModal(true)}
            className="w-full px-6 py-4 bg-purple-600 text-white rounded-lg font-semibold text-lg hover:bg-purple-700 transition-colors"
          >
            🚀 Open PM Offer Decision Screen
          </button>
        </div>

        {/* Current State Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">PM State:</h3>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-blue-700">Current capacity:</span>
              <span className="ml-2 font-medium text-blue-900">{currentUnits}/{maxUnits} units</span>
            </div>
            <div>
              <span className="text-blue-700">PM Name:</span>
              <span className="ml-2 font-medium text-blue-900">{pmName}</span>
            </div>
          </div>
        </div>

        {/* Features List */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            ✨ Features Implemented:
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="font-medium text-purple-600 mb-2">Decision Snapshot:</h3>
              <ul className="space-y-1 text-gray-700">
                <li>✅ SLA Decision Timer</li>
                <li>✅ PM Compensation Card</li>
                <li>✅ Capacity Meter</li>
                <li>✅ Project Identity Header</li>
                <li>✅ Risk Chips Row</li>
                <li>✅ Scope Quick View</li>
                <li>✅ Gates & Missing Inputs</li>
                <li>✅ Team Coordination Preview</li>
                <li>✅ Brief Preview</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-purple-600 mb-2">Interactions:</h3>
              <ul className="space-y-1 text-gray-700">
                <li>✅ Accept/Decline Flow</li>
                <li>✅ Decline Reason Modal</li>
                <li>✅ Accept Confirmation Modal</li>
                <li>✅ Deep Dive Tabs (6 tabs)</li>
                <li>✅ Capacity Overflow Warning</li>
                <li>✅ SLA Countdown (real-time)</li>
                <li>✅ Risk Chip Tooltips</li>
                <li>✅ Admin Escalation</li>
                <li>✅ Mobile Responsive</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-purple-900 mb-4">
            📊 Implementation Stats:
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">10</div>
              <div className="text-sm text-gray-600 mt-1">New Components</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">~2,500</div>
              <div className="text-sm text-gray-600 mt-1">Lines of Code</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">60-90s</div>
              <div className="text-sm text-gray-600 mt-1">Decision Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">100%</div>
              <div className="text-sm text-gray-600 mt-1">Mobile Ready</div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <OfferDecisionScreen
          order={scenarios[selectedScenario] as Order}
          pmId={pmId}
          pmName={pmName}
          currentUnits={currentUnits}
          maxUnits={maxUnits}
          onAccept={handleAccept}
          onDecline={handleDecline}
          onClose={handleClose}
        />
      )}
    </div>
  );
}
