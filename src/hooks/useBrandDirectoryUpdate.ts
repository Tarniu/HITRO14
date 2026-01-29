/**
 * Hook for handling Brand Directory updates with validation and logging
 */

import { useState } from 'react';
import { Brand } from '../types/userProfile';
import { Order } from '../types/core';
import {
  validateBrandDirectoryChange,
  logBrandDirectoryChange,
  ValidateBrandDirectoryChangeParams,
  BrandDirectoryChangeValidation,
} from '../services/brandDirectoryService';
import { toast } from 'sonner';

export type UseBrandDirectoryUpdateParams = {
  order: Order;
  currentUserId: string;
  currentUserName: string;
  userType: 'CLIENT' | 'ADMIN';
  language?: 'pl' | 'en';
  onSuccess?: (updatedBrand: Brand) => void;
};

export type UseBrandDirectoryUpdateResult = {
  isUpdating: boolean;
  validation: BrandDirectoryChangeValidation | null;
  updateBrandDirectory: (oldBrand: Brand, newBrand: Brand) => Promise<boolean>;
  reset: () => void;
};

/**
 * Hook for handling Brand Directory updates
 * - Validates changes
 * - Creates PM approval task if needed
 * - Logs to activity log
 * - Shows appropriate toasts
 */
export function useBrandDirectoryUpdate(
  params: UseBrandDirectoryUpdateParams
): UseBrandDirectoryUpdateResult {
  const { order, currentUserId, currentUserName, userType, language = 'pl', onSuccess } = params;

  const [isUpdating, setIsUpdating] = useState(false);
  const [validation, setValidation] = useState<BrandDirectoryChangeValidation | null>(null);

  const updateBrandDirectory = async (oldBrand: Brand, newBrand: Brand): Promise<boolean> => {
    setIsUpdating(true);

    try {
      // Step 1: Validate changes
      const validationResult = validateBrandDirectoryChange({
        orderId: order.id,
        order,
        oldBrand,
        newBrand,
        userId: currentUserId,
        userName: currentUserName,
        userType,
        language,
      });

      setValidation(validationResult);

      if (!validationResult.canChange) {
        toast.error(
          language === 'pl' ? 'Nie można zapisać zmian' : 'Cannot save changes',
          {
            description: validationResult.reason,
          }
        );
        setIsUpdating(false);
        return false;
      }

      // Step 2: Log changes to activity log and create PM approval task if needed
      const logResult = logBrandDirectoryChange({
        orderId: order.id,
        userId: currentUserId,
        userName: currentUserName,
        userType,
        validation: validationResult,
        language,
      });

      // Step 3: Update brand (this would typically be a service call to update the order)
      // For now, we'll just call the success callback
      if (onSuccess) {
        onSuccess(newBrand);
      }

      // Step 4: Show appropriate toast based on whether PM approval is required
      if (validationResult.requiresPMApproval && logResult.pmApprovalTaskCreated) {
        toast.warning(
          language === 'pl' ? 'Wymagane potwierdzenie PM' : 'PM approval required',
          {
            description: language === 'pl'
              ? 'Zmiany zostały zapisane, ale wymagają potwierdzenia kierownika produkcji.'
              : 'Changes have been saved but require Production Manager approval.',
            duration: 5000,
          }
        );
      } else {
        toast.success(
          language === 'pl' ? 'Brand Directory zaktualizowany' : 'Brand Directory updated',
          {
            description: language === 'pl'
              ? 'Zmiany zostały zapisane i udostępnione zespołowi.'
              : 'Changes have been saved and shared with the team.',
          }
        );
      }

      setIsUpdating(false);
      return true;
    } catch (error) {
      console.error('Error updating Brand Directory:', error);
      toast.error(
        language === 'pl' ? 'Błąd' : 'Error',
        {
          description: language === 'pl'
            ? 'Nie udało się zaktualizować Brand Directory.'
            : 'Failed to update Brand Directory.',
        }
      );
      setIsUpdating(false);
      return false;
    }
  };

  const reset = () => {
    setIsUpdating(false);
    setValidation(null);
  };

  return {
    isUpdating,
    validation,
    updateBrandDirectory,
    reset,
  };
}
