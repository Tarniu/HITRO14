import { useState, useMemo } from 'react';
import { Search, Filter, MapPin, Star, Briefcase, CheckCircle2, ExternalLink, Camera, Lightbulb, Music, Award } from 'lucide-react';
import { TalentProfile, RoleName } from '../../App';
import { mockTalents } from '../../data/mockTalents';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Card } from '../ui/card';
import { Separator } from '../ui/separator';
import { TalentFullProfileView } from './TalentFullProfileView';

type ViewMode = 'ADMIN' | 'CLIENT' | 'TALENT';

type Props = {
  viewMode: ViewMode;
  currentUserId?: string; // For TALENT mode - to edit own profile
  onTalentClick?: (talent: TalentProfile) => void; // For admin to open profile
};

// Skill level labels
const SKILL_LEVELS = {
  1: { label: 'Początkujący', color: 'bg-gray-100 text-gray-700' },
  2: { label: 'Podstawowy', color: 'bg-blue-100 text-blue-700' },
  3: { label: 'Średnio zaawansowany', color: 'bg-yellow-100 text-yellow-700' },
  4: { label: 'Zaawansowany', color: 'bg-orange-100 text-orange-700' },
  5: { label: 'Ekspert', color: 'bg-purple-100 text-purple-700' },
};

// Role icon mapping
const ROLE_ICONS: Record<string, any> = {
  'Camera Operator / DoP': Camera,
  'Director': Lightbulb,
  'Editor': Camera,
  'Colorist': Award,
  'Sound Engineer': Music,
};

export function TalentsDirectoryView({ viewMode, currentUserId, onTalentClick }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [minLevel, setMinLevel] = useState<number>(1);
  const [clientFacingOnly, setClientFacingOnly] = useState(false);
  const [selectedTalent, setSelectedTalent] = useState<TalentProfile | null>(null);

  // Get enriched talents with extended data
  const talents = useMemo(() => {
    return mockTalents.map(talent => ({
      ...talent,
      // Mock extended data for demo
      roles: [
        { name: 'director' as RoleName, displayName: 'Director', level: 4, isPrimary: talent.role.includes('Director') },
        { name: 'camera_operator' as RoleName, displayName: 'Camera Operator', level: 5, isPrimary: talent.role.includes('DoP') },
      ].filter(r => talent.role.includes(r.displayName)),
      skillsExtended: [
        { name: 'Teledyski', category: 'genre' as const, level: 5, verified: true },
        { name: 'Reklamy TV', category: 'genre' as const, level: 4, verified: true },
        { name: 'Social content', category: 'genre' as const, level: 5 },
        { name: 'Dark, moody look', category: 'style' as const, level: 5, verified: true },
        { name: 'Handheld', category: 'technical' as const, level: 5 },
        { name: 'DaVinci Resolve', category: 'technical' as const, level: 4 },
      ],
      clientFacing: talent.role.includes('Director') || talent.role.includes('Producer'),
      travelRadiusKm: talent.maxDistance,
      gear: [
        { id: '1', category: 'camera' as const, name: 'RED Komodo 6K', description: 'Cinema camera', isOwned: true },
        { id: '2', category: 'lens' as const, name: 'Sigma Art Cine', description: 'Full frame lenses', isOwned: true },
        { id: '3', category: 'lighting' as const, name: 'Aputure 300d II', description: 'LED light', isOwned: false },
      ],
      portfolioLinks: [
        { platform: 'instagram' as const, url: 'https://instagram.com/talent' },
        { platform: 'vimeo' as const, url: 'https://vimeo.com/talent' },
      ],
      bio: 'Specjalizuję się w filmach o ciemnym, nastrojowym charakterze. 10 lat doświadczenia w produkcji teledysków i reklam.',
    }));
  }, []);

  // Filter talents
  const filteredTalents = useMemo(() => {
    return talents.filter(talent => {
      // Search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        if (!talent.name.toLowerCase().includes(query) &&
            !talent.role.toLowerCase().includes(query) &&
            !talent.skills.some(s => s.toLowerCase().includes(query))) {
          return false;
        }
      }

      // Role filter
      if (selectedRole !== 'all') {
        if (!talent.role.toLowerCase().includes(selectedRole.toLowerCase())) {
          return false;
        }
      }

      // Location filter
      if (selectedLocation !== 'all') {
        if (!talent.location.address.toLowerCase().includes(selectedLocation.toLowerCase())) {
          return false;
        }
      }

      // Min level filter
      const maxSkillLevel = Math.max(...(talent.skillsExtended?.map(s => s.level) || [1]));
      if (maxSkillLevel < minLevel) {
        return false;
      }

      // Client facing filter
      if (clientFacingOnly && !talent.clientFacing) {
        return false;
      }

      return true;
    });
  }, [talents, searchQuery, selectedRole, selectedLocation, minLevel, clientFacingOnly]);

  // Get unique roles and locations for filters
  const uniqueRoles = useMemo(() => {
    const roles = new Set<string>();
    talents.forEach(t => {
      if (t.role.includes('/')) {
        t.role.split('/').forEach(r => roles.add(r.trim()));
      } else {
        roles.add(t.role);
      }
    });
    return Array.from(roles).sort();
  }, [talents]);

  const uniqueLocations = useMemo(() => {
    const locs = new Set<string>();
    talents.forEach(t => {
      const city = t.location.address.split(',')[0].trim();
      locs.add(city);
    });
    return Array.from(locs).sort();
  }, [talents]);

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-indigo-600">
                {viewMode === 'ADMIN' && 'Zarządzanie Talentami'}
                {viewMode === 'CLIENT' && 'Katalog Talentów'}
                {viewMode === 'TALENT' && 'Mój Profil Talentu'}
              </h1>
              <p className="text-gray-500 mt-1">
                {viewMode === 'ADMIN' && 'Przeglądaj, edytuj i zarządzaj bazą talentów filmowych'}
                {viewMode === 'CLIENT' && 'Poznaj naszych specjalistów filmowych'}
                {viewMode === 'TALENT' && 'Edytuj swoje umiejętności, sprzęt i portfolio'}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  console.log('🔴 TEST BUTTON CLICKED');
                  alert('Przycisk działa! Sprawdź konsolę.');
                }}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
              >
                TEST CLICK
              </button>
              <div className="text-gray-500">
                {filteredTalents.length} / {talents.length} talentów
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {/* Search */}
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Szukaj po nazwie, roli lub umiejętnościach..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Role filter */}
            <Select value={selectedRole} onValueChange={setSelectedRole}>
              <SelectTrigger>
                <SelectValue placeholder="Wszystkie role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie role</SelectItem>
                {uniqueRoles.map(role => (
                  <SelectItem key={role} value={role}>{role}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Location filter */}
            <Select value={selectedLocation} onValueChange={setSelectedLocation}>
              <SelectTrigger>
                <SelectValue placeholder="Wszystkie lokalizacje" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Wszystkie miasta</SelectItem>
                {uniqueLocations.map(loc => (
                  <SelectItem key={loc} value={loc}>{loc}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Min level filter */}
            <Select value={minLevel.toString()} onValueChange={(v) => setMinLevel(parseInt(v))}>
              <SelectTrigger>
                <SelectValue placeholder="Poziom" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Min. poziom 1</SelectItem>
                <SelectItem value="2">Min. poziom 2</SelectItem>
                <SelectItem value="3">Min. poziom 3</SelectItem>
                <SelectItem value="4">Min. poziom 4</SelectItem>
                <SelectItem value="5">Tylko eksperci (5)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Client facing toggle */}
          {viewMode === 'CLIENT' && (
            <div className="mt-4">
              <label className="flex items-center gap-2 text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={clientFacingOnly}
                  onChange={(e) => setClientFacingOnly(e.target.checked)}
                  className="rounded border-gray-300"
                />
                <span>Pokaż tylko talenty, które mogą rozmawiać z klientem</span>
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Talent Cards Grid */}
      <div className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTalents.map(talent => {
              const Icon = ROLE_ICONS[talent.role.split('/')[0].trim()] || Briefcase;
              const maxSkillLevel = Math.max(...(talent.skillsExtended?.map(s => s.level) || [1]));
              const city = talent.location.address.split(',')[0].trim();
              
              const handleClick = () => {
                console.log('🔵 Talent card clicked:', talent.name, { onTalentClick: !!onTalentClick });
                if (onTalentClick) {
                  console.log('🔵 Using onTalentClick callback');
                  onTalentClick(talent);
                } else {
                  console.log('🔵 Setting selectedTalent state');
                  setSelectedTalent(talent);
                }
              };
              
              return (
                <div
                  key={talent.id}
                  className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={handleClick}
                  onClickCapture={handleClick}
                  style={{ pointerEvents: 'auto' }}
                >
                  {/* Avatar & Basic Info */}
                  <div className="flex items-start gap-4 mb-4">
                    <img 
                      src={talent.avatar} 
                      alt={talent.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="text-gray-900 mb-1 truncate">{talent.name}</h3>
                      <div className="flex items-center gap-2 text-gray-500 mb-2">
                        <Icon className="w-4 h-4" />
                        <span className="text-sm truncate">{talent.role}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="text-sm">{talent.rating.toFixed(1)}</span>
                        <span className="text-gray-400 text-sm">•</span>
                        <span className="text-sm text-gray-500">{talent.completedJobs} projektów</span>
                      </div>
                    </div>
                  </div>

                  {/* Location & Client Facing */}
                  <div className="flex items-center gap-4 mb-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{city}</span>
                    </div>
                    {talent.clientFacing && (
                      <Badge variant="outline" className="text-green-700 border-green-300 bg-green-50">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Client-facing
                      </Badge>
                    )}
                  </div>

                  {/* Skills Preview */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2">
                      {talent.skillsExtended?.slice(0, 3).map((skill, idx) => (
                        <Badge 
                          key={idx}
                          className={SKILL_LEVELS[skill.level].color}
                        >
                          {skill.name}
                          {skill.verified && <CheckCircle2 className="w-3 h-3 ml-1" />}
                        </Badge>
                      ))}
                      {talent.skillsExtended && talent.skillsExtended.length > 3 && (
                        <Badge variant="outline" className="text-gray-500">
                          +{talent.skillsExtended.length - 3} więcej
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Gear Headline */}
                  {talent.gear && talent.gear.length > 0 && (
                    <div className="text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-2">
                        <Camera className="w-4 h-4" />
                        <span className="truncate">{talent.gear[0].name}</span>
                      </div>
                    </div>
                  )}

                  {/* Level Badge */}
                  <div className="flex items-center justify-between">
                    <Badge className={SKILL_LEVELS[maxSkillLevel].color}>
                      Poziom {maxSkillLevel}/5
                    </Badge>
                    
                    {viewMode !== 'CLIENT' && (
                      <span className="text-sm text-gray-500">
                        {talent.rate} PLN/h
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTalents.length === 0 && (
            <div className="text-center py-12">
              <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Nie znaleziono talentów spełniających kryteria</p>
            </div>
          )}
        </div>
      </div>

      {/* Talent Detail Modal */}
      {selectedTalent && (
        <TalentFullProfileView
          talent={selectedTalent}
          viewMode={viewMode}
          currentUserId={currentUserId}
          onClose={() => setSelectedTalent(null)}
        />
      )}
    </div>
  );
}