/**
 * Talent Motivation Dashboard
 * 
 * SOFT, MOTIVATING, FAIR PLAY approach
 * NO punishment language, NO shame, NO negative rankings
 * 
 * Shows:
 * - Current priorities ("what's most important today/this week")
 * - Progress & achievements (badges, micro-rewards)
 * - Positive reinforcement ("you're crushing it!", "2 days ahead")
 * - Constructive guidance ("close these 2 tasks to get back on green")
 * - Bonuses & rewards
 */

import { User, Order, OrderTask } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { TalentActiveProjects } from './TalentActiveProjects'; // NEW: Active projects
import { useUser } from '../../contexts/UserContext'; // NEW: Get talent availability
import { useI18n } from '../../contexts/I18nContext'; // NEW: i18n support
import {
  Target,
  Zap,
  Award,
  TrendingUp,
  Star,
  Sparkles,
  CheckCircle,
  Clock,
  Calendar,
  Trophy,
  Flame,
  Heart,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { motion } from 'motion/react';

type TalentMotivationDashboardProps = {
  user: User;
  orders: Order[];
  onViewTasks?: (orderId: string) => void; // NEW: Callback to view tasks
};

type TaskPriority = {
  task: OrderTask;
  order: Order;
  priority: 'critical' | 'high' | 'medium';
  impactMessage: string;
  deadline: Date;
};

type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: any;
  earnedDate: string;
  color: string;
};

export function TalentMotivationDashboard({
  user,
  orders,
  onViewTasks,
}: TalentMotivationDashboardProps) {
  const { currentUser } = useUser(); // NEW: Get current user for availability
  const { language } = useI18n(); // NEW: Get language
  
  // Get all talent's tasks
  const myTasks = orders.flatMap(o => 
    (o.tasks || []).map(t => ({ task: t, order: o }))
  ).filter(({ task }) => task.ownerTalentId === user.id);

  const pendingTasks = myTasks.filter(({ task }) => 
    task.status !== 'DONE' && task.status !== 'CANCELLED'
  );

  const completedTasks = myTasks.filter(({ task }) => task.status === 'DONE');

  // Calculate overall project health
  const getProjectHealth = (): 'green' | 'yellow' | 'red' => {
    const overdueTasks = pendingTasks.filter(({ task }) => {
      if (!task.expectedEndDate) return false;
      return new Date(task.expectedEndDate) < new Date();
    });

    if (overdueTasks.length === 0) return 'green';
    if (overdueTasks.length <= 2) return 'yellow';
    return 'red';
  };

  const projectHealth = getProjectHealth();

  // Get prioritized tasks
  const getPrioritizedTasks = (): TaskPriority[] => {
    return pendingTasks
      .map(({ task, order }) => {
        const deadline = task.expectedEndDate ? new Date(task.expectedEndDate) : new Date();
        const daysUntilDeadline = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
        
        let priority: 'critical' | 'high' | 'medium' = 'medium';
        let impactMessage = '';

        if (daysUntilDeadline < 0) {
          priority = 'critical';
          impactMessage = `Dowieź to dzisiaj, żeby wrócić na harmonogram`;
        } else if (daysUntilDeadline <= 1) {
          priority = 'critical';
          impactMessage = `Kluczowe dla utrzymania terminu projektu`;
        } else if (daysUntilDeadline <= 3) {
          priority = 'high';
          impactMessage = `Wysokie znaczenie – start następnego etapu zależy od tego`;
        } else {
          priority = 'medium';
          impactMessage = `W spokoju – masz ${daysUntilDeadline} dni`;
        }

        return {
          task,
          order,
          priority,
          impactMessage,
          deadline,
        };
      })
      .sort((a, b) => {
        const priorityOrder = { critical: 0, high: 1, medium: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      });
  };

  const prioritizedTasks = getPrioritizedTasks();

  // Calculate achievements and badges
  const achievements: Achievement[] = [];

  // On-time hero
  const onTimeTasks = completedTasks.filter(({ task }) => 
    !task.delayDays || task.delayDays === 0
  );
  if (onTimeTasks.length >= 5) {
    achievements.push({
      id: 'on-time-hero',
      title: 'On-Time Hero',
      description: `${onTimeTasks.length} zadań oddanych na czas z rzędu`,
      icon: CheckCircle,
      earnedDate: new Date().toISOString(),
      color: 'from-green-500 to-emerald-600',
    });
  }

  // Client favorite
  const avgRating = user.avgClientRating || 0;
  if (avgRating >= 4.5) {
    achievements.push({
      id: 'client-favorite',
      title: 'Client Favorite',
      description: `Średnia ocena ${avgRating.toFixed(1)}/5.0`,
      icon: Heart,
      earnedDate: new Date().toISOString(),
      color: 'from-pink-500 to-rose-600',
    });
  }

  // Last minute saver
  const rushTasks = completedTasks.filter(({ order }) => order.isRush);
  if (rushTasks.length >= 3) {
    achievements.push({
      id: 'last-minute-saver',
      title: 'Last Minute Saver',
      description: `${rushTasks.length} projektów rush dowiezionych`,
      icon: Zap,
      earnedDate: new Date().toISOString(),
      color: 'from-yellow-500 to-orange-600',
    });
  }

  // Quality master
  if (avgRating >= 4.8) {
    achievements.push({
      id: 'quality-master',
      title: 'Quality Master',
      description: `Najwyższa jakość w ${completedTasks.length} projektach`,
      icon: Trophy,
      earnedDate: new Date().toISOString(),
      color: 'from-purple-500 to-indigo-600',
    });
  }

  // Calculate current streak
  const currentStreak = onTimeTasks.length;

  return (
    <div className="space-y-6">
      {/* SECTION 1: Active Projects - NEW! */}
      <TalentActiveProjects
        orders={orders}
        talentId={user.id}
        talentAvailability={currentUser?.availability}
        onViewTasks={(orderId) => {
          // Navigate to tasks view filtered by order
          if (onViewTasks) {
            onViewTasks(orderId);
          }
        }}
        language={language}
      />
      
      {/* Today's Priorities */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg text-gray-900">Twoje dzisiejsze priorytety</h3>
        </div>

        {prioritizedTasks.length === 0 ? (
          <Card className="p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
            <p className="text-gray-900 mb-1">
              <strong>Wszystko zrobione! 🎉</strong>
            </p>
            <p className="text-gray-600">
              Nie masz żadnych aktywnych zadań. Świetna robota!
            </p>
          </Card>
        ) : (
          <div className="space-y-3">
            {prioritizedTasks.slice(0, 5).map(({ task, order, priority, impactMessage, deadline }) => {
              const daysUntilDeadline = Math.ceil((deadline.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
              const isOverdue = daysUntilDeadline < 0;

              const priorityConfig = {
                critical: {
                  color: 'border-l-red-500 bg-red-50',
                  badge: 'bg-red-100 text-red-700 border-red-300',
                  icon: Zap,
                  label: 'CRITICAL',
                },
                high: {
                  color: 'border-l-orange-500 bg-orange-50',
                  badge: 'bg-orange-100 text-orange-700 border-orange-300',
                  icon: Star,
                  label: 'HIGH',
                },
                medium: {
                  color: 'border-l-blue-500 bg-blue-50',
                  badge: 'bg-blue-100 text-blue-700 border-blue-300',
                  icon: Target,
                  label: 'MEDIUM',
                },
              };

              const config = priorityConfig[priority];
              const PriorityIcon = config.icon;

              return (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`border-l-4 ${config.color} rounded-lg`}
                >
                  <Card className="p-4 border-l-0 rounded-l-none">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="outline" className={config.badge}>
                            <PriorityIcon className="w-3 h-3 mr-1" />
                            {config.label}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            {order.packageName}
                          </span>
                        </div>
                        <h4 className="text-gray-900 mb-1">{task.name}</h4>
                        <p className="text-sm text-gray-600">{impactMessage}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className={isOverdue ? 'text-red-600' : 'text-gray-600'}>
                          {isOverdue
                            ? `${Math.abs(daysUntilDeadline)} ${Math.abs(daysUntilDeadline) === 1 ? 'dzień' : 'dni'} po terminie`
                            : `${daysUntilDeadline} ${daysUntilDeadline === 1 ? 'dzień' : 'dni'} do deadline`}
                        </span>
                      </div>
                      {task.durationEstimate && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="text-gray-600">{task.durationEstimate}h</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 mt-3">
                      <Button size="sm" className="flex-1" onClick={() => onViewTasks?.(order.id)}>
                        <ArrowRight className="w-4 h-4 mr-1" />
                        Przejdź do zadania
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              );
            })}

            {prioritizedTasks.length > 5 && (
              <p className="text-center text-sm text-gray-600">
                + {prioritizedTasks.length - 5} więcej zadań
              </p>
            )}
          </div>
        )}
      </div>

      {/* Achievements & Badges */}
      {achievements.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-yellow-600" />
            <h3 className="text-lg text-gray-900">Twoje osiągnięcia</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {achievements.map(achievement => {
              const Icon = achievement.icon;
              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Card className={`p-4 bg-gradient-to-br ${achievement.color} text-white`}>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white mb-1">{achievement.title}</h4>
                        <p className="text-sm text-white/80">{achievement.description}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tips & Guidance */}
      <Card className="p-6 bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
          </div>
          <div className="flex-1">
            <h4 className="text-gray-900 mb-2">💡 Wskazówka na dziś</h4>
            <p className="text-gray-700 text-sm">
              {prioritizedTasks.length > 0
                ? `Zacznij od zadań oznaczonych jako "CRITICAL" – mają one największy wpływ na termin całego projektu. Jeśli dowieziesz je dzisiaj, cały zespół będzie mógł sprawniej przejść do kolejnego etapu.`
                : `Świetnie się spisujesz! Utrzymuj ten poziom i kontynuuj komunikację z zespołem. Jeśli pojawią się nowe zadania, zobaczysz je tutaj.`}
            </p>
          </div>
        </div>
      </Card>

      {/* Bonus info */}
      {currentStreak >= 5 && (
        <Card className="p-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1">
              <h4 className="text-gray-900 mb-2">🎁 Bonus za terminowość</h4>
              <p className="text-gray-700 text-sm">
                Dzięki Twojej systematyczności i terminowości, projekty przebiegają sprawniej.
                Zyskałeś dodatkowy bonus za utrzymanie wysokiego poziomu!
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}