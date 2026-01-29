import { supabase } from "./supabase";

export async function ensureUser() {
  console.log('🚀 ensureUser() started');
  
  // 1. Pobierz aktualnie zalogowanego usera (auth)
  console.log('📡 Fetching authenticated user...');
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  
  console.log('📡 getUser() result:', { user: user?.email, error: authError });

  if (authError || !user) {
    console.warn("⚠️ No authenticated user");
    return null;
  }

  // 2. Pobierz tenant_id (z env lub RPC)
  console.log('🏢 Getting tenant ID...');
  let tenantId = import.meta.env.VITE_TENANT_ID;
  
  if (!tenantId) {
    console.log('🏢 No tenant ID in env, calling RPC...');
    const { data: defaultTenantId } = await (supabase as any).rpc('get_default_tenant');
    tenantId = defaultTenantId || 'mock-tenant-id';
  }
  console.log('🏢 Tenant ID:', tenantId);

  // 3. Sprawdź czy user już istnieje w public.users
  console.log(`🔍 Checking if user ${user.id} (${user.email}) exists in public.users...`);
  const { data: existingUser, error: selectError } = await (supabase as any)
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (selectError && selectError.code !== 'PGRST116') {
    console.error("❌ Error checking user:", selectError);
    console.error("Error details:", JSON.stringify(selectError, null, 2));
    // Don't throw, continue to create user
  }

  // 4. Jeśli istnieje → nic nie rób
  if (existingUser) {
    console.log("✅ User already exists in public.users:", existingUser.email);
    return existingUser;
  }

  // 5. Jeśli NIE istnieje → utwórz
  console.log("🆕 Creating new user in public.users");
  console.log("User data:", { id: user.id, email: user.email, tenantId });
  
  const metadata = user.user_metadata || {};
  const firstName = metadata.first_name || metadata.full_name?.split(' ')[0] || metadata.name?.split(' ')[0] || 'User';
  const lastName = metadata.last_name || metadata.full_name?.split(' ').slice(1).join(' ') || metadata.name?.split(' ').slice(1).join(' ') || '';
  const avatar = metadata.avatar_url || metadata.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`;
  const userType = metadata.user_type || 'client'; // Pobierz typ z metadata

  const userPayload = {
    id: user.id,
    tenant_id: tenantId,
    type: userType,
    email: user.email,
    first_name: firstName,
    last_name: lastName,
    avatar_url: avatar,
    preferred_language: 'pl',
    preferred_currency: 'PLN',
    app_data: {
      id: user.id,
      email: user.email,
      name: metadata.full_name || metadata.name || `${firstName} ${lastName}`.trim(),
      type: userType,
      firstName,
      lastName,
      avatar,
      profilePicture: avatar,
      phoneNumber: metadata.phone || '',
      availability: { weeklySlots: [], exceptions: [] },
      profile: { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
      hasCompletedOnboarding: false,
      rewardHistory: [],
    },
  };

  console.log("📤 Inserting user payload:", JSON.stringify(userPayload, null, 2));

  const { data: newUser, error: insertError } = await (supabase as any)
    .from("users")
    .insert(userPayload)
    .select()
    .single();

  if (insertError) {
    console.error("❌ Error creating user:", insertError);
    console.error("Error details:", JSON.stringify(insertError, null, 2));
    console.error("Payload was:", JSON.stringify(userPayload, null, 2));
    
    // Try to return what we can construct locally if insert fails
    console.warn("⚠️ Returning constructed user data despite insert error");
    return {
      id: user.id,
      email: user.email,
      ...userPayload
    };
  }

  console.log("✅ User created successfully:", newUser);
  return newUser;
}
