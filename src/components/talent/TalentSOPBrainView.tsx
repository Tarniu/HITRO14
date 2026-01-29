/**
 * Talent SOP Brain View
 * Uproszczony widok dla Talentów - focus na capture i work queue
 */

import { useState, useEffect } from 'react';
import { 
  Mic, 
  Camera, 
  Video, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Play,
  Pause,
  ChevronRight,
  Loader2,
  Wifi,
  WifiOff,
  ListTodo,
  Zap,
  Trophy,
  TrendingUp
} from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { useOfflineQueue } from '../../lib/offlineQueue';

// Types
interface WorkItem {
  id: string;
  projectId: string;
  projectName: string;
  clientName: string;
  stepName: string;
  stepNumber: number;
  totalSteps: number;
  status: 'ready' | 'in_progress' | 'blocked' | 'awaiting_approval';
  priority: 'normal' | 'high' | 'urgent';
  estimatedMinutes: number;
  deadline?: Date;
  blockerReason?: string;
}

interface TalentStats {
  completedToday: number;
  averageTimePerStep: number;
  currentStreak: number;
  weeklyProgress: number;
  pendingApprovals: number;
}

// Mock data - w produkcji z API
const MOCK_WORK_QUEUE: WorkItem[] = [
  {
    id: 'work-1',
    projectId: 'proj-1',
    projectName: 'Wedding Photo - Smith',
    clientName: 'John & Jane Smith',
    stepName: 'Selekcja zdjęć',
    stepNumber: 3,
    totalSteps: 6,
    status: 'in_progress',
    priority: 'high',
    estimatedMinutes: 60,
    deadline: new Date(Date.now() + 1000 * 60 * 60 * 4),
  },
  {
    id: 'work-2',
    projectId: 'proj-2',
    projectName: 'Corporate Event - TechCorp',
    clientName: 'TechCorp Inc.',
    stepName: 'Color Grading',
    stepNumber: 4,
    totalSteps: 7,
    status: 'ready',
    priority: 'normal',
    estimatedMinutes: 120,
  },
  {
    id: 'work-3',
    projectId: 'proj-3',
    projectName: 'Product Shoot - Nike',
    clientName: 'Nike',
    stepName: 'Oczekiwanie na materiały',
    stepNumber: 2,
    totalSteps: 5,
    status: 'blocked',
    priority: 'urgent',
    estimatedMinutes: 30,
    blockerReason: 'Brak plików od klienta',
  },
];

const MOCK_STATS: TalentStats = {
  completedToday: 5,
  averageTimePerStep: 45,
  currentStreak: 12,
  weeklyProgress: 78,
  pendingApprovals: 2,
};

// Quick Capture Button
function QuickCaptureButton({ 
  icon: Icon, 
  label, 
  onClick,
  isRecording = false 
}: { 
  icon: React.ElementType; 
  label: string; 
  onClick: () => void;
  isRecording?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all ${
        isRecording 
          ? 'bg-red-500 text-white scale-105 shadow-lg' 
          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      }`}
    >
      <Icon className={`h-8 w-8 ${isRecording ? 'animate-pulse' : ''}`} />
      <span className="text-xs mt-2 font-medium">{label}</span>
    </button>
  );
}

// Work Item Card
function WorkItemCard({ 
  item, 
  onStart, 
  onComplete,
  onReportBlocker 
}: { 
  item: WorkItem;
  onStart: () => void;
  onComplete: () => void;
  onReportBlocker: () => void;
}) {
  const priorityColors = {
    normal: 'bg-gray-100 text-gray-700',
    high: 'bg-amber-100 text-amber-700',
    urgent: 'bg-red-100 text-red-700',
  };

  const statusIcons = {
    ready: <Play className="h-4 w-4" />,
    in_progress: <Loader2 className="h-4 w-4 animate-spin" />,
    blocked: <AlertTriangle className="h-4 w-4" />,
    awaiting_approval: <Clock className="h-4 w-4" />,
  };

  const progress = (item.stepNumber / item.totalSteps) * 100;

  return (
    <Card className={`mb-3 ${item.status === 'blocked' ? 'border-red-200 bg-red-50/50' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <Badge className={priorityColors[item.priority]} variant="secondary">
                {item.priority === 'urgent' ? '🔥 Pilne' : item.priority === 'high' ? '⚡ Wysoki' : 'Normalny'}
              </Badge>
              {item.deadline && (
                <span className="text-xs text-gray-500">
                  do {item.deadline.toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
            <h4 className="font-semibold text-gray-900">{item.projectName}</h4>
            <p className="text-sm text-gray-500">{item.clientName}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-gray-500">
              {statusIcons[item.status]}
              <span className="text-xs">
                {item.status === 'in_progress' ? 'W toku' : 
                 item.status === 'blocked' ? 'Zablokowane' :
                 item.status === 'awaiting_approval' ? 'Czeka na akceptację' : 'Gotowe'}
              </span>
            </div>
          </div>
        </div>

        <div className="mb-3">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="font-medium text-gray-700">
              {item.stepNumber}. {item.stepName}
            </span>
            <span className="text-gray-500">{item.stepNumber}/{item.totalSteps}</span>
          </div>
          <Progress value={progress} className="h-1.5" />
        </div>

        {item.status === 'blocked' && item.blockerReason && (
          <div className="bg-red-100 text-red-700 text-sm p-2 rounded-lg mb-3">
            ⚠️ {item.blockerReason}
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500">
            <Clock className="h-3 w-3 inline mr-1" />
            ~{item.estimatedMinutes} min
          </span>
          
          <div className="flex gap-2">
            {item.status === 'ready' && (
              <Button size="sm" onClick={onStart}>
                <Play className="h-4 w-4 mr-1" />
                Rozpocznij
              </Button>
            )}
            {item.status === 'in_progress' && (
              <>
                <Button size="sm" variant="outline" onClick={onReportBlocker}>
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Zgłoś problem
                </Button>
                <Button size="sm" onClick={onComplete}>
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  Zakończ
                </Button>
              </>
            )}
            {item.status === 'blocked' && (
              <Button size="sm" variant="outline" disabled>
                Oczekiwanie...
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Stats Bar
function StatsBar({ stats }: { stats: TalentStats }) {
  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      <div className="bg-green-50 rounded-xl p-3 text-center">
        <div className="text-2xl font-bold text-green-600">{stats.completedToday}</div>
        <div className="text-xs text-green-700">Dziś ukończone</div>
      </div>
      <div className="bg-blue-50 rounded-xl p-3 text-center">
        <div className="text-2xl font-bold text-blue-600">{stats.averageTimePerStep}m</div>
        <div className="text-xs text-blue-700">Śr. czas/krok</div>
      </div>
      <div className="bg-amber-50 rounded-xl p-3 text-center">
        <div className="text-2xl font-bold text-amber-600">🔥 {stats.currentStreak}</div>
        <div className="text-xs text-amber-700">Streak dni</div>
      </div>
      <div className="bg-purple-50 rounded-xl p-3 text-center">
        <div className="text-2xl font-bold text-purple-600">{stats.weeklyProgress}%</div>
        <div className="text-xs text-purple-700">Ten tydzień</div>
      </div>
    </div>
  );
}

// Main Component
export function TalentSOPBrainView() {
  const [workQueue, setWorkQueue] = useState<WorkItem[]>(MOCK_WORK_QUEUE);
  const [stats] = useState<TalentStats>(MOCK_STATS);
  const [isRecording, setIsRecording] = useState(false);
  const [activeTab, setActiveTab] = useState<'queue' | 'capture'>('queue');
  
  const { stats: queueStats, isOnline } = useOfflineQueue();

  const handleStartWork = (itemId: string) => {
    setWorkQueue(prev => prev.map(item => 
      item.id === itemId ? { ...item, status: 'in_progress' as const } : item
    ));
  };

  const handleCompleteWork = (itemId: string) => {
    setWorkQueue(prev => prev.filter(item => item.id !== itemId));
  };

  const handleReportBlocker = (itemId: string) => {
    // TODO: Open blocker modal
    alert(`Zgłoś problem dla zadania ${itemId}`);
  };

  const handleQuickCapture = (type: 'voice' | 'photo' | 'video') => {
    if (type === 'voice') {
      setIsRecording(!isRecording);
    } else {
      // TODO: Open camera
      alert(`Capture ${type}`);
    }
  };

  const inProgressItem = workQueue.find(w => w.status === 'in_progress');
  const readyItems = workQueue.filter(w => w.status === 'ready');
  const blockedItems = workQueue.filter(w => w.status === 'blocked');

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Moja praca</h1>
          <p className="text-sm text-gray-500">
            {workQueue.length} zadań w kolejce
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isOnline ? (
            <Badge variant="outline" className="text-green-600 border-green-200">
              <Wifi className="h-3 w-3 mr-1" />
              Online
            </Badge>
          ) : (
            <Badge variant="outline" className="text-amber-600 border-amber-200">
              <WifiOff className="h-3 w-3 mr-1" />
              Offline ({queueStats.pending})
            </Badge>
          )}
        </div>
      </div>

      {/* Stats */}
      <StatsBar stats={stats} />

      {/* Tab Switcher */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        <button
          onClick={() => setActiveTab('queue')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'queue' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500'
          }`}
        >
          <ListTodo className="h-4 w-4 inline mr-2" />
          Kolejka ({workQueue.length})
        </button>
        <button
          onClick={() => setActiveTab('capture')}
          className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'capture' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-500'
          }`}
        >
          <Mic className="h-4 w-4 inline mr-2" />
          Capture
        </button>
      </div>

      {activeTab === 'queue' && (
        <>
          {/* Current Task */}
          {inProgressItem && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Aktualnie pracujesz nad
              </h3>
              <WorkItemCard
                item={inProgressItem}
                onStart={() => {}}
                onComplete={() => handleCompleteWork(inProgressItem.id)}
                onReportBlocker={() => handleReportBlocker(inProgressItem.id)}
              />
            </div>
          )}

          {/* Quick Capture Row */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Szybki Capture
            </h3>
            <div className="grid grid-cols-3 gap-3">
              <QuickCaptureButton 
                icon={Mic} 
                label={isRecording ? 'Nagrywam...' : 'Notatka'} 
                onClick={() => handleQuickCapture('voice')}
                isRecording={isRecording}
              />
              <QuickCaptureButton 
                icon={Camera} 
                label="Zdjęcie" 
                onClick={() => handleQuickCapture('photo')}
              />
              <QuickCaptureButton 
                icon={Video} 
                label="Wideo" 
                onClick={() => handleQuickCapture('video')}
              />
            </div>
          </div>

          {/* Ready Tasks */}
          {readyItems.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Gotowe do rozpoczęcia ({readyItems.length})
              </h3>
              {readyItems.map(item => (
                <WorkItemCard
                  key={item.id}
                  item={item}
                  onStart={() => handleStartWork(item.id)}
                  onComplete={() => {}}
                  onReportBlocker={() => handleReportBlocker(item.id)}
                />
              ))}
            </div>
          )}

          {/* Blocked Tasks */}
          {blockedItems.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Zablokowane ({blockedItems.length})
              </h3>
              {blockedItems.map(item => (
                <WorkItemCard
                  key={item.id}
                  item={item}
                  onStart={() => {}}
                  onComplete={() => {}}
                  onReportBlocker={() => handleReportBlocker(item.id)}
                />
              ))}
            </div>
          )}

          {/* Pending Approvals */}
          {stats.pendingApprovals > 0 && (
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-amber-100 rounded-full p-2">
                      <Clock className="h-5 w-5 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-amber-900">Oczekujące akceptacje</h4>
                      <p className="text-sm text-amber-700">{stats.pendingApprovals} kroków czeka na zatwierdzenie</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-amber-400" />
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {activeTab === 'capture' && (
        <div className="space-y-6">
          {/* Voice Recorder */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mic className="h-5 w-5" />
                Notatka głosowa
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center py-8">
                <button
                  onClick={() => setIsRecording(!isRecording)}
                  className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                    isRecording 
                      ? 'bg-red-500 text-white animate-pulse scale-110' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                  }`}
                >
                  {isRecording ? <Pause className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
                </button>
                <p className="mt-4 text-sm text-gray-500">
                  {isRecording ? 'Nagrywam... Kliknij aby zatrzymać' : 'Kliknij aby nagrać'}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Photo/Video */}
          <div className="grid grid-cols-2 gap-4">
            <Card className="cursor-pointer hover:border-blue-300 transition-colors">
              <CardContent className="p-6 text-center">
                <Camera className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <h4 className="font-medium">Zrób zdjęcie</h4>
                <p className="text-xs text-gray-500 mt-1">Dowód pracy, setup, efekt</p>
              </CardContent>
            </Card>
            <Card className="cursor-pointer hover:border-blue-300 transition-colors">
              <CardContent className="p-6 text-center">
                <Video className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                <h4 className="font-medium">Nagraj wideo</h4>
                <p className="text-xs text-gray-500 mt-1">Behind the scenes</p>
              </CardContent>
            </Card>
          </div>

          {/* Offline Queue Status */}
          {queueStats.pending > 0 && (
            <Card className="bg-amber-50 border-amber-200">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-amber-600 animate-spin" />
                  <div>
                    <h4 className="font-medium text-amber-900">
                      {queueStats.pending} w kolejce do wysłania
                    </h4>
                    <p className="text-sm text-amber-700">
                      Zostaną wysłane automatycznie gdy połączenie wróci
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Gamification Teaser */}
      <Card className="mt-6 bg-gradient-to-r from-purple-500 to-indigo-600 text-white">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trophy className="h-8 w-8" />
              <div>
                <h4 className="font-semibold">Twój progres</h4>
                <p className="text-sm text-purple-100">Jeszcze 3 zadania do nowej odznaki! 🏆</p>
              </div>
            </div>
            <TrendingUp className="h-6 w-6" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default TalentSOPBrainView;
