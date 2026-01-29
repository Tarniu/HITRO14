/**
 * PM SLA MONITOR HOOK
 * 
 * Background monitoring of PM offer SLAs:
 * - Check for expired offers every 30 seconds
 * - Send reminder 30 min before deadline
 * - Auto-trigger reassignment on expiry
 */

import { useEffect, useRef } from 'react';
import { Order } from '../types/core';
import { isPMOfferExpired, getTimeUntilDeadline } from '../utils/pmSLAUtils';
import { sendPMOfferReminder } from '../services/pmNotificationService';

type PMSLAMonitorProps = {
  orders: Order[];
  onOfferExpired: (orderId: string) => void;
  enabled?: boolean;
};

export function usePMSLAMonitor({ 
  orders, 
  onOfferExpired,
  enabled = true 
}: PMSLAMonitorProps) {
  const remindersSentRef = useRef<Set<string>>(new Set());
  const expiredProcessedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!enabled) return;

    const checkSLAs = () => {
      const now = new Date();
      
      orders.forEach(order => {
        // Only check orders with PENDING_ACCEPTANCE status
        if (order.productionManagerAssignmentStatus !== 'PENDING_ACCEPTANCE') {
          return;
        }

        if (!order.pmOfferDeadline || !order.productionManagerId) {
          return;
        }

        const orderId = order.id;
        const deadline = order.pmOfferDeadline;

        // Check if expired
        if (isPMOfferExpired(deadline)) {
          // Only process once
          if (!expiredProcessedRef.current.has(orderId)) {
            console.log(`⏰ [SLA Monitor] Offer expired for order ${order.orderNumber}`);
            expiredProcessedRef.current.add(orderId);
            onOfferExpired(orderId);
          }
          return;
        }

        // Check if we need to send reminder (30 min before deadline)
        const timeRemaining = getTimeUntilDeadline(deadline);
        if (timeRemaining && timeRemaining.totalMinutes <= 30 && timeRemaining.totalMinutes > 0) {
          // Only send reminder once
          if (!remindersSentRef.current.has(orderId)) {
            console.log(`🔔 [SLA Monitor] Sending reminder for order ${order.orderNumber} (${timeRemaining.totalMinutes} min left)`);
            
            remindersSentRef.current.add(orderId);
            
            // Send reminder notification
            if (order.productionManagerName && order.productionManagerEmail) {
              sendPMOfferReminder(
                order,
                order.productionManagerId,
                order.productionManagerName,
                order.productionManagerEmail
              );
            }
          }
        }
      });
    };

    // Initial check
    checkSLAs();

    // Check every 30 seconds
    const interval = setInterval(checkSLAs, 30000);

    return () => clearInterval(interval);
  }, [orders, onOfferExpired, enabled]);

  // Cleanup refs when orders change significantly
  useEffect(() => {
    // Remove processed IDs for orders that are no longer PENDING_ACCEPTANCE
    const pendingIds = new Set(
      orders
        .filter(o => o.productionManagerAssignmentStatus === 'PENDING_ACCEPTANCE')
        .map(o => o.id)
    );

    // Clean up expired processed
    expiredProcessedRef.current.forEach(id => {
      if (!pendingIds.has(id)) {
        expiredProcessedRef.current.delete(id);
      }
    });

    // Clean up reminders sent
    remindersSentRef.current.forEach(id => {
      if (!pendingIds.has(id)) {
        remindersSentRef.current.delete(id);
      }
    });
  }, [orders]);
}
