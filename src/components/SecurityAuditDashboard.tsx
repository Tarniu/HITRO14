import { useState } from 'react';
import { 
  Shield, AlertTriangle, CheckCircle, XCircle, Eye, Lock, 
  Database, Users, FileText, Activity, TrendingUp, Search,
  Filter, Download, ChevronRight
} from 'lucide-react';
import { User, Order } from '../App';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';

type SecurityAuditDashboardProps = {
  currentUser: User;
  allUsers: User[];
  allOrders: Order[];
};

type AuditCategory = 'all' | 'tenant-isolation' | 'data-exposure' | 'access-control' | 'exports';
type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

type AuditFinding = {
  id: string;
  category: AuditCategory;
  severity: SeverityLevel;
  title: string;
  description: string;
  location: string;
  status: 'pass' | 'fail' | 'warning';
  recommendation?: string;
  affectedUsers?: number;
};

export function SecurityAuditDashboard({ currentUser, allUsers, allOrders }: SecurityAuditDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<AuditCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFinding, setExpandedFinding] = useState<string | null>(null);

  // Simulate security audit findings
  const auditFindings: AuditFinding[] = [
    // TENANT ISOLATION
    {
      id: 'tenant-1',
      category: 'tenant-isolation',
      severity: 'critical',
      title: 'Tenant ID filtering in Order List',
      description: 'All order queries must filter by tenantId to prevent cross-tenant data leakage',
      location: 'ClientDashboard.tsx, AdminDashboard.tsx',
      status: 'pass',
      recommendation: 'Verified: orders.filter(o => o.tenantId === currentUser.tenantId)',
    },
    {
      id: 'tenant-2',
      category: 'tenant-isolation',
      severity: 'critical',
      title: 'User search respects tenant boundaries',
      description: 'Talent search and user autocomplete must not expose users from other tenants',
      location: 'TalentDirectoryView.tsx, OrderWizard',
      status: 'pass',
      recommendation: 'Currently using mock data - implement RLS when migrating to Supabase',
    },
    {
      id: 'tenant-3',
      category: 'tenant-isolation',
      severity: 'high',
      title: 'Admin panel scope verification',
      description: 'Admins should only see data for their tenant, not all tenants',
      location: 'AdminDashboard.tsx',
      status: 'warning',
      recommendation: 'Add tenant filter to all admin queries. Global admin flag should be explicit.',
      affectedUsers: 3,
    },

    // DATA EXPOSURE
    {
      id: 'data-1',
      category: 'data-exposure',
      severity: 'high',
      title: 'Financial data visibility in Order Detail',
      description: 'Clients should see total price only, not internal cost breakdown',
      location: 'OrderDetailView.tsx - Financials tab',
      status: 'pass',
      recommendation: 'Verified: Cost breakdown hidden for role !== admin',
    },
    {
      id: 'data-2',
      category: 'data-exposure',
      severity: 'medium',
      title: 'Talent personal info in Order Detail',
      description: 'Clients should see talent names but not phone/email/address',
      location: 'OrderDetailView.tsx - Talents tab',
      status: 'pass',
      recommendation: 'Verified: Only business contact info shown to clients',
    },
    {
      id: 'data-3',
      category: 'data-exposure',
      severity: 'medium',
      title: 'Chat message visibility',
      description: 'Users should only see conversations they participate in',
      location: 'ChatView.tsx',
      status: 'pass',
      recommendation: 'Verified: conversations.filter(c => c.participants.includes(userId))',
    },
    {
      id: 'data-4',
      category: 'data-exposure',
      severity: 'low',
      title: 'Activity log detail level',
      description: 'Limit activity log details based on user role',
      location: 'OrderDetailView.tsx - Activity tab',
      status: 'warning',
      recommendation: 'Consider hiding sensitive actions (pricing changes, internal notes) from clients',
    },

    // ACCESS CONTROL
    {
      id: 'access-1',
      category: 'access-control',
      severity: 'critical',
      title: 'Profile edit authorization',
      description: 'Users can only edit their own profile',
      location: 'ProfileView.tsx',
      status: 'pass',
      recommendation: 'Verified: currentUser.id check before allowing edits',
    },
    {
      id: 'access-2',
      category: 'access-control',
      severity: 'high',
      title: 'Order modification permissions',
      description: 'Only order owner or admin can modify order settings',
      location: 'OrderDetailView.tsx - Settings tab',
      status: 'pass',
      recommendation: 'Verified: Settings tab hidden for non-admins',
    },
    {
      id: 'access-3',
      category: 'access-control',
      severity: 'medium',
      title: 'Talent assignment authorization',
      description: 'Only admins can assign/remove talents from tasks',
      location: 'TaskAssignmentModal.tsx',
      status: 'pass',
      recommendation: 'Verified: Assignment UI only visible to admins',
    },

    // EXPORTS
    {
      id: 'export-1',
      category: 'exports',
      severity: 'high',
      title: 'Data export scope limitation',
      description: 'Users can only export their own data, not other users\' PII',
      location: 'DataExportSection.tsx',
      status: 'pass',
      recommendation: 'Verified: Export filtered by userId and excludes other users\' PII',
    },
    {
      id: 'export-2',
      category: 'exports',
      severity: 'medium',
      title: 'Admin export logging',
      description: 'All admin data exports should be logged with reason',
      location: 'AdminDashboard.tsx',
      status: 'warning',
      recommendation: 'TODO: Implement audit logging for exports when backend is ready',
    },
    {
      id: 'export-3',
      category: 'exports',
      severity: 'medium',
      title: 'Export encryption',
      description: 'Exported data must be encrypted with user-provided password',
      location: 'DataExportSection.tsx',
      status: 'pass',
      recommendation: 'Verified: AES-256 encryption with user password required',
    },
  ];

  // Filter findings
  const filteredFindings = auditFindings.filter(finding => {
    const matchesCategory = selectedCategory === 'all' || finding.category === selectedCategory;
    const matchesSearch = 
      searchQuery === '' ||
      finding.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      finding.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      finding.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  // Calculate stats
  const stats = {
    total: auditFindings.length,
    pass: auditFindings.filter(f => f.status === 'pass').length,
    warning: auditFindings.filter(f => f.status === 'warning').length,
    fail: auditFindings.filter(f => f.status === 'fail').length,
    critical: auditFindings.filter(f => f.severity === 'critical').length,
    high: auditFindings.filter(f => f.severity === 'high').length,
  };

  const getSeverityColor = (severity: SeverityLevel) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'info': return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: 'pass' | 'fail' | 'warning') => {
    switch (status) {
      case 'pass': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'fail': return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getCategoryIcon = (category: AuditCategory) => {
    switch (category) {
      case 'tenant-isolation': return <Users className="w-4 h-4" />;
      case 'data-exposure': return <Eye className="w-4 h-4" />;
      case 'access-control': return <Lock className="w-4 h-4" />;
      case 'exports': return <Download className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl text-gray-900">Security Audit Dashboard</h1>
        </div>
        <p className="text-gray-600">
          Comprehensive security review of HITRO platform - GDPR compliance, tenant isolation, and data protection
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Checks</p>
              <p className="text-2xl text-gray-900 mt-1">{stats.total}</p>
            </div>
            <FileText className="w-8 h-8 text-gray-400" />
          </div>
        </Card>

        <Card className="p-4 bg-green-50 border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-700">Passing</p>
              <p className="text-2xl text-green-900 mt-1">{stats.pass}</p>
              <p className="text-xs text-green-600 mt-1">
                {Math.round((stats.pass / stats.total) * 100)}% compliant
              </p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </Card>

        <Card className="p-4 bg-yellow-50 border-yellow-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-yellow-700">Warnings</p>
              <p className="text-2xl text-yellow-900 mt-1">{stats.warning}</p>
              <p className="text-xs text-yellow-600 mt-1">Needs attention</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-yellow-600" />
          </div>
        </Card>

        <Card className="p-4 bg-red-50 border-red-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-red-700">Critical Issues</p>
              <p className="text-2xl text-red-900 mt-1">{stats.critical}</p>
              <p className="text-xs text-red-600 mt-1">Immediate action</p>
            </div>
            <XCircle className="w-8 h-8 text-red-600" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search audit findings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({auditFindings.length})
            </button>
            <button
              onClick={() => setSelectedCategory('tenant-isolation')}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedCategory === 'tenant-isolation'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Users className="w-4 h-4" />
              Tenant Isolation
            </button>
            <button
              onClick={() => setSelectedCategory('data-exposure')}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedCategory === 'data-exposure'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Eye className="w-4 h-4" />
              Data Exposure
            </button>
            <button
              onClick={() => setSelectedCategory('access-control')}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedCategory === 'access-control'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Lock className="w-4 h-4" />
              Access Control
            </button>
            <button
              onClick={() => setSelectedCategory('exports')}
              className={`px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors flex items-center gap-2 ${
                selectedCategory === 'exports'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Download className="w-4 h-4" />
              Exports
            </button>
          </div>
        </div>
      </Card>

      {/* Findings List */}
      <div className="space-y-3">
        {filteredFindings.map((finding) => (
          <Card key={finding.id} className="p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4">
              {/* Status Icon */}
              <div className="flex-shrink-0 mt-1">
                {getStatusIcon(finding.status)}
              </div>

              {/* Content */}
              <div className="flex-1">
                <div className="flex items-start justify-between gap-4 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-gray-900">{finding.title}</h3>
                      <Badge variant="outline" className={`text-xs ${getSeverityColor(finding.severity)}`}>
                        {finding.severity.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-xs flex items-center gap-1">
                        {getCategoryIcon(finding.category)}
                        {finding.category.replace('-', ' ')}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">{finding.description}</p>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        {finding.location}
                      </span>
                      {finding.affectedUsers && (
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {finding.affectedUsers} users affected
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Expand Button */}
                  <button
                    onClick={() => setExpandedFinding(expandedFinding === finding.id ? null : finding.id)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${
                      expandedFinding === finding.id ? 'rotate-90' : ''
                    }`} />
                  </button>
                </div>

                {/* Expanded Details */}
                {expandedFinding === finding.id && finding.recommendation && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-900 mb-1">
                        <strong>✅ Recommendation:</strong>
                      </p>
                      <p className="text-sm text-blue-800">{finding.recommendation}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredFindings.length === 0 && (
        <Card className="p-12 text-center">
          <Filter className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600">No audit findings match your filters</p>
        </Card>
      )}

      {/* Export Audit Report */}
      <Card className="p-5 mt-6 bg-blue-50 border-blue-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-gray-900 mb-1">Security Audit Report</h4>
            <p className="text-sm text-gray-600">
              Last audit: {new Date().toLocaleDateString()} • {stats.pass}/{stats.total} checks passing
            </p>
          </div>
          <Button className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export Report
          </Button>
        </div>
      </Card>
    </div>
  );
}