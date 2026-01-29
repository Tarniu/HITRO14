/**
 * Consultation Sync Service
 * Synchronizes consultation data between client's myBrands and specialist's profile
 */

import { User } from '../types/core';
import { ConsultationStatus } from '../types/userProfile';

/**
 * Sync consultation changes from client to specialist
 * When client accepts/rejects reschedule or admin updates date, this syncs to specialist
 */
export function syncConsultationToSpecialist(
  allUsers: User[],
  clientUserId: string,
  brandId: string,
  updatedConsultation: ConsultationStatus
): User[] {
  const specialistId = updatedConsultation.specialistId || updatedConsultation.assignedSpecialistId;
  
  if (!specialistId) {
    console.warn('⚠️ syncConsultationToSpecialist: No specialistId found in consultation');
    return allUsers;
  }

  const updatedUsers = allUsers.map(user => {
    // Update specialist's profile
    if (user.id === specialistId && user.type === 'talent') {
      console.log('🔄 Syncing consultation to specialist:', specialistId);
      
      // Initialize scheduledConsultations if it doesn't exist
      if (!user.profile) {
        user.profile = {} as any;
      }
      if (!user.profile.scheduledConsultations) {
        user.profile.scheduledConsultations = [];
      }

      // Find existing consultation or create new entry
      const existingIndex = user.profile.scheduledConsultations.findIndex(
        c => c.brandId === brandId && c.clientId === clientUserId
      );

      const syncedConsultation = {
        ...updatedConsultation,
        brandId,
        clientId: clientUserId,
        // Ensure we keep the consultation data in sync
        scheduledDate: updatedConsultation.scheduledDate,
        scheduledTime: updatedConsultation.scheduledTime,
        scheduledDateTime: updatedConsultation.scheduledDateTime,
        rescheduleProposal: updatedConsultation.rescheduleProposal,
        status: updatedConsultation.status
      };

      if (existingIndex !== -1) {
        // Update existing
        user.profile.scheduledConsultations[existingIndex] = syncedConsultation;
        console.log('✅ Updated existing consultation in specialist profile');
      } else {
        // Add new
        user.profile.scheduledConsultations.push(syncedConsultation);
        console.log('✅ Added new consultation to specialist profile');
      }
    }

    return user;
  });

  return updatedUsers;
}

/**
 * Sync consultation changes from specialist to client
 * When specialist confirms/updates consultation, this syncs back to client
 */
export function syncConsultationToClient(
  allUsers: User[],
  specialistUserId: string,
  brandId: string,
  clientId: string,
  updatedConsultation: ConsultationStatus
): User[] {
  const updatedUsers = allUsers.map(user => {
    // Update client's brand consultation status
    if (user.id === clientId && user.profile?.myBrands) {
      console.log('🔄 Syncing consultation to client:', clientId);
      
      const brandIndex = user.profile.myBrands.findIndex(b => b.id === brandId);
      
      if (brandIndex !== -1) {
        user.profile.myBrands[brandIndex].consultationStatus = {
          ...user.profile.myBrands[brandIndex].consultationStatus,
          ...updatedConsultation
        };
        console.log('✅ Updated consultation in client brand profile');
      }
    }

    return user;
  });

  return updatedUsers;
}

/**
 * Accept reschedule proposal - syncs to all parties
 */
export function acceptRescheduleProposal(
  allUsers: User[],
  clientUserId: string,
  brandId: string,
  proposedDate: string,
  proposedTime: string
): User[] {
  console.log('🎯 acceptRescheduleProposal:', { clientUserId, brandId, proposedDate, proposedTime });
  
  // Find client and update their brand consultation
  const client = allUsers.find(u => u.id === clientUserId);
  if (!client?.profile?.myBrands) {
    console.warn('⚠️ Client not found or has no brands');
    return allUsers;
  }

  const brandIndex = client.profile.myBrands.findIndex(b => b.id === brandId);
  if (brandIndex === -1 || !client.profile.myBrands[brandIndex].consultationStatus) {
    console.warn('⚠️ Brand or consultation not found');
    return allUsers;
  }

  // Update client's consultation with new date
  const consultation = client.profile.myBrands[brandIndex].consultationStatus!;
  consultation.scheduledDate = proposedDate;
  consultation.scheduledTime = proposedTime;
  
  // Construct ISO datetime
  const [hours, minutes] = proposedTime.split(':');
  const scheduledDateTime = new Date(`${proposedDate}T${hours}:${minutes}:00`);
  consultation.scheduledDateTime = scheduledDateTime.toISOString();
  
  // Mark proposal as accepted
  if (consultation.rescheduleProposal) {
    consultation.rescheduleProposal.status = 'ACCEPTED';
    consultation.rescheduleProposal.respondedAt = new Date().toISOString();
  }

  // Sync to specialist
  return syncConsultationToSpecialist(allUsers, clientUserId, brandId, consultation);
}

/**
 * Reject reschedule proposal - syncs to all parties
 */
export function rejectRescheduleProposal(
  allUsers: User[],
  clientUserId: string,
  brandId: string
): User[] {
  console.log('🎯 rejectRescheduleProposal:', { clientUserId, brandId });
  
  // Find client and update their brand consultation
  const client = allUsers.find(u => u.id === clientUserId);
  if (!client?.profile?.myBrands) {
    console.warn('⚠️ Client not found or has no brands');
    return allUsers;
  }

  const brandIndex = client.profile.myBrands.findIndex(b => b.id === brandId);
  if (brandIndex === -1 || !client.profile.myBrands[brandIndex].consultationStatus) {
    console.warn('⚠️ Brand or consultation not found');
    return allUsers;
  }

  // Mark proposal as rejected
  const consultation = client.profile.myBrands[brandIndex].consultationStatus!;
  if (consultation.rescheduleProposal) {
    consultation.rescheduleProposal.status = 'REJECTED';
    consultation.rescheduleProposal.respondedAt = new Date().toISOString();
  }

  // Sync to specialist
  return syncConsultationToSpecialist(allUsers, clientUserId, brandId, consultation);
}

/**
 * Create reschedule proposal - syncs to all parties
 */
export function createRescheduleProposal(
  allUsers: User[],
  clientUserId: string,
  brandId: string,
  proposedBy: 'ADMIN' | 'CLIENT',
  proposedByUserId: string,
  proposedByUserName: string,
  proposedDate: string,
  proposedTime: string,
  reason?: string
): User[] {
  console.log('🎯 createRescheduleProposal:', { clientUserId, brandId, proposedDate, proposedTime });
  
  // Find client and update their brand consultation
  const client = allUsers.find(u => u.id === clientUserId);
  if (!client?.profile?.myBrands) {
    console.warn('⚠️ Client not found or has no brands');
    return allUsers;
  }

  const brandIndex = client.profile.myBrands.findIndex(b => b.id === brandId);
  if (brandIndex === -1 || !client.profile.myBrands[brandIndex].consultationStatus) {
    console.warn('⚠️ Brand or consultation not found');
    return allUsers;
  }

  // Create proposal
  const [hours, minutes] = proposedTime.split(':');
  const proposedDateTime = new Date(`${proposedDate}T${hours}:${minutes}:00`);
  
  const consultation = client.profile.myBrands[brandIndex].consultationStatus!;
  consultation.rescheduleProposal = {
    proposedBy,
    proposedByUserId,
    proposedByUserName,
    proposedDate,
    proposedTime,
    proposedDateTime: proposedDateTime.toISOString(),
    reason,
    status: 'PENDING_CLIENT_APPROVAL',
    proposedAt: new Date().toISOString()
  };

  // Sync to specialist
  return syncConsultationToSpecialist(allUsers, clientUserId, brandId, consultation);
}
