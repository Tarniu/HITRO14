/**
 * USE DYNAMIC LOAD SCORE HOOK
 * 
 * Monitors order changes and recalculates load score dynamically
 */

import { useEffect, useRef } from 'react';
import { Order } from '../types/core';
import { calculateLoadScore, mapScoreToUnits } from '../services/pmLoadScoreService';
import { toast } from 'sonner';

type LoadScoreChangeCallback = (params: {
  orderId: string;
  previousScore: number;
  newScore: number;
  previousUnits: number;
  newUnits: number;
  unitsChange: number;
}) => void;

type UseDynamicLoadScoreOptions = {
  order: Order;
  onScoreChange?: LoadScoreChangeCallback;
  onCapacityIncrease?: (orderId: string, unitsChange: number) => void;
  language?: 'pl' | 'en';
  showToast?: boolean;
};

/**
 * Hook that monitors order changes and recalculates load score
 */
export function useDynamicLoadScore({
  order,
  onScoreChange,
  onCapacityIncrease,
  language = 'pl',
  showToast = true
}: UseDynamicLoadScoreOptions) {
  const previousScoreRef = useRef<number | null>(null);
  const previousUnitsRef = useRef<number | null>(null);

  useEffect(() => {
    // Only monitor IN_PROGRESS orders
    if (order.status !== 'in_progress' && order.currentStage !== 'production') {
      return;
    }

    // Calculate current score
    const currentLoadScore = calculateLoadScore(order);
    const currentScore = currentLoadScore.total;
    const currentUnits = currentLoadScore.capacityUnits;

    // Initialize refs on first run
    if (previousScoreRef.current === null) {
      previousScoreRef.current = order.cachedLoadScore || currentScore;
      previousUnitsRef.current = order.cachedCapacityUnits || currentUnits;
      return;
    }

    const previousScore = previousScoreRef.current;
    const previousUnits = previousUnitsRef.current;

    // Check if score changed
    if (currentScore !== previousScore) {
      const unitsChange = currentUnits - previousUnits;

      console.log('📊 Load Score changed:', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        previousScore,
        currentScore,
        previousUnits,
        currentUnits,
        unitsChange
      });

      // Call callback
      if (onScoreChange) {
        onScoreChange({
          orderId: order.id,
          previousScore,
          newScore: currentScore,
          previousUnits,
          newUnits: currentUnits,
          unitsChange
        });
      }

      // Show toast notification
      if (showToast && unitsChange !== 0) {
        const toastMessage = language === 'pl'
          ? `Obciążenie projektu ${order.orderNumber} ${unitsChange > 0 ? 'wzrosło' : 'spadło'}: ${previousUnits} → ${currentUnits} units`
          : `Project ${order.orderNumber} complexity ${unitsChange > 0 ? 'increased' : 'decreased'}: ${previousUnits} → ${currentUnits} units`;

        toast.info(toastMessage, {
          duration: 5000,
          description: language === 'pl'
            ? `Score: ${previousScore} → ${currentScore}`
            : `Score: ${previousScore} → ${currentScore}`
        });
      }

      // Call capacity increase callback
      if (unitsChange > 0 && onCapacityIncrease) {
        onCapacityIncrease(order.id, unitsChange);
      }

      // Update refs
      previousScoreRef.current = currentScore;
      previousUnitsRef.current = currentUnits;
    }
  }, [
    order.id,
    order.status,
    order.currentStage,
    order.crewRequirements,
    order.maxRevisionRounds,
    order.estimatedRevisionRounds,
    order.approvers,
    order.stakeholders,
    order.briefQuality,
    order.scopeRisk,
    order.rushDelivery,
    order.locationStatus,
    order.clientMaterialsStatus,
    order.legalRequirements,
    order.musicLicensingStatus,
    order.shootDate,
    onScoreChange,
    onCapacityIncrease,
    language,
    showToast
  ]);

  return {
    currentScore: previousScoreRef.current || 0,
    currentUnits: previousUnitsRef.current || 0
  };
}

/**
 * Show capacity increased dialog with action options
 */
export function showCapacityIncreasedDialog(params: {
  orderId: string;
  orderNumber: string;
  unitsChange: number;
  newTotalUnits: number;
  onAssignMentor?: () => void;
  onRequestSecondPM?: () => void;
  onReplanTimeline?: () => void;
  language?: 'pl' | 'en';
}) {
  const { orderNumber, unitsChange, newTotalUnits, language = 'pl' } = params;

  // Show rich toast with action buttons
  toast.warning(
    language === 'pl' ? 'Obciążenie projektu wzrosło' : 'Project complexity increased',
    {
      duration: 10000,
      description: language === 'pl'
        ? `${orderNumber}: +${unitsChange} unit(s) → nowy total: ${newTotalUnits}`
        : `${orderNumber}: +${unitsChange} unit(s) → new total: ${newTotalUnits}`,
      action: {
        label: language === 'pl' ? 'Zobacz opcje' : 'View options',
        onClick: () => {
          // TODO: Open modal with options:
          // - Assign mentor PM
          // - Request second PM
          // - Replan timeline
          console.log('Show capacity options modal');
        }
      }
    }
  );
}
