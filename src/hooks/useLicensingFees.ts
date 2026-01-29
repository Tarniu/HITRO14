import { useState, useCallback, useMemo } from 'react';
import { 
  LicensingFee, 
  LicensingFeeStatus, 
  LicensingFeeType,
  LicensingFeeTerritory,
  LicensingFeeMedia,
  Order 
} from '../App';

/**
 * Hook do zarządzania Licensing Fees (§ 7 Umowy)
 * Wynagrodzenie licencyjne dla wykonawców (aktorzy, lektorzy, modele, statyści)
 */
export const useLicensingFees = (order: Order) => {
  const [fees, setFees] = useState<LicensingFee[]>(
    order.financials?.licensingFees || []
  );

  // ========================================
  // OBLICZENIA
  // ========================================

  const calculations = useMemo(() => {
    const totalNet = fees.reduce((sum, fee) => {
      if (['CLIENT_ACCEPTED', 'AUTO_ACCEPTED', 'INVOICED', 'PAID'].includes(fee.status)) {
        return sum + fee.baseAmountNet;
      }
      return sum;
    }, 0);

    const totalVat = fees.reduce((sum, fee) => {
      if (['CLIENT_ACCEPTED', 'AUTO_ACCEPTED', 'INVOICED', 'PAID'].includes(fee.status)) {
        return sum + fee.vatAmount;
      }
      return sum;
    }, 0);

    const totalGross = totalNet + totalVat;

    const allPaid = fees.length > 0 && fees.every(fee => fee.status === 'PAID');
    
    const pendingCount = fees.filter(fee => 
      !['PAID', 'CLIENT_DECLINED'].includes(fee.status)
    ).length;

    const unpaidCount = fees.filter(fee => 
      ['CLIENT_ACCEPTED', 'AUTO_ACCEPTED', 'INVOICED'].includes(fee.status)
    ).length;

    return {
      totalNet,
      totalVat,
      totalGross,
      allPaid,
      pendingCount,
      unpaidCount,
      totalCount: fees.length,
    };
  }, [fees]);

  // ========================================
  // DODAWANIE NOWEJ LICENCJI
  // ========================================

  const createLicensingFee = useCallback((
    performerId: string,
    performerName: string,
    performerRole: string,
    type: LicensingFeeType,
    baseAmountNet: number,
    currency: 'PLN' | 'EUR' | 'USD',
    territory: LicensingFeeTerritory,
    duration: string,
    media: LicensingFeeMedia[],
    notes: string,
    isAdCampaign: boolean = false,
    adminId: string = 'admin-1'
  ): LicensingFee => {
    const vatRate = currency === 'PLN' ? 23 : 0; // Uproszczenie - VAT 23% dla PLN
    const vatAmount = (baseAmountNet * vatRate) / 100;
    const totalAmountGross = baseAmountNet + vatAmount;

    const newFee: LicensingFee = {
      id: `lic-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      projectId: order.id,
      performerId,
      performerName,
      performerRole,
      type,
      territory,
      duration,
      media,
      isAdCampaign,
      baseAmountNet,
      currency,
      vatRate,
      vatAmount,
      totalAmountGross,
      status: 'DRAFT',
      autoAccepted: false,
      notes,
      createdAt: new Date().toISOString(),
      createdBy: adminId,
    };

    setFees(prev => [...prev, newFee]);
    return newFee;
  }, [order.id]);

  // ========================================
  // AKTUALIZACJA LICENCJI
  // ========================================

  const updateLicensingFee = useCallback((
    feeId: string,
    updates: Partial<LicensingFee>
  ) => {
    setFees(prev => prev.map(fee => {
      if (fee.id === feeId) {
        const updated = { ...fee, ...updates, updatedAt: new Date().toISOString() };
        
        // Przelicz VAT i total jeśli zmieniono baseAmount
        if (updates.baseAmountNet !== undefined) {
          updated.vatAmount = (updated.baseAmountNet * updated.vatRate) / 100;
          updated.totalAmountGross = updated.baseAmountNet + updated.vatAmount;
        }
        
        return updated;
      }
      return fee;
    }));
  }, []);

  // ========================================
  // WYSŁANIE DO KLIENTA (§ 7.4)
  // ========================================

  const proposeToClient = useCallback((feeId: string) => {
    const now = new Date();
    const deadline = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000); // +2 dni

    updateLicensingFee(feeId, {
      status: 'PROPOSED_TO_CLIENT',
      proposedToClientAt: now.toISOString(),
      clientDecisionDeadline: deadline.toISOString(),
    });
  }, [updateLicensingFee]);

  // ========================================
  // AKCEPTACJA KLIENTA
  // ========================================

  const clientAccept = useCallback((
    feeId: string, 
    clientId: string,
    note?: string
  ) => {
    updateLicensingFee(feeId, {
      status: 'CLIENT_ACCEPTED',
      clientDecisionDate: new Date().toISOString(),
      clientDecisionBy: clientId,
      clientDecisionNote: note,
    });
  }, [updateLicensingFee]);

  // ========================================
  // ODRZUCENIE PRZEZ KLIENTA
  // ========================================

  const clientDecline = useCallback((
    feeId: string,
    clientId: string,
    note: string
  ) => {
    updateLicensingFee(feeId, {
      status: 'CLIENT_DECLINED',
      clientDecisionDate: new Date().toISOString(),
      clientDecisionBy: clientId,
      clientDecisionNote: note,
    });
  }, [updateLicensingFee]);

  // ========================================
  // AUTO-AKCEPTACJA PO 2 DNIACH (§ 7.4)
  // ========================================

  const checkAutoAcceptance = useCallback(() => {
    const now = new Date();
    
    fees.forEach(fee => {
      if (
        fee.status === 'PROPOSED_TO_CLIENT' &&
        fee.clientDecisionDeadline &&
        new Date(fee.clientDecisionDeadline) < now
      ) {
        updateLicensingFee(fee.id, {
          status: 'AUTO_ACCEPTED',
          autoAccepted: true,
          autoAcceptedAt: now.toISOString(),
          clientDecisionNote: 'Automatyczna akceptacja po upływie 2 dni (§ 7.4 umowy)',
        });
      }
    });
  }, [fees, updateLicensingFee]);

  // ========================================
  // FAKTUROWANIE
  // ========================================

  const markAsInvoiced = useCallback((
    feeId: string,
    invoiceNumber: string
  ) => {
    updateLicensingFee(feeId, {
      status: 'INVOICED',
      invoicedAt: new Date().toISOString(),
      invoiceNumber,
    });
  }, [updateLicensingFee]);

  // ========================================
  // OZNACZ JAKO OPŁACONE
  // ========================================

  const markAsPaid = useCallback((
    feeId: string,
    paidAmount: number
  ) => {
    updateLicensingFee(feeId, {
      status: 'PAID',
      paidAt: new Date().toISOString(),
      paidAmount,
    });
  }, [updateLicensingFee]);

  // ========================================
  // USUWANIE (tylko DRAFT)
  // ========================================

  const deleteLicensingFee = useCallback((feeId: string) => {
    setFees(prev => prev.filter(fee => {
      if (fee.id === feeId && fee.status !== 'DRAFT') {
        console.warn('Cannot delete licensing fee that is not in DRAFT status');
        return true; // Keep it
      }
      return fee.id !== feeId;
    }));
  }, []);

  // ========================================
  // SPRAWDZENIE CZY MOŻNA ROZPOCZĄĆ PRODUKCJĘ
  // ========================================

  const canStartProduction = useCallback(() => {
    if (fees.length === 0) {
      return { canStart: true, reason: null };
    }

    const unpaidFees = fees.filter(fee => fee.status !== 'PAID' && fee.status !== 'CLIENT_DECLINED');
    
    if (unpaidFees.length > 0) {
      const performerNames = [...new Set(unpaidFees.map(f => f.performerName))].join(', ');
      return {
        canStart: false,
        reason: `Nie można rozpocząć zdjęć z wykonawcami: ${performerNames}. Wynagrodzenie licencyjne musi zostać opłacone zgodnie z § 7 umowy.`,
        unpaidPerformers: unpaidFees.map(f => ({
          id: f.performerId,
          name: f.performerName,
          role: f.performerRole,
          amount: f.totalAmountGross,
          currency: f.currency,
        })),
      };
    }

    return { canStart: true, reason: null };
  }, [fees]);

  // ========================================
  // OBLICZANIE STATUSU LEGALNOŚCI (§ 7)
  // ========================================

  const calculateLegalityStatus = useCallback(() => {
    if (fees.length === 0) {
      return {
        status: 'NOT_REQUIRED' as const,
        canLegallyExploit: true,
        canDeliverToClient: true,
        territorySummary: null,
        durationSummary: null,
        mediaSummary: [],
      };
    }

    // Check statuses
    const hasDraft = fees.some(f => f.status === 'DRAFT');
    const hasProposed = fees.some(f => f.status === 'PROPOSED_TO_CLIENT');
    const hasAccepted = fees.some(f => ['CLIENT_ACCEPTED', 'AUTO_ACCEPTED'].includes(f.status));
    const hasInvoiced = fees.some(f => f.status === 'INVOICED');
    const hasPaid = fees.some(f => f.status === 'PAID');
    const allPaid = fees.every(f => f.status === 'PAID' || f.status === 'CLIENT_DECLINED');

    // Determine status
    let status: Order['licensingStatus'];
    if (hasDraft || (!hasProposed && !hasAccepted && !hasPaid)) {
      status = 'PENDING_PROPOSAL';
    } else if (hasProposed) {
      status = 'PENDING_CLIENT_DECISION';
    } else if ((hasAccepted || hasInvoiced) && !allPaid) {
      status = 'PENDING_PAYMENT';
    } else if (allPaid) {
      // Check for expiration
      const now = new Date();
      const hasExpired = fees.some(f => {
        if (f.status !== 'PAID') return false;
        if (!f.durationMonths) return false; // Perpetual
        
        const paidDate = f.paidAt ? new Date(f.paidAt) : new Date();
        const expirationDate = new Date(paidDate);
        expirationDate.setMonth(expirationDate.getMonth() + f.durationMonths);
        
        return now > expirationDate;
      });

      const partialPaid = fees.some(f => f.status !== 'PAID' && f.status !== 'CLIENT_DECLINED');
      
      if (hasExpired) {
        status = 'EXPIRED';
      } else if (partialPaid) {
        status = 'PARTIAL';
      } else {
        status = 'ACTIVE_LICENSES';
      }
    } else {
      status = 'PARTIAL';
    }

    // Calculate territory summary
    const territories = [...new Set(fees.filter(f => f.status === 'PAID').map(f => {
      if (f.territory === 'CUSTOM' && f.territoryCustom) return f.territoryCustom;
      return f.territory;
    }))];
    
    let territorySummary: string;
    if (territories.includes('WORLD')) {
      territorySummary = 'Worldwide';
    } else if (territories.includes('EU')) {
      territorySummary = territories.length > 1 ? `EU + ${territories.filter(t => t !== 'EU').join(', ')}` : 'European Union';
    } else if (territories.length === 0) {
      territorySummary = 'No active licenses';
    } else {
      territorySummary = territories.join(' + ');
    }

    // Calculate duration summary
    const paidFees = fees.filter(f => f.status === 'PAID');
    const now = new Date();
    let earliestExpiration: Date | null = null;
    let latestExpiration: Date | null = null;
    let isPerpetual = false;
    let expiringIn30Days = false;

    paidFees.forEach(fee => {
      if (!fee.durationMonths) {
        isPerpetual = true;
        return;
      }

      const paidDate = fee.paidAt ? new Date(fee.paidAt) : new Date();
      const expirationDate = new Date(paidDate);
      expirationDate.setMonth(expirationDate.getMonth() + fee.durationMonths);

      if (!earliestExpiration || expirationDate < earliestExpiration) {
        earliestExpiration = expirationDate;
      }
      if (!latestExpiration || expirationDate > latestExpiration) {
        latestExpiration = expirationDate;
      }

      const daysUntilExpiration = (expirationDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
      if (daysUntilExpiration <= 30 && daysUntilExpiration > 0) {
        expiringIn30Days = true;
      }
    });

    const durationSummary = {
      earliestExpiration: earliestExpiration?.toISOString() || '',
      latestExpiration: latestExpiration?.toISOString() || '',
      isPerpetual,
      expiringIn30Days,
    };

    // Calculate media summary
    const allMedia = new Set<string>();
    paidFees.forEach(fee => {
      fee.media.forEach(m => allMedia.add(m));
    });
    const mediaSummary = Array.from(allMedia);

    // Can legally exploit and deliver
    const canLegallyExploit = status === 'ACTIVE_LICENSES';
    const canDeliverToClient = status === 'ACTIVE_LICENSES';

    return {
      status,
      canLegallyExploit,
      canDeliverToClient,
      territorySummary,
      durationSummary,
      mediaSummary,
    };
  }, [fees]);

  // ========================================
  // GRUPOWANIE PO WYKONAWCY
  // ========================================

  const feesByPerformer = useMemo(() => {
    const grouped = new Map<string, LicensingFee[]>();
    
    fees.forEach(fee => {
      const existing = grouped.get(fee.performerId) || [];
      grouped.set(fee.performerId, [...existing, fee]);
    });

    return grouped;
  }, [fees]);

  return {
    fees,
    calculations,
    feesByPerformer,
    
    // Actions
    createLicensingFee,
    updateLicensingFee,
    deleteLicensingFee,
    
    // Workflow
    proposeToClient,
    clientAccept,
    clientDecline,
    checkAutoAcceptance,
    markAsInvoiced,
    markAsPaid,
    
    // Validation
    canStartProduction,
    calculateLegalityStatus,
  };
};