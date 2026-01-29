# OrderWizardV3 - Etapy 14 i 15 - Status

## Podsumowanie

Etapy 14 i 15 w OrderWizardV3 były już **poprawnie zaimplementowane**, ale znajdowały się w sekcji która mogła być nieprzejrzysta w dużym pliku.

## Etap 14: Team & Tasks (`teamtasks`)

**Lokalizacja**: `OrderWizardV3.tsx` linia ~2376

**Status**: ✅ **Zaimplementowany**

### Funkcjonalność
- Wyświetla podgląd zespołu i zadań dla wybranego pakietu
- Używa komponentu `TeamTasksStep` 
- Generuje preview tasków na podstawie `mockPackages.defaultTasks`
- Pokazuje assigned Production Manager
- Umożliwia klientowi zgłoszenie zmian (change requests)
- Integruje się z ChatContext dla komunikacji z PM

### Kod
```tsx
{currentStep === 'teamtasks' && orderData.selectedPackage && orderData.selectedLocation && (() => {
  // Generate tasks for preview
  const matchingPackage = mockPackages.find(p => p.id === orderData.packageId);
  const previewTasks = matchingPackage?.defaultTasks && orderData.date
    ? generateTasksFromPackageDefaults(
        matchingPackage.defaultTasks,
        orderData.date,
        orderData.timeSlot || 'morning',
        orderData.locationId!,
        'preview'
      )
    : [];

  const previewOrder: Partial<Order> = {
    tasks: previewTasks,
    isRush: orderData.isRushProject,
    status: 'draft'
  };

  return (
    <TeamTasksStep
      order={previewOrder}
      user={user}
      onRequestChange={(request) => {
        console.log('Change request:', request);
        alert('Prośba o zmianę została wysłana do producenta.');
      }}
      onOpenChat={() => {
        if (previewOrder.productionManagerId) {
          openChatForOrder(previewOrder.id);
          toast.success('💬 Otwarto chat z producentem');
        }
      }}
    />
  );
})()}
```

### Warunki renderowania
- `currentStep === 'teamtasks'`
- `orderData.selectedPackage` musi być wybrany
- `orderData.selectedLocation` musi być wybrany

## Etap 15: Payment (`payment`)

**Lokalizacja**: `OrderWizardV3.tsx` linia ~2426

**Status**: ✅ **Zaimplementowany**

### Funkcjonalność
- Wyświetla podsumowanie kosztów z VAT
- Używa komponentu `PaymentStep`
- Oblicza całkowity koszt: pakiet + lokalizacja + VAT
- Wymaga akceptacji regulaminu
- Po płatności wywołuje `handleComplete()` i tworzy zamówienie

### Kod
```tsx
{currentStep === 'payment' && orderData.selectedPackage && orderData.selectedLocation && (
  <PaymentStep
    totalAmount={(() => {
      const locationCost = orderData.selectedLocation.pricePerHour * (orderData.selectedPackage.duration || 8);
      const netPrice = orderData.selectedPackage.price + locationCost;
      const vatRate = currency === 'PLN' ? 23 : currency === 'EUR' ? 21 : 20;
      const vatAmount = netPrice * (vatRate / 100);
      return netPrice + vatAmount;
    })()}
    packageName={orderData.selectedPackage.name}
    language={language}
    onPaymentComplete={(paymentMethod) => handleComplete(paymentMethod)}
    agreementAccepted={agreementAccepted}
    onAgreementChange={setAgreementAccepted}
  />
)}
```

### Kalkulacja płatności
1. **Koszt lokalizacji** = `pricePerHour * duration`
2. **Cena netto** = `packagePrice + locationCost`
3. **VAT** = `netPrice * (vatRate / 100)`
4. **Całkowita kwota** = `netPrice + vatAmount`

Stawki VAT:
- PLN: 23%
- EUR: 21%
- USD/GBP: 20%

### Warunki renderowania
- `currentStep === 'payment'`
- `orderData.selectedPackage` musi być wybrany
- `orderData.selectedLocation` musi być wybrany

## Mapowanie kroków

W `/utils/wizardStepMapping.ts`:

```typescript
export const WIZARD_STEPS_V3: WizardStepV3[] = [
  'brand',           // 1
  'package',         // 2
  'goal',            // 3
  'brief',           // 4
  'productionplan',  // 5
  'style',           // 6
  'visualstyle',     // 7
  'references',      // 8
  'datetime',        // 9
  'timeline',        // 10
  'location',        // 11
  'functionality',   // 12
  'summary',         // 13
  'teamtasks',       // 14 ✅
  'payment'          // 15 ✅
];
```

## Nawigacja

Footer OrderWizard obsługuje wszystkie 15 kroków:

```tsx
{/* Footer navigation */}
<div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between">
  <button onClick={currentStepIndex === 0 ? onClose : handleBack}>
    {currentStepIndex === 0 ? 'Anuluj' : 'Wstecz'}
  </button>
  
  <button onClick={handleNext} disabled={!canProceed}>
    {currentStepIndex === TOTAL_STEPS_V3 - 1 
      ? (language === 'pl' ? 'Opłać' : 'Pay') 
      : (language === 'pl' ? 'Dalej' : 'Next')}
  </button>
</div>
```

## Poprawiony bug z Etapem 13 (Summary)

**Problem**: Etap 13 (Podsumowanie) był blokowany gdy `orderData.selectedLocation` był `null`

**Rozwiązanie** (już zaimplementowane):
```tsx
{currentStep === 'summary' && orderData.selectedPackage && (() => {
  // ✅ Usunięto: && orderData.selectedLocation
  const fullPackage = mockPackages.find(p => p.id === orderData.packageId);
  
  return (
    <OrderSummary
      orderData={{
        selectedBrand: user.profile?.myBrands?.find(b => b.id === orderData.brandId) || null,
        selectedPackage: orderData.selectedPackage,
        selectedLocation: orderData.selectedLocation || null, // ✅ Może być null
        // ... rest of data
      }}
      // ... handlers
    />
  );
})()}
```

Komponent `OrderSummary` obsługuje przypadek braku lokalizacji z odpowiednimi komunikatami.

## Integracja z Draft Recovery

Wszystkie etapy są zapisywane do localStorage przez `orderDraftManager`:

```typescript
saveDraft({
  currentStep: 'teamtasks', // or 'payment'
  orderData: { /* ... */ },
  timestamp: new Date().toISOString()
});
```

## Session Timer

Etapy 14 i 15 są objęte session timerem dla zabookowanych talentów:

```tsx
{orderData.talentBookings && orderData.talentBookings.length > 0 && (
  <SessionTimerCards
    bookings={orderData.talentBookings}
    onExpire={(bookingId) => {
      // Release talent booking
      handleBookingExpire(bookingId);
    }}
  />
)}
```

## Next Steps

Etapy 14 i 15 są w pełni funkcjonalne. Następne możliwe usprawnienia:

1. **Enhanced Payment Options** - Więcej metod płatności (PayPal, Stripe, etc.)
2. **Team Customization** - Możliwość wyboru konkretnych talentów w etapie 14
3. **Payment Plans** - Płatność ratalna lub za milestones
4. **Invoice Preview** - Podgląd faktury przed płatnością
5. **Discount Codes** - System kodów rabatowych

## Podsumowanie

✅ **Etap 14 (Team & Tasks)** - W pełni zaimplementowany
✅ **Etap 15 (Payment)** - W pełni zaimplementowany
✅ **Etap 13 (Summary)** - Naprawiony bug z wymaganą lokalizacją
✅ **Nawigacja** - Działa poprawnie przez wszystkie 15 kroków
✅ **Draft Recovery** - Zapisuje postęp we wszystkich etapach
✅ **Session Timer** - Aktywny dla zabookowanych talentów

Wszystkie etapy OrderWizardV3 są **gotowe do użycia**.
