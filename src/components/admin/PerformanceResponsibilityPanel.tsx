/**
 * ADMIN-ONLY Performance & Responsibility Panel
 * 
 * Full, hard metrics and accountability data
 * ONLY visible to admins - clients and talents DO NOT see this
 * 
 * Includes:
 * - Talent performance metrics (on-time rate, response time, quality scores)
 * - Client performance metrics (feedback rate, brief completeness, change request rate)
 * - Project health tracking
 * - Detailed delay attribution and responsibility tracking
 */

import { useState, useMemo } from 'react';
import { User, Order } from '../../types';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Users,
  User as UserIcon,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  Star,
  Award,
  Target,
  CheckCircle,
  XCircle,
  MessageCircle,
  FileText,
  Zap,
  Shield,
} from 'lucide-react';

type PerformanceResponsibilityPanelProps = {
  users: User[];
  orders: Order[];
  currentUser?: User;
  allUsers?: User[];
  allOrders?: Order[];
};

// ============================================
// TALENT PERFORMANCE METRICS
// ============================================

type TalentPerformanceData = {
  talent: User;
  onTimeTaskRate: number; // Percentage of tasks delivered on time
  avgResponseTime: number; // Average time to respond to requests/comments (hours)
  qualityScore: number; // Average rating from client/producer reviews (1-5)
  reliabilityIndex: number; // Combined balanced score (0-100)
  totalTasks: number;
  tasksOnTime: number;
  tasksLate: number;
  averageDelayDays: number;
  riskLevel: 'low' | 'medium' | 'high';
};

// ============================================
// CLIENT PERFORMANCE METRICS
// ============================================

type ClientPerformanceData = {
  client: User;
  onTimeFeedbackRate: number; // How often client gives feedback on time
  briefCompletenessScore: number; // How complete briefs are at project start (0-100)
  changeRequestRate: number; // Number of changes vs original scope (percentage)
  totalProjects: number;
  feedbacksOnTime: number;
  feedbacksLate: number;
  averageDelayDays: number;
  riskLevel: 'low' | 'medium' | 'high';
};

// ============================================
// PROJECT HEALTH METRICS
// ============================================

type ProjectHealthData = {
  order: Order;
  scheduleHealth: 'green' | 'yellow' | 'red';
  mainRisks: string[];
  daysOverdue: number;
  delayResponsibility: {
    client: number; // days
    talent: number; // days
    admin: number; // days
    forceMajeure: number; // days
  };
};

export function PerformanceResponsibilityPanel({
  users,
  orders,
  currentUser,
  allUsers,
  allOrders,
}: PerformanceResponsibilityPanelProps) {
  // Use provided data or fallback to alternative props names
  const actualUsers = users || allUsers || [];
  const actualOrders = orders || allOrders || [];
  
  const [selectedTab, setSelectedTab] = useState<'talents' | 'clients' | 'projects'>('talents');
  const [sortBy, setSortBy] = useState<'reliability' | 'onTime' | 'quality'>('reliability');

  // Calculate talent performance
  const talentPerformance = useMemo(() => {
    const talents = actualUsers.filter(u => u.role === 'talent');
    
    return talents.map(talent => {
      const talentTasks = actualOrders.flatMap(o => o.tasks || [])
        .filter(t => t.ownerTalentId === talent.id);
      
      const totalTasks = talentTasks.length;
      const tasksOnTime = talentTasks.filter(t => 
        t.status === 'DONE' && 
        !t.delayDays && 
        t.delayResponsibility !== 'TALENT'
      ).length;
      const tasksLate = talentTasks.filter(t => 
        t.delayResponsibility === 'TALENT' && t.delayDays && t.delayDays > 0
      ).length;
      
      const onTimeTaskRate = totalTasks > 0 ? (tasksOnTime / totalTasks) * 100 : 100;
      
      // Calculate average response time (mock - in production would track actual response times)
      const avgResponseTime = 4; // hours (placeholder)
      
      // Calculate quality score from reviews
      const qualityScore = talent.avgClientRating || 4.5;
      
      // Calculate reliability index (weighted average)
      const reliabilityIndex = Math.round(
        onTimeTaskRate * 0.5 + // 50% weight on delivery
        (qualityScore / 5) * 100 * 0.3 + // 30% weight on quality
        (1 - Math.min(avgResponseTime / 24, 1)) * 100 * 0.2 // 20% weight on responsiveness
      );
      
      // Calculate average delay days
      const lateTasks = talentTasks.filter(t => t.delayDays && t.delayDays > 0);
      const averageDelayDays = lateTasks.length > 0
        ? lateTasks.reduce((sum, t) => sum + (t.delayDays || 0), 0) / lateTasks.length
        : 0;
      
      // Assess risk level
      let riskLevel: 'low' | 'medium' | 'high' = 'low';
      if (onTimeTaskRate < 70 || reliabilityIndex < 60) riskLevel = 'high';
      else if (onTimeTaskRate < 85 || reliabilityIndex < 75) riskLevel = 'medium';
      
      return {
        talent,
        onTimeTaskRate,
        avgResponseTime,
        qualityScore,
        reliabilityIndex,
        totalTasks,
        tasksOnTime,
        tasksLate,
        averageDelayDays,
        riskLevel,
      } as TalentPerformanceData;
    });
  }, [actualUsers, actualOrders]);

  // Calculate client performance
  const clientPerformance = useMemo(() => {
    const clients = actualUsers.filter(u => u.role === 'client');
    
    return clients.map(client => {
      const clientOrders = actualOrders.filter(o => o.clientId === client.id);
      const clientTasks = clientOrders.flatMap(o => o.tasks || [])
        .filter(t => t.ownerType === 'CLIENT');
      
      const totalFeedbacks = clientTasks.length;
      const feedbacksOnTime = clientTasks.filter(t => 
        t.status === 'DONE' && 
        !t.delayDays &&
        t.delayResponsibility !== 'CLIENT'
      ).length;
      const feedbacksLate = clientTasks.filter(t => 
        t.delayResponsibility === 'CLIENT' && t.delayDays && t.delayDays > 0
      ).length;
      
      const onTimeFeedbackRate = totalFeedbacks > 0 
        ? (feedbacksOnTime / totalFeedbacks) * 100 
        : 100;
      
      // Calculate brief completeness (mock - in production would analyze actual briefs)
      const briefCompletenessScore = 85; // placeholder
      
      // Calculate change request rate
      const changeRequests = clientOrders.reduce((sum, o) => sum + (o.clientChangeRequests?.length || 0), 0);
      const changeRequestRate = clientOrders.length > 0
        ? (changeRequests / clientOrders.length) * 100
        : 0;
      
      // Calculate average delay days
      const lateTasks = clientTasks.filter(t => t.delayDays && t.delayDays > 0);
      const averageDelayDays = lateTasks.length > 0
        ? lateTasks.reduce((sum, t) => sum + (t.delayDays || 0), 0) / lateTasks.length
        : 0;
      
      // Assess risk level
      let riskLevel: 'low' | 'medium' | 'high' = 'low';
      if (onTimeFeedbackRate < 70 || averageDelayDays > 3) riskLevel = 'high';
      else if (onTimeFeedbackRate < 85 || averageDelayDays > 1.5) riskLevel = 'medium';
      
      return {
        client,
        onTimeFeedbackRate,
        briefCompletenessScore,
        changeRequestRate,
        totalProjects: clientOrders.length,
        feedbacksOnTime,
        feedbacksLate,
        averageDelayDays,
        riskLevel,
      } as ClientPerformanceData;
    });
  }, [actualUsers, actualOrders]);

  // Calculate project health
  const projectHealth = useMemo(() => {
    return actualOrders.map(order => {
      const tasks = order.tasks || [];
      
      // Calculate delay responsibility distribution
      const delayResponsibility = {
        client: 0,
        talent: 0,
        admin: 0,
        forceMajeure: 0,
      };
      
      tasks.forEach(t => {
        if (t.delayDays && t.delayDays > 0) {
          if (t.delayResponsibility === 'CLIENT') delayResponsibility.client += t.delayDays;
          else if (t.delayResponsibility === 'TALENT') delayResponsibility.talent += t.delayDays;
          else if (t.delayResponsibility === 'ADMIN') delayResponsibility.admin += t.delayDays;
          else if (t.delayResponsibility === 'FORCE_MAJEURE') delayResponsibility.forceMajeure += t.delayDays;
        }
      });
      
      const totalDelayDays = Object.values(delayResponsibility).reduce((a, b) => a + b, 0);
      
      // Determine schedule health
      let scheduleHealth: 'green' | 'yellow' | 'red' = 'green';
      if (totalDelayDays > 5 || delayResponsibility.client > 3) scheduleHealth = 'red';
      else if (totalDelayDays > 2 || delayResponsibility.client > 1) scheduleHealth = 'yellow';
      
      // Identify main risks
      const mainRisks: string[] = [];
      
      const clientTasks = tasks.filter(t => t.ownerType === 'CLIENT' && t.status !== 'DONE');
      if (clientTasks.length > 0) {
        const oldestTask = clientTasks[0];
        if (oldestTask.expectedEndDate) {
          const daysWaiting = Math.floor(
            (Date.now() - new Date(oldestTask.expectedEndDate).getTime()) / (1000 * 60 * 60 * 24)
          );
          if (daysWaiting > 3) {
            mainRisks.push(`Brak feedbacku klienta od ${daysWaiting} dni`);
          }
        }
      }
      
      const talentTasks = tasks.filter(t => t.ownerType === 'TALENT' && t.status !== 'DONE');
      const overdueTalentTasks = talentTasks.filter(t => {
        if (!t.expectedEndDate) return false;
        return new Date(t.expectedEndDate) < new Date();
      });
      if (overdueTalentTasks.length > 0) {
        mainRisks.push(`${overdueTalentTasks.length} opóźnionych zadań talentów`);
      }
      
      if (order.isRush) {
        mainRisks.push('Projekt ekspresowy - zero bufora czasowego');
      }
      
      return {
        order,
        scheduleHealth,
        mainRisks,
        daysOverdue: totalDelayDays,
        delayResponsibility,
      } as ProjectHealthData;
    });
  }, [actualOrders]);

  // Sort talent performance
  const sortedTalents = useMemo(() => {
    const sorted = [...talentPerformance];
    if (sortBy === 'reliability') {
      return sorted.sort((a, b) => b.reliabilityIndex - a.reliabilityIndex);
    } else if (sortBy === 'onTime') {
      return sorted.sort((a, b) => b.onTimeTaskRate - a.onTimeTaskRate);
    } else {
      return sorted.sort((a, b) => b.qualityScore - a.qualityScore);
    }
  }, [talentPerformance, sortBy]);

  const getRiskColor = (risk: 'low' | 'medium' | 'high') => {
    if (risk === 'low') return 'bg-green-100 text-green-700 border-green-300';
    if (risk === 'medium') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-red-100 text-red-700 border-red-300';
  };

  const getHealthColor = (health: 'green' | 'yellow' | 'red') => {
    if (health === 'green') return 'bg-green-100 text-green-700 border-green-300';
    if (health === 'yellow') return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-red-100 text-red-700 border-red-300';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-600 rounded-lg flex items-center justify-center">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl text-gray-900">Performance & Responsibility</h2>
            <p className="text-gray-600">
              <strong className="text-red-600">ADMIN ONLY</strong> - Full accountability metrics and hard data
            </p>
          </div>
        </div>
        
        <Card className="p-4 bg-red-50 border-red-200 mt-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-red-900">
              <p className="mb-1">
                <strong>SENSITIVE DATA - ADMIN ACCESS ONLY</strong>
              </p>
              <p className="text-red-800">
                This panel contains raw performance metrics, responsibility attribution, and accountability data.
                Clients and talents DO NOT see this information. Use it for internal coaching, planning, and decision-making.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={selectedTab} onValueChange={(v) => setSelectedTab(v as any)}>
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="talents">
            <Users className="w-4 h-4 mr-2" />
            Talents
          </TabsTrigger>
          <TabsTrigger value="clients">
            <UserIcon className="w-4 h-4 mr-2" />
            Clients
          </TabsTrigger>
          <TabsTrigger value="projects">
            <Target className="w-4 h-4 mr-2" />
            Projects
          </TabsTrigger>
        </TabsList>

        {/* TALENTS TAB */}
        <TabsContent value="talents" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg text-gray-900">Talent Performance Metrics</h3>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <Button
                variant={sortBy === 'reliability' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy('reliability')}
              >
                Reliability
              </Button>
              <Button
                variant={sortBy === 'onTime' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy('onTime')}
              >
                On-Time Rate
              </Button>
              <Button
                variant={sortBy === 'quality' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSortBy('quality')}
              >
                Quality
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {sortedTalents.map(talent => (
              <Card key={talent.talent.id} className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white">
                      {talent.talent.name?.split(' ').map(n => n[0]).join('') || 'T'}
                    </div>
                    <div>
                      <h4 className="text-gray-900">{talent.talent.name || 'Unknown Talent'}</h4>
                      <p className="text-sm text-gray-600">
                        {talent.totalTasks} total tasks
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className={getRiskColor(talent.riskLevel)}>
                    {talent.riskLevel.toUpperCase()} RISK
                  </Badge>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-4">
                  {/* Reliability Index */}
                  <div className="text-center p-3 bg-indigo-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Award className="w-4 h-4 text-indigo-600" />
                      <span className="text-xs text-gray-600">Reliability Index</span>
                    </div>
                    <p className="text-2xl text-indigo-600">{talent.reliabilityIndex}</p>
                    <p className="text-xs text-gray-600">/100</p>
                  </div>

                  {/* On-Time Rate */}
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-gray-600">On-Time Rate</span>
                    </div>
                    <p className="text-2xl text-green-600">{Math.round(talent.onTimeTaskRate)}%</p>
                    <p className="text-xs text-gray-600">{talent.tasksOnTime}/{talent.totalTasks}</p>
                  </div>

                  {/* Quality Score */}
                  <div className="text-center p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Star className="w-4 h-4 text-yellow-600" />
                      <span className="text-xs text-gray-600">Quality Score</span>
                    </div>
                    <p className="text-2xl text-yellow-600">{talent.qualityScore.toFixed(1)}</p>
                    <p className="text-xs text-gray-600">/5.0</p>
                  </div>

                  {/* Response Time */}
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <MessageCircle className="w-4 h-4 text-purple-600" />
                      <span className="text-xs text-gray-600">Avg Response</span>
                    </div>
                    <p className="text-2xl text-purple-600">{talent.avgResponseTime}h</p>
                    <p className="text-xs text-gray-600">average</p>
                  </div>
                </div>

                {/* Late Tasks Detail */}
                {talent.tasksLate > 0 && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-orange-900">
                      <Clock className="w-4 h-4" />
                      <span>
                        <strong>{talent.tasksLate}</strong> late tasks with average delay of{' '}
                        <strong>{talent.averageDelayDays.toFixed(1)}</strong> days
                      </span>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* CLIENTS TAB */}
        <TabsContent value="clients" className="space-y-4">
          <h3 className="text-lg text-gray-900">Client Performance Metrics</h3>

          <div className="space-y-3">
            {clientPerformance.map(client => (
              <Card key={client.client.id} className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white">
                      {client.client.name?.split(' ').map(n => n[0]).join('') || 'C'}
                    </div>
                    <div>
                      <h4 className="text-gray-900">{client.client.name || 'Unknown Client'}</h4>
                      <p className="text-sm text-gray-600">
                        {client.totalProjects} projects
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className={getRiskColor(client.riskLevel)}>
                    {client.riskLevel.toUpperCase()} RISK
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  {/* On-Time Feedback Rate */}
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className="text-xs text-gray-600">On-Time Feedback</span>
                    </div>
                    <p className="text-2xl text-green-600">{Math.round(client.onTimeFeedbackRate)}%</p>
                    <p className="text-xs text-gray-600">{client.feedbacksOnTime}/{client.feedbacksOnTime + client.feedbacksLate}</p>
                  </div>

                  {/* Brief Completeness */}
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="text-xs text-gray-600">Brief Completeness</span>
                    </div>
                    <p className="text-2xl text-blue-600">{client.briefCompletenessScore}</p>
                    <p className="text-xs text-gray-600">/100</p>
                  </div>

                  {/* Change Request Rate */}
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center justify-center gap-2 mb-1">
                      <Zap className="w-4 h-4 text-orange-600" />
                      <span className="text-xs text-gray-600">Change Requests</span>
                    </div>
                    <p className="text-2xl text-orange-600">{Math.round(client.changeRequestRate)}%</p>
                    <p className="text-xs text-gray-600">vs original scope</p>
                  </div>
                </div>

                {/* Late Feedback Detail */}
                {client.feedbacksLate > 0 && (
                  <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-orange-900">
                      <Clock className="w-4 h-4" />
                      <span>
                        <strong>{client.feedbacksLate}</strong> late feedbacks with average delay of{' '}
                        <strong>{client.averageDelayDays.toFixed(1)}</strong> days
                      </span>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* PROJECTS TAB */}
        <TabsContent value="projects" className="space-y-4">
          <h3 className="text-lg text-gray-900">Project Health & Responsibility Distribution</h3>

          <div className="space-y-3">
            {projectHealth.map(project => (
              <Card key={project.order.id} className="p-4">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h4 className="text-gray-900">{project.order.packageName || 'Unnamed Project'}</h4>
                    <p className="text-sm text-gray-600">
                      Order #{project.order.id?.slice(0, 8)}
                    </p>
                  </div>
                  <Badge variant="outline" className={getHealthColor(project.scheduleHealth)}>
                    {project.scheduleHealth.toUpperCase()}
                  </Badge>
                </div>

                {/* Delay Responsibility Distribution */}
                <div className="mb-4">
                  <p className="text-sm text-gray-600 mb-2">Delay Responsibility (days):</p>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="text-center p-2 bg-orange-50 rounded">
                      <p className="text-xs text-gray-600">Client</p>
                      <p className="text-lg text-orange-600">{project.delayResponsibility.client}</p>
                    </div>
                    <div className="text-center p-2 bg-purple-50 rounded">
                      <p className="text-xs text-gray-600">Talent</p>
                      <p className="text-lg text-purple-600">{project.delayResponsibility.talent}</p>
                    </div>
                    <div className="text-center p-2 bg-blue-50 rounded">
                      <p className="text-xs text-gray-600">Admin</p>
                      <p className="text-lg text-blue-600">{project.delayResponsibility.admin}</p>
                    </div>
                    <div className="text-center p-2 bg-gray-50 rounded">
                      <p className="text-xs text-gray-600">Force Majeure</p>
                      <p className="text-lg text-gray-600">{project.delayResponsibility.forceMajeure}</p>
                    </div>
                  </div>
                </div>

                {/* Main Risks */}
                {project.mainRisks.length > 0 && (
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-yellow-900 mb-1">
                          <strong>Active Risks:</strong>
                        </p>
                        <ul className="text-sm text-yellow-800 space-y-1">
                          {project.mainRisks.map((risk, idx) => (
                            <li key={idx}>• {risk}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}