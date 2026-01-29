import { useState, useEffect, useMemo } from 'react';
import { useI18n } from '../../contexts/I18nContext';
import { 
  getSLAAlerts, 
  getAllSLAMetrics, 
  getSLAComplianceStats,
  DEFAULT_SLA_CONFIG,
  SLAAlert,
  SLAMetrics 
} from '../../services/slaTrackingService';
import { loadAllApplications } from '../../services/talentApplicationService';
import { 
  AlertTriangle,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  Bell,
  Activity
} from 'lucide-react';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

export function SLATrackingPanel() {
  const { language } = useI18n();
  const [alerts, setAlerts] = useState<SLAAlert[]>([]);
  const [metrics, setMetrics] = useState<SLAMetrics[]>([]);
  const [complianceStats, setComplianceStats] = useState<any>(null);

  useEffect(() => {
    loadData();
    
    // Refresh every minute
    const interval = setInterval(loadData, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadData = () => {
    setAlerts(getSLAAlerts());
    setMetrics(getAllSLAMetrics());
    setComplianceStats(getSLAComplianceStats());
  };

  // Group alerts by severity
  const alertsBySeverity = useMemo(() => {
    const breach = alerts.filter(a => a.severity === 'breach');
    const critical = alerts.filter(a => a.severity === 'critical');
    const warning = alerts.filter(a => a.severity === 'warning');
    
    return { breach, critical, warning };
  }, [alerts]);

  // Group metrics by status
  const metricsByStatus = useMemo(() => {
    const green = metrics.filter(m => 
      m.firstResponseSLA.status === 'green' && m.decisionSLA.status === 'green'
    );
    const yellow = metrics.filter(m => 
      m.firstResponseSLA.status === 'yellow' || m.decisionSLA.status === 'yellow'
    );
    const red = metrics.filter(m => 
      m.firstResponseSLA.status === 'red' || m.decisionSLA.status === 'red'
    );
    const breached = metrics.filter(m => 
      m.firstResponseSLA.breached || m.decisionSLA.breached
    );
    
    return { green, yellow, red, breached };
  }, [metrics]);

  const getSeverityBadge = (severity: SLAAlert['severity']) => {
    const badges = {
      breach: { label: language === 'pl' ? 'NARUSZENIE' : 'BREACH', color: 'bg-red-600 text-white' },
      critical: { label: language === 'pl' ? 'KRYTYCZNE' : 'CRITICAL', color: 'bg-orange-600 text-white' },
      warning: { label: language === 'pl' ? 'OSTRZEŻENIE' : 'WARNING', color: 'bg-yellow-500 text-white' },
    };
    return badges[severity];
  };

  const getStatusColor = (status: string) => {
    const colors = {
      green: 'bg-green-500',
      yellow: 'bg-yellow-500',
      red: 'bg-red-500',
      breached: 'bg-red-700',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
          <Clock className="w-8 h-8 text-indigo-600" />
          {language === 'pl' ? 'SLA Tracking' : 'SLA Tracking'}
        </h1>
        <p className="text-gray-600">
          {language === 'pl' 
            ? 'Monitorowanie zgodności z SLA dla aplikacji talentów'
            : 'Monitor SLA compliance for talent applications'}
        </p>
      </div>

      {/* Alert Banner */}
      {alertsBySeverity.breach.length > 0 && (
        <div className="bg-red-50 border-2 border-red-500 rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <div>
              <h3 className="text-lg font-bold text-red-900">
                {language === 'pl' ? 'NARUSZENIA SLA!' : 'SLA BREACHES!'}
              </h3>
              <p className="text-sm text-red-700">
                {alertsBySeverity.breach.length} {language === 'pl' ? 'aplikacji przekroczyło limit czasu' : 'applications exceeded time limits'}
              </p>
            </div>
          </div>
          <div className="space-y-2">
            {alertsBySeverity.breach.slice(0, 3).map(alert => (
              <div key={alert.id} className="bg-white rounded-lg p-3 border border-red-200">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">{alert.talentName}</div>
                    <div className="text-sm text-red-700">{alert.message}</div>
                  </div>
                  <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white">
                    {language === 'pl' ? 'Przejrzyj teraz' : 'Review Now'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Compliance Stats */}
      {complianceStats && (
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Activity className="w-8 h-8 text-blue-600" />
              <Badge className="bg-blue-100 text-blue-700">
                {complianceStats.total} {language === 'pl' ? 'ukończonych' : 'completed'}
              </Badge>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {complianceStats.firstResponseCompliance.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'First Response SLA' : 'First Response SLA'}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <CheckCircle className="w-4 h-4 text-green-600" />
              {complianceStats.firstResponseCompliant} / {complianceStats.total}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <Badge className="bg-green-100 text-green-700">
                {complianceStats.total} {language === 'pl' ? 'ukończonych' : 'completed'}
              </Badge>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {complianceStats.decisionCompliance.toFixed(1)}%
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Decision SLA' : 'Decision SLA'}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
              <CheckCircle className="w-4 h-4 text-green-600" />
              {complianceStats.decisionCompliant} / {complianceStats.total}
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Bell className="w-8 h-8 text-orange-600" />
              <Badge className="bg-orange-100 text-orange-700">
                {language === 'pl' ? 'Aktywne' : 'Active'}
              </Badge>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {alerts.length}
            </div>
            <div className="text-sm text-gray-600">
              {language === 'pl' ? 'Aktywne alerty' : 'Active Alerts'}
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs">
              <span className="text-red-600">{alertsBySeverity.breach.length} breach</span>
              <span className="text-orange-600">{alertsBySeverity.critical.length} critical</span>
              <span className="text-yellow-600">{alertsBySeverity.warning.length} warning</span>
            </div>
          </div>
        </div>
      )}

      {/* SLA Configuration */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {language === 'pl' ? 'Konfiguracja SLA' : 'SLA Configuration'}
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <div className="text-sm text-blue-700 mb-1">
              {language === 'pl' ? 'First Response Time' : 'First Response Time'}
            </div>
            <div className="text-2xl font-bold text-blue-900">
              {DEFAULT_SLA_CONFIG.firstResponseTime}h
            </div>
          </div>

          <div className="p-4 bg-green-50 rounded-lg">
            <div className="text-sm text-green-700 mb-1">
              {language === 'pl' ? 'Decision Time' : 'Decision Time'}
            </div>
            <div className="text-2xl font-bold text-green-900">
              {DEFAULT_SLA_CONFIG.decisionTime}h
            </div>
          </div>

          <div className="p-4 bg-purple-50 rounded-lg">
            <div className="text-sm text-purple-700 mb-1">
              {language === 'pl' ? 'Info Request Response' : 'Info Request Response'}
            </div>
            <div className="text-2xl font-bold text-purple-900">
              {DEFAULT_SLA_CONFIG.infoRequestResponseTime}h
            </div>
          </div>
        </div>
      </div>

      {/* Active Metrics */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            {language === 'pl' ? 'Aktywne aplikacje' : 'Active Applications'}
            <Badge className="ml-2 bg-indigo-100 text-indigo-700">
              {metrics.length} {language === 'pl' ? 'oczekujących' : 'pending'}
            </Badge>
          </h3>
        </div>

        <div className="p-6">
          {metrics.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-4 text-green-400" />
              <p>{language === 'pl' ? 'Brak oczekujących aplikacji' : 'No pending applications'}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {metrics.slice(0, 10).map(metric => {
                const apps = loadAllApplications();
                const app = apps.find(a => a.id === metric.applicationId);
                if (!app) return null;

                const worstSLA = metric.firstResponseSLA.status === 'breached' || metric.decisionSLA.status === 'breached'
                  ? 'breached'
                  : metric.firstResponseSLA.status === 'red' || metric.decisionSLA.status === 'red'
                  ? 'red'
                  : metric.firstResponseSLA.status === 'yellow' || metric.decisionSLA.status === 'yellow'
                  ? 'yellow'
                  : 'green';

                return (
                  <div key={metric.applicationId} className={`p-4 rounded-lg border-2 ${
                    worstSLA === 'breached' ? 'border-red-500 bg-red-50' :
                    worstSLA === 'red' ? 'border-orange-500 bg-orange-50' :
                    worstSLA === 'yellow' ? 'border-yellow-500 bg-yellow-50' :
                    'border-green-200 bg-white'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <div className="font-medium text-gray-900">
                          {app.firstName} {app.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {language === 'pl' ? 'Wysłano' : 'Submitted'}: {new Date(metric.submittedAt).toLocaleString(language === 'pl' ? 'pl-PL' : 'en-US')}
                        </div>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(worstSLA)}`} />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      {/* First Response SLA */}
                      <div>
                        <div className="text-xs text-gray-600 mb-1">
                          {language === 'pl' ? 'First Response' : 'First Response'}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getStatusColor(metric.firstResponseSLA.status)}`}
                              style={{ width: `${Math.min(100, (metric.firstResponseSLA.elapsed / metric.firstResponseSLA.limit) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900">
                            {metric.firstResponseSLA.remaining.toFixed(1)}h
                          </span>
                        </div>
                      </div>

                      {/* Decision SLA */}
                      <div>
                        <div className="text-xs text-gray-600 mb-1">
                          {language === 'pl' ? 'Decision' : 'Decision'}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getStatusColor(metric.decisionSLA.status)}`}
                              style={{ width: `${Math.min(100, (metric.decisionSLA.elapsed / metric.decisionSLA.limit) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900">
                            {metric.decisionSLA.remaining.toFixed(1)}h
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Info Request SLA (if applicable) */}
                    {metric.infoRequestSLA && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="text-xs text-gray-600 mb-1">
                          {language === 'pl' ? 'Waiting for Talent Response' : 'Waiting for Talent Response'}
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${getStatusColor(metric.infoRequestSLA.status)}`}
                              style={{ width: `${Math.min(100, (metric.infoRequestSLA.elapsed / metric.infoRequestSLA.limit) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-gray-900">
                            {metric.infoRequestSLA.remaining.toFixed(1)}h
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Bell className="w-5 h-5 text-orange-600" />
              {language === 'pl' ? 'Aktywne alerty' : 'Active Alerts'}
              <Badge className="ml-2 bg-orange-100 text-orange-700">
                {alerts.length}
              </Badge>
            </h3>
          </div>

          <div className="p-6 space-y-3">
            {alerts.map(alert => {
              const badge = getSeverityBadge(alert.severity);
              
              return (
                <div 
                  key={alert.id}
                  className={`p-4 rounded-lg border-2 ${
                    alert.severity === 'breach' ? 'border-red-500 bg-red-50' :
                    alert.severity === 'critical' ? 'border-orange-500 bg-orange-50' :
                    'border-yellow-500 bg-yellow-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className={badge.color}>
                          {badge.label}
                        </Badge>
                        <span className="text-sm font-medium text-gray-900">
                          {alert.talentName}
                        </span>
                      </div>
                      <div className="text-sm text-gray-700">
                        {alert.message}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      {language === 'pl' ? 'Przejrzyj' : 'Review'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
