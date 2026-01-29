/**
 * HITRO - Talent Profile Service
 * Handles all Supabase operations for talent onboarding data
 * 
 * Data Flow:
 * 1. User completes 13-step wizard
 * 2. saveTalentOnboarding() saves to 5 tables
 * 3. loadTalentProfile() loads on dashboard mount
 * 4. Auto-save per step with saveOnboardingStep()
 */

import { supabase } from '../../lib/supabase';
import type { OnboardingData } from '../../components/onboarding/TalentOnboardingWizard';

// ============================================
// TYPE DEFINITIONS
// ============================================

export interface TalentProfile {
  id: string;
  user_id: string;
  tenant_id: string | null;
  roles_with_levels: Array<{ roleId: string; level: string }>;
  selected_tools: string[];
  selected_specialties: string[];
  skill_proof_link: string | null;
  skill_proof_note: string | null;
  expected_hourly_rate: number | null;
  min_day_rate: number | null;
  rush_minimum_notice_hours: number | null; // NEW: 12/24/48/null (replaces rush_multiplier)
  weekend_premium_percent: number;
  holiday_premium_percent: number;
  night_premium_percent: number | null;
  travel_premium_percent: number | null;
  gear_mode: 'on_site' | 'remote_only' | 'hybrid' | null;
  travel_radius_km: number | null;
  has_driving_license: boolean;
  has_car_access: boolean;
  accepts_international_travel: boolean;
  profile_completeness_score: number;
  is_active: boolean;
  is_verified: boolean;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SaveResult {
  success: boolean;
  error?: any;
  profile_id?: string;
}

// ============================================
// MAIN SAVE FUNCTION
// ============================================

/**
 * Save complete talent onboarding data to Supabase
 * Uses sequential saves with error handling
 * 
 * @param userId - User UUID from auth
 * @param data - Complete OnboardingData from wizard
 * @returns Promise<SaveResult>
 */
export async function saveTalentOnboarding(
  userId: string, 
  data: OnboardingData
): Promise<SaveResult> {
  console.log('[TalentProfileService] 💾 Saving onboarding for user:', userId);
  console.log('[TalentProfileService] Data:', data);
  
  try {
    // Get tenant_id from users table
    // @ts-ignore - Mock Supabase type depth issue
    const selectQuery = supabase
      .from('users')
      .select('tenant_id')
      .eq('id', userId)
      .single() as any;
    
    const { data: userData, error: userError } = await selectQuery;

    if (userError) {
      console.error('[TalentProfileService] ❌ Failed to fetch user tenant_id:', userError);
      throw new Error(`Failed to fetch user: ${userError.message}`);
    }

    const tenantId = userData?.tenant_id;
    if (!tenantId) {
      throw new Error('User has no tenant_id');
    }

    console.log('[TalentProfileService] Tenant ID:', tenantId);

    // ============================================
    // 1. UPDATE users TABLE (including onboarding completion)
    // ============================================
    const { error: userUpdateError } = await (supabase
      .from('users')
      .update({
        first_name: data.firstName,
        last_name: data.lastName,
        phone: data.phone,
        avatar_url: data.avatar,
        onboarding_completed: true,
        onboarding_completed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', userId) as any);

    if (userUpdateError) {
      console.error('[TalentProfileService] ❌ Failed to update users:', userUpdateError);
      throw userUpdateError;
    }
    console.log('[TalentProfileService] ✅ Updated users table');

    // ============================================
    // 2. UPSERT talent_profiles TABLE
    // ============================================
    
    // Map selectedRoles from Step 2 to roles_with_levels format
    // Each role gets default 'expert' level (or could be set per role in future)
    const rolesWithLevels = (data.selectedRoles || []).map(roleId => ({
      roleId,
      level: 'expert' // Default level - can be customized later if needed
    }));
    
    const profilePayload = {
      user_id: userId,
      tenant_id: tenantId,
      roles_with_levels: rolesWithLevels, // Using selectedRoles from Step 2
      selected_tools: data.selectedTools || [],
      selected_specialties: data.selectedSpecialties || [],
      skill_proof_link: data.skillProofLink || null,
      skill_proof_note: data.skillProofNote || null,
      expected_hourly_rate: data.expectedHourlyRate || null,
      min_day_rate: data.minDayRate || null,
      rush_minimum_notice_hours: data.rushMinimumNoticeHours || null, // NEW: 12/24/48/null
      weekend_premium_percent: data.weekendPremiumPercent || 50,
      holiday_premium_percent: data.holidayPremiumPercent || 100,
      night_premium_percent: data.nightPremiumPercent || 30,
      travel_premium_percent: data.travelPremiumPercent || 20,
      gear_mode: data.gearMode || null,
      travel_radius_km: data.travelRadiusKm || null,
      has_driving_license: data.hasDrivingLicense || false,
      has_car_access: data.hasCarAccess || false,
      accepts_international_travel: false, // Not in OnboardingData yet
      updated_at: new Date().toISOString()
    };

    const upsertBuilder = supabase
      .from('talent_profiles')
      .upsert(profilePayload) as any;
    
    const { data: profileData, error: profileError } = await upsertBuilder
      .select()
      .single();

    if (profileError) {
      console.error('[TalentProfileService] ❌ Failed to upsert talent_profiles:', profileError);
      throw profileError;
    }
    console.log('[TalentProfileService] ✅ Upserted talent_profiles');

    // ============================================
    // 3. SAVE portfolio_links TABLE
    // ============================================
    if (data.portfolioLinks && data.portfolioLinks.length > 0) {
      // Delete old links first
      const { error: deletePortfolioError } = await (supabase
        .from('portfolio_links')
        .delete()
        .eq('user_id', userId) as any);

      if (deletePortfolioError) {
        console.error('[TalentProfileService] ⚠️  Warning: Failed to delete old portfolio:', deletePortfolioError);
      }

      // Insert new links
      const portfolioPayload = data.portfolioLinks.map((link, index) => ({
        user_id: userId,
        tenant_id: tenantId,
        type: link.type,
        url: link.url,
        title: link.title || 'Untitled',
        thumbnail_url: link.thumbnail || null,
        role: link.role || null,
        categories: link.categories || [],
        is_pinned: link.isPinned || false,
        display_order: index,
        status: link.status || 'pending',
        case_study_problem: link.caseStudy?.problem || null,
        case_study_solution: link.caseStudy?.solution || null,
        case_study_result: link.caseStudy?.result || null
      }));

      const { error: portfolioError } = await supabase
        .from('portfolio_links')
        .insert(portfolioPayload);

      if (portfolioError) {
        console.error('[TalentProfileService] ❌ Failed to insert portfolio_links:', portfolioError);
        throw portfolioError;
      }
      console.log('[TalentProfileService] ✅ Inserted', data.portfolioLinks.length, 'portfolio items');
    }

    // ============================================
    // 4. UPSERT talent_availability TABLE
    // ============================================
    const availabilityPayload = {
      user_id: userId,
      tenant_id: tenantId,
      weekly_slots: data.weeklySlots || [],
      timezone: data.timezone || 'Europe/Warsaw',
      hours_per_week: data.hoursPerWeek || null,
      exceptions: data.exceptions || [],
      blackout_dates: data.blackoutDates || [],
      available_on_weekends: data.availableOnWeekends || false,
      available_on_holidays: data.availableOnHolidays || false,
      available_at_night: data.availableAtNight || false,
      available_for_travel: data.availableForTravel || false,
      updated_at: new Date().toISOString()
    };

    const { error: availabilityError } = await supabase
      .from('talent_availability')
      .upsert(availabilityPayload);

    if (availabilityError) {
      console.error('[TalentProfileService] ❌ Failed to upsert talent_availability:', availabilityError);
      throw availabilityError;
    }
    console.log('[TalentProfileService] ✅ Upserted talent_availability');

    // ============================================
    // 5. SAVE talent_gear TABLE
    // ============================================
    if (data.inventory && data.inventory.length > 0) {
      // Delete old gear first
      const { error: deleteGearError } = await (supabase
        .from('talent_gear')
        .delete()
        .eq('user_id', userId) as any);

      if (deleteGearError) {
        console.error('[TalentProfileService] ⚠️  Warning: Failed to delete old gear:', deleteGearError);
      }

      // Insert new gear
      const gearPayload = data.inventory.map(item => ({
        user_id: userId,
        tenant_id: tenantId,
        category: item.category,
        item_name: item.name,
        brand: item.brand || null,
        model: item.model || null,
        level: 'pro' as const, // GearItem doesn't have level, default to 'pro'
        condition: item.condition || 'good',
        available_for_rental: item.isForRent || false,
        rental_rate_per_day: item.rentalPricePerDay || null,
        notes: item.notes || null
      }));

      const { error: gearError } = await supabase
        .from('talent_gear')
        .insert(gearPayload);

      if (gearError) {
        console.error('[TalentProfileService] ❌ Failed to insert talent_gear:', gearError);
        throw gearError;
      }
      console.log('[TalentProfileService] ✅ Inserted', data.inventory.length, 'gear items');
    }

    // ============================================
    // 6. UPSERT talent_payout_settings TABLE
    // ============================================
    if (data.payoutSetup) {
      const payoutPayload = {
        user_id: userId,
        tenant_id: tenantId,
        settlement_type: data.payoutSetup.settlementType || null,
        company_name: data.payoutSetup.companyName || null,
        nip: data.payoutSetup.nip || null,
        company_address: data.payoutSetup.companyAddress || null,
        invoice_email: data.payoutSetup.invoiceEmail || null,
        vat_status: data.payoutSetup.vatStatus || null,
        full_legal_name: data.payoutSetup.fullLegalName || null,
        pesel: data.payoutSetup.pesel || null,
        personal_address: data.payoutSetup.personalAddress || null,
        payout_method: data.payoutSetup.payoutMethod || null,
        iban: data.payoutSetup.iban || null,
        swift_bic: data.payoutSetup.swiftBic || null,
        terms_agreed: data.legalConsents?.talentTermsAgreed || false,
        terms_agreed_at: data.legalConsents?.talentTermsAgreed ? new Date().toISOString() : null,
        data_processing_agreed: data.legalConsents?.privacyPolicyAgreed || false,
        marketing_agreed: false, // Not in OnboardingData yet
        payout_ready: data.payoutSetup.payoutReady || false,
        updated_at: new Date().toISOString()
      };

      const { error: payoutError } = await supabase
        .from('talent_payout_settings')
        .upsert(payoutPayload);

      if (payoutError) {
        console.error('[TalentProfileService] ❌ Failed to upsert talent_payout_settings:', payoutError);
        throw payoutError;
      }
      console.log('[TalentProfileService] ✅ Upserted talent_payout_settings');
    }

    // ============================================
    // 7. UPDATE profile_completeness_score
    // ============================================
    // Call Supabase function to calculate score
    const { data: scoreData, error: scoreError } = await supabase
      .rpc('calculate_profile_completeness', { user_uuid: userId });

    if (!scoreError && scoreData !== null) {
      await supabase
        .from('talent_profiles')
        .update({ profile_completeness_score: scoreData })
        .eq('user_id', userId);
      console.log('[TalentProfileService] ✅ Profile completeness score:', scoreData);
    }

    console.log('[TalentProfileService] 🎉 ALL DATA SAVED SUCCESSFULLY');
    
    return {
      success: true,
      profile_id: profileData?.id
    };

  } catch (error) {
    console.error('[TalentProfileService] 💥 SAVE FAILED:', error);
    return {
      success: false,
      error
    };
  }
}

// ============================================
// LOAD FUNCTION
// ============================================

/**
 * Load complete talent profile from Supabase
 * Joins all 5 tables and reconstructs OnboardingData
 * 
 * @param userId - User UUID from auth
 * @returns Promise<OnboardingData | null>
 */
export async function loadTalentProfile(userId: string): Promise<OnboardingData | null> {
  console.log('[TalentProfileService] 📥 Loading profile for user:', userId);

  try {
    // 1. Load user data
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('first_name, last_name, phone, avatar_url, city, country')
      .eq('id', userId)
      .single();

    if (userError) throw userError;

    // 2. Load talent_profiles
    const { data: profileData, error: profileError } = await supabase
      .from('talent_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (profileError && profileError.code !== 'PGRST116') { // Ignore "not found" error
      throw profileError;
    }

    // 3. Load portfolio_links
    const { data: portfolioData, error: portfolioError } = await (supabase
      .from('portfolio_links')
      .select('*')
      .eq('user_id', userId)
      .order('display_order', { ascending: true }) as any);

    if (portfolioError) throw portfolioError;

    // 4. Load talent_availability
    const { data: availabilityData, error: availabilityError } = await supabase
      .from('talent_availability')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (availabilityError && availabilityError.code !== 'PGRST116') {
      throw availabilityError;
    }

    // 5. Load talent_gear
    const { data: gearData, error: gearError } = await (supabase
      .from('talent_gear')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true) as any);

    if (gearError) throw gearError;

    // 6. Load talent_payout_settings
    const { data: payoutData, error: payoutError } = await supabase
      .from('talent_payout_settings')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (payoutError && payoutError.code !== 'PGRST116') {
      throw payoutError;
    }

    // ============================================
    // RECONSTRUCT OnboardingData
    // ============================================
    const onboardingData: OnboardingData = {
      // Step 3: Personal Info
      firstName: userData?.first_name || '',
      lastName: userData?.last_name || '',
      phone: userData?.phone || '',
      city: userData?.city || '',
      country: userData?.country || '',
      avatar: userData?.avatar_url || '',

      // Step 4: Skills
      // Map roles_with_levels back to selectedRoles for Step 2 format
      selectedRoles: (profileData?.roles_with_levels || []).map((r: any) => r.roleId),
      selectedTools: profileData?.selected_tools || [],
      selectedSpecialties: profileData?.selected_specialties || [],
      skillProofLink: profileData?.skill_proof_link || '',
      skillProofNote: profileData?.skill_proof_note || '',

      // Step 5: Portfolio
      portfolioLinks: portfolioData?.map((link: any) => ({
        id: link.id,
        type: link.type as any,
        url: link.url,
        title: link.title,
        thumbnail: link.thumbnail_url,
        role: link.role,
        categories: link.categories,
        isPinned: link.is_pinned,
        status: link.status as any,
        caseStudy: {
          problem: link.case_study_problem,
          solution: link.case_study_solution,
          result: link.case_study_result
        }
      })) || [],

      // Step 6: Rates
      expectedHourlyRate: profileData?.expected_hourly_rate || 0,
      minDayRate: profileData?.min_day_rate || 0,
      rushMinimumNoticeHours: profileData?.rush_minimum_notice_hours || null,
      weekendPremiumPercent: profileData?.weekend_premium_percent || 50,
      holidayPremiumPercent: profileData?.holiday_premium_percent || 100,
      nightPremiumPercent: profileData?.night_premium_percent || 30,
      travelPremiumPercent: profileData?.travel_premium_percent || 20,

      // Step 7: Gear
      gearMode: profileData?.gear_mode as any,
      travelRadiusKm: profileData?.travel_radius_km || 50,
      hasDrivingLicense: profileData?.has_driving_license || false,
      hasCarAccess: profileData?.has_car_access || false,
      inventory: gearData?.map((item: any) => ({
        id: item.id,
        category: item.category as any,
        name: item.item_name,
        brand: item.brand,
        model: item.model,
        quantity: 1, // Not stored, default to 1
        condition: item.condition as any,
        isForRent: item.available_for_rental,
        rentalPricePerDay: item.rental_rate_per_day,
        notes: item.notes
      })) || [],

      // Step 8: Availability
      weeklySlots: availabilityData?.weekly_slots || [],
      timezone: availabilityData?.timezone || 'Europe/Warsaw',
      hoursPerWeek: availabilityData?.hours_per_week,
      exceptions: availabilityData?.exceptions || [],
      blackoutDates: availabilityData?.blackout_dates || [],
      availableOnWeekends: availabilityData?.available_on_weekends || false,
      availableOnHolidays: availabilityData?.available_on_holidays || false,
      availableAtNight: availabilityData?.available_at_night || false,
      availableForTravel: availabilityData?.available_for_travel || false,

      // Step 9: Payment & Legal
      payoutSetup: payoutData ? {
        settlementType: payoutData.settlement_type as any,
        companyName: payoutData.company_name,
        nip: payoutData.nip,
        companyAddress: payoutData.company_address,
        invoiceEmail: payoutData.invoice_email,
        vatStatus: payoutData.vat_status as any,
        fullLegalName: payoutData.full_legal_name,
        pesel: payoutData.pesel,
        personalAddress: payoutData.personal_address,
        payoutMethod: payoutData.payout_method as any,
        iban: payoutData.iban,
        swiftBic: payoutData.swift_bic,
        payoutReady: payoutData.payout_ready
      } : undefined,

      legalConsents: payoutData ? {
        talentTermsAgreed: payoutData.terms_agreed,
        privacyPolicyAgreed: payoutData.data_processing_agreed,
        payoutTermsAgreed: payoutData.terms_agreed // Reuse terms_agreed
      } : undefined
    };

    console.log('[TalentProfileService] ✅ Profile loaded successfully');
    return onboardingData;

  } catch (error) {
    console.error('[TalentProfileService] ❌ Failed to load profile:', error);
    return null;
  }
}

// ============================================
// INCREMENTAL SAVE (Per-step autosave)
// ============================================

/**
 * Save individual onboarding step
 * Used for auto-save during wizard progress
 * 
 * @param userId - User UUID
 * @param step - Step number (1-13)
 * @param data - Partial OnboardingData for that step
 */
export async function saveOnboardingStep(
  userId: string,
  step: number,
  data: Partial<OnboardingData>
): Promise<SaveResult> {
  console.log(`[TalentProfileService] 💾 Auto-saving step ${step} for user:`, userId);

  try {
    // For now, save to localStorage as backup
    // Full DB save happens on complete
    const storageKey = `hitro_onboarding_${userId}`;
    const existing = localStorage.getItem(storageKey);
    const merged = existing ? { ...JSON.parse(existing), ...data } : data;
    localStorage.setItem(storageKey, JSON.stringify(merged));

    console.log(`[TalentProfileService] ✅ Step ${step} auto-saved to localStorage`);
    
    return { success: true };
  } catch (error) {
    console.error(`[TalentProfileService] ❌ Failed to auto-save step ${step}:`, error);
    return { success: false, error };
  }
}

/**
 * Load saved progress from localStorage
 */
export function loadOnboardingProgress(userId: string): Partial<OnboardingData> | null {
  try {
    const storageKey = `hitro_onboarding_${userId}`;
    const saved = localStorage.getItem(storageKey);
    return saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error('[TalentProfileService] ❌ Failed to load progress:', error);
    return null;
  }
}

/**
 * Clear saved progress after successful completion
 */
export function clearOnboardingProgress(userId: string): void {
  const storageKey = `hitro_onboarding_${userId}`;
  localStorage.removeItem(storageKey);
  console.log('[TalentProfileService] 🗑️  Cleared onboarding progress from localStorage');
}
