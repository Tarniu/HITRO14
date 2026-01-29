/**
 * PM SOP Brain Dashboard
 * Panel Project Managera z przeglądem projektów, sugestii AI i eskalacji
 */

import { useState } from 'react';
import { 
  LayoutDashboard,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  Zap,
  Brain,
  ChevronRight,
  Filter,
  Search,
  BarChart3,
  Calendar,
  MessageSquare,
  Flag,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Bell
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Input } from '../ui/input';

// Types
interface Project {
  id: string;
  name: string;
  clientName: string;
  status: 'on_track' | 'at_risk' | 'delayed' | 'blocked';
  progress: number;
  assignedTalents: string[];
  currentStep: string;
  deadline: Date;
  estimatedCompletion: Date;
  activeBlockers: number;
  pendingApprovals: number;
}

interface AISuggestion {
  id: string;
  type: 'risk' | 'optimization' | 'escalation' | 'insight';
  title: string;
  description: string;
  projectId?: string;
  projectName?: string;
  confidence: number;
  impact: 'low' | 'medium' | 'high';
  createdAt: Date;
}

interface TeamMember {
  id: string;
  name: string;
  avatar: string;
  activeProjects: number;
  completedToday: number;
  utilization: number;
  status: 'available' | 'busy' | 'overloaded';
}

interface PMStats {
  totalProjects: number;
  onTrack: number;
  atRisk: number;
  blocked: number;
  pendingApprovals: number;
  aiSuggestionsToday: number;
  teamUtilization: number;
}

// Mock data
const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Wedding Photo - Smith',
    clientName: 'John & Jane Smith',
    status: 'on_track',
    progress: 65,
    assignedTalents: ['Anna K.', 'Marek N.'],
    currentStep: 'Color Grading',
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 48),
    estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 36),
    activeBlockers: 0,
    pendingApprovals: 1,
  },
  {
    id: 'proj-2',
    name: 'Corporate Event - TechCorp',
    clientName: 'TechCorp Inc.',
    status: 'at_risk',
    progress: 40,
    assignedTalents: ['Piotr W.'],
    currentStep: 'Editing',
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 24),
    estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 30),
    activeBlockers: 0,
    pendingApprovals: 0,
  },
  {
    id: 'proj-3',
    name: 'Product Shoot - Nike',
    clientName: 'Nike',
    status: 'blocked',
    progress: 25,
    assignedTalents: ['Anna K.'],
    currentStep: 'Waiting for assets',
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 72),
    estimatedCompletion: new Date(Date.now() + 1000 * 60 * 60 * 96),
    activeBlockers: 1,
    pendingApprovals: 0,
  },
];

const MOCK_SUGGESTIONS: AISuggestion[] = [
  {
    id: 'sug-1',
    type: 'risk',
    title: 'Deadline zagrożony: TechCorp Event',
    description: 'Projekt opóźniony o 6h. Sugerowane: przydziel dodatkowego talenta lub przesuń deadline.',
    projectId: 'proj-2',
    projectName: 'Corporate Event - TechCorp',
    confidence: 87,
    impact: 'high',
    createdAt: new Date(Date.now() - 1000 * 60 * 30),
  },
  {
    id: 'sug-2',
    type: 'optimization',
    title: 'Anna K. może przejąć editing',
    description: 'Anna skończy Color Grading w ciągu 2h. Może pomóc z TechCorp po zakończeniu.',
    projectId: 'proj-2',
    projectName: 'Corporate Event - TechCorp',
    confidence: 92,
    impact: 'high',
    createdAt: new Date(Date.now() - 1000 * 60 * 45),
  },
  {
    id: 'sug-3',
    type: 'escalation',
    title: 'Brak odpowiedzi od Nike (48h)',
    description: 'Klient nie dostarczył materiałów. Sugerowane: eskalacja do account managera.',
    projectId: 'proj-3',
    projectName: 'Product Shoot - Nike',
    confidence: 100,
    impact: 'medium',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
  },
  {
    id: 'sug-4',
    type: 'insight',
    title: 'Trend: Color Grading szybszy o 18%',
    description: 'W ostatnim tygodniu średni czas Color Grading spadł z 120min do 98min.',
    confidence: 95,
    impact: 'low',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4),
  },
];

const MOCK_TEAM: TeamMember[] = [
  { id: 'u1', name: 'Anna Kowalska', avatar: '👩‍🎨', activeProjects: 2, completedToday: 4, utilization: 85, status: 'busy' },
  { id: 'u2', name: 'Marek Nowak', avatar: '👨‍💻', activeProjects: 1, completedToday: 2, utilization: 60, status: 'available' },
  { id: 'u3', name: 'Piotr Wiśniewski', avatar: '🧑‍🎤', activeProjects: 3, completedToday: 1, utilization: 95, status: 'overloaded' },
];

const MOCK_STATS: PMStats = {
  totalProjects: 12,
  onTrack: 8,
  atRisk: 2,
  blocked: 2,
  pendingApprovals: 5,
  aiSuggestionsToday: 7,
  teamUtilization: 78,
};

// Components
function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendValue,
  color = 'gray'
}: { 
  title: string; 
  value: string | number; 
  icon: React.ElementType;
  trend?: 'up' | 'down';
  trendValue?: string;
  color?: 'gray' | 'green' | 'red' | 'amber' | 'blue' | 'purple';
}) {
  const colorClasses = {
    gray: 'bg-gray-100 text-gray-600',
    green: 'bg-green-100 text-green-600',
    red: 'bg-red-100 text-red-600',
    amber: 'bg-amber-100 text-amber-600',
    blue: 'bg-blue-100 text-blue-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
            <Icon className="h-5 w-5" />
          </div>
          {trend && (
            <div className={`flex items-center text-xs ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
              {trend === 'up' ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
              {trendValue}
            </div>
          )}
        </div>
        <div className="mt-3">
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-sm text-gray-500">{title}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function ProjectRow({ project, onClick }: { project: Project; onClick: () => void }) {
  const statusConfig = {
    on_track: { color: 'bg-green-100 text-green-700', icon: CheckCircle2, label: 'Na czas' },
    at_risk: { color: 'bg-amber-100 text-amber-700', icon: AlertTriangle, label: 'Ryzyko' },
    delayed: { color: 'bg-red-100 text-red-700', icon: Clock, label: 'Opóźniony' },
    blocked: { color: 'bg-red-100 text-red-700', icon: Flag, label: 'Zablokowany' },
  };

  const config = statusConfig[project.status];
  const StatusIcon = config.icon;

  return (
    <div 
      onClick={onClick}
      className="flex items-center gap-4 p-4 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-0"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className="font-medium text-gray-900 truncate">{project.name}</h4>
          <Badge className={config.color} variant="secondary">
            <StatusIcon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span>{project.clientName}</span>
          <span>•</span>
          <span>{project.currentStep}</span>
          <span>•</span>
          <span>{project.assignedTalents.join(', ')}</span>
        </div>
      </div>
      
      <div className="w-32">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-gray-500">{project.progress}%</span>
        </div>
        <Progress value={project.progress} className="h-1.5" />
      </div>

      <div className="text-right text-sm">
        <div className="text-gray-900">
          {project.deadline.toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' })}
        </div>
        <div className="text-gray-500">deadline</div>
      </div>

      <div className="flex items-center gap-2">
        {project.activeBlockers > 0 && (
          <Badge variant="destructive">{project.activeBlockers} blocker</Badge>
        )}
        {project.pendingApprovals > 0 && (
          <Badge variant="outline" className="border-amber-300 text-amber-700">
            {project.pendingApprovals} do akceptacji
          </Badge>
        )}
      </div>

      <ChevronRight className="h-5 w-5 text-gray-400" />
    </div>
  );
}

function SuggestionCard({ 
  suggestion, 
  onApprove, 
  onReject, 
  onView 
}: { 
  suggestion: AISuggestion;
  onApprove: () => void;
  onReject: () => void;
  onView: () => void;
}) {
  const typeConfig = {
    risk: { color: 'bg-red-100 text-red-700 border-red-200', icon: AlertTriangle, label: 'Ryzyko' },
    optimization: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Zap, label: 'Optymalizacja' },
    escalation: { color: 'bg-amber-100 text-amber-700 border-amber-200', icon: Flag, label: 'Eskalacja' },
    insight: { color: 'bg-purple-100 text-purple-700 border-purple-200', icon: Brain, label: 'Insight' },
  };

  const config = typeConfig[suggestion.type];
  const TypeIcon = config.icon;

  const impactColors = {
    low: 'text-gray-500',
    medium: 'text-amber-600',
    high: 'text-red-600',
  };

  return (
    <Card className={`mb-3 border-l-4 ${config.color.split(' ')[2]}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <Badge className={config.color} variant="secondary">
              <TypeIcon className="h-3 w-3 mr-1" />
              {config.label}
            </Badge>
            {suggestion.projectName && (
              <span className="text-sm text-gray-500">{suggestion.projectName}</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">
              {Math.round((Date.now() - suggestion.createdAt.getTime()) / 1000 / 60)}m temu
            </span>
            <Badge variant="outline" className={impactColors[suggestion.impact]}>
              {suggestion.impact === 'high' ? '⚡ Wysoki wpływ' : 
               suggestion.impact === 'medium' ? 'Średni wpływ' : 'Niski wpływ'}
            </Badge>
          </div>
        </div>

        <h4 className="font-medium text-gray-900 mb-1">{suggestion.title}</h4>
        <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-sm text-gray-500">
            <Brain className="h-4 w-4" />
            <span>{suggestion.confidence}% pewności AI</span>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={onView}>
              <Eye className="h-4 w-4 mr-1" />
              Zobacz
            </Button>
            <Button size="sm" variant="outline" onClick={onReject}>
              <ThumbsDown className="h-4 w-4 mr-1" />
              Odrzuć
            </Button>
            <Button size="sm" onClick={onApprove}>
              <ThumbsUp className="h-4 w-4 mr-1" />
              Zatwierdź
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TeamMemberRow({ member }: { member: TeamMember }) {
  const statusColors = {
    available: 'bg-green-100 text-green-700',
    busy: 'bg-amber-100 text-amber-700',
    overloaded: 'bg-red-100 text-red-700',
  };

  const statusLabels = {
    available: 'Dostępny',
    busy: 'Zajęty',
    overloaded: 'Przeciążony',
  };

  return (
    <div className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg">
      <div className="text-2xl">{member.avatar}</div>
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h4 className="font-medium text-gray-900">{member.name}</h4>
          <Badge className={statusColors[member.status]} variant="secondary">
            {statusLabels[member.status]}
          </Badge>
        </div>
        <div className="text-sm text-gray-500">
          {member.activeProjects} aktywne • {member.completedToday} ukończone dziś
        </div>
      </div>
      <div className="text-right">
        <div className="text-lg font-semibold text-gray-900">{member.utilization}%</div>
        <div className="text-xs text-gray-500">wykorzystanie</div>
      </div>
    </div>
  );
}

// Main Component
export function PMSOPBrainDashboard() {
  const [projects] = useState<Project[]>(MOCK_PROJECTS);
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(MOCK_SUGGESTIONS);
  const [team] = useState<TeamMember[]>(MOCK_TEAM);
  const [stats] = useState<PMStats>(MOCK_STATS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         p.clientName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleApproveSuggestion = (id: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
    // TODO: API call
  };

  const handleRejectSuggestion = (id: string) => {
    setSuggestions(prev => prev.filter(s => s.id !== id));
    // TODO: API call
  };

  const urgentSuggestions = suggestions.filter(s => s.impact === 'high');
  const otherSuggestions = suggestions.filter(s => s.impact !== 'high');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <LayoutDashboard className="h-7 w-7" />
            PM Dashboard
          </h1>
          <p className="text-sm text-gray-500">
            Przegląd projektów, sugestii AI i zespołu
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Dziś
          </Button>
          <Button variant="outline" className="relative">
            <Bell className="h-4 w-4" />
            {stats.pendingApprovals > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {stats.pendingApprovals}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-6 gap-4 mb-6">
        <StatCard title="Wszystkie projekty" value={stats.totalProjects} icon={LayoutDashboard} color="gray" />
        <StatCard title="Na czas" value={stats.onTrack} icon={CheckCircle2} color="green" trend="up" trendValue="+2" />
        <StatCard title="Zagrożone" value={stats.atRisk} icon={AlertTriangle} color="amber" />
        <StatCard title="Zablokowane" value={stats.blocked} icon={Flag} color="red" />
        <StatCard title="Do akceptacji" value={stats.pendingApprovals} icon={Clock} color="blue" />
        <StatCard title="Sugestie AI" value={stats.aiSuggestionsToday} icon={Brain} color="purple" />
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Projects Column */}
        <div className="col-span-2 space-y-6">
          {/* AI Suggestions - Urgent */}
          {urgentSuggestions.length > 0 && (
            <Card className="border-red-200 bg-red-50/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 text-red-700">
                  <AlertTriangle className="h-5 w-5" />
                  Wymaga uwagi ({urgentSuggestions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {urgentSuggestions.map(suggestion => (
                  <SuggestionCard
                    key={suggestion.id}
                    suggestion={suggestion}
                    onApprove={() => handleApproveSuggestion(suggestion.id)}
                    onReject={() => handleRejectSuggestion(suggestion.id)}
                    onView={() => {}}
                  />
                ))}
              </CardContent>
            </Card>
          )}

          {/* Projects List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Projekty</CardTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Szukaj..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9 w-48"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border rounded-md px-3 py-2 text-sm"
                  >
                    <option value="all">Wszystkie</option>
                    <option value="on_track">Na czas</option>
                    <option value="at_risk">Zagrożone</option>
                    <option value="blocked">Zablokowane</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {filteredProjects.map(project => (
                <ProjectRow 
                  key={project.id} 
                  project={project} 
                  onClick={() => {}} 
                />
              ))}
              {filteredProjects.length === 0 && (
                <div className="p-8 text-center text-gray-500">
                  Brak projektów spełniających kryteria
                </div>
              )}
            </CardContent>
          </Card>

          {/* Other AI Suggestions */}
          {otherSuggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="h-5 w-5 text-purple-600" />
                  Sugestie AI ({otherSuggestions.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {otherSuggestions.map(suggestion => (
                  <SuggestionCard
                    key={suggestion.id}
                    suggestion={suggestion}
                    onApprove={() => handleApproveSuggestion(suggestion.id)}
                    onReject={() => handleRejectSuggestion(suggestion.id)}
                    onView={() => {}}
                  />
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Team Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Users className="h-5 w-5" />
                Zespół
              </CardTitle>
              <CardDescription>
                Średnie wykorzystanie: {stats.teamUtilization}%
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {team.map(member => (
                <TeamMemberRow key={member.id} member={member} />
              ))}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Szybkie akcje</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" className="w-full justify-start">
                <MessageSquare className="h-4 w-4 mr-2" />
                Wyślij update do klienta
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Users className="h-4 w-4 mr-2" />
                Przydziel talenta
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="h-4 w-4 mr-2" />
                Przesuń deadline
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <BarChart3 className="h-4 w-4 mr-2" />
                Generuj raport
              </Button>
            </CardContent>
          </Card>

          {/* AI Learning Card */}
          <Card className="bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center gap-3 mb-3">
                <Brain className="h-8 w-8" />
                <div>
                  <h4 className="font-semibold">AI się uczy</h4>
                  <p className="text-sm text-purple-100">
                    Przeanalizowano 47 projektów
                  </p>
                </div>
              </div>
              <div className="text-sm text-purple-100">
                AI poprawiło estymacje o 23% w tym miesiącu na podstawie Twoich decyzji.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default PMSOPBrainDashboard;
