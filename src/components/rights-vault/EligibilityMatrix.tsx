import { CheckCircle, AlertTriangle, XCircle, Info } from 'lucide-react';
import { EligibilityMatrix as EligibilityMatrixType } from '../../types/rights-vault';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';

interface EligibilityMatrixProps {
  matrix: EligibilityMatrixType;
  onCellClick?: (category: string, channel: string) => void;
}

export function EligibilityMatrix({ matrix, onCellClick }: EligibilityMatrixProps) {
  const categories = [
    { key: 'likeness', label: 'Likeness & Voice' },
    { key: 'assets', label: 'Assets' },
    { key: 'locations', label: 'Locations' },
    { key: 'music', label: 'Music' },
    { key: 'ai', label: 'AI Usage' },
    { key: 'releases', label: 'Releases' }
  ];

  const channels = [
    { key: 'organicWeb', label: 'Organic Web' },
    { key: 'organicSocial', label: 'Organic Social' },
    { key: 'paidAds', label: 'Paid Ads' },
    { key: 'sponsorship', label: 'Sponsorship' },
    { key: 'broadcast', label: 'Broadcast' }
  ];

  const getStatusIcon = (status: 'OK' | 'AT_RISK' | 'BLOCKED') => {
    switch (status) {
      case 'OK':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'AT_RISK':
        return <AlertTriangle className="w-5 h-5 text-orange-600" />;
      case 'BLOCKED':
        return <XCircle className="w-5 h-5 text-red-600" />;
    }
  };

  const getStatusBg = (status: 'OK' | 'AT_RISK' | 'BLOCKED') => {
    switch (status) {
      case 'OK':
        return 'bg-green-50 hover:bg-green-100';
      case 'AT_RISK':
        return 'bg-orange-50 hover:bg-orange-100';
      case 'BLOCKED':
        return 'bg-red-50 hover:bg-red-100';
    }
  };

  const getStatusBorder = (status: 'OK' | 'AT_RISK' | 'BLOCKED') => {
    switch (status) {
      case 'OK':
        return 'border-green-200';
      case 'AT_RISK':
        return 'border-orange-200';
      case 'BLOCKED':
        return 'border-red-200';
    }
  };

  // Count statuses
  const okCount = Object.values(matrix.matrix).reduce((count, category) => 
    count + Object.values(category).filter(s => s === 'OK').length, 0
  );
  const atRiskCount = Object.values(matrix.matrix).reduce((count, category) => 
    count + Object.values(category).filter(s => s === 'AT_RISK').length, 0
  );
  const blockedCount = Object.values(matrix.matrix).reduce((count, category) => 
    count + Object.values(category).filter(s => s === 'BLOCKED').length, 0
  );
  const total = okCount + atRiskCount + blockedCount;

  return (
    <Card className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Publishing Eligibility Matrix
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Comprehensive view of legal compliance across all publishing channels
        </p>

        {/* Summary badges */}
        <div className="flex flex-wrap gap-2">
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            {okCount} OK
          </Badge>
          {atRiskCount > 0 && (
            <Badge className="bg-orange-100 text-orange-800">
              <AlertTriangle className="w-3 h-3 mr-1" />
              {atRiskCount} At Risk
            </Badge>
          )}
          {blockedCount > 0 && (
            <Badge className="bg-red-100 text-red-800">
              <XCircle className="w-3 h-3 mr-1" />
              {blockedCount} Blocked
            </Badge>
          )}
          <Badge className="bg-gray-100 text-gray-800">
            {Math.round((okCount / total) * 100)}% Ready
          </Badge>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left p-3 bg-gray-50 border border-gray-200 text-sm font-medium text-gray-700">
                Category
              </th>
              {channels.map((channel) => (
                <th
                  key={channel.key}
                  className="p-3 bg-gray-50 border border-gray-200 text-xs font-medium text-gray-700 text-center"
                >
                  {channel.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.key}>
                <td className="p-3 border border-gray-200 text-sm font-medium text-gray-900 bg-gray-50">
                  {category.label}
                </td>
                {channels.map((channel) => {
                  const status = matrix.matrix[category.key as keyof typeof matrix.matrix][channel.key as keyof typeof matrix.matrix.likeness];
                  
                  return (
                    <td
                      key={channel.key}
                      className={`p-3 border ${getStatusBorder(status)} ${getStatusBg(status)} transition-colors ${
                        onCellClick ? 'cursor-pointer' : ''
                      }`}
                      onClick={() => onCellClick?.(category.key, channel.key)}
                    >
                      <div className="flex items-center justify-center">
                        {getStatusIcon(status)}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Legend */}
      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start gap-2 mb-3">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <p className="text-xs font-medium text-blue-900">How to read this matrix:</p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
            <span className="text-gray-700">
              <strong>OK:</strong> All requirements met
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0" />
            <span className="text-gray-700">
              <strong>At Risk:</strong> Missing documentation
            </span>
          </div>
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
            <span className="text-gray-700">
              <strong>Blocked:</strong> Critical requirements missing
            </span>
          </div>
        </div>
      </div>

      {/* Last updated */}
      <p className="text-xs text-gray-500 mt-4">
        Last updated: {new Date(matrix.lastUpdated).toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })}
      </p>
    </Card>
  );
}
