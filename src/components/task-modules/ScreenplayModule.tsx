import React, { useState } from 'react';
import { Order, OrderTask, ScreenplayVersion } from '../../App';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { FileText, Plus, CheckCircle, Eye, Download, MessageSquare } from 'lucide-react';
import { formatTimestampToLocal, formatTimestampToDateTime } from '../../utils/dateUtils';
import { useOrders } from '../../contexts/OrderContext';
import { useOrderCommunication } from '../../contexts/OrderCommunicationContext';
import { toast } from 'sonner';

type ScreenplayModuleProps = {
  task: OrderTask;
  order: Order;
  viewMode: 'client' | 'admin' | 'talent';
};

export function ScreenplayModule({ task, order, viewMode }: ScreenplayModuleProps) {
  const { updateOrder } = useOrders();
  const { addActivity, addMessage } = useOrderCommunication();
  
  // Get screenplay versions from order (we'll store them in order's custom field)
  const screenplayVersions: ScreenplayVersion[] = (order as any).screenplayVersions?.filter(
    (v: ScreenplayVersion) => v.taskId === task.id
  ) || [];

  const [isCreatingVersion, setIsCreatingVersion] = useState(false);
  const [newVersion, setNewVersion] = useState({
    title: '',
    content: '',
    fileUrl: ''
  });
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(
    screenplayVersions.length > 0 ? screenplayVersions[screenplayVersions.length - 1].id : null
  );

  const selectedVersion = screenplayVersions.find(v => v.id === selectedVersionId);
  const latestVersion = screenplayVersions[screenplayVersions.length - 1];
  const finalVersion = screenplayVersions.find(v => v.isFinal);
  const approvedVersion = screenplayVersions.find(v => v.isClientApproved);

  const canEdit = viewMode === 'admin' || viewMode === 'talent';
  const canApprove = viewMode === 'client';
  const canMarkFinal = viewMode === 'admin';

  const handleCreateVersion = () => {
    if (!newVersion.content && !newVersion.fileUrl) {
      toast.error('Please provide screenplay content or upload a file');
      return;
    }

    const version: ScreenplayVersion = {
      id: `screenplay-v${Date.now()}`,
      orderId: order.id,
      taskId: task.id,
      versionNumber: screenplayVersions.length + 1,
      title: newVersion.title || `Version ${screenplayVersions.length + 1}`,
      content: newVersion.content,
      fileUrl: newVersion.fileUrl,
      createdBy: viewMode === 'admin' ? 'ADMIN' : 'TALENT',
      createdByName: viewMode === 'admin' ? 'Admin' : task.assignments[0]?.talentName || 'Team',
      createdAt: new Date().toISOString(),
      isFinal: false,
      isClientApproved: false,
    };

    const updatedVersions = [...screenplayVersions, version];
    updateOrder(order.id, {
      screenplayVersions: [
        ...((order as any).screenplayVersions || []).filter((v: ScreenplayVersion) => v.taskId !== task.id),
        ...updatedVersions
      ]
    });

    // Add activity
    addActivity(
      order.id,
      'SCREENPLAY_VERSION_ADDED',
      {
        taskId: task.id,
        versionNumber: version.versionNumber,
        title: version.title
      },
      { userName: version.createdByName, userType: viewMode.toUpperCase() as any },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    // Add chat message
    addMessage(
      order.id,
      `New screenplay version \"${version.title}\" has been uploaded by ${version.createdByName}.`,
      'SYSTEM',
      'system',
      'System',
      'SYSTEM_INFO'
    );

    toast.success('Screenplay version created!');
    setIsCreatingVersion(false);
    setNewVersion({ title: '', content: '', fileUrl: '' });
    setSelectedVersionId(version.id);
  };

  const handleMarkAsFinal = (versionId: string) => {
    const updatedVersions = screenplayVersions.map(v => ({
      ...v,
      isFinal: v.id === versionId
    }));

    updateOrder(order.id, {
      screenplayVersions: [
        ...((order as any).screenplayVersions || []).filter((v: ScreenplayVersion) => v.taskId !== task.id),
        ...updatedVersions
      ]
    });

    const version = screenplayVersions.find(v => v.id === versionId);
    addActivity(
      order.id,
      'SCREENPLAY_MARKED_FINAL',
      { taskId: task.id, versionNumber: version?.versionNumber },
      { userName: 'Admin', userType: 'ADMIN' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    toast.success('Screenplay marked as final version');
  };

  const handleClientApproval = (versionId: string, approve: boolean, feedback?: string) => {
    const updatedVersions = screenplayVersions.map(v =>
      v.id === versionId
        ? { ...v, isClientApproved: approve, clientFeedback: feedback }
        : v
    );

    updateOrder(order.id, {
      screenplayVersions: [
        ...((order as any).screenplayVersions || []).filter((v: ScreenplayVersion) => v.taskId !== task.id),
        ...updatedVersions
      ],
      tasks: order.tasks?.map(t =>
        t.id === task.id && approve
          ? { ...t, status: 'DONE' as const }
          : t
      )
    });

    const version = screenplayVersions.find(v => v.id === versionId);
    addActivity(
      order.id,
      approve ? 'SCREENPLAY_APPROVED' : 'SCREENPLAY_REJECTED',
      { taskId: task.id, versionNumber: version?.versionNumber, feedback },
      { userName: 'Client', userType: 'CLIENT' },
      ['CLIENT', 'ADMIN', 'TALENT']
    );

    addMessage(
      order.id,
      approve
        ? `Client approved screenplay \"${version?.title}\". Task completed! 🎉`
        : `Client requested revisions on screenplay \"${version?.title}\".`,
      'SYSTEM',
      'system',
      'System',
      approve ? 'SYSTEM_SUCCESS' : 'SYSTEM_WARNING'
    );

    toast.success(approve ? 'Screenplay approved!' : 'Feedback submitted');
  };

  return (
    <div className="space-y-6">
      {/* Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Versions</p>
              <p className="text-2xl font-bold">{screenplayVersions.length}</p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            {finalVersion ? (
              <CheckCircle className="w-8 h-8 text-green-600" />
            ) : (
              <Clock className="w-8 h-8 text-orange-600" />
            )}
            <div>
              <p className="text-sm text-gray-600">Final Version</p>
              <p className="text-lg font-semibold">
                {finalVersion ? `V${finalVersion.versionNumber}` : 'Not set'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-3">
            {approvedVersion ? (
              <CheckCircle className="w-8 h-8 text-green-600" />
            ) : (
              <AlertCircle className="w-8 h-8 text-gray-400" />
            )}
            <div>
              <p className="text-sm text-gray-600">Client Approval</p>
              <p className="text-lg font-semibold">
                {approvedVersion ? 'Approved' : 'Pending'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content - Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Version List - Left Sidebar */}
        <div className="lg:col-span-1 space-y-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold">Versions</h3>
            {canEdit && (
              <Button
                size="sm"
                onClick={() => setIsCreatingVersion(!isCreatingVersion)}
                className="bg-red-600 hover:bg-red-700"
              >
                <Plus className="w-4 h-4 mr-1" />
                New
              </Button>
            )}
          </div>

          {screenplayVersions.length === 0 && !isCreatingVersion && (
            <Card className="p-6 text-center border-2 border-dashed">
              <FileText className="w-12 h-12 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">No versions yet</p>
              {canEdit && (
                <p className="text-xs text-gray-500 mt-1">Click "New" to create first version</p>
              )}
            </Card>
          )}

          {screenplayVersions.map(version => (
            <Card
              key={version.id}
              className={`p-4 cursor-pointer transition-all ${
                selectedVersionId === version.id
                  ? 'border-red-600 border-2 bg-red-50'
                  : 'hover:border-gray-400'
              }`}
              onClick={() => setSelectedVersionId(version.id)}
            >
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="font-semibold">V{version.versionNumber}</p>
                  <p className="text-sm text-gray-600">{version.title}</p>
                </div>
                <div className="flex flex-col gap-1">
                  {version.isFinal && (
                    <Badge className="bg-purple-600 text-xs">Final</Badge>
                  )}
                  {version.isClientApproved && (
                    <Badge className="bg-green-600 text-xs">Approved</Badge>
                  )}
                </div>
              </div>
              <p className="text-xs text-gray-500">
                {version.createdByName} • {formatTimestampToLocal(version.createdAt)}
              </p>
            </Card>
          ))}
        </div>

        {/* Version Content - Right Area */}
        <div className="lg:col-span-2">
          {isCreatingVersion ? (
            <Card className="p-6">
              <h3 className="font-semibold mb-4">Create New Version</h3>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="version-title">Title (optional)</Label>
                  <Input
                    id="version-title"
                    value={newVersion.title}
                    onChange={e => setNewVersion({ ...newVersion, title: e.target.value })}
                    placeholder="e.g., Draft with client feedback"
                  />
                </div>

                <div>
                  <Label htmlFor="version-content">Screenplay Content</Label>
                  <Textarea
                    id="version-content"
                    value={newVersion.content}
                    onChange={e => setNewVersion({ ...newVersion, content: e.target.value })}
                    placeholder="Paste screenplay text here..."
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="version-file">Or Upload File</Label>
                  <Input
                    id="version-file"
                    value={newVersion.fileUrl}
                    onChange={e => setNewVersion({ ...newVersion, fileUrl: e.target.value })}
                    placeholder="https://... (PDF/Doc link)"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Upload to Google Drive / Dropbox and paste link
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleCreateVersion} className="bg-red-600 hover:bg-red-700">
                    <Check className="w-4 h-4 mr-2" />
                    Create Version
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsCreatingVersion(false);
                      setNewVersion({ title: '', content: '', fileUrl: '' });
                    }}
                  >
                    <X className="w-4 h-4 mr-2" />
                    Cancel
                  </Button>
                </div>
              </div>
            </Card>
          ) : selectedVersion ? (
            <Card className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-bold">
                    Version {selectedVersion.versionNumber}: {selectedVersion.title}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    By {selectedVersion.createdByName} on{' '}
                    {formatTimestampToDateTime(selectedVersion.createdAt)}
                  </p>
                </div>
                {selectedVersion.fileUrl && (
                  <Button size="sm" variant="outline" asChild>
                    <a href={selectedVersion.fileUrl} target="_blank" rel="noopener noreferrer">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </a>
                  </Button>
                )}
              </div>

              {/* Actions */}
              {canMarkFinal && !selectedVersion.isFinal && (
                <div className="mb-4">
                  <Button
                    size="sm"
                    onClick={() => handleMarkAsFinal(selectedVersion.id)}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    Mark as Final Version
                  </Button>
                </div>
              )}

              {/* Client Approval */}
              {canApprove && selectedVersion.isFinal && !selectedVersion.isClientApproved && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="font-semibold mb-3">Review & Approve</p>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleClientApproval(selectedVersion.id, true)}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Check className="w-4 h-4 mr-2" />
                      Approve Screenplay
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const feedback = prompt('What changes would you like to see?');
                        if (feedback) handleClientApproval(selectedVersion.id, false, feedback);
                      }}
                    >
                      Request Changes
                    </Button>
                  </div>
                </div>
              )}

              {selectedVersion.isClientApproved && (
                <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <p className="font-semibold text-green-900">Approved by Client</p>
                  </div>
                </div>
              )}

              {selectedVersion.clientFeedback && (
                <div className="mb-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
                  <p className="font-semibold text-orange-900 mb-1">Client Feedback:</p>
                  <p className="text-sm text-orange-800">{selectedVersion.clientFeedback}</p>
                </div>
              )}

              {/* Content */}
              <div className="mt-4">
                <Label>Screenplay Content</Label>
                <div className="mt-2 p-4 bg-gray-50 rounded-lg border max-h-96 overflow-y-auto">
                  <pre className="font-mono text-sm whitespace-pre-wrap">
                    {selectedVersion.content || 'No text content (file uploaded)'}
                  </pre>
                </div>
              </div>
            </Card>
          ) : (
            <Card className="p-12 text-center border-2 border-dashed">
              <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600">Select a version to view details</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}