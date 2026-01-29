import { useState } from 'react';
import { Camera } from 'lucide-react';
import { User } from '../types/core';
import { supabase } from '../lib/supabase';
// import { ensureUser } from '../lib/ensureUser'; // Nie używamy - powoduje pętlę

type LoginViewProps = {
  onLogin: (user: User) => void;
};

export function LoginView({ onLogin }: LoginViewProps) {
  const tenantId = import.meta.env.VITE_TENANT_ID as string | undefined;
  const authRedirectTo = import.meta.env.VITE_AUTH_REDIRECT_URL || window.location.origin;
  const oauthRedirectTo = import.meta.env.VITE_OAUTH_REDIRECT_URL || authRedirectTo;

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const [registerData, setRegisterData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    type: 'talent' as 'talent' | 'client'
  });

  const buildAppUserFromDb = (row: any): User => {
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
      hasCompletedOnboarding: appData.hasCompletedOnboarding || false,
      onboardingCompletedAt: appData.onboardingCompletedAt || undefined,
      rewardHistory: appData.rewardHistory || [],
    } as User;
  };

  const resolveTenantId = async () => {
    if (tenantId) {
      console.log('✅ Using VITE_TENANT_ID:', tenantId);
      return tenantId;
    }
    console.log('⏳ Calling get_default_tenant RPC...');
    const { data, error } = await (supabase as any).rpc('get_default_tenant');
    if (error || !data) {
      console.error('❌ Failed to get default tenant:', error);
      return null;
    }
    console.log('✅ Got default tenant:', data);
    return data as string;
  };

  const handleLogin = async () => {
    setError(null);
    setInfo(null);
    setNeedsEmailConfirmation(false);

    if (!loginData.email || !loginData.password) {
      setError('Podaj email i hasło.');
      return;
    }

    setLoading(true);
    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email: loginData.email,
      password: loginData.password,
    });

    if (signInError || !data.user) {
      setLoading(false);
      const message = signInError?.message || 'Nie udało się zalogować.';
      if (message.toLowerCase().includes('confirm')) {
        setNeedsEmailConfirmation(true);
        setInfo('Email nie został potwierdzony. Wyślij ponownie link potwierdzający.');
      }
      setError(message);
      return;
    }

    console.log('✅ Login successful, checking user profile...');

    // Sprawdź czy użytkownik istnieje w bazie
    const { data: profile, error: profileError } = await (supabase as any)
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError || !profile) {
      console.log('⚠️ User not found in database, creating profile...');
      
      // Utwórz profil użytkownika
      const resolvedTenantId = await resolveTenantId();
      if (!resolvedTenantId) {
        await supabase.auth.signOut();
        setLoading(false);
        setError('Błąd konfiguracji systemu.');
        return;
      }

      const metadata: any = data.user.user_metadata || {};
      const newUserData = {
        id: data.user.id,
        tenant_id: resolvedTenantId,
        type: metadata.user_type || 'talent',
        email: data.user.email,
        first_name: metadata.first_name || 'User',
        last_name: metadata.last_name || '',
        avatar_url: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.user.email}`,
        preferred_language: 'pl',
        preferred_currency: 'PLN',
        app_data: {
          id: data.user.id,
          email: data.user.email,
          name: `${metadata.first_name || 'User'} ${metadata.last_name || ''}`.trim(),
          type: metadata.user_type || 'talent',
          firstName: metadata.first_name || 'User',
          lastName: metadata.last_name || '',
          avatar: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.user.email}`,
          profilePicture: metadata.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.user.email}`,
          phoneNumber: metadata.phone || '',
          availability: { weeklySlots: [], exceptions: [] },
          profile: { myBrands: [], myLocations: [], myGear: [], scheduledConsultations: [] },
          hasCompletedOnboarding: false,
          rewardHistory: [],
        },
      };

      const { data: createdProfile, error: createError } = await (supabase as any)
        .from('users')
        .insert(newUserData)
        .select()
        .single();

      if (createError) {
        console.error('❌ Failed to create user profile:', createError);
        await supabase.auth.signOut();
        setLoading(false);
        setError('Nie udało się utworzyć profilu użytkownika.');
        return;
      }

      console.log('✅ User profile created');
      const appUser = buildAppUserFromDb(createdProfile);
      setLoading(false);
      onLogin(appUser);
      return;
    }

    console.log('✅ User profile found');
    const appUser = buildAppUserFromDb(profile);
    setLoading(false);
    onLogin(appUser);
  };

  const handleRegister = async () => {
    setError(null);
    setInfo(null);
    setNeedsEmailConfirmation(false);

    if (!registerData.firstName || !registerData.lastName || !registerData.email || !registerData.password) {
      setError('Wypełnij wszystkie pola.');
      return;
    }

    setLoading(true);
    console.log('🔐 Starting registration...');
    
    console.log('📧 Calling Supabase signUp...');
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: registerData.email,
      password: registerData.password,
      options: {
        emailRedirectTo: authRedirectTo,
        data: {
          first_name: registerData.firstName,
          last_name: registerData.lastName,
          user_type: registerData.type,
        }
      }
    });
    console.log('📧 SignUp result:', { data, error: signUpError });

    if (signUpError || !data.user) {
      setLoading(false);
      setError(signUpError?.message || 'Nie udało się utworzyć konta.');
      return;
    }

    console.log('✅ Registration successful! ensureUser() will create profile automatically via UserContext');
    
    // ensureUser() w UserContext automatycznie utworzy profil po onAuthStateChange

    if (!data.session) {
      setLoading(false);
      setInfo('Konto utworzone. Sprawdź email, aby potwierdzić rejestrację.');
      setNeedsEmailConfirmation(true);
      return;
    }

    // Session created - UserContext will handle profile creation via ensureUser()
    setLoading(false);
  };

  const loginWithGoogle = async () => {
    setError(null);
    setLoading(true);
    console.log('🔐 Starting Google login...');
    
    // Use network IP instead of localhost for OAuth callback
    const redirectUrl = oauthRedirectTo;
    
    const { data, error: signInError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUrl,
      },
    });
    
    if (signInError) {
      console.error('❌ Google login error:', signInError);
      setLoading(false);
      setError(signInError.message || 'Nie udało się zalogować przez Google.');
      return;
    }
    
    console.log('✅ Google login initiated:', data);
    // Supabase will redirect to Google, then back to app
  };

  const resendConfirmationEmail = async (email?: string) => {
    if (!email) {
      setError('Podaj email, aby wysłać ponownie link potwierdzający.');
      return;
    }

    setError(null);
    setInfo(null);
    setResendLoading(true);

    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: authRedirectTo,
      },
    });

    setResendLoading(false);

    if (resendError) {
      setError(resendError.message || 'Nie udało się wysłać emaila potwierdzającego.');
      return;
    }

    setInfo('Email potwierdzający został wysłany ponownie.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-600 rounded-full mb-4">
            <Camera className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl text-gray-900 mb-2">Hitro</h1>
          <p className="text-gray-600">Production Management Platform</p>
        </div>

        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-lg border-2 transition-all ${
              mode === 'login'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                : 'border-gray-300 text-gray-700 hover:border-indigo-300'
            }`}
          >
            Logowanie
          </button>
          <button
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-lg border-2 transition-all ${
              mode === 'register'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                : 'border-gray-300 text-gray-700 hover:border-indigo-300'
            }`}
          >
            Rejestracja
          </button>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            {info}
          </div>
        )}

        {needsEmailConfirmation && (
          <button
            onClick={() => resendConfirmationEmail(mode === 'login' ? loginData.email : registerData.email)}
            disabled={resendLoading}
            className="mb-4 w-full text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg px-3 py-2 hover:bg-indigo-100 disabled:opacity-60"
          >
            {resendLoading ? 'Wysyłanie...' : 'Wyślij ponownie email potwierdzający'}
          </button>
        )}

        {mode === 'login' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={loginData.email}
                onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="jan@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hasło</label>
              <input
                type="password"
                value={loginData.password}
                onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••"
              />
            </div>
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Logowanie...' : 'Zaloguj'}
            </button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">lub</span>
              </div>
            </div>
            
            <button
              onClick={loginWithGoogle}
              disabled={loading}
              className="w-full py-3 bg-white text-gray-700 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              {loading ? 'Ładowanie...' : 'Zaloguj się przez Google'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Imię</label>
              <input
                type="text"
                value={registerData.firstName}
                onChange={(e) => setRegisterData({ ...registerData, firstName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Jan"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nazwisko</label>
              <input
                type="text"
                value={registerData.lastName}
                onChange={(e) => setRegisterData({ ...registerData, lastName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Kowalski"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="jan@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hasło</label>
              <input
                type="password"
                value={registerData.password}
                onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Typ konta</label>
              <div className="flex gap-3">
                <button
                  onClick={() => setRegisterData({ ...registerData, type: 'talent' })}
                  className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                    registerData.type === 'talent'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-gray-300 text-gray-700 hover:border-indigo-300'
                  }`}
                >
                  Talent
                </button>
                <button
                  onClick={() => setRegisterData({ ...registerData, type: 'client' })}
                  className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                    registerData.type === 'client'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                      : 'border-gray-300 text-gray-700 hover:border-indigo-300'
                  }`}
                >
                  Client
                </button>
              </div>
            </div>
            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Tworzenie konta...' : 'Utwórz konto'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}