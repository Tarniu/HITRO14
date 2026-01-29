/**
 * ACTIVITY FEED DEMO
 * 
 * Demonstracja kompletnego Activity Feed System z:
 * - 75+ typami eventów
 * - Anti-spam rules
 * - Filtrami
 * - Empty/Error states
 * - Heartbeat updates
 */

import { useState } from 'react';
import { ActivityFeedEnhanced } from '../client/ActivityFeedEnhanced';
import { MOCK_ACTIVITY_EVENTS, getEventsForRole } from '../../data/mockActivityEvents';
import { RefreshCw, User, Wrench, Shield, MessageCircle } from 'lucide-react';

export function ActivityFeedDemo() {
  const [selectedRole, setSelectedRole] = useState<'CLIENT' | 'TALENT' | 'PM' | 'ADMIN'>('CLIENT');
  const [showError, setShowError] = useState(false);

  const roleIcons = {
    CLIENT: <MessageCircle className="w-4 h-4" />,
    TALENT: <Wrench className="w-4 h-4" />,
    PM: <User className="w-4 h-4" />,
    ADMIN: <Shield className="w-4 h-4" />,
  };

  const events = getEventsForRole(selectedRole);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Activity Feed System Demo
          </h1>
          <p className="text-gray-600">
            Kompletny system Activity Feed z 75+ typami eventów, anti-spam rules, filtrami i premium copywriting
          </p>
        </div>

        {/* Role Selector */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Wybierz rolę użytkownika
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {(['CLIENT', 'TALENT', 'PM', 'ADMIN'] as const).map((role) => (
              <button
                key={role}
                onClick={() => setSelectedRole(role)}
                className={`
                  flex items-center justify-center gap-2 px-6 py-3 rounded-lg transition-all
                  ${
                    selectedRole === role
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }
                `}
              >
                {roleIcons[role]}
                <span className="font-medium">{role}</span>
              </button>
            ))}
          </div>

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Aktywna rola:</strong> {selectedRole} — 
              Widoczne eventy: {events.length} z {MOCK_ACTIVITY_EVENTS.length} total
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Test Controls
          </h2>
          
          <div className="flex gap-3">
            <button
              onClick={() => setShowError(!showError)}
              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-medium"
            >
              {showError ? 'Hide' : 'Show'} Error State
            </button>
            
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Reload Demo
            </button>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="mb-8">
          <ActivityFeedEnhanced
            events={events}
            userRole={selectedRole}
            language="pl"
            projectName="Premium Video Package"
            currentMilestone="Pre-production"
            nextMilestone="Production"
            nextUpdateAt={new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()}
            error={showError ? 'Symulowany błąd synchronizacji' : undefined}
            onActionClick={(event) => {
              console.log('Action clicked:', event);
              alert(`Akcja: ${event.summaryPL}\nCTA: ${event.ctaLabelPL}`);
            }}
            onMarkAsRead={(eventId) => {
              console.log('Mark as read:', eventId);
            }}
            onViewFullHistory={() => {
              console.log('View full history clicked');
              alert('Przejście do pełnej historii projektu');
            }}
            onRetry={() => {
              console.log('Retry clicked');
              setShowError(false);
            }}
            onCreateProject={() => {
              console.log('Create project clicked');
              alert('Tworzenie nowego projektu');
            }}
            onContact={() => {
              console.log('Contact clicked');
              alert('Kontakt z administratorem');
            }}
          />
        </div>

        {/* Feature List */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            ✅ Zaimplementowane funkcjonalności
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-700">Event Catalog</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>75+ typów eventów</li>
                <li>Copywriting PL/EN premium concierge</li>
                <li>4 severity levels (INFO, SUCCESS, ACTION_REQUIRED, RISK)</li>
                <li>Per-role visibility</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-700">Anti-Spam Rules</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>Deduplikacja (grouping key + window)</li>
                <li>Batchowanie (10/30/120 min)</li>
                <li>Limit dzienny (12 eventów/dzień)</li>
                <li>Quiet hours (17:00-09:00)</li>
                <li>Heartbeat (max 1x/24h)</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-700">UI Components</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>ActivityFeedEnhanced (główny feed)</li>
                <li>ActivityFeedItemEnhanced (z mini CTA)</li>
                <li>ActivityGroupHeader</li>
                <li>FeedFilterTabs (7 filtrów)</li>
                <li>FeedEmptyState (4 typy)</li>
                <li>FeedErrorState</li>
                <li>HeartbeatUpdateCard</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-gray-700">Filtry & Widoki</h3>
              <ul className="text-sm text-gray-600 space-y-1 list-disc list-inside">
                <li>All / Important</li>
                <li>Payments</li>
                <li>Approvals</li>
                <li>Files</li>
                <li>Crew</li>
                <li>Legal</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <h3 className="text-sm font-semibold text-green-900 mb-2">
              📊 Event Categories (75+ total)
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-green-800">
              <div>• Lifecycle (12)</div>
              <div>• Płatności (16)</div>
              <div>• Harmonogram (12)</div>
              <div>• Brief & Pliki (10)</div>
              <div>• Taski & Ryzyko (10)</div>
              <div>• Crew & Logistyka (8)</div>
              <div>• Legal & Rights (7)</div>
              <div>• System (1)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
