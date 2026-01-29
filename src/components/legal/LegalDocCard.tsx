import { FileText, Download, Eye, Lock, CheckCircle, Clock, AlertTriangle, Users } from 'lucide-react';
import { LegalDoc } from '../../types/legal';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface LegalDocCardProps {
  doc: LegalDoc;
  viewMode: 'client' | 'admin';
  onDownload?: () => void;
  onView?: () => void;
  onSign?: () => void;
  onToggleVisibility?: () => void;
}

export function LegalDocCard({
  doc,
  viewMode,
  onDownload,
  onView,
  onSign,
  onToggleVisibility
}: LegalDocCardProps) {
  const getStatusBadge = (status: LegalDoc['status']) => {
    switch (status) {
      case 'SIGNED':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Signed</Badge>;
      case 'SIGNATURE_REQUESTED':
        return <Badge className="bg-orange-100 text-orange-800"><Clock className="w-3 h-3 mr-1" />Awaiting Signature</Badge>;
      case 'PUBLISHED':
        return <Badge className="bg-blue-100 text-blue-800">Published</Badge>;
      case 'EXPIRED':
        return <Badge className="bg-red-100 text-red-800"><AlertTriangle className="w-3 h-3 mr-1" />Expired</Badge>;
      case 'REPLACED':
        return <Badge className="bg-gray-100 text-gray-800">Replaced</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Draft</Badge>;
    }
  };

  const getVisibilityIcon = (visibility: LegalDoc['visibility']) => {
    switch (visibility) {
      case 'CLIENT_VISIBLE':
        return <Eye className="w-4 h-4 text-blue-600" />;
      case 'TALENT_VISIBLE':
        return <Users className="w-4 h-4 text-purple-600" />;
      case 'PUBLIC':
        return <Users className="w-4 h-4 text-green-600" />;
      default:
        return <Lock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTypeLabel = (type: LegalDoc['type']) => {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  const needsSignature = doc.signatureRequired && doc.status === 'SIGNATURE_REQUESTED';

  return (
    <Card className={`p-5 ${needsSignature ? 'border-2 border-orange-300 bg-orange-50' : ''}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5 text-blue-600" />
          </div>
          
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-medium text-gray-900 mb-1">
              {doc.title}
            </h4>
            {doc.description && (
              <p className="text-xs text-gray-600 line-clamp-2">
                {doc.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          {getStatusBadge(doc.status)}
          {viewMode === 'admin' && (
            <div title={`Visibility: ${doc.visibility}`}>
              {getVisibilityIcon(doc.visibility)}
            </div>
          )}
        </div>
      </div>

      {/* Metadata */}
      <div className="mb-4 space-y-1">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="font-medium">Type:</span>
          <span>{getTypeLabel(doc.type)}</span>
        </div>
        
        {doc.version && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="font-medium">Version:</span>
            <span>{doc.version}</span>
            {doc.isFinalVersion && (
              <Badge className="bg-green-100 text-green-800 text-xs">Final</Badge>
            )}
          </div>
        )}

        {viewMode === 'admin' && doc.ownerName && (
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <span className="font-medium">Owner:</span>
            <span>{doc.ownerName}</span>
          </div>
        )}
      </div>

      {/* Signatures */}
      {doc.signatureRequired && doc.signedBy.length > 0 && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-xs font-medium text-green-900 mb-2">Signatures:</p>
          <div className="space-y-1">
            {doc.signedBy.map((sig, index) => (
              <div key={index} className="flex items-center gap-2 text-xs">
                <CheckCircle className="w-3 h-3 text-green-600" />
                <span className="text-green-800">
                  {sig.userName} ({sig.role})
                </span>
                <span className="text-green-700">
                  {new Date(sig.signedAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Required for */}
      {doc.requiredFor.length > 0 && viewMode === 'admin' && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-xs font-medium text-blue-900 mb-2">Required for:</p>
          <div className="flex flex-wrap gap-1">
            {doc.requiredFor.map((req, index) => (
              <Badge key={index} className="bg-blue-100 text-blue-800 text-xs">
                {req.name}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {/* Attachments */}
      {doc.attachments.length > 0 && (
        <div className="mb-4">
          <p className="text-xs text-gray-600 mb-2">
            {doc.attachments.length} attachment{doc.attachments.length > 1 ? 's' : ''}
          </p>
        </div>
      )}

      {/* Signature request alert */}
      {needsSignature && viewMode === 'client' && (
        <div className="mb-4 p-3 bg-orange-100 border border-orange-300 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-700 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium text-orange-900">Signature Required</p>
              <p className="text-xs text-orange-800 mt-1">
                Please review and sign this document to proceed
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {onView && (
          <Button
            onClick={onView}
            variant="outline"
            className="flex-1 text-sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            {viewMode === 'client' ? 'Review' : 'View'}
          </Button>
        )}

        {onDownload && doc.attachments.length > 0 && (
          <Button
            onClick={onDownload}
            variant="outline"
            className="flex-1 text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Download
          </Button>
        )}

        {needsSignature && onSign && viewMode === 'client' && (
          <Button
            onClick={onSign}
            className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-sm"
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Sign Document
          </Button>
        )}

        {viewMode === 'admin' && onToggleVisibility && (
          <Button
            onClick={onToggleVisibility}
            variant="outline"
            className="text-sm"
          >
            {doc.visibility === 'PRIVATE' ? 'Publish' : 'Unpublish'}
          </Button>
        )}
      </div>

      {/* Footer metadata */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
        <span>
          {doc.publishedAt 
            ? `Published ${new Date(doc.publishedAt).toLocaleDateString()}`
            : `Created ${new Date(doc.createdAt).toLocaleDateString()}`
          }
        </span>
        {doc.expiresAt && (
          <span className="text-orange-600">
            Expires {new Date(doc.expiresAt).toLocaleDateString()}
          </span>
        )}
      </div>
    </Card>
  );
}
