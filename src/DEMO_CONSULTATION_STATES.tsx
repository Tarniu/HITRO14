/**
 * DEMO: Wszystkie stany Brand Consultation
 * 
 * Tester do wizualizacji wszystkich 5 stanów ScheduledConsultationCard
 */

import React, { useState } from 'react';
import { ScheduledConsultationCard } from './components/brand/ScheduledConsultationCard';
import { ConsultationStatus } from './types/userProfile';

export function ConsultationStatesDemo() {
  const [language, setLanguage] = useState<'pl' | 'en'>('pl');
  const [currentDemo, setCurrentDemo] = useState<'scheduled' | 'paid_unbooked' | 'completed' | 'no_show' | 'none'>('scheduled');

  // Demo data for each state
  const demoStates: Record<string, ConsultationStatus> = {
    scheduled: {
      isBooked: true,
      type: 'short',
      scheduledDate: 'poniedziałek, 6 stycznia 2025',
      scheduledTime: '10:00',
      isPaid: true,
      isCompleted: false,
      wasNoShow: false,
      brandId: 'brand-1',
      brandName: 'Tarnowski Media',
      specialistName: 'Kamil Kowalski',
      specialistAvatar: 'https://i.pravatar.cc/150?img=12',
      specialistRole: 'Brand Specialist',
      // Production Manager details
      productionManagerId: 'pm-001',
      productionManagerName: 'Anna Kowalska',
      productionManagerAvatar: 'https://i.pravatar.cc/150?img=5',
      productionManagerRole: 'Senior Producer',
      productionManagerPhone: '+48 123 456 789',
      productionManagerEmail: 'anna.kowalska@hitro.pl'
    },
    
    paid_unbooked: {
      isBooked: false,
      type: 'full',
      isPaid: true,
      isCompleted: false,
      wasNoShow: false,
      brandId: 'brand-1',
      brandName: 'Tarnowski Media'
    },
    
    completed: {
      isBooked: true,
      type: 'short',
      scheduledDate: 'wtorek, 17 grudnia 2024',
      scheduledTime: '14:30',
      isPaid: true,
      isCompleted: true,
      wasNoShow: false,
      brandId: 'brand-1',
      brandName: 'Tarnowski Media',
      specialistName: 'Kamil Kowalski',
      specialistRole: 'Brand Specialist',
      completedAt: '2024-12-17T15:30:00Z',
      summary: 'Przeszliśmy przez wszystkie materiały brandowe. Brand jest gotowy do produkcji.',
      recommendations: [
        'Dodaj więcej referencji wizualnych do Brand Directory',
        'Uzupełnij sekcję "Dont\'s" w brand voice',
        'Rozważ stworzenie quick reference guide (1 strona A4)'
      ]
    },
    
    no_show: {
      isBooked: true,
      type: 'short',
      scheduledDate: 'środa, 18 grudnia 2024',
      scheduledTime: '11:00',
      isPaid: true,
      isCompleted: false,
      wasNoShow: true,
      brandId: 'brand-1',
      brandName: 'Tarnowski Media',
      noShowAt: '2024-12-18T11:15:00Z'
    },
    
    none: {
      isBooked: false,
      isPaid: false
    }
  };

  const handleUpdateStatus = (newStatus: ConsultationStatus) => {
    console.log('Status updated:', newStatus);
    alert(`Status zaktualizowany! Nowy stan: ${JSON.stringify(newStatus, null, 2)}`);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm">
          <h1 className="text-2xl text-gray-900 mb-4">
            🎬 HITRO Consultation States Demo
          </h1>
          <p className="text-gray-600 mb-6">
            Demonstracja wszystkich 5 stanów Brand Consultation Card
          </p>
          
          {/* Controls */}
          <div className="flex items-center gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select State:
              </label>
              <select
                value={currentDemo}
                onChange={(e) => setCurrentDemo(e.target.value as any)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="scheduled">STATE 1: Scheduled (Zaplanowana)</option>
                <option value="paid_unbooked">STATE 2: Paid Unbooked (Opłacona, nie umówiona)</option>
                <option value="completed">STATE 3: Completed (Odbyła się)</option>
                <option value="no_show">STATE 4: No Show (Nie przyszedł)</option>
                <option value="none">STATE 5: None (Brak - nie renderuje)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Language:
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'pl' | 'en')}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="pl">Polski</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          {/* State Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Current State Info:</h3>
            <div className="text-xs text-gray-600 space-y-1">
              {currentDemo === 'scheduled' && (
                <>
                  <p>✅ Ma datę i godzinę spotkania</p>
                  <p>✅ Opłacona</p>
                  <p>✅ Pokazuje specjalistę, preparation checklist, "co będzie omówione"</p>
                  <p>✅ Akcje: Zmień termin / Dodaj materiały / Wyślij pytania / Anuluj</p>
                </>
              )}
              {currentDemo === 'paid_unbooked' && (
                <>
                  <p>✅ Opłacona</p>
                  <p>❌ Brak daty spotkania</p>
                  <p>✅ CTA: "Wybierz nowy termin" (bez płatności)</p>
                  <p>📝 Use case: Po anulowaniu lub no-show</p>
                </>
              )}
              {currentDemo === 'completed' && (
                <>
                  <p>✅ Odbyła się</p>
                  <p>✅ Pokazuje podsumowanie i rekomendacje</p>
                  <p>✅ CTA: "Zobacz rekomendacje"</p>
                  <p>💡 Cross-sell opportunity: "Wdrożymy to za Ciebie?"</p>
                </>
              )}
              {currentDemo === 'no_show' && (
                <>
                  <p>❌ Klient nie przyszedł</p>
                  <p>✅ Konsultacja pozostaje opłacona</p>
                  <p>✅ CTA: "Umów ponownie" (bez kary, z klasą)</p>
                  <p>🤝 Komunikat przyjazny, bez oceniania</p>
                </>
              )}
              {currentDemo === 'none' && (
                <>
                  <p>❌ Brak konsultacji</p>
                  <p>📝 Nie renderuje się - pokazuje BrandConsultationBanner</p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Demo Area */}
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <h2 className="text-lg text-gray-900 mb-4">
            {currentDemo === 'none' 
              ? '(Card nie renderuje się - pokazałby się BrandConsultationBanner)' 
              : 'Preview:'}
          </h2>
          
          {currentDemo !== 'none' && (
            <ScheduledConsultationCard
              brandId="brand-1"
              brandName="Tarnowski Media"
              consultationStatus={demoStates[currentDemo]}
              language={language}
              onReschedule={() => alert('Reschedule clicked!')}
              onCancel={() => alert('Cancel clicked!')}
              onAddMaterials={() => alert('Add materials clicked!')}
              onSendQuestions={() => alert('Send questions clicked!')}
              onUpdateStatus={handleUpdateStatus}
            />
          )}
          
          {currentDemo === 'none' && (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
              <p className="text-gray-500">
                {language === 'pl' 
                  ? 'W tym stanie pokazałby się BrandConsultationBanner z CTA "Umów rozmowę"' 
                  : 'In this state, BrandConsultationBanner would be shown with CTA "Book consultation"'}
              </p>
            </div>
          )}
        </div>

        {/* Code Example */}
        <div className="bg-gray-900 rounded-xl p-6 mt-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-mono">Usage Example:</h3>
            <button
              onClick={() => {
                const code = document.getElementById('demo-code')?.innerText || '';
                navigator.clipboard.writeText(code);
                alert('Code copied!');
              }}
              className="px-3 py-1 bg-gray-700 text-white text-sm rounded hover:bg-gray-600"
            >
              Copy
            </button>
          </div>
          <pre id="demo-code" className="text-green-400 text-xs overflow-x-auto">
{`<ScheduledConsultationCard
  brandId="${demoStates[currentDemo].brandId}"
  brandName="${demoStates[currentDemo].brandName}"
  consultationStatus={{
    isBooked: ${demoStates[currentDemo].isBooked},
    type: '${demoStates[currentDemo].type || 'short'}',
    scheduledDate: '${demoStates[currentDemo].scheduledDate || ''}',
    scheduledTime: '${demoStates[currentDemo].scheduledTime || ''}',
    isPaid: ${demoStates[currentDemo].isPaid},
    isCompleted: ${demoStates[currentDemo].isCompleted},
    wasNoShow: ${demoStates[currentDemo].wasNoShow},${demoStates[currentDemo].specialistName ? `
    specialistName: '${demoStates[currentDemo].specialistName}',
    specialistRole: '${demoStates[currentDemo].specialistRole}',` : ''}${demoStates[currentDemo].summary ? `
    summary: '${demoStates[currentDemo].summary}',
    recommendations: ${JSON.stringify(demoStates[currentDemo].recommendations || [])}` : ''}
  }}
  language="${language}"
  onUpdateStatus={(newStatus) => {
    // Update brand.consultationStatus
    updateBrand({ ...brand, consultationStatus: newStatus });
  }}
  onAddMaterials={() => setActiveTab('directory')}
  onSendQuestions={() => openChat()}
/>`}
          </pre>
        </div>
      </div>
    </div>
  );
}