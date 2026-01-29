/**
 * Simplified Consultation Sync - Updates mock data in real-time
 * This ensures client and specialist see the same consultation data
 */

import { supabase } from '../lib/supabase';
import { ConsultationStatus } from '../types/userProfile';

/**
 * Update consultation data for both client and specialist
 */
export async function syncConsultationChange(
  clientUserId: string,
  brandId: string,
  updatedConsultation: ConsultationStatus
): Promise<void> {
  console.log('🔄 Syncing consultation change:', { clientUserId, brandId });
  
  const specialistId = updatedConsultation.specialistId || updatedConsultation.assignedSpecialistId;
  
  if (!specialistId) {
    console.warn('⚠️ No specialistId found - cannot sync to specialist');
    return;
  }

  // Load client profile
  const { data: clientRow, error: clientError } = await supabase
    .from('users')
    .select('app_data, first_name, last_name, email')
    .eq('id', clientUserId)
    .single();

  if (clientError || !clientRow) {
    console.warn('⚠️ Client not found in Supabase:', clientError);
    return;
  }

  const clientApp = clientRow.app_data || {};
  const clientName = clientApp.name || `${clientRow.first_name || ''} ${clientRow.last_name || ''}`.trim() || clientRow.email || 'Unknown Client';
  const clientProfile = clientApp.profile || { myBrands: [] };
  const clientBrands = clientProfile.myBrands || [];
  const brandIndex = clientBrands.findIndex((b: any) => b.id === brandId);

  if (brandIndex !== -1) {
    clientBrands[brandIndex] = {
      ...clientBrands[brandIndex],
      consultationStatus: updatedConsultation,
    };
  }

  const updatedClientApp = {
    ...clientApp,
    profile: {
      ...clientProfile,
      myBrands: clientBrands,
    },
  };

  await supabase
    .from('users')
    .update({ app_data: updatedClientApp })
    .eq('id', clientUserId);

  // Update specialist's scheduled consultations
  const { data: specialistRow, error: specialistError } = await supabase
    .from('users')
    .select('app_data')
    .eq('id', specialistId)
    .single();

  if (specialistError || !specialistRow) {
    console.warn('⚠️ Specialist not found in Supabase:', specialistError);
    return;
  }

  const specialistApp = specialistRow.app_data || {};
  const specialistProfile = specialistApp.profile || {};
  const scheduled = specialistProfile.scheduledConsultations || [];

  const consultationIndex = scheduled.findIndex(
    (c: any) => c.brandId === brandId && c.clientId === clientUserId
  );

  const syncedData = {
    ...updatedConsultation,
    brandId,
    clientId: clientUserId,
    clientName,
  };

  if (consultationIndex !== -1) {
    scheduled[consultationIndex] = syncedData;
  } else {
    scheduled.push(syncedData);
  }

  const updatedSpecialistApp = {
    ...specialistApp,
    profile: {
      ...specialistProfile,
      scheduledConsultations: scheduled,
    },
  };

  await supabase
    .from('users')
    .update({ app_data: updatedSpecialistApp })
    .eq('id', specialistId);
}
