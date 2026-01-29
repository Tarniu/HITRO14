import { Music, FileVideo, Image, Type, Palette, AlertTriangle, CheckCircle, Upload, Bot } from 'lucide-react';
import { AssetRegistryItem } from '../../types/rights-vault';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface AssetRowProps {
  asset: AssetRegistryItem;
  viewMode: 'client' | 'admin';
  onUploadEvidence?: () => void;
  onViewDetails?: () => void;
}

export function AssetRow({
  asset,
  viewMode,
  onUploadEvidence,
  onViewDetails
}: AssetRowProps) {
  const getTypeIcon = (type: AssetRegistryItem['type']) => {
    switch (type) {
      case 'MUSIC':
      case 'AI_GENERATED_MUSIC':
        return Music;
      case 'STOCK_VIDEO':
        return FileVideo;
      case 'STOCK_PHOTO':
      case 'AI_GENERATED_IMAGE':
        return Image;
      case 'FONT':
        return Type;
      case 'GRAPHIC':
      case 'LOGO':
      case 'TEMPLATE':
        return Palette;
      default:
        return FileVideo;
    }
  };

  const getStatusBadge = (status: AssetRegistryItem['status']) => {
    switch (status) {
      case 'OK':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />OK</Badge>;
      case 'AT_RISK':
        return <Badge className="bg-orange-100 text-orange-800"><AlertTriangle className="w-3 h-3 mr-1" />At Risk</Badge>;
      case 'BLOCKED':
        return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="w-3 h-3 mr-1" />Blocked</Badge>;
    }
  };

  const getSourceLabel = (source: AssetRegistryItem['source']) => {
    return source.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const getTypeLabel = (type: AssetRegistryItem['type']) => {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const Icon = getTypeIcon(asset.type);
  const hasRisks = asset.riskFlags.length > 0;
  const needsEvidence = !asset.evidenceUploaded && asset.source === 'LICENSED_VENDOR';

  return (
    <div className={`p-4 rounded-lg border transition-colors ${
      asset.status === 'BLOCKED' ? 'bg-red-50 border-red-200' :
      asset.status === 'AT_RISK' ? 'bg-orange-50 border-orange-200' :
      'bg-white border-gray-200 hover:border-gray-300'
    }`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
          asset.aiGenerated ? 'bg-purple-100' :
          asset.status === 'BLOCKED' ? 'bg-red-100' :
          asset.status === 'AT_RISK' ? 'bg-orange-100' :
          'bg-blue-100'
        }`}>
          {asset.aiGenerated ? (
            <Bot className={`w-5 h-5 text-purple-600`} />
          ) : (
            <Icon className={`w-5 h-5 ${
              asset.status === 'BLOCKED' ? 'text-red-600' :
              asset.status === 'AT_RISK' ? 'text-orange-600' :
              'text-blue-600'
            }`} />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title row */}
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="flex-1">
              <h4 className="text-sm font-medium text-gray-900 mb-1">
                {asset.name}
              </h4>
              {asset.description && (
                <p className="text-xs text-gray-600 line-clamp-1">
                  {asset.description}
                </p>
              )}
            </div>
            
            <div className="flex items-center gap-2 flex-shrink-0">
              {getStatusBadge(asset.status)}
              {asset.aiGenerated && (
                <Badge className="bg-purple-100 text-purple-800 text-xs">AI</Badge>
              )}
            </div>
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge className="bg-gray-100 text-gray-800 text-xs">
              {getTypeLabel(asset.type)}
            </Badge>
            <Badge className="bg-gray-100 text-gray-800 text-xs">
              {getSourceLabel(asset.source)}
            </Badge>
            {asset.vendor && (
              <Badge className="bg-blue-100 text-blue-800 text-xs">
                {asset.vendor}
              </Badge>
            )}
            {asset.attributionRequired && (
              <Badge className="bg-yellow-100 text-yellow-800 text-xs">
                Attribution Required
              </Badge>
            )}
          </div>

          {/* Usage scope (admin only) */}
          {viewMode === 'admin' && (
            <div className="mb-3">
              <div className="flex flex-wrap gap-1">
                {asset.usageRights.usageType.organic && (
                  <Badge className="bg-blue-100 text-blue-800 text-xs">Organic</Badge>
                )}
                {asset.usageRights.usageType.paidAds && (
                  <Badge className="bg-green-100 text-green-800 text-xs">Paid Ads</Badge>
                )}
                {asset.usageRights.usageType.sponsorship && (
                  <Badge className="bg-purple-100 text-purple-800 text-xs">Sponsorship</Badge>
                )}
                {asset.usageRights.usageType.broadcast && (
                  <Badge className="bg-orange-100 text-orange-800 text-xs">Broadcast</Badge>
                )}
              </div>
            </div>
          )}

          {/* Risk flags */}
          {hasRisks && (
            <div className={`mb-3 p-3 rounded-lg border ${
              asset.status === 'BLOCKED' ? 'bg-red-100 border-red-200' : 'bg-orange-100 border-orange-200'
            }`}>
              <p className={`text-xs font-medium mb-2 ${
                asset.status === 'BLOCKED' ? 'text-red-900' : 'text-orange-900'
              }`}>
                Issues:
              </p>
              <ul className={`text-xs space-y-1 ${
                asset.status === 'BLOCKED' ? 'text-red-800' : 'text-orange-800'
              }`}>
                {asset.riskFlags.map((flag, index) => (
                  <li key={index}>
                    • {flag.replace(/_/g, ' ').toLowerCase()}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Evidence missing */}
          {needsEvidence && viewMode === 'admin' && (
            <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-700 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-xs font-medium text-yellow-900">
                    Proof of License Required
                  </p>
                  <p className="text-xs text-yellow-800 mt-1">
                    Upload invoice or license document
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI info */}
          {asset.aiGenerated && asset.aiModel && (
            <div className="mb-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <p className="text-xs text-purple-900">
                <strong>AI Model:</strong> {asset.aiModel}
              </p>
              {asset.aiPrompt && (
                <p className="text-xs text-purple-800 mt-1">
                  {asset.aiPrompt}
                </p>
              )}
            </div>
          )}

          {/* Actions */}
          {viewMode === 'admin' && (
            <div className="flex gap-2">
              {needsEvidence && onUploadEvidence && (
                <Button
                  onClick={onUploadEvidence}
                  className="bg-yellow-600 hover:bg-yellow-700 text-white text-xs px-3 py-1"
                >
                  <Upload className="w-3 h-3 mr-1" />
                  Upload Evidence
                </Button>
              )}
              
              {onViewDetails && (
                <Button
                  onClick={onViewDetails}
                  variant="outline"
                  className="text-xs px-3 py-1"
                >
                  View Details
                </Button>
              )}
            </div>
          )}

          {/* License expiry (if applicable) */}
          {asset.licenseExpiresAt && viewMode === 'admin' && (
            <p className="text-xs text-gray-500 mt-2">
              License expires: {new Date(asset.licenseExpiresAt).toLocaleDateString()}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
