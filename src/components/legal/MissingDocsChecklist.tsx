import { AlertTriangle, CheckCircle, XCircle, Plus, FileText } from 'lucide-react';
import { LegalChecklist, MissingDocRecommendation, MissingLicenseRecommendation } from '../../types/legal';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';

interface MissingDocsChecklistProps {
  checklist: LegalChecklist;
  missingDocs: MissingDocRecommendation[];
  missingLicenses: MissingLicenseRecommendation[];
  onAddDoc?: (docType: string) => void;
  onAddLicense?: (performerId: string) => void;
}

export function MissingDocsChecklist({
  checklist,
  missingDocs,
  missingLicenses,
  onAddDoc,
  onAddLicense
}: MissingDocsChecklistProps) {
  const criticalMissing = [...missingDocs.filter(d => d.priority === 'CRITICAL'), ...missingLicenses.filter(l => l.blocksProduction)];
  const highMissing = missingDocs.filter(d => d.priority === 'HIGH');

  const getPriorityColor = (priority: MissingDocRecommendation['priority']) => {
    switch (priority) {
      case 'CRITICAL':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'HIGH':
        return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'MEDIUM':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default:
        return 'text-blue-600 bg-blue-50 border-blue-200';
    }
  };

  const getTypeLabel = (type: string) => {
    return type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium text-gray-900">Legal Compliance</h3>
            <p className="text-sm text-gray-600 mt-1">
              Project: {checklist.projectType.replace(/_/g, ' ').toLowerCase()}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-medium text-gray-900">
              {checklist.percentComplete}%
            </p>
            <p className="text-xs text-gray-600 mt-1">Complete</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${checklist.percentComplete}%` }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-2">
            {checklist.totalCompleted} of {checklist.totalRequired} requirements met
          </p>
        </div>

        {/* Status badges */}
        <div className="flex flex-wrap gap-2">
          {checklist.allCriticalComplete ? (
            <Badge className="bg-green-100 text-green-800">
              <CheckCircle className="w-3 h-3 mr-1" />
              All Critical Items Complete
            </Badge>
          ) : (
            <Badge className="bg-red-100 text-red-800">
              <XCircle className="w-3 h-3 mr-1" />
              Critical Items Missing
            </Badge>
          )}
          {checklist.readyForProduction ? (
            <Badge className="bg-blue-100 text-blue-800">
              Ready for Production
            </Badge>
          ) : (
            <Badge className="bg-orange-100 text-orange-800">
              Not Ready for Production
            </Badge>
          )}
          {checklist.readyForDelivery ? (
            <Badge className="bg-purple-100 text-purple-800">
              Ready for Delivery
            </Badge>
          ) : (
            <Badge className="bg-gray-100 text-gray-800">
              Delivery Blocked
            </Badge>
          )}
        </div>
      </Card>

      {/* Critical Missing Items */}
      {criticalMissing.length > 0 && (
        <Card className="p-6 border-2 border-red-300 bg-red-50">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-red-900 mb-1">
                Critical Requirements Missing
              </h4>
              <p className="text-xs text-red-800">
                These items must be completed before production can start
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {missingDocs.filter(d => d.priority === 'CRITICAL').map((doc, index) => (
              <div key={index} className="p-4 bg-white border border-red-200 rounded-lg">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-red-600" />
                      <h5 className="text-sm font-medium text-red-900">
                        {getTypeLabel(doc.docType)}
                      </h5>
                      {doc.blocksProduction && (
                        <Badge className="bg-red-100 text-red-800 text-xs">
                          Blocks Production
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-red-800 mb-2">{doc.reason}</p>
                    <p className="text-xs text-red-700 font-medium">
                      → {doc.suggestedAction}
                    </p>
                  </div>
                  {onAddDoc && doc.templateAvailable && (
                    <Button
                      onClick={() => onAddDoc(doc.docType)}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  )}
                </div>
              </div>
            ))}

            {missingLicenses.filter(l => l.blocksProduction).map((license, index) => (
              <div key={index} className="p-4 bg-white border border-red-200 rounded-lg">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <AlertTriangle className="w-4 h-4 text-red-600" />
                      <h5 className="text-sm font-medium text-red-900">
                        Licensing Fee: {license.performerName}
                      </h5>
                      <Badge className="bg-red-100 text-red-800 text-xs">
                        Blocks Production
                      </Badge>
                    </div>
                    <p className="text-xs text-red-800 mb-2">{license.reason}</p>
                    {license.estimatedCost && (
                      <p className="text-xs text-red-700">
                        Estimated: {license.estimatedCost} PLN
                      </p>
                    )}
                  </div>
                  {onAddLicense && (
                    <Button
                      onClick={() => onAddLicense(license.performerId)}
                      className="bg-red-600 hover:bg-red-700 text-white text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* High Priority Missing */}
      {highMissing.length > 0 && (
        <Card className="p-6 border border-orange-300 bg-orange-50">
          <div className="flex items-start gap-3 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-orange-900 mb-1">
                High Priority Recommendations
              </h4>
              <p className="text-xs text-orange-800">
                Strongly recommended for legal protection
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {highMissing.map((doc, index) => (
              <div key={index} className="p-4 bg-white border border-orange-200 rounded-lg">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <FileText className="w-4 h-4 text-orange-600" />
                      <h5 className="text-sm font-medium text-orange-900">
                        {getTypeLabel(doc.docType)}
                      </h5>
                    </div>
                    <p className="text-xs text-orange-800 mb-2">{doc.reason}</p>
                    <p className="text-xs text-orange-700">
                      → {doc.suggestedAction}
                    </p>
                  </div>
                  {onAddDoc && doc.templateAvailable && (
                    <Button
                      onClick={() => onAddDoc(doc.docType)}
                      className="bg-orange-600 hover:bg-orange-700 text-white text-xs"
                    >
                      <Plus className="w-3 h-3 mr-1" />
                      Add
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Completed Requirements */}
      <Card className="p-6">
        <h4 className="text-sm font-medium text-gray-900 mb-4">Required Documents</h4>
        <div className="space-y-2">
          {checklist.requiredDocs.map((doc, index) => (
            <div
              key={index}
              className={`flex items-center justify-between p-3 rounded-lg ${
                doc.completed ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'
              }`}
            >
              <div className="flex items-center gap-3">
                {doc.completed ? (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-gray-400" />
                )}
                <div>
                  <p className={`text-sm font-medium ${doc.completed ? 'text-green-900' : 'text-gray-900'}`}>
                    {getTypeLabel(doc.docType)}
                  </p>
                  <p className={`text-xs ${doc.completed ? 'text-green-800' : 'text-gray-600'}`}>
                    {doc.reason}
                  </p>
                </div>
              </div>
              {doc.required && !doc.completed && (
                <Badge className="bg-red-100 text-red-800 text-xs">
                  Required
                </Badge>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* All Complete State */}
      {checklist.percentComplete === 100 && (
        <Card className="p-6 bg-green-50 border-2 border-green-300">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <div>
              <h4 className="text-sm font-medium text-green-900 mb-1">
                All Legal Requirements Met!
              </h4>
              <p className="text-xs text-green-800">
                Your project is legally compliant and ready for production and delivery.
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
