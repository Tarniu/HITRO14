/**
 * HITRO REBRAND - LIVE EXAMPLES
 * 
 * Przykłady implementacji nowego brandingu w kluczowych komponentach
 * Skopiuj i wklej do odpowiednich plików
 */

import { NextBestActionCard, ProductionManagerNote, ServiceLevelBadge, SectionHeading, AlertBanner } from './components/ui/hitro-ui';

// ============================================
// EXAMPLE 1: Client Dashboard - Next Best Action
// File: /components/ClientDashboard.tsx
// Location: Na samej górze dashboardu, przed listą projektów
// ============================================

function ClientDashboardExample({ activeOrders, language, setSelectedOrder }) {
  // Determine what the client needs to do next
  const getNextAction = () => {
    // Find first order that needs action
    const needsPayment = activeOrders.find(o => o.paymentStatus !== 'PAID');
    const needsTeamApproval = activeOrders.find(o => o.status === 'needs_admin_review');
    const needsBriefCompletion = activeOrders.find(o => !o.brief || o.brief.completenessScore < 70);
    
    if (needsPayment) {
      return {
        type: 'payment',
        order: needsPayment,
        title: language === 'pl' ? 'Projekt czeka na opłacenie' : 'Project awaiting payment',
        description: language === 'pl' 
          ? `Aby rozpocząć produkcję "${needsPayment.packageName}", opłać projekt.`
          : `To start production on "${needsPayment.packageName}", please complete payment.`,
        reason: language === 'pl'
          ? 'Bez opłacenia nie możemy uruchomić ekipy.'
          : 'We cannot start the team without payment.',
        ctaLabel: language === 'pl' ? 'Opłać projekt' : 'Pay now',
        variant: 'critical' as const
      };
    }
    
    if (needsTeamApproval) {
      return {
        type: 'team_approval',
        order: needsTeamApproval,
        title: language === 'pl' ? 'Potrzebna Twoja decyzja' : 'Your decision needed',
        description: language === 'pl'
          ? 'Dobraliśmy ekipę do Twojego projektu.'
          : 'We\'ve selected a team for your project.',
        reason: language === 'pl'
          ? 'Bez Twojej akceptacji nie możemy uruchomić produkcji.'
          : 'We cannot start production without your approval.',
        ctaLabel: language === 'pl' ? 'Przejrzyj propozycję' : 'Review proposal',
        variant: 'action' as const
      };
    }
    
    if (needsBriefCompletion) {
      return {
        type: 'brief',
        order: needsBriefCompletion,
        title: language === 'pl' ? 'Uzupełnij brief' : 'Complete brief',
        description: language === 'pl'
          ? 'Brief jest wypełniony w 45%. Im więcej szczegółów, tym lepiej dobierzemy ekipę.'
          : 'Brief is 45% complete. More details help us match the perfect team.',
        reason: language === 'pl'
          ? 'Pełny brief przyspiesza matching i redukuje poprawki.'
          : 'Complete brief speeds up matching and reduces revisions.',
        ctaLabel: language === 'pl' ? 'Uzupełnij teraz' : 'Complete now',
        variant: 'info' as const
      };
    }
    
    return null;
  };
  
  const nextAction = getNextAction();
  
  return (
    <div className="max-w-7xl mx-auto p-6">
      {/* Next Best Action Card - NOWY BRANDING */}
      {nextAction && (
        <div className="mb-8">
          <NextBestActionCard
            title={nextAction.title}
            description={nextAction.description}
            reason={nextAction.reason}
            ctaLabel={nextAction.ctaLabel}
            ctaAction={() => setSelectedOrder(nextAction.order)}
            variant={nextAction.variant}
            language={language}
          />
        </div>
      )}
      
      {/* Rest of dashboard... */}
    </div>
  );
}

// ============================================
// EXAMPLE 2: Project Overview - Production Manager Note
// File: /components/OrderDetailView.tsx  
// Location: W sekcji Overview, po statusie projektu
// ============================================

function ProjectOverviewExample({ order, language }) {
  return (
    <div className="space-y-6">
      {/* Status section */}
      <div>{/* existing status */}</div>
      
      {/* Production Manager Note - NOWY BRANDING */}
      {order.productionManagerId && (
        <ProductionManagerNote
          managerName={order.productionManagerName || 'Kamil Kowalski'}
          managerAvatar={order.productionManagerAvatar}
          message={
            language === 'pl'
              ? 'Czekamy na Twoją akceptację ekipy. Kiedy potwierdzisz, zaczynamy casting i rezerwacje.'
              : 'We are waiting for your team approval. Once confirmed, we start casting and bookings.'
          }
          cta={{
            label: language === 'pl' ? 'Napisz do mnie' : 'Message me',
            action: () => {/* open chat */}
          }}
          language={language}
        />
      )}
      
      {/* Rest of overview */}
    </div>
  );
}

// ============================================
// EXAMPLE 3: Filmshop Package Card - Service Level Badge
// File: /components/FilmshopPage.tsx
// Location: W card nagłówku pakietu
// ============================================

function FilmshopPackageCardExample({ pkg, language }) {
  return (
    <div className="p-8 bg-white rounded-2xl shadow-sm border border-gray-200 hover:shadow-lg transition-shadow">
      {/* Cover image */}
      <div className="aspect-video rounded-xl overflow-hidden mb-6">
        <img src={pkg.coverImage} alt={pkg.name} className="w-full h-full object-cover" />
      </div>
      
      {/* Title + Service Level - NOWY BRANDING */}
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-2xl text-gray-900">{pkg.name}</h3>
        {/* Pokaż Service Level TYLKO jeśli nie Standard */}
        {pkg.serviceLevel && pkg.serviceLevel !== 'STANDARD' && (
          <ServiceLevelBadge 
            level={pkg.serviceLevel} 
            language={language} 
            showTooltip 
          />
        )}
      </div>
      
      {/* Description with breathing room - NOWY BRANDING */}
      <p className="text-gray-600 mb-6 leading-relaxed">{pkg.description}</p>
      
      {/* Rest of card... */}
    </div>
  );
}

// ============================================
// EXAMPLE 4: Order Card - Remove Premium Badge
// File: /components/OrderCard.tsx
// Location: Remove any "Premium" badges on orders
// ============================================

function OrderCardExample({ order, language }) {
  return (
    <div className="p-6 rounded-xl border border-gray-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg text-gray-900">{order.packageName}</h3>
          <p className="text-sm text-gray-600">{order.locationName}</p>
        </div>
        
        {/* Service Level badge (jeśli projekt ma Concierge/Executive) - NOWY BRANDING */}
        {order.serviceLevel && order.serviceLevel !== 'STANDARD' && (
          <ServiceLevelBadge level={order.serviceLevel} language={language} />
        )}
        
        {/* 
        ❌ USUŃ TO:
        {order.isPremium && <Badge>Premium</Badge>}
        */}
      </div>
      
      {/* Rest of card */}
    </div>
  );
}

// ============================================
// EXAMPLE 5: Alert Banners - Calm Tone
// File: Anywhere you show alerts/warnings
// ============================================

function AlertExamples({ language }) {
  return (
    <div className="space-y-4">
      {/* Info - spokojny ton */}
      <AlertBanner
        variant="info"
        title={language === 'pl' ? 'Brief w trakcie uzupełniania' : 'Brief in progress'}
        message={language === 'pl'
          ? 'Im więcej szczegółów podasz, tym lepiej dobierzemy ekipę i dokładniej wycenimy projekt.'
          : 'More details help us match the perfect team and provide accurate pricing.'}
        cta={{
          label: language === 'pl' ? 'Uzupełnij brief' : 'Complete brief',
          action: () => {}
        }}
      />
      
      {/* Action needed - wspierający ton */}
      <AlertBanner
        variant="action"
        title={language === 'pl' ? 'Potrzebna Twoja akceptacja' : 'Your approval needed'}
        message={language === 'pl'
          ? 'Czekamy na Twoją decyzję, żeby ruszyć dalej z projektem.'
          : 'We need your decision to move forward with the project.'}
        cta={{
          label: language === 'pl' ? 'Zobacz propozycję' : 'View proposal',
          action: () => {}
        }}
      />
      
      {/* Critical - jasny ale nie agresywny */}
      <AlertBanner
        variant="critical"
        title={language === 'pl' ? 'Projekt wstrzymany' : 'Project on hold'}
        message={language === 'pl'
          ? 'Nie możemy kontynuować bez opłacenia projektu. Opłać teraz, żeby uruchomić ekipę.'
          : 'We cannot continue without payment. Pay now to activate the team.'}
        cta={{
          label: language === 'pl' ? 'Opłać projekt' : 'Pay now',
          action: () => {}
        }}
      />
    </div>
  );
}

// ============================================
// EXAMPLE 6: Section Headings - Generous Spacing
// File: Wszędzie gdzie są sekcje
// ============================================

function SectionHeadingExample({ language }) {
  return (
    <div className="space-y-12"> {/* Duży spacing między sekcjami */}
      
      <div>
        <SectionHeading
          title={language === 'pl' ? 'Twoje projekty' : 'Your projects'}
          subtitle={language === 'pl' 
            ? 'Aktywne produkcje i ich postęp w czasie rzeczywistym'
            : 'Active productions and their progress in real-time'}
          action={{
            label: language === 'pl' ? 'Nowy projekt' : 'New project',
            onClick: () => {}
          }}
        />
        {/* Project cards */}
      </div>
      
      <div>
        <SectionHeading
          title={language === 'pl' ? 'Twoje rozliczenia' : 'Your payments'}
          subtitle={language === 'pl'
            ? 'Przejrzyste podsumowanie opłat i rozliczeń'
            : 'Transparent summary of fees and payments'}
        />
        {/* Payment timeline */}
      </div>
      
    </div>
  );
}

// ============================================
// EXAMPLE 7: Microcopy Updates - Voice Changes
// Find and replace throughout the app
// ============================================

const MicrocopyExamples = {
  // ❌ OLD → ✅ NEW
  
  // Errors become helpful
  errors: {
    old: 'Błąd: Brak dostępności',
    new: 'Nie możemy jeszcze dobrać ekipy. Brakuje informacji o Twojej dostępności.'
  },
  
  // "Must" becomes "need"
  requirements: {
    old: 'Musisz uzupełnić brief',
    new: 'Żeby ruszyć dalej, potrzebujemy pełniejszego briefu'
  },
  
  // No talent found
  matching: {
    old: 'Brak talent found',
    new: 'Nie możemy jeszcze dobrać ekipy'
  },
  
  // Premium → Service level
  serviceLevel: {
    old: 'Premium Client',
    new: 'Projekt z obsługą Concierge'
  },
  
  // Penalties → Additional costs
  fees: {
    old: 'Kara za opóźnienie',
    new: 'Dodatkowy koszt związany z przesunięciem terminu'
  }
};

// ============================================
// EXAMPLE 8: Loyalty Card - Remove "Premium" Tier
// File: /components/rewards/ClientLoyaltyCard.tsx
// ============================================

function LoyaltyCardExample({ tier, benefits, language }) {
  // Tier display bez "Premium" (teraz jest STANDARD, LOYAL, VIP)
  const getTierLabel = (tier: string) => {
    switch(tier) {
      case 'VIP':
        return { 
          label: 'VIP Partner', 
          desc: language === 'pl' 
            ? 'Nasz najbardziej ceniony partner' 
            : 'Our most valued partner',
          color: 'from-amber-500 to-orange-500'
        };
      case 'LOYAL':
        return {
          label: language === 'pl' ? 'Stały Klient' : 'Loyal Client',
          desc: language === 'pl'
            ? 'Dziękujemy za zaufanie'
            : 'Thank you for your trust',
          color: 'from-indigo-500 to-purple-500'
        };
      case 'STANDARD':
      default:
        return {
          label: language === 'pl' ? 'Klient' : 'Client',
          desc: language === 'pl'
            ? 'Witaj w HITRO'
            : 'Welcome to HITRO',
          color: 'from-gray-500 to-gray-600'
        };
    }
  };
  
  const tierInfo = getTierLabel(tier);
  
  return (
    <div className={`p-6 rounded-xl bg-gradient-to-r ${tierInfo.color} text-white`}>
      <h3 className="text-lg font-medium mb-1">{tierInfo.label}</h3>
      <p className="text-sm opacity-90">{tierInfo.desc}</p>
      {/* Benefits list */}
    </div>
  );
}

// ============================================
// IMPLEMENTATION CHECKLIST
// ============================================

/*
✅ DONE:
1. Data model changes (ServiceLevel type, removed PREMIUM tier)
2. HITRO UI Kit created (/components/ui/hitro-ui.tsx)
3. UpsellServiceCard - changed "Premium" to "Dedykowana pomoc"

🔄 TODO (copy examples above):
1. Add NextBestActionCard to ClientDashboard
2. Add ProductionManagerNote to OrderDetailView
3. Add ServiceLevelBadge to FilmshopPage packages
4. Remove "Premium" badge from OrderCard
5. Update all AlertBanners to calm tone
6. Add SectionHeading with generous spacing
7. Find/replace all microcopy (use MicrocopyExamples)
8. Update LoyaltyCard to remove "Premium" tier

🎯 PRIORITY:
- Start with ClientDashboard (most visible)
- Then Filmshop (sales funnel)
- Then order details
- Finally: microcopy sweep

📚 REFERENCE:
- Brand Voice: /REBRAND_IMPLEMENTATION_GUIDE.md
- UI Components: /components/ui/hitro-ui.tsx
- Examples: This file
*/

export {};
