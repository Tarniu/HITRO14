/**
 * PM NOTIFICATION SERVICE
 * 
 * Handles all PM-related notifications:
 * - Email notifications (offer sent, reminder, expired)
 * - In-app notifications
 * - Admin escalation alerts
 */

import { Order, PMDeclineReason } from '../types/core';
import { getTimeUntilDeadline, getDeclineReasonLabel } from '../utils/pmSLAUtils';

export type PMNotificationType = 
  | 'PM_OFFER_SENT'
  | 'PM_OFFER_REMINDER'
  | 'PM_OFFER_EXPIRED'
  | 'PM_ACCEPTED'
  | 'PM_DECLINED'
  | 'PM_ADMIN_ESCALATION';

export type PMNotification = {
  id: string;
  type: PMNotificationType;
  recipientId: string;
  recipientEmail: string;
  orderId: string;
  orderNumber: string;
  subject: string;
  body: string;
  ctaUrl?: string;
  ctaText?: string;
  createdAt: string;
  sentAt?: string;
  readAt?: string;
};

// In-memory notification queue (in production: use Redis/DB)
const notificationQueue: PMNotification[] = [];

/**
 * Send PM offer notification
 */
export function sendPMOfferNotification(
  order: Order,
  pmId: string,
  pmName: string,
  pmEmail: string,
  language: 'pl' | 'en' = 'pl'
): PMNotification {
  const deadlineFormatted = order.pmOfferDeadline 
    ? new Date(order.pmOfferDeadline).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';
  
  const compensation = order.productionManagerCompensation?.estimatedTotal 
    ? new Intl.NumberFormat(language === 'pl' ? 'pl-PL' : 'en-US', {
        style: 'currency',
        currency: order.productionManagerCompensation.currency || 'PLN'
      }).format(order.productionManagerCompensation.estimatedTotal)
    : '';

  const notification: PMNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'PM_OFFER_SENT',
    recipientId: pmId,
    recipientEmail: pmEmail,
    orderId: order.id,
    orderNumber: order.orderNumber,
    subject: language === 'pl'
      ? `🎬 Nowy projekt do objęcia — decyzja do ${deadlineFormatted}`
      : `🎬 New Project Offer — decision by ${deadlineFormatted}`,
    body: language === 'pl'
      ? `Cześć ${pmName},\n\nMamy dla Ciebie nowy projekt do prowadzenia!\n\n📋 Projekt: ${order.packageName}\n👤 Klient: ${order.clientName}\n💰 Wynagrodzenie: ${compensation}\n⏰ Decyzja do: ${deadlineFormatted}\n\nJeśli nie odpowiesz do deadline, projekt zostanie automatycznie przekazany innemu opiekunowi — żeby klient nie czekał.\n\nKliknij poniżej, żeby przejrzeć szczegóły i zdecydować.`
      : `Hi ${pmName},\n\nWe have a new project for you to manage!\n\n📋 Project: ${order.packageName}\n👤 Client: ${order.clientName}\n💰 Compensation: ${compensation}\n⏰ Decision by: ${deadlineFormatted}\n\nIf you don't respond by the deadline, the project will be automatically reassigned to ensure the client doesn't wait.\n\nClick below to review details and decide.`,
    ctaUrl: `/talent/projects/${order.id}/accept`,
    ctaText: language === 'pl' ? 'Przejdź do oferty' : 'Go to Offer',
    createdAt: new Date().toISOString(),
    sentAt: new Date().toISOString()
  };

  notificationQueue.push(notification);
  
  // TODO: Send actual email via SendGrid/Resend/etc
  console.log('📧 [Email] PM Offer Sent:', {
    to: pmEmail,
    subject: notification.subject,
    orderId: order.id
  });

  return notification;
}

/**
 * Send PM offer reminder (30 min before deadline)
 */
export function sendPMOfferReminder(
  order: Order,
  pmId: string,
  pmName: string,
  pmEmail: string,
  language: 'pl' | 'en' = 'pl'
): PMNotification {
  const timeRemaining = order.pmOfferDeadline 
    ? getTimeUntilDeadline(order.pmOfferDeadline)
    : null;

  const notification: PMNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'PM_OFFER_REMINDER',
    recipientId: pmId,
    recipientEmail: pmEmail,
    orderId: order.id,
    orderNumber: order.orderNumber,
    subject: language === 'pl'
      ? `⏰ Przypomnienie: projekt "${order.packageName}" — zostało ${timeRemaining?.totalMinutes || 30} minut`
      : `⏰ Reminder: project "${order.packageName}" — ${timeRemaining?.totalMinutes || 30} minutes left`,
    body: language === 'pl'
      ? `Cześć ${pmName},\n\nPrzypominamy, że czeka na Twoją decyzję projekt "${order.packageName}".\n\n⏰ Deadline: ${timeRemaining?.totalMinutes || 30} minut\n\nJeśli nie zdecydujesz, projekt zostanie automatycznie przekazany innemu opiekunowi.`
      : `Hi ${pmName},\n\nJust a reminder that project "${order.packageName}" is waiting for your decision.\n\n⏰ Deadline: ${timeRemaining?.totalMinutes || 30} minutes\n\nIf you don't decide, the project will be automatically reassigned.`,
    ctaUrl: `/talent/projects/${order.id}/accept`,
    ctaText: language === 'pl' ? 'Zdecyduj teraz' : 'Decide Now',
    createdAt: new Date().toISOString(),
    sentAt: new Date().toISOString()
  };

  notificationQueue.push(notification);
  
  console.log('📧 [Email] PM Offer Reminder:', {
    to: pmEmail,
    subject: notification.subject,
    minutesLeft: timeRemaining?.totalMinutes
  });

  return notification;
}

/**
 * Send PM offer expired notification
 */
export function sendPMOfferExpiredNotification(
  order: Order,
  pmId: string,
  pmName: string,
  pmEmail: string,
  language: 'pl' | 'en' = 'pl'
): PMNotification {
  const notification: PMNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'PM_OFFER_EXPIRED',
    recipientId: pmId,
    recipientEmail: pmEmail,
    orderId: order.id,
    orderNumber: order.orderNumber,
    subject: language === 'pl'
      ? `⌛ Oferta wygasła: "${order.packageName}"`
      : `⌛ Offer Expired: "${order.packageName}"`,
    body: language === 'pl'
      ? `Cześć ${pmName},\n\nOferta prowadzenia projektu "${order.packageName}" wygasła.\n\nProjekt został automatycznie przekazany innemu opiekunowi produkcji.\n\nJeśli to pomyłka, skontaktuj się z nami.`
      : `Hi ${pmName},\n\nThe offer to manage project "${order.packageName}" has expired.\n\nThe project has been automatically reassigned to another production manager.\n\nIf this was a mistake, please contact us.`,
    createdAt: new Date().toISOString(),
    sentAt: new Date().toISOString()
  };

  notificationQueue.push(notification);
  
  console.log('📧 [Email] PM Offer Expired:', {
    to: pmEmail,
    subject: notification.subject
  });

  return notification;
}

/**
 * Send admin escalation notification (3x reject)
 */
export function sendAdminEscalationNotification(
  order: Order,
  adminEmail: string,
  rejectCount: number,
  language: 'pl' | 'en' = 'pl'
): PMNotification {
  const rejectedPMs = order.pmAssignmentHistory
    ?.filter(e => e.decision === 'REJECTED')
    .map(e => `${e.talentName} (${getDeclineReasonLabel(e.declineReason || 'OTHER', language)})`)
    .join(', ') || '';

  const notification: PMNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'PM_ADMIN_ESCALATION',
    recipientId: 'admin',
    recipientEmail: adminEmail,
    orderId: order.id,
    orderNumber: order.orderNumber,
    subject: language === 'pl'
      ? `🚨 ESKALACJA: ${rejectCount}x odrzucenie projektu "${order.packageName}"`
      : `🚨 ESCALATION: ${rejectCount}x project rejection "${order.packageName}"`,
    body: language === 'pl'
      ? `WYMAGANA RĘCZNA INTERWENCJA\n\nProjekt "${order.packageName}" (${order.orderNumber}) został odrzucony przez ${rejectCount} opiekunów:\n\n${rejectedPMs}\n\nKlient: ${order.clientName}\nWartość: ${order.totalPrice ? new Intl.NumberFormat('pl-PL', { style: 'currency', currency: order.currency || 'PLN' }).format(order.totalPrice) : 'N/A'}\n\nPrzejdź do panelu admina i przypisz ręcznie opiekuna lub zadzwoń do kandydatów.`
      : `MANUAL INTERVENTION REQUIRED\n\nProject "${order.packageName}" (${order.orderNumber}) has been rejected by ${rejectCount} production managers:\n\n${rejectedPMs}\n\nClient: ${order.clientName}\nValue: ${order.totalPrice ? new Intl.NumberFormat('en-US', { style: 'currency', currency: order.currency || 'PLN' }).format(order.totalPrice) : 'N/A'}\n\nGo to admin panel and manually assign a production manager or call candidates.`,
    ctaUrl: `/admin/orders/${order.id}`,
    ctaText: language === 'pl' ? 'Przypisz ręcznie' : 'Assign Manually',
    createdAt: new Date().toISOString(),
    sentAt: new Date().toISOString()
  };

  notificationQueue.push(notification);
  
  console.log('🚨 [Email] Admin Escalation:', {
    to: adminEmail,
    subject: notification.subject,
    rejectCount
  });

  return notification;
}

/**
 * Get all notifications for a user
 */
export function getNotifications(userId: string): PMNotification[] {
  return notificationQueue.filter(n => n.recipientId === userId);
}

/**
 * Mark notification as read
 */
export function markNotificationAsRead(notificationId: string): boolean {
  const notification = notificationQueue.find(n => n.id === notificationId);
  if (notification) {
    notification.readAt = new Date().toISOString();
    return true;
  }
  return false;
}

/**
 * Get unread count for user
 */
export function getUnreadCount(userId: string): number {
  return notificationQueue.filter(n => n.recipientId === userId && !n.readAt).length;
}

/**
 * Clear old notifications (older than 30 days)
 */
export function clearOldNotifications(): number {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const initialLength = notificationQueue.length;
  const filtered = notificationQueue.filter(n => new Date(n.createdAt) > thirtyDaysAgo);
  notificationQueue.length = 0;
  notificationQueue.push(...filtered);
  
  return initialLength - filtered.length;
}
