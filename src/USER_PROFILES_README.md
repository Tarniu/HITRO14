# 👤 System Rozbudowanych Profili Użytkowników - Dokumentacja

## Overview

Zaawansowany system profili użytkowników HITRO jako "centrum prawdy" o roli, kompetencjach, stylu i dostępności:
- **Profil TALENTA** - umiejętności, role, sprzęt, dostępność, reputacja
- **Profil KLIENTA** - marki, preferencje, styl, poziom zaangażowania
- **Profil ADMINA** - rola w strukturze, zakres odpowiedzialności
- **Integracja z systemem** - auto-matching, prefilling, smart scheduling

---

## 📁 Nowe Pliki

```
/types/
  └── userProfile.ts                   # Rozbudowane typy profili (3 typy użytkowników)

/services/
  └── profileService.ts                # Zarządzanie profilami (CRUD + queries)

/components/
  ├── TalentProfileView.tsx            # Widok profilu talenta
  └── ClientProfileView.tsx            # Widok profilu klienta
```

---

## 👨‍🎨 Profil TALENTA

### Struktura

```typescript
type TalentProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string;
  firstName: string;
  lastName: string;
  pseudonym?: string;                  // Pseudonim artystyczny
  city?: string;
  country?: string;
  languages?: string[];                // ["Polish", "English", "German"]
  bio?: string;

  // Umiejętności i role
  roles: TalentRole[];                 // 17 ról (director, dop, editor, etc.)
  skills: TalentSkill[];               // Umiejętności z poziomem 1-5
  clientFacing: boolean;               // Czy może pracować bezpośrednio z klientem

  // Sprzęt
  equipment?: {
    cameras?: string[];                // ["Sony A7S III", "Canon R5"]
    lenses?: string[];                 // ["Canon 24-70mm f/2.8"]
    lighting?: string[];               // ["Aputure 300d II"]
    audio?: string[];                  // ["Rode NTG5"]
    other?: string[];                  // ["DJI Ronin RS3"]
  };

  // Dostępność i tryb pracy
  workPreferences?: {
    preferredHours?: 'day' | 'night' | 'flexible';
    weekendsAvailable?: boolean;
    remoteWork?: boolean;             // Dla montażystów, etc.
    travelWillingness?: 'local' | 'national' | 'international';
    minProjectDuration?: number;      // Dni
    maxProjectDuration?: number;
  };
  availabilityCalendar?: string;     // Link do kalendarza

  // Historia i reputacja
  reputation?: {
    totalProjects: number;
    completedProjects: number;
    averageRating: number;           // 0-5
    highlights?: string[];           // ["5 teledysków", "10 reklam"]
    badges?: Array<{
      id: string;
      name: string;                  // "Reliable Pro", "Fast Turnaround"
      icon: string;
      earnedAt: string;
    }>;
  };

  // Portfolio
  portfolioUrl?: string;
  showreelUrl?: string;
  socialMedia?: {
    instagram?: string;
    linkedin?: string;
    vimeo?: string;
    youtube?: string;
  };

  // System
  createdAt: string;
  updatedAt: string;
  verified?: boolean;                // Zweryfikowany przez HITRO
  status?: 'active' | 'inactive' | 'on_break';
};
```

### 17 Ról Talenta

| Role | Icon | Label PL | Label EN |
|------|------|----------|----------|
| `director` | 🎬 | Reżyser | Director |
| `dop` | 📹 | DOP / Operator kamery | DOP / Camera Operator |
| `camera_operator` | 🎥 | Operator kamery | Camera Operator |
| `gaffer` | 💡 | Gaffer / Światło | Gaffer / Lighting |
| `sound_engineer` | 🎙️ | Dźwiękowiec | Sound Engineer |
| `editor` | ✂️ | Montażysta | Editor |
| `colorist` | 🎨 | Korektor barwny | Colorist |
| `motion_designer` | 🎞️ | Motion Designer | Motion Designer |
| `photographer` | 📸 | Fotograf | Photographer |
| `drone_operator` | 🚁 | Operator drona | Drone Operator |
| `producer` | 🎯 | Producent | Producer |
| `scriptwriter` | 📝 | Scenarzysta | Scriptwriter |
| `stylist` | 👗 | Stylista | Stylist |
| `makeup_artist` | 💄 | Charakteryzator | Makeup Artist |
| `actor` | 🎭 | Aktor | Actor |
| `voice_talent` | 🎤 | Lektor | Voice Talent |
| `other` | ⭐ | Inne | Other |

### Skill Levels (1-5)

| Level | Label PL | Label EN | Color | Meaning |
|-------|----------|----------|-------|---------|
| 1 | Początkujący | Beginner | Gray | Podstawy |
| 2 | Podstawowy | Basic | Blue | Zna podstawy |
| 3 | Średniozaawansowany | Intermediate | Green | Samodzielny |
| 4 | Zaawansowany | Advanced | Orange | Bardzo dobry |
| 5 | Ekspert | Expert | Purple | Expert w dziedzinie |

### Client-Facing Flag

**`clientFacing: boolean`** - kluczowa flaga:

✅ **TRUE** = Talent może:
- Prowadzić call'e z klientem
- Być na planie z klientem
- Prezentować materiały
- Odpowiadać na pytania
- Reprezentować HITRO

❌ **FALSE** = Talent:
- Pracuje tylko z teamem HITRO
- NIE powinien być przypisywany do client-facing tasków
- Lepiej w pracy behind-the-scenes

**Use case:**
```typescript
// Don't assign non-client-facing talent to client presentation
if (task.requiresClientContact && !talent.clientFacing) {
  console.warn('⚠️ This talent is not suitable for client-facing tasks');
  // Suggest different talent
}
```

---

## 👨‍💼 Profil KLIENTA

### Struktura

```typescript
type ClientProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string;
  companyName?: string;
  firstName: string;
  lastName: string;
  position?: string;                   // Stanowisko
  city?: string;
  country?: string;
  languages?: string[];

  // Moje marki
  brands: ClientBrand[];
  defaultBrandId?: string;             // Domyślna marka

  // Preferencje i styl
  contentPreferences?: {
    preferredTypes?: Array<
      'commercial' | 'explainer' | 'social_media' | 'corporate' |
      'event' | 'product' | 'testimonial' | 'educational'
    >;
    visualStyle?: 'classic' | 'cinematic' | 'social' | 'experimental' | 'documentary' | 'modern';
    qualityVsBudget?: number;          // 0-100 (0 = budżet, 100 = jakość)
    averageBudget?: {
      min: number;
      max: number;
      currency: string;
    };
  };

  // Dostępność
  availability?: {
    phoneCallsAvailable?: Array<{
      day: 'monday' | 'tuesday' | ... | 'sunday';
      timeFrom: string;                // "09:00"
      timeTo: string;                  // "17:00"
    }>;
    reviewResponseTime?: '24h' | '48h' | '1week' | 'flexible';
    canAttendShooting?: boolean;
    preferredCommunication?: 'email' | 'phone' | 'whatsapp' | 'slack' | 'teams';
  };

  // Poziom zaangażowania
  engagementLevel: 'hands_on' | 'balanced' | 'hands_off';

  // Historia
  totalOrders?: number;
  activeOrders?: number;
  completedOrders?: number;
  totalSpent?: number;
  currency?: string;

  // System
  createdAt: string;
  updatedAt: string;
  verified?: boolean;
  status?: 'active' | 'inactive';
};
```

### Client Brand

Każdy klient może mieć **wiele marek**:

```typescript
type ClientBrand = {
  id: string;
  name: string;
  logo?: string;                       // URL logo
  description?: string;
  brandVoice: {
    tone:                              // 8 tonów
      | 'formal'                       // Formalny
      | 'casual'                       // Luźny
      | 'ironic'                       // Ironiczny
      | 'luxury'                       // Luksusowy
      | 'friendly'                     // Przyjazny
      | 'professional'                 // Profesjonalny
      | 'playful'                      // Zabawny
      | 'serious';                     // Poważny
    keywords?: string[];               // ["innovative", "young", "dynamic"]
  };
  colors?: string[];                   // Brand colors (hex) ["#FF6B6B", "#4ECDC4"]
  links?: {
    website?: string;
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    tiktok?: string;
  };
  industry?: string;                   // "Tech", "Fashion", "Food", etc.
};
```

**Example:**
```typescript
const clientBrands = [
  {
    id: 'brand_acme_tech',
    name: 'Acme Tech Solutions',
    logo: 'https://...',
    brandVoice: {
      tone: 'professional',
      keywords: ['innovative', 'reliable', 'cutting-edge'],
    },
    colors: ['#0066CC', '#00AAFF', '#FFFFFF'],
    industry: 'Technology',
    links: {
      website: 'https://acmetech.com',
      linkedin: 'https://linkedin.com/company/acmetech',
    },
  },
  {
    id: 'brand_acme_casual',
    name: 'Acme Lifestyle',
    logo: 'https://...',
    brandVoice: {
      tone: 'casual',
      keywords: ['fun', 'youthful', 'vibrant'],
    },
    colors: ['#FF6B6B', '#4ECDC4', '#FFD93D'],
    industry: 'Lifestyle',
  },
];
```

### Engagement Levels

**3 poziomy zaangażowania** - wpływa na liczbę client tasków:

| Level | Label PL | Label EN | Client Tasks | Description |
|-------|----------|----------|--------------|-------------|
| `hands_on` | Zaangażowany | Hands-on | **~15 tasków** | Chcę decydować o większości rzeczy |
| `balanced` | Zbalansowany | Balanced | **~8 tasków** | Kluczowe etapy, reszta auto |
| `hands_off` | Delegujący | Hands-off | **~3 taski** | Tylko approvals, wy prowadzicie |

**Helper:**
```typescript
import { getRecommendedClientTaskCount } from './types/userProfile';

const taskCount = getRecommendedClientTaskCount(profile.engagementLevel);
// hands_on → 15
// balanced → 8
// hands_off → 3
```

---

## 👨‍💼 Profil ADMINA

### Struktura

```typescript
type AdminProfile = {
  // Podstawowe dane
  userId: string;
  profilePicture?: string;
  firstName: string;
  lastName: string;

  // Rola w strukturze
  adminRole:
    | 'owner'                          // Właściciel
    | 'producer'                       // Producent
    | 'coordinator'                    // Koordynator
    | 'account_manager'                // Account Manager
    | 'finance'                        // Finanse
    | 'operations';                    // Operacje

  responsibilities?: {
    projectTypes?: string[];           // Typy projektów
    clients?: string[];                // ID klientów pod opieką
    talents?: string[];                // ID talentów pod opieką
    maxConcurrentProjects?: number;    // Max jednoczesnych projektów
  };

  // Kontakt
  phone?: string;
  email: string;
  languages?: string[];

  // Statystyki
  totalProjectsManaged?: number;
  activeProjects?: number;
  averageProjectRating?: number;

  // System
  createdAt: string;
  updatedAt: string;
  status?: 'active' | 'inactive' | 'on_leave';
};
```

---

## 🔧 Service API

### Talent Profiles

```typescript
import {
  createTalentProfile,
  getTalentProfile,
  updateTalentProfile,
  getTalentsByRole,
  getTalentsBySkill,
  getClientFacingTalents,
  getAvailableTalents,
} from './services/profileService';

// Create
const talent = createTalentProfile({
  userId: 'user_123',
  firstName: 'Jan',
  lastName: 'Kowalski',
  roles: ['director', 'dop'],
  skills: [
    { name: 'Cinematography', level: 5, category: 'technical', verified: true },
    { name: 'Color Grading', level: 4, category: 'technical' },
  ],
  clientFacing: true,
  equipment: {
    cameras: ['Sony A7S III', 'Canon R5'],
    lenses: ['Canon 24-70mm f/2.8', 'Sigma 50mm f/1.4'],
  },
  workPreferences: {
    preferredHours: 'flexible',
    weekendsAvailable: true,
    travelWillingness: 'international',
  },
  reputation: {
    totalProjects: 25,
    completedProjects: 24,
    averageRating: 4.8,
    highlights: ['10+ reklam', '5 teledysków', 'Współpraca z Nike'],
  },
});

// Get
const profile = getTalentProfile('user_123');

// Update
updateTalentProfile('user_123', {
  reputation: {
    ...talent.reputation,
    totalProjects: 26,
  },
});

// Query by role
const directors = getTalentsByRole('director');

// Query by skill
const expertsInColorGrading = getTalentsBySkill('Color Grading', 4); // Min level 4

// Get client-facing only
const clientFacingTalents = getClientFacingTalents();

// Get available (active status)
const available = getAvailableTalents();
```

### Client Profiles

```typescript
import {
  createClientProfile,
  getClientProfile,
  updateClientProfile,
  addClientBrand,
  updateClientBrand,
  deleteClientBrand,
} from './services/profileService';

// Create
const client = createClientProfile({
  userId: 'user_456',
  firstName: 'Anna',
  lastName: 'Nowak',
  companyName: 'Acme Corp',
  position: 'Marketing Manager',
  brands: [],
  engagementLevel: 'balanced',
  contentPreferences: {
    preferredTypes: ['commercial', 'social_media'],
    visualStyle: 'modern',
    qualityVsBudget: 70, // Quality-focused
    averageBudget: {
      min: 10000,
      max: 30000,
      currency: 'PLN',
    },
  },
  availability: {
    reviewResponseTime: '24h',
    canAttendShooting: true,
    preferredCommunication: 'email',
  },
});

// Add brand
addClientBrand('user_456', {
  name: 'Acme Tech',
  logo: 'https://...',
  brandVoice: {
    tone: 'professional',
    keywords: ['innovative', 'reliable'],
  },
  colors: ['#0066CC', '#00AAFF'],
  industry: 'Technology',
});

// Update brand
updateClientBrand('user_456', 'brand_id', {
  description: 'Leading tech solutions provider',
});

// Delete brand
deleteClientBrand('user_456', 'brand_id');
```

### Admin Profiles

```typescript
import {
  createAdminProfile,
  getAdminProfile,
  updateAdminProfile,
  getAdminsByRole,
} from './services/profileService';

// Create
const admin = createAdminProfile({
  userId: 'user_789',
  firstName: 'Piotr',
  lastName: 'Wiśniewski',
  email: 'piotr@hitro.app',
  adminRole: 'producer',
  responsibilities: {
    projectTypes: ['commercial', 'music_video'],
    maxConcurrentProjects: 5,
  },
});

// Get all producers
const producers = getAdminsByRole('producer');
```

---

## 🎨 Components

### TalentProfileView

```typescript
import { TalentProfileView } from './components/TalentProfileView';

<TalentProfileView
  profile={talentProfile}
  language="pl"
  isOwnProfile={currentUser.id === talent.userId}
  onEdit={() => {
    // Open edit modal
  }}
/>
```

**Sections:**
- ✅ Header (photo, name, pseudonym, location, languages, verified badge)
- ✅ Skills & Roles (role badges + skills with levels)
- ✅ Equipment (cameras, lenses, lighting, audio, other)
- ✅ Availability (work hours, weekends, remote, travel)
- ✅ Reputation (projects, rating, highlights, badges)
- ✅ Portfolio (links to showreel, portfolio, social media)

---

### ClientProfileView

```typescript
import { ClientProfileView } from './components/ClientProfileView';

<ClientProfileView
  profile={clientProfile}
  language="pl"
  isOwnProfile={currentUser.id === client.userId}
  onEdit={() => {
    // Open edit modal
  }}
  onAddBrand={() => {
    // Open add brand modal
  }}
  onEditBrand={(brandId) => {
    // Open edit brand modal
  }}
/>
```

**Sections:**
- ✅ Header (photo, name, company, position, location)
- ✅ My Brands (brand cards with logo, voice, colors, links)
- ✅ Preferences & Style (content types, visual style, quality vs budget slider)
- ✅ Engagement Level (hands-on/balanced/hands-off with description)
- ✅ Availability (phone hours, review time, shooting attendance)
- ✅ Statistics (total/active/completed orders, total spent)

---

## 🔗 Integracje z Systemem

### 1. Integracja z Wizardem Zamówienia

**Auto-prefill z profilu klienta:**

```typescript
// In QuickBriefWizard or AdvancedBriefWizard
import { getClientProfile, getDefaultBrand } from './services/profileService';

function initializeWizard(userId: string) {
  const profile = getClientProfile(userId);
  if (!profile) return;

  // Prefill from profile
  const brief = {
    // Brand selection
    selectedBrand: getDefaultBrand(profile),
    
    // Content preferences
    mainGoal: profile.contentPreferences?.preferredTypes?.[0] || 'awareness',
    qualityVsBudget: profile.contentPreferences?.qualityVsBudget || 50,
    budgetRange: determineBudgetRange(profile.contentPreferences?.averageBudget),
    
    // Visual style
    visualStyle: profile.contentPreferences?.visualStyle || 'modern',
    
    // Brand voice (if default brand exists)
    brandTone: getDefaultBrand(profile)?.brandVoice.tone || 'professional',
    brandColors: getDefaultBrand(profile)?.colors || [],
  };

  return brief;
}

// Helper
function determineBudgetRange(avgBudget?: { min: number; max: number }) {
  if (!avgBudget) return 'flexible';
  const avg = (avgBudget.min + avgBudget.max) / 2;
  
  if (avg < 5000) return 'under_5k';
  if (avg < 10000) return '5k_10k';
  if (avg < 20000) return '10k_20k';
  if (avg < 50000) return '20k_50k';
  return '50k_plus';
}
```

**Adjust client tasks based on engagement level:**

```typescript
import { getRecommendedClientTaskCount } from './types/userProfile';

function createClientTasks(profile: ClientProfile, order: Order) {
  const maxTasks = getRecommendedClientTaskCount(profile.engagementLevel);
  
  if (profile.engagementLevel === 'hands_off') {
    // Only critical approvals
    return [
      { name: 'Script Approval', type: 'client_approval' },
      { name: 'Final Video Approval', type: 'client_approval' },
      { name: 'Invoice Payment', type: 'client_payment' },
    ];
  } else if (profile.engagementLevel === 'balanced') {
    // Key stages
    return [
      { name: 'Script Approval', type: 'client_approval' },
      { name: 'Storyboard Approval', type: 'client_approval' },
      { name: 'Rough Cut Review', type: 'client_review' },
      { name: 'Final Video Approval', type: 'client_approval' },
      { name: 'Provide Brand Assets', type: 'client_delivery' },
      { name: 'Location Confirmation', type: 'client_approval' },
      { name: 'Invoice Payment', type: 'client_payment' },
      { name: 'Testimonial (optional)', type: 'client_feedback' },
    ];
  } else {
    // hands_on - lots of tasks
    return [
      // ... full list of ~15 tasks
    ];
  }
}
```

---

### 2. Integracja z Panelem Talentów

**Auto-matching based on requirements:**

```typescript
import {
  getTalentsByRole,
  getTalentsBySkill,
  getClientFacingTalents,
  isTalentClientFacing,
  getTalentSkillLevel,
} from './services/profileService';

function findMatchingTalents(requirements: {
  role: TalentRole;
  skills?: Array<{ name: string; minLevel: number }>;
  clientFacing?: boolean;
  location?: string;
}) {
  // Start with role filter
  let talents = getTalentsByRole(requirements.role);
  
  // Filter by client-facing if required
  if (requirements.clientFacing) {
    talents = talents.filter((t) => t.clientFacing === true);
  }
  
  // Filter by skills
  if (requirements.skills) {
    talents = talents.filter((talent) => {
      return requirements.skills!.every((reqSkill) => {
        const level = getTalentSkillLevel(talent, reqSkill.name);
        return level !== null && level >= reqSkill.minLevel;
      });
    });
  }
  
  // Filter by location (optional)
  if (requirements.location) {
    talents = talents.filter((t) => t.city === requirements.location);
  }
  
  // Sort by reputation
  talents.sort((a, b) => {
    const ratingA = a.reputation?.averageRating || 0;
    const ratingB = b.reputation?.averageRating || 0;
    return ratingB - ratingA;
  });
  
  return talents;
}

// Example usage
const suitableDirectors = findMatchingTalents({
  role: 'director',
  skills: [
    { name: 'Cinematography', minLevel: 4 },
    { name: 'Client Communication', minLevel: 3 },
  ],
  clientFacing: true, // MUST be client-facing
  location: 'Warsaw',
});
```

**Filter in Talent Panel UI:**

```typescript
// In TalentPanel component
const [filters, setFilters] = useState({
  roles: [] as TalentRole[],
  clientFacing: false,
  minRating: 0,
  availableNow: true,
});

const filteredTalents = useMemo(() => {
  let results = getAllTalentProfiles();
  
  // Role filter
  if (filters.roles.length > 0) {
    results = results.filter((t) =>
      filters.roles.some((role) => t.roles.includes(role))
    );
  }
  
  // Client-facing filter
  if (filters.clientFacing) {
    results = results.filter((t) => t.clientFacing === true);
  }
  
  // Rating filter
  if (filters.minRating > 0) {
    results = results.filter(
      (t) => (t.reputation?.averageRating || 0) >= filters.minRating
    );
  }
  
  // Availability filter
  if (filters.availableNow) {
    results = results.filter((t) => t.status === 'active');
  }
  
  return results;
}, [filters]);
```

---

### 3. Integracja z Systemem Odpowiedzialności

**Don't assign non-client-facing talent to client tasks:**

```typescript
function assignTaskToTalent(task: OrderTask, talent: TalentProfile) {
  // Check if task requires client contact
  const clientFacingTasks = [
    'client_presentation',
    'client_call',
    'on_location_with_client',
    'client_review_session',
  ];
  
  if (clientFacingTasks.includes(task.type) && !talent.clientFacing) {
    throw new Error(
      `⚠️ Cannot assign ${talent.firstName} to ${task.name}. ` +
      `This task requires client-facing talent. ` +
      `Talent has clientFacing = false.`
    );
  }
  
  // Assign
  task.assigneeUserId = talent.userId;
  task.assigneeName = `${talent.firstName} ${talent.lastName}`;
}
```

**Smart scheduling based on availability:**

```typescript
function scheduleTask(
  task: OrderTask,
  talent: TalentProfile,
  client: ClientProfile
) {
  const preferredDays: string[] = [];
  
  // Talent preferences
  if (talent.workPreferences?.preferredHours === 'day') {
    // Schedule during daytime (9-17)
    task.scheduledTime = '10:00';
  } else if (talent.workPreferences?.preferredHours === 'night') {
    // Schedule evening (18-22)
    task.scheduledTime = '19:00';
  }
  
  // Avoid weekends if talent not available
  if (!talent.workPreferences?.weekendsAvailable) {
    // Don't schedule on Sat/Sun
    task.excludeWeekends = true;
  }
  
  // Client availability
  if (client.availability?.phoneCallsAvailable) {
    const availableDays = client.availability.phoneCallsAvailable.map((a) => a.day);
    // Only schedule on days when client is available
    task.preferredDays = availableDays;
  }
  
  // Review response time
  if (task.type === 'client_review') {
    const responseTime = client.availability?.reviewResponseTime || '48h';
    task.expectedResponseTime = responseTime;
    // Add buffer to deadline
    if (responseTime === '1week') {
      task.deadline = addDays(task.deadline, 7);
    }
  }
}
```

---

### 4. Auto-Complete Profilu

**Profile completion score:**

```typescript
function calculateProfileCompletion(profile: TalentProfile | ClientProfile): number {
  let score = 0;
  let maxScore = 0;
  
  if ('roles' in profile) {
    // Talent profile
    maxScore = 100;
    
    // Basic info (20%)
    if (profile.firstName) score += 5;
    if (profile.lastName) score += 5;
    if (profile.city && profile.country) score += 5;
    if (profile.profilePicture) score += 5;
    
    // Roles & Skills (30%)
    if (profile.roles.length > 0) score += 15;
    if (profile.skills.length >= 3) score += 15;
    
    // Equipment (15%)
    if (profile.equipment?.cameras && profile.equipment.cameras.length > 0) score += 7;
    if (profile.equipment?.lenses && profile.equipment.lenses.length > 0) score += 8;
    
    // Work preferences (15%)
    if (profile.workPreferences) score += 15;
    
    // Portfolio (20%)
    if (profile.portfolioUrl) score += 10;
    if (profile.showreelUrl) score += 10;
  } else {
    // Client profile
    maxScore = 100;
    
    // Basic info (20%)
    if (profile.firstName) score += 5;
    if (profile.lastName) score += 5;
    if (profile.companyName) score += 5;
    if (profile.profilePicture) score += 5;
    
    // Brands (40%)
    if (profile.brands.length > 0) score += 20;
    if (profile.brands.length >= 2) score += 10;
    if (profile.defaultBrandId) score += 10;
    
    // Preferences (20%)
    if (profile.contentPreferences) score += 20;
    
    // Availability (10%)
    if (profile.availability) score += 10;
    
    // Engagement level (10%)
    score += 10; // Always set
  }
  
  return Math.round((score / maxScore) * 100);
}

// Show completion widget
const completionScore = calculateProfileCompletion(profile);
if (completionScore < 100) {
  showNotification({
    type: 'info',
    message: `Your profile is ${completionScore}% complete. Complete it for better matching!`,
    action: 'Complete Profile',
  });
}
```

---

## 🚀 Production Checklist

### Backend Integration (Supabase)

1. **Create tables:**

```sql
-- Talent profiles
CREATE TABLE talent_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  profile_picture TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  pseudonym TEXT,
  city TEXT,
  country TEXT,
  languages TEXT[],
  bio TEXT,
  
  roles TEXT[] NOT NULL,
  skills JSONB NOT NULL DEFAULT '[]',
  client_facing BOOLEAN DEFAULT FALSE,
  
  equipment JSONB,
  work_preferences JSONB,
  availability_calendar TEXT,
  
  reputation JSONB,
  
  portfolio_url TEXT,
  showreel_url TEXT,
  social_media JSONB,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  verified BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'active'
);

-- Client profiles
CREATE TABLE client_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  profile_picture TEXT,
  company_name TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  position TEXT,
  city TEXT,
  country TEXT,
  languages TEXT[],
  
  brands JSONB NOT NULL DEFAULT '[]',
  default_brand_id TEXT,
  
  content_preferences JSONB,
  availability JSONB,
  engagement_level TEXT NOT NULL,
  
  total_orders INTEGER DEFAULT 0,
  active_orders INTEGER DEFAULT 0,
  completed_orders INTEGER DEFAULT 0,
  total_spent NUMERIC,
  currency TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  verified BOOLEAN DEFAULT FALSE,
  status TEXT DEFAULT 'active'
);

-- Admin profiles
CREATE TABLE admin_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id),
  profile_picture TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  admin_role TEXT NOT NULL,
  
  responsibilities JSONB,
  
  phone TEXT,
  email TEXT NOT NULL,
  languages TEXT[],
  
  total_projects_managed INTEGER DEFAULT 0,
  active_projects INTEGER DEFAULT 0,
  average_project_rating NUMERIC,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  status TEXT DEFAULT 'active'
);

-- Indexes
CREATE INDEX idx_talent_roles ON talent_profiles USING GIN(roles);
CREATE INDEX idx_talent_client_facing ON talent_profiles(client_facing) WHERE client_facing = TRUE;
CREATE INDEX idx_talent_status ON talent_profiles(status) WHERE status = 'active';
CREATE INDEX idx_client_engagement ON client_profiles(engagement_level);
CREATE INDEX idx_admin_role ON admin_profiles(admin_role);
```

2. **Real-time sync:**

```typescript
// Subscribe to profile changes
const subscription = supabase
  .channel('profiles')
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'talent_profiles',
      filter: `user_id=eq.${userId}`,
    },
    (payload) => {
      console.log('Profile updated:', payload.new);
      refreshProfile();
    }
  )
  .subscribe();
```

3. **Profile completion tracking:**

```typescript
// Trigger on profile update
CREATE OR REPLACE FUNCTION calculate_profile_completion()
RETURNS TRIGGER AS $$
BEGIN
  -- Calculate completion score
  NEW.completion_score = (
    CASE WHEN NEW.profile_picture IS NOT NULL THEN 10 ELSE 0 END +
    CASE WHEN array_length(NEW.roles, 1) > 0 THEN 20 ELSE 0 END +
    CASE WHEN array_length(NEW.skills, 1) >= 3 THEN 20 ELSE 0 END +
    -- ... etc
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profile_completion_trigger
BEFORE INSERT OR UPDATE ON talent_profiles
FOR EACH ROW
EXECUTE FUNCTION calculate_profile_completion();
```

---

## 🎯 Best Practices

1. **Profile as Source of Truth** - zawsze sprawdzaj profil przed assignowaniem
2. **Client-Facing Flag** - ściśle przestrzegaj tej zasady
3. **Engagement Level** - dostosuj liczbę tasków klienta
4. **Brand Management** - zachęcaj klientów do dodania marek
5. **Skill Verification** - weryfikuj kluczowe umiejętności talentów
6. **Profile Completion** - motywuj do 100% completion
7. **Availability Integration** - wykorzystuj w schedulingu
8. **Regular Updates** - przypominaj o aktualizacji profilu

---

**System gotowy do produkcji! 👤✨🚀**
