import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '../types/core';
import { Brand, UserLocation, UserAvailability, TalentGearItem } from '../types/userProfile';
import { supabase } from '../lib/supabase';
import { mockUsers } from '../data/mockData';
// import { ensureUser } from '../lib/ensureUser'; // Nie używamy - powoduje pętlę

type AppUserProfile = {
  myBrands?: Brand[];
  myLocations?: UserLocation[];
  myGear?: TalentGearItem[];
  scheduledConsultations?: any[];
  preferredLanguage?: string;
  preferredCurrency?: string;
  preferences?: {
    language?: 'pl' | 'en';
    currency?: 'PLN' | 'USD' | 'EUR';
    notifications?: {
      email?: boolean;
      push?: boolean;
      sms?: boolean;
    };
  };
};

type AppUser = User & {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  availability?: UserAvailability;
  profile?: AppUserProfile;
  rewardHistory?: any[];
  avatar?: string;
  profilePicture?: string;
  hasCompletedOnboarding?: boolean;
  onboardingCompletedAt?: string;
};

type UserContextValue = {
  currentUser: AppUser | null;
  allUsers: AppUser[]; // All users in the system
  setCurrentUser: (user: AppUser | null) => void;
  addUser: (user: AppUser) => void;
  updateUser: (updates: Partial<AppUser>) => void;
  updateUserProfile: (updates: Partial<AppUserProfile>) => void;
  addBrand: (brand: Brand) => void;
  updateBrand: (brandId: string, updates: Partial<Brand>) => void;
  deleteBrand: (brandId: string) => void;
  addLocation: (location: UserLocation) => void;
  updateLocation: (locationId: string, updates: Partial<UserLocation>) => void;
  deleteLocation: (locationId: string) => void;
  updateAvailability: (availability: UserAvailability) => void;
  addGear: (gear: TalentGearItem) => void;
  updateGear: (gearId: string, updates: Partial<TalentGearItem>) => void;
  deleteGear: (gearId: string) => void;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

type UserProviderProps = {
  children: ReactNode;
};

export function UserProvider({ children }: UserProviderProps) {
  const [currentUser, setCurrentUserState] = useState<AppUser | null>(null);
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);

  const tenantId = import.meta.env.VITE_TENANT_ID as string | undefined;

  const buildAppUserFromDb = (row: any): AppUser => {
    const appData = row?.app_data || {};
    const firstName = row?.first_name || appData.firstName || '';
    const lastName = row?.last_name || appData.lastName || '';
    const name = appData.name || `${firstName} ${lastName}`.trim() || row?.email || 'User';
    const avatar = row?.avatar_url || appData.avatar || appData.profilePicture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`;

    return {
      ...appData,
      id: row?.id || appData.id,
      email: row?.email || appData.email || '',
      type: row?.type || appData.type || 'client',
      name,
      firstName,
      lastName,
      avatar,
      profilePicture: appData.profilePicture || avatar,
      phoneNumber: row?.phone || appData.phoneNumber || appData.phone || '',
      availability: appData.availability || { weeklySlots: [], exceptions: [] },
      profile: appData.profile || { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
      hasCompletedOnboarding: row?.onboarding_completed || appData.hasCompletedOnboarding || false,
      onboardingCompletedAt: row?.onboarding_completed_at || appData.onboardingCompletedAt || undefined,
      rewardHistory: appData.rewardHistory || [],
    } as AppUser;
  };

  const saveUserToDb = async (user: AppUser) => {
    if (!tenantId || !user?.id) return;
    
    // Skip saving mock user IDs (non-UUID format) in dev mode
    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id);
    if (!isValidUUID) {
      console.log('⚠️ Skipping save for mock user ID:', user.id);
      return;
    }

    const payload = {
      id: user.id,
      tenant_id: tenantId,
      type: (user as any).type || 'client',
      email: (user as any).email || '',
      first_name: (user as any).firstName || null,
      last_name: (user as any).lastName || null,
      phone: (user as any).phoneNumber || null,
      avatar_url: (user as any).avatar || (user as any).profilePicture || null,
      preferred_language: (user as any).profile?.preferredLanguage || (user as any).language || null,
      preferred_currency: (user as any).profile?.preferredCurrency || null,
      app_data: user,
    };

    const { error } = await supabase.from('users').upsert(payload, { onConflict: 'id' });
    if (error) {
      console.error('❌ Failed to save user to Supabase:', error);
    }
  };

  // Load user from Supabase session on mount
  useEffect(() => {
    let isMounted = true;

    const createProfileForOAuthUser = async (authUser: any) => {
      console.log('🔄 Creating profile for OAuth user:', authUser.email);
      
      const metadata = authUser.user_metadata || {};
      const firstName = metadata.full_name?.split(' ')[0] || metadata.name?.split(' ')[0] || 'User';
      const lastName = metadata.full_name?.split(' ').slice(1).join(' ') || metadata.name?.split(' ').slice(1).join(' ') || '';
      const avatar = metadata.avatar_url || metadata.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${authUser.email}`;
      
      const resolvedTenantId = tenantId || await (async () => {
        const { data } = await (supabase as any).rpc('get_default_tenant');
        return data || 'mock-tenant-id';
      })();

      const newUser: AppUser = {
        id: authUser.id,
        email: authUser.email || '',
        name: metadata.full_name || metadata.name || `${firstName} ${lastName}`.trim(),
        type: metadata.user_type || 'client', // Use user_type from registration metadata
        firstName,
        lastName,
        avatar,
        profilePicture: avatar,
        phoneNumber: metadata.phone || '',
        availability: { weeklySlots: [], exceptions: [] },
        profile: { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
        hasCompletedOnboarding: false,
        rewardHistory: [],
      };

      const { error: insertError } = await (supabase as any)
        .from('users')
        .insert({
          id: authUser.id,
          tenant_id: resolvedTenantId,
          type: metadata.user_type || 'client',
          email: authUser.email,
          first_name: firstName,
          last_name: lastName,
          avatar_url: avatar,
          preferred_language: 'pl',
          preferred_currency: 'PLN',
          app_data: newUser,
        });

      if (insertError) {
        console.error('❌ Failed to create profile for OAuth user:', insertError);
        return null;
      }

      console.log('✅ Profile created for OAuth user');
      return newUser;
    };

    const loadUserFromSession = async () => {
      const { data: sessionData } = await supabase.auth.getSession();
      const authUser = sessionData?.session?.user;
      if (!authUser) return;

      const { data: row, error } = await (supabase as any)
        .from('users')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error && error.code === 'PGRST116') {
        // User not found in public.users - create profile for OAuth user
        console.log('👤 New OAuth user detected, creating profile...');
        const newUser = await createProfileForOAuthUser(authUser);
        if (newUser && isMounted) {
          setCurrentUserState(newUser);
          setAllUsers([newUser]);
        }
        return;
      }

      if (error) {
        console.warn('⚠️ Failed to load user profile from Supabase:', error);
        return;
      }

      const appUser = buildAppUserFromDb(row);
      if (isMounted) {
        setCurrentUserState(appUser);
        setAllUsers([appUser]);
      }
    };

    loadUserFromSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('🔄 Auth state changed:', event, session?.user?.email || 'no user');
      
      if (session?.user) {
        console.log('✅ User session detected:', {
          id: session.user.id,
          email: session.user.email,
          provider: session.user.app_metadata?.provider
        });
        
        // Załaduj profil z bazy (bez wywoływania ensureUser - to powoduje zapętlenie)
        console.log('📥 Loading user profile from database for user:', session.user.id);
        console.log('🔍 Tenant ID:', tenantId);
        
        try {
          console.log('🔍 Starting Supabase query...');
          
          // Add timeout to prevent hanging
          const queryPromise = (supabase as any)
            .from('users')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle();
          
          const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Query timeout')), 5000)
          );
          
          const result = await Promise.race([queryPromise, timeoutPromise]) as any;
          const { data: row, error } = result;
          
          console.log('📥 Query completed. Data:', !!row, 'Error:', error?.code, error);

          if (error || !row) {
            if (error) {
              console.error('❌ Failed to load user profile:', error);
              console.error('Error code:', error.code);
              console.error('Error message:', error.message);
            }
          
            // Create fallback user for any error or missing data
            console.warn('⚠️ Creating fallback user (error or no data)...');
            const metadata = session.user.user_metadata || {};
            const firstName = metadata.first_name || metadata.full_name?.split(' ')[0] || 'User';
            const lastName = metadata.last_name || metadata.full_name?.split(' ').slice(1).join(' ') || '';
            const fallbackUser: AppUser = {
              id: session.user.id,
              email: session.user.email || '',
              name: metadata.full_name || metadata.name || `${firstName} ${lastName}`.trim() || session.user.email || 'User',
              type: metadata.user_type || 'client', // Use user_type from registration metadata
              firstName,
              lastName,
              avatar: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
              profilePicture: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
              phoneNumber: '',
              availability: { weeklySlots: [], exceptions: [] },
              profile: { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
              hasCompletedOnboarding: false,
              rewardHistory: [],
            };
            console.log('🔧 Using fallback user:', fallbackUser, 'user_type from metadata:', metadata.user_type);
                    setCurrentUserState(fallbackUser);
            setAllUsers([fallbackUser]);
            
            // Try to create user in database
            try {
              console.log('💾 Attempting to save fallback user to database...');
              await saveUserToDb(fallbackUser);
              console.log('✅ Fallback user saved to database');
            } catch (saveError) {
              console.error('❌ Failed to save fallback user:', saveError);
            }
            return;
          }

          // If we have data, use it
          if (row) {
            console.log('✅ User profile loaded from database:', {
              id: row.id,
              email: row.email,
              type: row.type
            });
            const appUser = buildAppUserFromDb(row);
            console.log('🔧 Built AppUser:', appUser);
            setCurrentUserState(appUser);
            setAllUsers([appUser]);
          }
        } catch (err) {
          console.error('❌ Unexpected error loading user profile:', err);
          // Create fallback user on exception too

          console.error('❌ Unexpected error loading user profile:', err);
          // Create fallback user on exception too
          const metadata = session.user.user_metadata || {};
          const firstName = metadata.first_name || metadata.full_name?.split(' ')[0] || 'User';
          const lastName = metadata.last_name || metadata.full_name?.split(' ').slice(1).join(' ') || '';
          const fallbackUser: AppUser = {
            id: session.user.id,
            email: session.user.email || '',
            name: metadata.full_name || metadata.name || `${firstName} ${lastName}`.trim() || session.user.email || 'User',
            type: metadata.user_type || 'client', // Use user_type from registration metadata
            firstName,
            lastName,
            avatar: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
            profilePicture: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${session.user.email}`,
            phoneNumber: '',
            availability: { weeklySlots: [], exceptions: [] },
            profile: { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
            hasCompletedOnboarding: false,
            rewardHistory: [],
          };
          console.log('🔧 Using fallback user after exception:', fallbackUser, 'user_type from metadata:', metadata.user_type);
          setCurrentUserState(fallbackUser);
          setAllUsers([fallbackUser]);
        }
      } else {
        console.log('❌ No session, clearing user state');
        setCurrentUserState(null);
        setAllUsers([]);
      }
    });

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // DEV: Seed allUsers with mockUsers and merge with session user when available
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    try {
      console.log('🎯 DEV: Seeding UserContext.allUsers from mockUsers:', mockUsers.length);
      // Merge mock users with any existing users without duplicates
      setAllUsers(prev => {
        const byId: Record<string, AppUser> = {};
        (prev || []).forEach(u => { if (u && u.id) byId[u.id] = u; });
        (mockUsers || []).forEach((mu: any) => {
          if (!byId[mu.id]) {
            byId[mu.id] = {
              ...mu,
              profile: mu.profile || { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
            } as AppUser;
          }
        });
        const merged = Object.values(byId);
        console.log('🎯 DEV: UserContext.allUsers merged count:', merged.length);
        return merged;
      });
    } catch (e) {
      console.error('❌ DEV: Failed to seed mock users:', e);
    }
  }, [currentUser]);

  // Save user to localStorage whenever it changes
  useEffect(() => {
    // ============================================
    // DISABLED: We now save in updateUser() and setCurrentUser() directly
    // to avoid race conditions with state updates
    // ============================================
    // if (currentUser) {
    //   localStorage.setItem('hitro_current_user', JSON.stringify(currentUser));
    // } else {
    //   localStorage.removeItem('hitro_current_user');
    // }
    
    // NEW: Only log when state changes, don't save here
    if (currentUser) {
      console.log('🔄 UserContext state updated:', {
        hasCompletedOnboarding: currentUser.hasCompletedOnboarding,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName
      });
    }
  }, [currentUser]);

  const setCurrentUser = (user: AppUser | null) => {
    if (user) {
      setCurrentUserState(user);
      setAllUsers(prevUsers => {
        const exists = prevUsers.some(u => u.id === user.id);
        return exists ? prevUsers.map(u => (u.id === user.id ? user : u)) : [...prevUsers, user];
      });
      void saveUserToDb(user);
    } else {
      void supabase.auth.signOut();
      setCurrentUserState(null);
      setAllUsers([]);
    }
  };

  // Add a user to the system (used by Admin UIs to create lightweight client records)
  const addUser = (user: AppUser) => {
    setAllUsers(prev => {
      if (prev.some(u => u.id === user.id)) return prev;
      return [...prev, user];
    });

    // Persist only if a valid UUID is provided
    const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(user.id);
    if (isValidUUID) {
      void saveUserToDb(user);
    }
  }; 

  const updateUser = (updates: Partial<AppUser>) => {
    if (!currentUser) return;

    console.log('🔄 UserContext.updateUser called with:', updates);
    console.log('📦 Current user before update:', currentUser);

    const updatedUser = {
      ...currentUser,
      ...updates,
    };
    
    console.log('💾 Updated user object:', updatedUser);
    
    // ============================================
    // NEW: Check if onboarding is completed after this update
    // ============================================
    const hasAvailabilityNow = updatedUser.availability?.weeklySlots && updatedUser.availability.weeklySlots.length > 0;
    const hasPhoneNow = updatedUser.phoneNumber && updatedUser.phoneNumber.length > 0;
    
    if (hasAvailabilityNow && hasPhoneNow && !updatedUser.hasCompletedOnboarding) {
      updatedUser.hasCompletedOnboarding = true;
      updatedUser.onboardingCompletedAt = new Date().toISOString();
      console.log('✅ Onboarding COMPLETED! User has both availability and phone number.');
    }

    void saveUserToDb(updatedUser);
    
    setCurrentUserState(updatedUser);
    console.log('✅ User state updated in context!');

    // ALSO update in allUsers array so other parts of the app see the changes
    setAllUsers(prevUsers => 
      prevUsers.map(u => u.id === currentUser.id ? updatedUser : u)
    );
  };

  const updateUserProfile = (updates: Partial<AppUserProfile>) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      profile: {
        ...currentUser.profile,
        ...updates,
      },
    };

    void saveUserToDb(updatedUser);

    setCurrentUserState(updatedUser);

    // ALSO update in allUsers array
    setAllUsers(prevUsers => 
      prevUsers.map(u => u.id === currentUser.id ? updatedUser : u)
    );
  };

  const addBrand = (brand: Brand) => {
    if (!currentUser) return;

    const currentBrands = currentUser.profile?.myBrands || [];
    
    updateUserProfile({
      myBrands: [...currentBrands, brand],
    });
  };

  const updateBrand = (brandId: string, updates: Partial<Brand>) => {
    if (!currentUser) return;

    const currentBrands = currentUser.profile?.myBrands || [];
    const updatedBrands = currentBrands.map((brand: Brand) =>
      brand.id === brandId
        ? { ...brand, ...updates, updatedAt: new Date().toISOString() }
        : brand
    );

    updateUserProfile({
      myBrands: updatedBrands,
    });
  };

  const deleteBrand = (brandId: string) => {
    if (!currentUser) return;

    const currentBrands = currentUser.profile?.myBrands || [];
    const filteredBrands = currentBrands.filter((brand: Brand) => brand.id !== brandId);

    updateUserProfile({
      myBrands: filteredBrands,
    });
  };

  const addLocation = (location: UserLocation) => {
    if (!currentUser) return;

    const currentLocations = currentUser.profile?.myLocations || [];
    
    updateUserProfile({
      myLocations: [...currentLocations, location],
    });
  };

  const updateLocation = (locationId: string, updates: Partial<UserLocation>) => {
    if (!currentUser) return;

    const currentLocations = currentUser.profile?.myLocations || [];
    const updatedLocations = currentLocations.map((location: UserLocation) =>
      location.id === locationId
        ? { ...location, ...updates }
        : location
    );

    updateUserProfile({
      myLocations: updatedLocations,
    });
  };

  const deleteLocation = (locationId: string) => {
    if (!currentUser) return;

    const currentLocations = currentUser.profile?.myLocations || [];
    const filteredLocations = currentLocations.filter((location: UserLocation) => location.id !== locationId);

    updateUserProfile({
      myLocations: filteredLocations,
    });
  };

  const updateAvailability = (availability: UserAvailability) => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      availability,
    };
    
    // ============================================
    // NEW: Check if onboarding is completed after this update
    // ============================================
    const hasAvailabilityNow = availability?.weeklySlots && availability.weeklySlots.length > 0;
    const hasPhoneNow = updatedUser.phoneNumber && updatedUser.phoneNumber.length > 0;
    
    if (hasAvailabilityNow && hasPhoneNow && !updatedUser.hasCompletedOnboarding) {
      updatedUser.hasCompletedOnboarding = true;
      updatedUser.onboardingCompletedAt = new Date().toISOString();
      console.log('✅ Onboarding COMPLETED! User has both availability and phone number.');
    }

    void saveUserToDb(updatedUser);

    setCurrentUserState(updatedUser);

    // ALSO update in allUsers array so other parts of the app see the changes
    setAllUsers(prevUsers => 
      prevUsers.map(u => u.id === currentUser.id ? updatedUser : u)
    );
  };

  const addGear = (gear: TalentGearItem) => {
    if (!currentUser) return;

    const currentGear = currentUser.profile?.myGear || [];
    
    updateUserProfile({
      myGear: [...currentGear, gear],
    });
  };

  const updateGear = (gearId: string, updates: Partial<TalentGearItem>) => {
    if (!currentUser) return;

    const currentGear = currentUser.profile?.myGear || [];
    const updatedGear = currentGear.map((gear: TalentGearItem) =>
      gear.id === gearId
        ? { ...gear, ...updates }
        : gear
    );

    updateUserProfile({
      myGear: updatedGear,
    });
  };

  const deleteGear = (gearId: string) => {
    if (!currentUser) return;

    const currentGear = currentUser.profile?.myGear || [];
    const filteredGear = currentGear.filter((gear: TalentGearItem) => gear.id !== gearId);

    updateUserProfile({
      myGear: filteredGear,
    });
  };

  return (
    <UserContext.Provider
      value={{
        currentUser,
        allUsers, // FIXED: Use state allUsers, not mockUsers
        setCurrentUser,
        updateUser,
        updateUserProfile,
        addBrand,
        updateBrand,
        deleteBrand,
        addLocation,
        updateLocation,
        deleteLocation,
        updateAvailability,
        addGear,
        updateGear,
        deleteGear,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
}