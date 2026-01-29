import { useState, useMemo } from 'react';
import { User, Order, OrderTask } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  DollarSign,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { getOverdueClientTasks, getApproachingClientTasks } from '../utils/clientTasksUtils';

type ClientDelayAnalyticsDashboardProps = {
  users: User[];
  viewMode?: 'admin' | 'client';
  currentUser?: User;
};

export function ClientDelayAnalyticsDashboard({
  users,
  viewMode = 'admin',
  currentUser,
}: ClientDelayAnalyticsDashboardProps) {
  const [selectedPeriod, setSelectedPeriod] = useState<'7d' | '30d' | '90d' | 'all'>('30d');

  // Filter users based on view mode
  const relevantUsers = viewMode === 'client' && currentUser ? [currentUser] : users;

  // Calculate analytics
  const analytics = useMemo(() => {
    const allOrders = relevantUsers.flatMap(u => u.orders || []);
    const allTasks = allOrders.flatMap(o => o.tasks || []);
    const clientTasks = allTasks.filter(t => t.ownerType === 'CLIENT');

    // Overdue tasks
    const overdueTasks = relevantUsers.flatMap(u => getOverdueClientTasks(u.orders || []));
    const totalOverdue = overdueTasks.length;
    const avgDelayDays = totalOverdue > 0
      ? overdueTasks.reduce((sum, { daysOverdue }) => sum + daysOverdue, 0) / totalOverdue
      : 0;

    // Approaching deadlines
    const approachingTasks = relevantUsers.flatMap(u => getApproachingClientTasks(u.orders || [], 7));

    // Completion rate
    const completedClientTasks = clientTasks.filter(t => t.status === 'DONE').length;
    const completionRate = clientTasks.length > 0
      ? (completedClientTasks / clientTasks.length) * 100
      : 0;

    // Delay costs (estimate based on downtime)
    const totalDelayCosts = overdueTasks.reduce((sum, { order, daysOverdue }) => {
      const downtimeCostPerDay = order.downtimeCostPerDay || 500; // Default 500 PLN/day
      return sum + (daysOverdue * downtimeCostPerDay);
    }, 0);

    // Tasks by type
    const tasksByType = clientTasks.reduce((acc, task) => {
      const type = task.clientTaskType || 'OTHER';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Timeline data (last 30 days)
    const timelineData = generateTimelineData(overdueTasks, 30);

    // Client performance (top delays)
    const clientPerformance = calculateClientPerformance(relevantUsers);

    // Task type delay distribution
    const taskTypeDelays = calculateTaskTypeDelays(overdueTasks);

    return {
      totalClientTasks: clientTasks.length,
      completedClientTasks,
      completionRate,
      totalOverdue,
      avgDelayDays,
      approachingDeadlines: approachingTasks.length,
      totalDelayCosts,
      tasksByType,
      timelineData,
      clientPerformance,
      taskTypeDelays,
    };
  }, [relevantUsers]);

  const COLORS = {
    primary: '#667eea',
    success: '#48bb78',
    warning: '#f59e0b',
    danger: '#e53e3e',
    info: '#3b82f6',
    purple: '#9333ea',
  };

  const PIE_COLORS = ['#667eea', '#f59e0b', '#e53e3e', '#48bb78', '#3b82f6', '#9333ea'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {viewMode === 'admin' ? 'Client Delay Analytics' : 'My Performance Analytics'}
          </h2>
          <p className="text-gray-600">
            {viewMode === 'admin'
              ? 'Monitor client task delays and identify bottlenecks'
              : 'Track your task completion performance'}
          </p>
        </div>
        <div className="flex gap-2">
          {['7d', '30d', '90d', 'all'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period as any)}
              className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                selectedPeriod === period
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {period === 'all' ? 'All Time' : period.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200">
          <div className="flex items-center justify-between mb-3">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <Badge className="bg-red-600 text-white">CRITICAL</Badge>
          </div>
          <p className="text-3xl font-bold text-red-600">{analytics.totalOverdue}</p>
          <p className="text-sm text-gray-700 mt-1">Overdue Tasks</p>
          {analytics.totalOverdue > 0 && (
            <p className="text-xs text-red-600 mt-2">
              Avg: {analytics.avgDelayDays.toFixed(1)} days late
            </p>
          )}
        </Card>

        <Card className="p-6 bg-gradient-to-br from-yellow-50 to-amber-50 border-2 border-yellow-200">
          <div className="flex items-center justify-between mb-3">
            <Clock className="w-8 h-8 text-yellow-600" />
            <Badge className="bg-yellow-600 text-white">WARNING</Badge>
          </div>
          <p className="text-3xl font-bold text-yellow-600">{analytics.approachingDeadlines}</p>
          <p className="text-sm text-gray-700 mt-1">Approaching Deadlines</p>
          <p className="text-xs text-yellow-600 mt-2">Next 7 days</p>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
          <div className="flex items-center justify-between mb-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <Badge className="bg-green-600 text-white">GOOD</Badge>
          </div>
          <p className="text-3xl font-bold text-green-600">{analytics.completionRate.toFixed(0)}%</p>
          <p className="text-sm text-gray-700 mt-1">Completion Rate</p>
          <p className="text-xs text-green-600 mt-2">
            {analytics.completedClientTasks}/{analytics.totalClientTasks} tasks
          </p>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 border-2 border-purple-200">
          <div className="flex items-center justify-between mb-3">
            <DollarSign className="w-8 h-8 text-purple-600" />
            <Badge className="bg-purple-600 text-white">IMPACT</Badge>
          </div>
          <p className="text-3xl font-bold text-purple-600">
            {analytics.totalDelayCosts.toLocaleString()} PLN
          </p>
          <p className="text-sm text-gray-700 mt-1">Delay Costs</p>
          <p className="text-xs text-purple-600 mt-2">Total downtime impact</p>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Delay Timeline */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Delay Timeline (Last 30 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analytics.timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="overdue"
                stroke={COLORS.danger}
                strokeWidth={2}
                name="Overdue Tasks"
              />
              <Line
                type="monotone"
                dataKey="approaching"
                stroke={COLORS.warning}
                strokeWidth={2}
                name="Approaching Deadlines"
              />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        {/* Task Type Distribution */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Tasks by Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={Object.entries(analytics.tasksByType).map(([name, value]) => ({
                  name: formatTaskType(name),
                  value,
                }))}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {Object.keys(analytics.tasksByType).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Type Delays */}
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">Delays by Task Type</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analytics.taskTypeDelays}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill={COLORS.danger} name="Delayed Tasks" />
              <Bar dataKey="avgDays" fill={COLORS.warning} name="Avg Days Late" />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Client Performance (Admin only) */}
        {viewMode === 'admin' && (
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Clients with Most Delays</h3>
            <div className="space-y-3 max-h-[300px] overflow-y-auto">
              {analytics.clientPerformance.slice(0, 10).map((client, idx) => (
                <div
                  key={client.userId}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        idx === 0
                          ? 'bg-red-100 text-red-600'
                          : idx === 1
                          ? 'bg-orange-100 text-orange-600'
                          : idx === 2
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{client.userName}</p>
                      <p className="text-xs text-gray-500">{client.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-red-600">{client.overdueCount}</p>
                    <p className="text-xs text-gray-500">
                      {client.avgDelayDays.toFixed(1)}d avg
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Personal Stats (Client view) */}
        {viewMode === 'client' && (
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Your Performance Stats</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <span className="font-semibold">On Time</span>
                </div>
                <span className="text-2xl font-bold text-green-600">
                  {analytics.completedClientTasks - analytics.totalOverdue}
                </span>
              </div>
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <XCircle className="w-6 h-6 text-red-600" />
                  <span className="font-semibold">Delayed</span>
                </div>
                <span className="text-2xl font-bold text-red-600">{analytics.totalOverdue}</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-6 h-6 text-blue-600" />
                  <span className="font-semibold">Completion Rate</span>
                </div>
                <span className="text-2xl font-bold text-blue-600">
                  {analytics.completionRate.toFixed(0)}%
                </span>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Recommendations */}
      {analytics.totalOverdue > 0 && (
        <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-indigo-900 mb-2">
                💡 Recommendations to Reduce Delays
              </h3>
              <ul className="space-y-2 text-sm text-indigo-800">
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 mt-1">•</span>
                  <span>
                    Set up email/push notifications to never miss a deadline (
                    <a href="/settings" className="underline font-semibold">
                      Configure in Settings
                    </a>
                    )
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 mt-1">•</span>
                  <span>
                    Review upcoming tasks regularly in the Client Tasks Dashboard
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-indigo-600 mt-1">•</span>
                  <span>
                    Allocate dedicated time slots for reviewing materials (scripts, edits, etc.)
                  </span>
                </li>
                {viewMode === 'admin' && (
                  <li className="flex items-start gap-2">
                    <span className="text-indigo-600 mt-1">•</span>
                    <span>
                      Consider automated follow-up emails for clients with repeated delays
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// Helper functions
function generateTimelineData(
  overdueTasks: Array<{ order: Order; task: OrderTask; daysOverdue: number }>,
  days: number
): Array<{ date: string; overdue: number; approaching: number }> {
  const data: Array<{ date: string; overdue: number; approaching: number }> = [];

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    // Mock data - in production, track historical delays
    const overdue = Math.floor(Math.random() * 5);
    const approaching = Math.floor(Math.random() * 8);

    data.push({ date: dateStr, overdue, approaching });
  }

  return data;
}

function calculateClientPerformance(
  users: User[]
): Array<{
  userId: string;
  userName: string;
  email: string;
  overdueCount: number;
  avgDelayDays: number;
}> {
  const performance = users.map((user) => {
    const overdueTasks = getOverdueClientTasks(user.orders || []);
    const overdueCount = overdueTasks.length;
    const avgDelayDays =
      overdueCount > 0
        ? overdueTasks.reduce((sum, { daysOverdue }) => sum + daysOverdue, 0) / overdueCount
        : 0;

    return {
      userId: user.id,
      userName: user.name,
      email: user.email,
      overdueCount,
      avgDelayDays,
    };
  });

  // Sort by overdue count (descending)
  return performance.sort((a, b) => b.overdueCount - a.overdueCount);
}

function calculateTaskTypeDelays(
  overdueTasks: Array<{ order: Order; task: OrderTask; daysOverdue: number }>
): Array<{ type: string; count: number; avgDays: number }> {
  const typeStats: Record<string, { count: number; totalDays: number }> = {};

  overdueTasks.forEach(({ task, daysOverdue }) => {
    const type = task.clientTaskType || 'OTHER';
    if (!typeStats[type]) {
      typeStats[type] = { count: 0, totalDays: 0 };
    }
    typeStats[type].count++;
    typeStats[type].totalDays += daysOverdue;
  });

  return Object.entries(typeStats).map(([type, stats]) => ({
    type: formatTaskType(type),
    count: stats.count,
    avgDays: stats.count > 0 ? Math.round(stats.totalDays / stats.count) : 0,
  }));
}

function formatTaskType(type: string): string {
  const formatted = type.replace('CLIENT_', '').replace(/_/g, ' ');
  return formatted.charAt(0) + formatted.slice(1).toLowerCase();
}
