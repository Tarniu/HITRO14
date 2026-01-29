/**
 * useNextBestAction Hook
 * 
 * Determines what the user should do next based on their orders
 * Following HITRO brand formula: Co się dzieje + Dlaczego + Co dalej
 */

import { Order } from '../App';

type NextAction = {
  type: 'payment' | 'team_approval' | 'brief' | 'feedback' | 'license_approval' | 'start_confirmation' | null;
  order: Order | null;
  title: string;
  description: string;
  reason: string;
  ctaLabel: string;
  variant: 'info' | 'action' | 'critical';
};

export function useNextBestAction(orders: Order[], language: 'pl' | 'en' = 'pl'): NextAction {
  // Priority order: payment → team approval → brief → feedback → license → start confirmation
  
  // 1. CRITICAL: Unpaid orders
  const needsPayment = orders.find(o => 
    o.paymentStatus !== 'PAID' && 
    (o.status === 'pending' || o.status === 'confirmed') &&
    o.paymentMethod !== 'order_now_pay_later'
  );
  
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
      variant: 'critical'
    };
  }
  
  // 2. ACTION: Team approval needed
  const needsTeamApproval = orders.find(o => 
    o.status === 'needs_admin_review' && 
    o.paymentStatus === 'PAID'
  );
  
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
      variant: 'action'
    };
  }
  
  // 3. INFO: Brief incomplete
  const needsBriefCompletion = orders.find(o => {
    if (o.status === 'cancelled' || o.status === 'completed') return false;
    if (!o.brief) return true;
    const score = o.brief.completenessScore || 0;
    return score < 70;
  });
  
  if (needsBriefCompletion) {
    const score = needsBriefCompletion.brief?.completenessScore || 0;
    return {
      type: 'brief',
      order: needsBriefCompletion,
      title: language === 'pl' ? 'Uzupełnij brief' : 'Complete brief',
      description: language === 'pl'
        ? `Brief jest wypełniony w ${score}%. Im więcej szczegółów, tym lepiej dobierzemy ekipę.`
        : `Brief is ${score}% complete. More details help us match the perfect team.`,
      reason: language === 'pl'
        ? 'Pełny brief przyspiesza matching i redukuje poprawki.'
        : 'Complete brief speeds up matching and reduces revisions.',
      ctaLabel: language === 'pl' ? 'Uzupełnij teraz' : 'Complete now',
      variant: 'info'
    };
  }
  
  // 4. ACTION: Pending license approval
  const needsLicenseApproval = orders.find(o => 
    o.licensingStatus === 'PENDING_CLIENT_DECISION'
  );
  
  if (needsLicenseApproval) {
    return {
      type: 'license_approval',
      order: needsLicenseApproval,
      title: language === 'pl' ? 'Akceptacja licencji muzycznych' : 'Music license approval',
      description: language === 'pl'
        ? 'Przygotowaliśmy propozycję licencji do Twojego projektu.'
        : 'We\'ve prepared a license proposal for your project.',
      reason: language === 'pl'
        ? 'Bez licencji nie możemy legalnie dostarczyć materiału.'
        : 'We cannot legally deliver without licenses.',
      ctaLabel: language === 'pl' ? 'Zobacz propozycję' : 'Review proposal',
      variant: 'action'
    };
  }
  
  // 5. ACTION: Awaiting start confirmation (Order Now Pay Later)
  const needsStartConfirmation = orders.find(o => 
    o.status === 'awaiting_start_confirmation' &&
    o.paymentMethod === 'order_now_pay_later'
  );
  
  if (needsStartConfirmation) {
    return {
      type: 'start_confirmation',
      order: needsStartConfirmation,
      title: language === 'pl' ? 'Gotowe do startu' : 'Ready to start',
      description: language === 'pl'
        ? 'Wszystko przygotowane: ekipa, lokacja, brief. Możemy rozpocząć.'
        : 'Everything prepared: team, location, brief. We can start.',
      reason: language === 'pl'
        ? 'Potwierdź start żeby uruchomić produkcję.'
        : 'Confirm start to begin production.',
      ctaLabel: language === 'pl' ? 'Potwierdź start projektu' : 'Confirm project start',
      variant: 'action'
    };
  }
  
  // 6. INFO: Client feedback needed
  const needsFeedback = orders.find(o => {
    const clientTasks = (o.tasks || []).filter(t => 
      (t.ownerType === 'CLIENT' || t.taskOwnerType === 'CLIENT') && 
      t.status !== 'DONE' && 
      t.status !== 'CANCELLED'
    );
    return clientTasks.length > 0;
  });
  
  if (needsFeedback) {
    const clientTasks = (needsFeedback.tasks || []).filter(t => 
      (t.ownerType === 'CLIENT' || t.taskOwnerType === 'CLIENT') && 
      t.status !== 'DONE'
    );
    const taskCount = clientTasks.length;
    
    return {
      type: 'feedback',
      order: needsFeedback,
      title: language === 'pl' ? 'Czekamy na Twój feedback' : 'Awaiting your feedback',
      description: language === 'pl'
        ? `Masz ${taskCount} ${taskCount === 1 ? 'zadanie' : 'zadania'} do sprawdzenia.`
        : `You have ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'} to review.`,
      reason: language === 'pl'
        ? 'Kiedy dostaniemy feedback, ekipa wznawia pracę.'
        : 'Once we receive feedback, the team resumes work.',
      ctaLabel: language === 'pl' ? 'Dodaj feedback' : 'Add feedback',
      variant: 'info'
    };
  }
  
  // No action needed - all good!
  return {
    type: null,
    order: null,
    title: '',
    description: '',
    reason: '',
    ctaLabel: '',
    variant: 'info'
  };
}
