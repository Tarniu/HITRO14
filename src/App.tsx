import { useEffect, useState } from "react";
import { OrderProvider } from "./contexts/OrderContext";
import { OrderCommunicationProvider } from "./contexts/OrderCommunicationContext";
import { I18nProvider } from "./contexts/I18nContext";
import { CurrencyProvider } from "./contexts/CurrencyContext";
import { UserProvider, useUser } from "./contexts/UserContext";
import { ChatProvider } from "./contexts/ChatContext";
import { ReviewPackProvider } from "./contexts/ReviewPackContext";
import { Toaster } from "sonner";
import { LoginView } from "./components/LoginView";
import { ClientDashboard } from "./components/ClientDashboard";
import { TalentDashboard } from "./components/TalentDashboard";
import { AdminDashboard } from "./components/AdminDashboard";
import { FloatingChatWidget } from "./components/FloatingChatWidget";
import { supabase, isMockSupabase } from "./lib/supabase";
import { mockUsers } from "./data/mockData";
import { ParticipantPortal } from "./components/scheduling/ParticipantPortal";

function AppContent() {
  const REQUIRE_REAL = (import.meta.env.VITE_REQUIRE_REAL_SUPABASE === 'true');
  // If the project is configured to require real Supabase keys, show an explicit error overlay
  if (REQUIRE_REAL && isMockSupabase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 p-6">
        <div className="max-w-xl bg-white p-8 rounded-2xl shadow-lg border border-red-200">
          <h2 className="text-xl font-bold text-red-700 mb-2">Konfiguracja Supabase nieprawidłowa</h2>
          <p className="text-sm text-gray-700 mb-4">Masz ustawione <code>VITE_REQUIRE_REAL_SUPABASE=true</code>, ale brakuje zmiennych środowiskowych <code>VITE_SUPABASE_URL</code> i/lub <code>VITE_SUPABASE_ANON_KEY</code>. Aplikacja nie może działać z danymi MOCK.</p>
          <p className="text-sm text-gray-700 mb-4">Dodaj plik <code>.env.local</code> w katalogu projektu z następującą zawartością (wypełnij wartości):</p>
          <pre className="bg-gray-100 p-3 rounded text-xs">VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_API_BASE_URL=http://localhost:3002
VITE_REQUIRE_REAL_SUPABASE=true</pre>
          <div className="mt-4 flex gap-3">
            <button onClick={() => window.location.reload()} className="px-3 py-2 bg-red-600 text-white rounded">Spróbuj ponownie</button>
            <a target="_blank" rel="noreferrer" href="https://supabase.com" className="px-3 py-2 border rounded">Supabase</a>
          </div>
        </div>
      </div>
    );
  }

  const { currentUser, setCurrentUser } = useUser();
  const [forceOpenProfile] = useState(false);
  const [devPanelOpen, setDevPanelOpen] = useState(false);
  const [defaultProfileTab] = useState<
    | "profile"
    | "preferences"
    | "availability"
    | "locations"
    | "brands"
    | "gear"
    | "danger"
    | "export"
    | undefined
  >("profile");

  const handleLogin = (user: any) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // E2E test-only route for DayPlanGenerator
  if ((import.meta.env.DEV || import.meta.env.VITE_ENABLE_E2E_ROUTE === 'true') && window.location.pathname === '/__e2e/dayplan') {
    // Lazy import to avoid impacting production bundle without using top-level await
    const [E2EComp, setE2EComp] = useState<any | null>(null);
    useEffect(() => {
      let mounted = true;
      import('./components/DayPlan/DayPlanGenerator')
        .then(mod => {
          if (mounted) setE2EComp(() => mod.DayPlanGenerator);
        })
        .catch((e) => {
          console.error('Failed to load E2E component', e);
        });
      return () => { mounted = false; };
    }, []);

    if (!E2EComp) {
      return <div style={{ padding: 24 }}>Loading...</div>;
    }

    const DayPlanGenerator = E2EComp;
    // Render minimal generator page
    return (
      <div style={{ padding: 24 }}>
        {/* @ts-ignore */}
        <DayPlanGenerator projectId="e2e-playwright" useMockData={false} />
      </div>
    );
  }

  // E2E test-only route for NextAction (dev only) - supports hash route for SPA compatibility
  if ((import.meta.env.DEV || import.meta.env.VITE_ENABLE_E2E_ROUTE === 'true') && (window.location.pathname === '/__e2e/nextaction' || window.location.hash.startsWith('#/__e2e/nextaction'))) {
    const [E2EComp, setE2EComp] = useState<any | null>(null);
    useEffect(() => {
      let mounted = true;
      import('./components/e2e/NextActionE2EPage')
        .then(mod => {
          if (mounted) setE2EComp(() => mod.default);
        })
        .catch((e) => {
          console.error('Failed to load NextAction E2E component', e);
        });
      return () => { mounted = false; };
    }, []);

    if (!E2EComp) {
      return <div style={{ padding: 24 }}>Loading NextAction E2E...</div>;
    }

    const NextActionE2E = E2EComp;
    return (
      <div style={{ padding: 24 }}>
        {/* @ts-ignore */}
        <NextActionE2E />
      </div>
    );
  }

  // Check for public portal URL: #/portal/{token}
  const hash = window.location.hash;
  const portalMatch = hash.match(/^#\/portal\/([a-zA-Z0-9_-]+)$/);
  if (portalMatch) {
    const token = portalMatch[1];
    return <ParticipantPortal token={token} />;
  }

  if (!currentUser) {
    return (
      <>
        <LoginView onLogin={handleLogin} />
        <DevUsersPanel open={devPanelOpen} onClose={() => setDevPanelOpen(false)} onOpen={() => setDevPanelOpen(true)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentUser.type === "client" && (
        <ClientDashboard
          user={currentUser}
          onLogout={handleLogout}
          forceOpenProfile={forceOpenProfile}
          defaultProfileTab={defaultProfileTab}
          missingAvailability={false}
          missingPhone={false}
          onGoToSettings={() => {}}
          onProfileSettings={() => {}}
        />
      )}

      {currentUser.type === "talent" && (
        <TalentDashboard
          user={currentUser}
          onLogout={handleLogout}
          forceOpenProfile={forceOpenProfile}
          defaultProfileTab={defaultProfileTab}
        />
      )}

      {currentUser.type === "admin" && (
        <AdminDashboard
          user={currentUser}
          onLogout={handleLogout}
        />
      )}

      <Toaster position="top-right" />
      <FloatingChatWidget />
      <DevUsersPanel open={devPanelOpen} onClose={() => setDevPanelOpen(false)} onOpen={() => setDevPanelOpen(true)} />
    </div>
  );
}

const SHOW_DEV_USERS_PANEL =
  import.meta.env.VITE_DEV_USERS_PANEL === "true" || import.meta.env.DEV;
const DEV_USERS_ALLOW_ANON = import.meta.env.VITE_DEV_USERS_ALLOW_ANON === "true";

type DevUsersPanelProps = {
  open: boolean;
  onClose: () => void;
  onOpen: () => void;
};

function DevUsersPanel({ open, onClose, onOpen }: DevUsersPanelProps) {
  const { currentUser, setCurrentUser } = useUser();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buildAppUserFromDb = (row: any) => {
    const appData = row?.app_data || {};
    const firstName = row?.first_name || appData.firstName || "";
    const lastName = row?.last_name || appData.lastName || "";
    const name =
      appData.name || `${firstName} ${lastName}`.trim() || row?.email || "User";
    const avatar =
      row?.avatar_url ||
      appData.avatar ||
      appData.profilePicture ||
      `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName}${lastName}`;

    return {
      ...appData,
      id: row?.id || appData.id,
      email: row?.email || appData.email || "",
      type: row?.type || appData.type || "client",
      name,
      firstName,
      lastName,
      avatar,
      profilePicture: appData.profilePicture || avatar,
      phoneNumber: row?.phone || appData.phoneNumber || appData.phone || "",
      availability: appData.availability || { weeklySlots: [], exceptions: [] },
      profile:
        appData.profile || {
          myBrands: [],
          myLocations: [],
          myGear: [],
          scheduledConsultations: [],
        },
      hasCompletedOnboarding: appData.hasCompletedOnboarding || false,
      onboardingCompletedAt: appData.onboardingCompletedAt || undefined,
      rewardHistory: appData.rewardHistory || [],
    };
  };

  const handleImpersonate = (row: any) => {
    const appUser = buildAppUserFromDb(row);
    setCurrentUser(appUser);
  };

  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    
    // W trybie deweloperskim ZAWSZE używaj mockUsers
    if (import.meta.env.DEV && DEV_USERS_ALLOW_ANON) {
      console.log("🎯 DevPanel: DEV MODE - Using mockUsers directly:", mockUsers?.length, "users");
      const fallback = (mockUsers || []).map((u: any) => ({
        id: u.id,
        email: u.email,
        type: u.type,
        first_name: u.firstName,
        last_name: u.lastName,
        app_data: u,
      }));
      console.log("🔍 DevPanel: Mapped users:", fallback.length, fallback.map(u => `${u.type}: ${u.email}`));
      setUsers(fallback);
      setError(null);
      setLoading(false);
      return;
    }

    // Dla admina, pobierz z bazy
    if (currentUser && currentUser.type === "admin") {
      const { data, error } = await (supabase as any)
        .from("users")
        .select("id, email, type, first_name, last_name, app_data");
      if (error) {
        setError("Brak dostępu do listy użytkowników (RLS). Zaloguj się jako admin.");
        setUsers([]);
      } else {
        setUsers(data || []);
      }
      setLoading(false);
      return;
    }

    // W produkcji, próbuj RPC
    if (DEV_USERS_ALLOW_ANON) {
      const { data, error } = await (supabase as any).rpc("get_dev_users_full");
      if (error || !data || data.length === 0) {
        setError("Brak użytkowników w bazie.");
        setUsers([]);
      } else {
        console.log("✅ DevPanel: Loaded from RPC:", data?.length, "users");
        setUsers(data || []);
      }
      setLoading(false);
      return;
    }

    setError("Zaloguj się jako admin, aby zobaczyć listę.");
    setUsers([]);
    setLoading(false);
  };

  useEffect(() => {
    if (!SHOW_DEV_USERS_PANEL || !open) return;
    void loadUsers();
  }, [currentUser, open]);

  if (!SHOW_DEV_USERS_PANEL) {
    return null;
  }

  return (
    <>
      {!open && (
        <button
          onClick={onOpen}
          style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 99999 }}
          className="rounded-full bg-indigo-600 text-white px-5 py-3 text-sm font-bold shadow-2xl hover:bg-indigo-700 border-2 border-white"
        >
          👥 Dev: Użytkownicy
        </button>
      )}
      {open && (
        <div style={{ position: 'fixed', top: '80px', right: '16px', zIndex: 99999 }} className="w-96 bg-white border-2 border-gray-300 rounded-xl shadow-2xl p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">Dev: Użytkownicy</h4>
          <p className="text-xs text-indigo-600 font-mono">Załadowano: {users.length} użytkowników</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => void loadUsers()}
            className="text-xs px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200"
          >
            Odśwież
          </button>
          <button
            onClick={onClose}
            className="text-xs px-2 py-1 rounded-md bg-gray-100 hover:bg-gray-200"
          >
            Ukryj
          </button>
        </div>
      </div>
      {!currentUser && !DEV_USERS_ALLOW_ANON && (
        <p className="text-xs text-gray-600">Zaloguj się jako admin, aby zobaczyć listę.</p>
      )}
      {currentUser && currentUser.type !== "admin" && !DEV_USERS_ALLOW_ANON && (
        <p className="text-xs text-gray-600">Zaloguj się jako admin, aby zobaczyć listę.</p>
      )}
      {loading && <p className="text-xs text-gray-500">Ładowanie...</p>}
      {error && <p className="text-xs text-red-600">{error}</p>}
      {!loading && !error && users.length === 0 && (
        <p className="text-xs text-gray-500">Brak użytkowników.</p>
      )}
      {!loading && !error && users.length > 0 && (
        <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded text-xs">
          ✅ mockUsers z pliku: {mockUsers.length} użytkowników
        </div>
      )}
      <div className="space-y-2 max-h-80 overflow-auto pr-1">
        {console.log("🎨 DevPanel: Rendering", users.length, "users", "mockUsers available:", mockUsers.length)}
        {users.map((u) => {
          console.log("👤 Rendering user:", u.id, u.type, u.email, u.first_name, u.last_name);
          return (
          <div key={u.id} className="text-xs border rounded-lg p-2 bg-white">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-[10px] text-gray-400">{u.id}</span>
              <span className="px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded text-[10px] font-medium">{u.type}</span>
            </div>
            <div className="font-medium text-gray-900">
              {u.first_name || "NO_FIRST"} {u.last_name || "NO_LAST"}
            </div>
            <div className="text-gray-600 truncate">{u.email}</div>
            <button
              onClick={() => handleImpersonate(u)}
              className="mt-2 w-full text-xs px-2 py-1 rounded-md bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Wejdź jako użytkownik
            </button>
          </div>
        );
        })}
      </div>
    </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <UserProvider>
      <I18nProvider>
        <CurrencyProvider>
          <OrderProvider>
            <OrderCommunicationProvider>
              <ChatProvider>
                <ReviewPackProvider>
                  <AppContent />
                </ReviewPackProvider>
              </ChatProvider>
            </OrderCommunicationProvider>
          </OrderProvider>
        </CurrencyProvider>
      </I18nProvider>
    </UserProvider>
  );
}
