/**
 * PHASE 1 MODULE 3 - INTEGRATION EXAMPLE
 * 
 * Example code showing how to integrate surcharge preview into OrderWizardV3
 * Copy this code into the relevant sections of OrderWizardV3.tsx
 */

import React, { useState } from 'react';
import { RateSurchargePreview } from './components/wizard/RateSurchargePreview';
import { AlternativeDatesSuggestions } from './components/wizard/AlternativeDatesSuggestions';
import { DatePickerWithSurcharges } from './components/wizard/DatePickerWithSurcharges';

// ============================================================================
// 1. STATE ADDITIONS (Add to OrderWizardV3 component state)
// ============================================================================

function OrderWizardV3Example() {
  // ... existing state ...
  
  // NEW: Alternative dates modal
  const [showAlternativeDates, setShowAlternativeDates] = useState(false);
  
  // NEW: Current cost (from surcharge calculation)
  const [currentTotalCost, setCurrentTotalCost] = useState(0);

  // ... rest of component ...

  // ============================================================================
  // 2. DATE SELECTION STEP (Replace existing date picker)
  // ============================================================================

  return (
    <>
      {/* ... other wizard steps ... */}

      {currentStep === 'date' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              {t('wizard.date.title', 'When do you need the shoot?')}
            </h2>
            <p className="text-gray-600">
              {t('wizard.date.subtitle', 'Select your preferred date')}
            </p>
          </div>

          {/* ENHANCED: Date picker with surcharge indicators */}
          <DatePickerWithSurcharges
            selectedDate={formData.date}
            onDateChange={(date) => setFormData({ ...formData, date })}
            basePrice={selectedPackage?.price || 0}
            isRush={formData.isRush}
            country="PL"
          />

          {/* NEW: Real-time cost preview with surcharges */}
          {formData.date && selectedPackage && (
            <RateSurchargePreview
              basePrice={selectedPackage.price}
              selectedDate={formData.date.toISOString().split('T')[0]}
              startTime={formData.startTime}
              endTime={formData.endTime}
              isRush={formData.isRush}
              leadTimeDays={calculateLeadTimeDays(formData.date)}
              country="PL"
              onViewAlternatives={() => setShowAlternativeDates(true)}
            />
          )}

          {/* Navigation buttons */}
          <div className="flex gap-4">
            <Button onClick={handleBack}>Back</Button>
            <Button onClick={handleNext} disabled={!formData.date}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================================ */}
      {/* 3. TIME SELECTION STEP (Update time picker section) */}
      {/* ============================================================================ */}

      {currentStep === 'time' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold mb-2">
              {t('wizard.time.title', 'What time?')}
            </h2>
            <p className="text-gray-600">
              {t('wizard.time.subtitle', 'Select start and end time')}
            </p>
          </div>

          {/* Time inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Start Time</label>
              <input
                type="time"
                value={formData.startTime || ''}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Time</label>
              <input
                type="time"
                value={formData.endTime || ''}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full px-4 py-2 border rounded-lg"
              />
            </div>
          </div>

          {/* NEW: Real-time cost preview (updates when time changes) */}
          {formData.date && formData.startTime && selectedPackage && (
            <RateSurchargePreview
              basePrice={selectedPackage.price}
              selectedDate={formData.date.toISOString().split('T')[0]}
              startTime={formData.startTime}
              endTime={formData.endTime}
              isRush={formData.isRush}
              leadTimeDays={calculateLeadTimeDays(formData.date)}
              country="PL"
              onViewAlternatives={() => setShowAlternativeDates(true)}
            />
          )}

          {/* Navigation */}
          <div className="flex gap-4">
            <Button onClick={handleBack}>Back</Button>
            <Button onClick={handleNext} disabled={!formData.startTime}>
              Next
            </Button>
          </div>
        </div>
      )}

      {/* ============================================================================ */}
      {/* 4. SUMMARY STEP (Add cost breakdown) */}
      {/* ============================================================================ */}

      {currentStep === 'summary' && (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold">Order Summary</h2>

          {/* ... existing summary items ... */}

          {/* NEW: Final cost breakdown with all surcharges */}
          {formData.date && selectedPackage && (
            <RateSurchargePreview
              basePrice={selectedPackage.price}
              selectedDate={formData.date.toISOString().split('T')[0]}
              startTime={formData.startTime}
              endTime={formData.endTime}
              isRush={formData.isRush}
              leadTimeDays={calculateLeadTimeDays(formData.date)}
              country="PL"
              onViewAlternatives={() => setShowAlternativeDates(true)}
            />
          )}

          {/* ... rest of summary ... */}
        </div>
      )}

      {/* ============================================================================ */}
      {/* 5. ALTERNATIVE DATES MODAL (Add at component root level) */}
      {/* ============================================================================ */}

      {formData.date && selectedPackage && (
        <AlternativeDatesSuggestions
          isOpen={showAlternativeDates}
          onClose={() => setShowAlternativeDates(false)}
          currentDate={formData.date.toISOString().split('T')[0]}
          basePrice={selectedPackage.price}
          currentCost={currentTotalCost}
          startTime={formData.startTime}
          endTime={formData.endTime}
          isRush={formData.isRush}
          leadTimeDays={calculateLeadTimeDays(formData.date)}
          country="PL"
          onSelectDate={(newDate) => {
            setFormData({ ...formData, date: new Date(newDate) });
            setShowAlternativeDates(false);
          }}
        />
      )}
    </>
  );
}

// ============================================================================
// HELPER FUNCTIONS (Add to OrderWizardV3)
// ============================================================================

/**
 * Calculate lead time in days between now and shoot date
 */
function calculateLeadTimeDays(shootDate: Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  
  const shoot = new Date(shootDate);
  shoot.setHours(0, 0, 0, 0);
  
  const diffTime = shoot.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return Math.max(0, diffDays);
}

/**
 * Determine if order is RUSH based on lead time
 */
function isRushOrder(shootDate: Date): boolean {
  const leadDays = calculateLeadTimeDays(shootDate);
  return leadDays < 14; // Less than 2 weeks = rush
}

/**
 * Get rush level for premium calculation
 */
function getRushLevel(shootDate: Date): 'NONE' | 'STANDARD' | 'EXPRESS' | 'ULTRA' {
  const leadDays = calculateLeadTimeDays(shootDate);
  
  if (leadDays >= 14) return 'NONE';
  if (leadDays >= 7) return 'STANDARD';  // 7-13 days: +30%
  if (leadDays >= 3) return 'EXPRESS';   // 3-6 days: +50%
  return 'ULTRA';                         // 1-2 days: +100%
}

// ============================================================================
// CSS ADDITIONS (Add to globals.css or component styles)
// ============================================================================

/*
 * Calendar day with surcharge indicator
 */
.calendar-day-with-surcharge {
  position: relative;
  font-weight: 600;
}

.calendar-day-with-surcharge::after {
  content: '';
  position: absolute;
  bottom: 2px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  background-color: #f59e0b;
  border-radius: 50%;
}

.calendar-day-holiday::after {
  background-color: #ef4444;
}

/*
 * Surcharge badge animations
 */
@keyframes pulse-warning {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.surcharge-warning {
  animation: pulse-warning 2s ease-in-out infinite;
}

// ============================================================================
// EXAMPLE: Complete Date Selection Flow
// ============================================================================

export function ExampleDateSelectionFlow() {
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [startTime, setStartTime] = useState<string>();
  const [showAlternatives, setShowAlternatives] = useState(false);
  const basePrice = 2500;

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Select Shoot Date</h1>

      {/* Step 1: Date picker with indicators */}
      <DatePickerWithSurcharges
        selectedDate={selectedDate}
        onDateChange={setSelectedDate}
        basePrice={basePrice}
        isRush={selectedDate ? isRushOrder(selectedDate) : false}
        country="PL"
      />

      {/* Step 2: Time selection (optional) */}
      {selectedDate && (
        <div>
          <label className="block text-sm font-medium mb-2">Start Time</label>
          <input
            type="time"
            value={startTime || ''}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full px-4 py-2 border rounded-lg"
          />
        </div>
      )}

      {/* Step 3: Cost preview with surcharges */}
      {selectedDate && (
        <RateSurchargePreview
          basePrice={basePrice}
          selectedDate={selectedDate.toISOString().split('T')[0]}
          startTime={startTime}
          isRush={isRushOrder(selectedDate)}
          leadTimeDays={calculateLeadTimeDays(selectedDate)}
          country="PL"
          onViewAlternatives={() => setShowAlternatives(true)}
        />
      )}

      {/* Step 4: Alternative dates modal */}
      {selectedDate && (
        <AlternativeDatesSuggestions
          isOpen={showAlternatives}
          onClose={() => setShowAlternatives(false)}
          currentDate={selectedDate.toISOString().split('T')[0]}
          basePrice={basePrice}
          currentCost={basePrice} // Would come from RateSurchargePreview
          startTime={startTime}
          isRush={isRushOrder(selectedDate)}
          leadTimeDays={calculateLeadTimeDays(selectedDate)}
          country="PL"
          onSelectDate={(newDate) => {
            setSelectedDate(new Date(newDate));
            setShowAlternatives(false);
          }}
        />
      )}
    </div>
  );
}
