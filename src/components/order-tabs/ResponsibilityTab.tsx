import { useState, useMemo, useEffect } from 'react';
import { Order, OrderTask, User } from '../../App';
import { 
  AlertTriangle, 
  Clock, 
  User as UserIcon, 
  Users, 
  Calendar, 
  TrendingUp,
  CheckCircle,
  XCircle,
  AlertCircle,
  FileText,
  BarChart3,
  ChevronRight,
  Info
} from 'lucide-react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '../ui/dialog';
import { Textarea } from '../ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  calculateDelayDays,
  isTaskDelayed,
  calculateProjectDelay,
  getDelayStatsByResponsibility,
  recalculateTaskDelays,
  calculateAdjustedProjectEndDate,
  getTasksNeedingDelayLogging,
  getClientDelayInfo,
  DELAY_REASON_SUGGESTIONS,
} from '../../utils/delayTracking';
import { SLADashboard } from './SLADashboard';

type Props = {
  order: Order;
  user: User;
  onUpdate: (updatedOrder: Order) => void;
};

type ResponsibilityStats = {
  totalTasks: number;
  clientTasks: number;
  talentTasks: number;
  adminTasks: number;
  delayedTasks: number;
  clientDelays: number;
  talentDelays: number;
  adminDelays: number;
  forceMajeureDelays: number;
  totalDelayDays: number;
  criticalDelays: number;
};

const OWNER_TYPE_COLORS = {
  CLIENT: 'bg-blue-100 text-blue-700 border-blue-300',
  TALENT: 'bg-purple-100 text-purple-700 border-purple-300',
  ADMIN: 'bg-red-100 text-red-700 border-red-300',
  EXTERNAL: 'bg-gray-100 text-gray-700 border-gray-300',
};

const OWNER_TYPE_ICONS = {
  CLIENT: UserIcon,
  TALENT: Users,
  ADMIN: AlertCircle,
  EXTERNAL: FileText,
};

const DELAY_RESPONSIBILITY_COLORS = {
  CLIENT: 'bg-blue-50 border-blue-300 text-blue-800',
  TALENT: 'bg-purple-50 border-purple-300 text-purple-800',
  ADMIN: 'bg-red-50 border-red-300 text-red-800',
  FORCE_MAJEURE: 'bg-orange-50 border-orange-300 text-orange-800',
  NONE: 'bg-gray-50 border-gray-300 text-gray-600',
};

export function ResponsibilityTab({ order, user, onUpdate }: Props) {
  const [selectedTask, setSelectedTask] = useState<OrderTask | null>(null);
  const [showDelayModal, setShowDelayModal] = useState(false);
  const [delayReason, setDelayReason] = useState('');
  const [delayResponsibility, setDelayResponsibility] = useState<'CLIENT' | 'TALENT' | 'ADMIN' | 'FORCE_MAJEURE'>('CLIENT');

  const tasks = order.tasks || [];

  // 🔥 AUTO-RECALCULATE: Update tasks with calculated delay days on mount/update
  useEffect(() => {
    const tasksNeedUpdate = tasks.some(task => {
      const calculatedDelay = calculateDelayDays(task);
      return calculatedDelay !== (task.delayDays || 0);
    });

    if (tasksNeedUpdate) {
      const updatedTasks = recalculateTaskDelays(tasks);
      onUpdate({
        ...order,
        tasks: updatedTasks,
      });
    }
  }, [tasks.length]); // Only recalculate when task count changes to avoid infinite loop

  // Calculate project delay
  const projectDelay = useMemo(() => calculateProjectDelay(tasks), [tasks]);
  
  // Get delay stats by responsibility
  const delayStatsByResp = useMemo(() => getDelayStatsByResponsibility(tasks), [tasks]);

  // Calculate responsibility stats
  const stats: ResponsibilityStats = useMemo(() => {
    const totalTasks = tasks.length;
    const clientTasks = tasks.filter(t => t.ownerType === 'CLIENT').length;
    const talentTasks = tasks.filter(t => t.ownerType === 'TALENT').length;
    const adminTasks = tasks.filter(t => t.ownerType === 'ADMIN').length;
    
    const delayedTasks = tasks.filter(t => isTaskDelayed(t)).length;
    
    const clientDelays = delayStatsByResp.CLIENT.count;
    const talentDelays = delayStatsByResp.TALENT.count;
    const adminDelays = delayStatsByResp.ADMIN.count;
    const forceMajeureDelays = delayStatsByResp.FORCE_MAJEURE.count;
    
    const totalDelayDays = Object.values(delayStatsByResp).reduce((sum, stat) => sum + stat.totalDays, 0);
    const criticalDelays = tasks.filter(t => t.criticalForTimeline && t.delayDays && t.delayDays > 0).length;

    return {
      totalTasks,
      clientTasks,
      talentTasks,
      adminTasks,
      delayedTasks,
      clientDelays,
      talentDelays,
      adminDelays,
      forceMajeureDelays,
      totalDelayDays,
      criticalDelays,
    };
  }, [tasks, delayStatsByResp]);

  // Get delayed tasks
  const delayedTasks = useMemo(() => {
    return tasks.filter(t => t.delayDays && t.delayDays > 0);
  }, [tasks]);

  // Get client delay info (soft, user-friendly version)
  const clientDelayInfo = useMemo(() => {
    return getClientDelayInfo(tasks, user.id);
  }, [tasks, user.id]);

  // Is this client view?
  const isClientView = user.type === 'client';

  // Handle delay logging
  const handleLogDelay = () => {
    if (!selectedTask || !delayReason.trim()) {
      return;
    }

    const updatedTasks = tasks.map(t => {
      if (t.id === selectedTask.id) {
        return {
          ...t,
          delayReason,
          delayResponsibility,
          delayLoggedAt: new Date().toISOString(),
          delayLoggedBy: user.id,
        };
      }
      return t;
    });

    onUpdate({
      ...order,
      tasks: updatedTasks,
    });

    setShowDelayModal(false);
    setSelectedTask(null);
    setDelayReason('');
  };

  // Calculate delay days
  const getDelayDays = (task: OrderTask): number => {
    if (!task.expectedEndDate || !task.actualEndDate) return 0;
    const expected = new Date(task.expectedEndDate);
    const actual = new Date(task.actualEndDate);
    const diffMs = actual.getTime() - expected.getTime();
    return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-gray-900 mb-2">{isClientView ? 'Project Timeline & Tasks' : 'Responsibility & Delays'}</h2>
        <p className="text-gray-600">
          {isClientView 
            ? 'Przegląd postępów projektu i statusu zadań' 
            : 'Pełna przejrzystość odpowiedzialności za zadania i źródła opóźnień projektu'}
        </p>
      </div>

      {/* Tabs for Delays and SLA */}
      <Tabs defaultValue="delays" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="delays">Delays & Responsibility</TabsTrigger>
          <TabsTrigger value="sla">SLA & Escalations</TabsTrigger>
        </TabsList>
        
        <TabsContent value="delays" className="space-y-6 mt-6">
          {/* CLIENT VIEW: Friendly delay notification banner */}
          {isClientView && clientDelayInfo.hasDelays && (
            <Card className="p-6 bg-blue-50 border-blue-200">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="text-blue-900 mb-2">Timeline Update</h3>
                  <p className="text-sm text-blue-800 mb-3">{clientDelayInfo.message}</p>
                  
                  {clientDelayInfo.showWarning && clientDelayInfo.clientDelayedTasks > 0 && (
                    <div className="p-3 bg-white rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-900 mb-2">
                        <strong>{clientDelayInfo.clientDelayedTasks} task(s)</strong> are awaiting your input:
                      </p>
                      <ul className="space-y-1 text-sm text-blue-800">
                        {tasks.filter(t => t.ownerType === 'CLIENT' && isTaskDelayed(t)).slice(0, 3).map(task => (
                          <li key={task.id} className="flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                            {task.name}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* CLIENT VIEW: Show project delay impact banner */}
          {isClientView && projectDelay > 0 && (
            <Card className="p-4 bg-orange-50 border-orange-200">
              <div className="flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <div>
                  <p className="text-sm text-orange-900">
                    <strong>Project timeline adjusted by {projectDelay} day{projectDelay > 1 ? 's' : ''}</strong>
                  </p>
                  <p className="text-xs text-orange-700 mt-1">
                    {clientDelayInfo.clientCausedDelay > 0
                      ? `Some adjustments were made due to pending reviews and approvals.`
                      : `Adjusted due to production needs - no action required from you.`}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Production Manager Info */}
          {order.productionManagerId && (
            <Card className="p-6 bg-gradient-to-r from-amber-50 to-yellow-50 border-2 border-amber-300">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-bold text-amber-900">Production Manager</h3>
                    <Badge className="bg-amber-600 text-white">
                      {order.productionManagerType === 'TALENT' ? 'Certified Producer' : 'Admin Fallback'}
                    </Badge>
                  </div>
                  
                  <p className="text-amber-900 font-medium mb-3">
                    {order.productionManagerName}
                  </p>
                  
                  <div className="bg-white rounded-lg p-4 border border-amber-200">
                    <p className="text-sm text-gray-700 mb-2">
                      <strong>🎯 Odpowiedzialność:</strong> Opiekun produkcji jest automatycznie przypisany jako owner wszystkich tasków krytycznych dla timeline'u projektu.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {tasks.filter(t => t.criticalForTimeline && t.ownerTalentId === order.productionManagerId).map(task => (
                        <Badge key={task.id} className="bg-amber-100 text-amber-800 text-xs">
                          {task.name}
                        </Badge>
                      ))}
                    </div>
                    
                    {order.productionManagerScore !== undefined && (
                      <div className="mt-4 pt-3 border-t border-amber-200">
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-600">Performance Score</span>
                          <span className="text-sm font-bold text-amber-900">{order.productionManagerScore}/100</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
                          <div 
                            className="h-full bg-gradient-to-r from-amber-500 to-yellow-600"
                            style={{ width: `${order.productionManagerScore}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-xs text-amber-700 mt-3">
                    💡 Production Manager koordynuje zespół, zarządza harmonogramem i odpowiada za jakość oraz terminowość dostawy.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Wszystkie zadania</span>
                <FileText className="w-4 h-4 text-gray-400" />
              </div>
              <p className="text-2xl text-gray-900">{stats.totalTasks}</p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Opóźnione</span>
                <AlertTriangle className="w-4 h-4 text-orange-500" />
              </div>
              <p className="text-2xl text-orange-600">{stats.delayedTasks}</p>
              {stats.delayedTasks > 0 && (
                <p className="text-xs text-gray-500 mt-1">{stats.totalDelayDays} dni łącznie</p>
              )}
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Krytyczne opóźnienia</span>
                <XCircle className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-2xl text-red-600">{stats.criticalDelays}</p>
              <p className="text-xs text-gray-500 mt-1">Wpływ na timeline</p>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Na czas</span>
                <CheckCircle className="w-4 h-4 text-green-500" />
              </div>
              <p className="text-2xl text-green-600">{stats.totalTasks - stats.delayedTasks}</p>
            </Card>
          </div>

          {/* Responsibility Overview - Heatmap */}
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-900">Responsibility Overview</h3>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>

            <div className="space-y-4">
              {/* Client Responsibility */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <UserIcon className="w-4 h-4 text-blue-600" />
                    <span className="text-sm text-gray-700">Zadania Klienta</span>
                  </div>
                  <span className="text-sm text-gray-900">{stats.clientTasks} zadań</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500 rounded-full"
                    style={{ width: `${(stats.clientTasks / stats.totalTasks) * 100}%` }}
                  />
                </div>
                {stats.clientDelays > 0 && (
                  <p className="text-xs text-red-600 mt-1">⚠️ {stats.clientDelays} opóźnionych z winy klienta</p>
                )}
              </div>

              {/* Talent Responsibility */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-purple-600" />
                    <span className="text-sm text-gray-700">Zadania Talentów</span>
                  </div>
                  <span className="text-sm text-gray-900">{stats.talentTasks} zadań</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-purple-500 rounded-full"
                    style={{ width: `${(stats.talentTasks / stats.totalTasks) * 100}%` }}
                  />
                </div>
                {stats.talentDelays > 0 && (
                  <p className="text-xs text-red-600 mt-1">⚠️ {stats.talentDelays} opóźnionych z winy talentów</p>
                )}
              </div>

              {/* Admin Responsibility */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-gray-700">Zadania Admina</span>
                  </div>
                  <span className="text-sm text-gray-900">{stats.adminTasks} zadań</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-red-500 rounded-full"
                    style={{ width: `${(stats.adminTasks / stats.totalTasks) * 100}%` }}
                  />
                </div>
                {stats.adminDelays > 0 && (
                  <p className="text-xs text-red-600 mt-1">⚠️ {stats.adminDelays} opóźnionych z winy admina</p>
                )}
              </div>
            </div>
          </Card>

          {/* Delay Sources Dashboard */}
          {stats.delayedTasks > 0 && (
            <Card className="p-6">
              <h3 className="text-gray-900 mb-4">Źródła opóźnień</h3>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-700 mb-1">Klient</p>
                  <p className="text-2xl text-blue-900">{stats.clientDelays}</p>
                  <p className="text-xs text-blue-600 mt-1">zadań</p>
                </div>
                
                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-purple-700 mb-1">Talent</p>
                  <p className="text-2xl text-purple-900">{stats.talentDelays}</p>
                  <p className="text-xs text-purple-600 mt-1">zadań</p>
                </div>
                
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-700 mb-1">Admin</p>
                  <p className="text-2xl text-red-900">{stats.adminDelays}</p>
                  <p className="text-xs text-red-600 mt-1">zadań</p>
                </div>
                
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                  <p className="text-sm text-orange-700 mb-1">Siła wyższa</p>
                  <p className="text-2xl text-orange-900">{stats.forceMajeureDelays}</p>
                  <p className="text-xs text-orange-600 mt-1">zadań</p>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">Łączny wpływ opóźnień</p>
                <p className="text-xl text-gray-900 mt-1">{stats.totalDelayDays} dni</p>
              </div>
            </Card>
          )}

          {/* Delayed Tasks List */}
          {stats.delayedTasks > 0 && (
            <Card className="p-6">
              <h3 className="text-gray-900 mb-4">Opóźnione zadania</h3>
              
              <div className="space-y-3">
                {tasks.map(task => {
                  if (!task.delayDays || task.delayDays <= 0) return null;
                  const Icon = OWNER_TYPE_ICONS[task.ownerType];
                  const delayDays = task.delayDays || getDelayDays(task);
                  
                  return (
                    <div 
                      key={task.id}
                      className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="text-gray-900">{task.name}</h4>
                            {task.criticalForTimeline && (
                              <Badge variant="outline" className="text-red-600 border-red-300 bg-red-50">
                                <AlertTriangle className="w-3 h-3 mr-1" />
                                Critical
                              </Badge>
                            )}
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                            <div className="flex items-center gap-1">
                              <Icon className="w-4 h-4" />
                              <span className="capitalize">{task.ownerType.toLowerCase()}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{delayDays} dni opóźnienia</span>
                            </div>
                          </div>

                          {task.delayResponsibility && (
                            <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-lg border text-sm ${DELAY_RESPONSIBILITY_COLORS[task.delayResponsibility]}`}>
                              <span>Odpowiedzialność: <strong>{task.delayResponsibility}</strong></span>
                            </div>
                          )}

                          {task.delayReason && (
                            <div className="mt-3 p-3 bg-gray-50 rounded text-sm text-gray-700">
                              <p className="text-gray-600 mb-1">Powód opóźnienia:</p>
                              <p>{task.delayReason}</p>
                            </div>
                          )}
                        </div>

                        {user.type === 'admin' && !task.delayResponsibility && (
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedTask(task);
                              setShowDelayModal(true);
                            }}
                          >
                            Zaloguj opóźnienie
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {/* All Tasks with Responsibility */}
          <Card className="p-6">
            <h3 className="text-gray-900 mb-4">Wszystkie zadania - odpowiedzialność</h3>
            
            <div className="space-y-2">
              {tasks.map(task => {
                const Icon = OWNER_TYPE_ICONS[task.ownerType] || FileText; // Fallback to FileText if icon not found
                const isDelayed = isTaskDelayed(task);
                
                return (
                  <div 
                    key={task.id}
                    className={`p-3 border rounded-lg ${isDelayed ? 'border-orange-300 bg-orange-50' : 'border-gray-200'}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <Icon className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-900">{task.name}</span>
                        <Badge variant="outline" className={OWNER_TYPE_COLORS[task.ownerType]}>
                          {task.ownerType}
                        </Badge>
                        {task.criticalForTimeline && (
                          <Badge variant="outline" className="text-red-600 border-red-300">
                            Critical
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="capitalize">{task.status.toLowerCase()}</span>
                        {isDelayed && (
                          <Badge variant="outline" className="text-orange-600 border-orange-300">
                            +{getDelayDays(task)}d
                          </Badge>
                        )}
                      </div>
                    </div>

                    {task.ownerUserId && (
                      <p className="text-sm text-gray-500 mt-2 ml-7">
                        Owner: {task.ownerTalentName || 'Assigned user'}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Delay Logging Modal */}
          {showDelayModal && selectedTask && (
            <Dialog open={showDelayModal} onOpenChange={setShowDelayModal}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Zaloguj opóźnienie zadania</DialogTitle>
                  <DialogDescription>
                    Określ źródło opóźnienia i podaj szczegóły, aby zachować pełną transparentność
                  </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Zadanie</p>
                    <p className="text-gray-900">{selectedTask.name}</p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-600 mb-2">Opóźnienie</p>
                    <p className="text-gray-900">{getDelayDays(selectedTask)} dni</p>
                  </div>

                  <Separator />

                  <div>
                    <label className="text-sm text-gray-700 mb-2 block">
                      Kto odpowiada za opóźnienie?
                    </label>
                    <Select
                      value={delayResponsibility}
                      onValueChange={(value: any) => setDelayResponsibility(value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CLIENT">Klient</SelectItem>
                        <SelectItem value="TALENT">Talent</SelectItem>
                        <SelectItem value="ADMIN">Admin</SelectItem>
                        <SelectItem value="FORCE_MAJEURE">Siła wyższa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm text-gray-700 mb-2 block">
                      Powód opóźnienia
                    </label>
                    <Textarea
                      value={delayReason}
                      onChange={(e) => setDelayReason(e.target.value)}
                      placeholder="Opisz przyczynę opóźnienia (np. 'Brak materiałów od klienta', 'Choroba talentu', 'Zmiana wymagań klienta')"
                      rows={4}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowDelayModal(false)}>
                    Anuluj
                  </Button>
                  <Button 
                    onClick={handleLogDelay}
                    disabled={!delayReason.trim()}
                  >
                    Zapisz opóźnienie
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </TabsContent>

        <TabsContent value="sla" className="space-y-6 mt-6">
          <SLADashboard 
            order={order} 
            user={user} 
            onEscalate={(taskId) => {
              // Handle task escalation
              const updatedTasks = tasks.map(t => {
                if (t.id === taskId) {
                  return {
                    ...t,
                    isEscalated: true,
                  };
                }
                return t;
              });
              
              onUpdate({
                ...order,
                tasks: updatedTasks,
              });
            }} 
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}