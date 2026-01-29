import { useState } from 'react';
import { ContractsLegalTab } from './ContractsLegalTab';
import { AddLegalDocumentModal } from '../modals/AddLegalDocumentModal';
import { ShareDocumentConfirmationModal } from '../modals/ShareDocumentConfirmationModal';
import { Order, LegalDocument, ViewMode } from '../../types/core';
import { toast } from 'sonner';
import { useI18n } from '../../contexts/I18nContext';
import { useOrders } from '../../contexts/OrderContext';

interface ContractsLegalTabWrapperProps {
  order: Order;
  viewMode: ViewMode;
  currentUserId: string;
  onUpdate?: (order: Order) => void;
}

export function ContractsLegalTabWrapper({
  order,
  viewMode,
  currentUserId,
  onUpdate,
}: ContractsLegalTabWrapperProps) {
  const { t, language } = useI18n();
  const { updateOrder } = useOrders();
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [documentToShare, setDocumentToShare] = useState<LegalDocument | null>(null);

  // Get documents from order (with fallback to empty array)
  const documents = order.legalDocuments || [];

  // Determine project data for suggestions
  const projectData = {
    usesActors: order.tasks?.some(t => t.type === 'acting' || t.type === 'casting'),
    usesModels: order.packageName?.toLowerCase().includes('commercial'),
    usesVoiceover: order.tasks?.some(t => t.type === 'voiceover'),
    usesExternalLocation: order.locations?.some(l => l.type !== 'studio'),
    usesMusic: order.tasks?.some(t => t.type === 'music_production'),
    isB2B: order.clientId !== 'individual', // Simple heuristic
  };

  const handleAddDocument = (documentData: any) => {
    // Create new document
    const newDocument: LegalDocument = {
      id: `doc_${Date.now()}`,
      orderId: order.id,
      type: documentData.type,
      title: documentData.title,
      description: documentData.description,
      status: documentData.status,
      visibleToClient: documentData.visibleToClient,
      visibilitySetBy: documentData.visibleToClient ? currentUserId : undefined,
      visibilitySetAt: documentData.visibleToClient ? new Date().toISOString() : undefined,
      requiredForThisProject: documentData.requiredForThisProject,
      clientActionRequired: documentData.clientActionRequired,
      clientViewed: false,
      clientSigned: false,
      uploadedBy: currentUserId,
      uploadedByName: 'Current User', // TODO: Get from user context
      uploadedAt: new Date().toISOString(),
      internalNotes: documentData.internalNotes,
      updatedAt: new Date().toISOString(),
      // File handling would be done via file upload service
      fileName: documentData.file?.name,
      fileSize: documentData.file?.size,
    };

    // Update order with new document
    const updatedOrder: Order = {
      ...order,
      legalDocuments: [...documents, newDocument],
      updatedAt: new Date().toISOString(),
    };

    updateOrder(updatedOrder);
    if (onUpdate) onUpdate(updatedOrder);

    // Add activity log entry
    if (!updatedOrder.activityLog) updatedOrder.activityLog = [];
    updatedOrder.activityLog.push({
      id: `log_${Date.now()}`,
      projectId: order.id,
      userId: currentUserId,
      userName: 'Current User',
      userType: viewMode === 'admin' ? 'admin' : viewMode === 'production_manager' ? 'admin' : 'client',
      action: 'document_added',
      description: `Added legal document: ${newDocument.title}`,
      timestamp: new Date().toISOString(),
    });

    toast.success(
      language === 'pl' ? 'Dokument dodany' : 'Document added',
      {
        description: documentData.visibleToClient 
          ? (language === 'pl' ? 'Dokument jest widoczny dla klienta' : 'Document is visible to client')
          : (language === 'pl' ? 'Dokument jest tylko wewnętrzny' : 'Document is internal only')
      }
    );

    setShowAddDocumentModal(false);
  };

  const handleToggleVisibility = (documentId: string, newValue: boolean) => {
    const document = documents.find(d => d.id === documentId);
    if (!document) return;

    // If turning visibility ON, show confirmation modal
    if (newValue && !document.visibleToClient) {
      setDocumentToShare(document);
      return;
    }

    // If turning visibility OFF, just do it (no confirmation needed)
    if (!newValue && document.visibleToClient) {
      updateDocumentVisibility(documentId, false);
    }
  };

  const handleConfirmShare = () => {
    if (!documentToShare) return;
    updateDocumentVisibility(documentToShare.id, true);
    setDocumentToShare(null);
  };

  const updateDocumentVisibility = (documentId: string, visible: boolean) => {
    const updatedDocuments = documents.map(doc => {
      if (doc.id === documentId) {
        return {
          ...doc,
          visibleToClient: visible,
          visibilitySetBy: visible ? currentUserId : undefined,
          visibilitySetAt: visible ? new Date().toISOString() : undefined,
          updatedAt: new Date().toISOString(),
        };
      }
      return doc;
    });

    const updatedOrder: Order = {
      ...order,
      legalDocuments: updatedDocuments,
      updatedAt: new Date().toISOString(),
    };

    updateOrder(updatedOrder);
    if (onUpdate) onUpdate(updatedOrder);

    // Add activity log entry
    const document = updatedDocuments.find(d => d.id === documentId);
    if (document) {
      if (!updatedOrder.activityLog) updatedOrder.activityLog = [];
      updatedOrder.activityLog.push({
        id: `log_${Date.now()}`,
        projectId: order.id,
        userId: currentUserId,
        userName: 'Current User',
        userType: viewMode === 'admin' ? 'admin' : 'admin', // PM also acts as admin here
        action: visible ? 'document_shared' : 'document_hidden',
        description: visible 
          ? `Shared document with client: ${document.title}`
          : `Hid document from client: ${document.title}`,
        timestamp: new Date().toISOString(),
      });
    }

    toast.success(
      visible
        ? (language === 'pl' ? 'Dokument udostępniony' : 'Document shared')
        : (language === 'pl' ? 'Dokument ukryty' : 'Document hidden'),
      {
        description: visible
          ? (language === 'pl' ? 'Klient może teraz zobaczyć ten dokument' : 'Client can now see this document')
          : (language === 'pl' ? 'Dokument jest tylko wewnętrzny' : 'Document is internal only')
      }
    );
  };

  const handleViewDocument = (document: LegalDocument) => {
    // Mark as viewed by client if client is viewing
    if (viewMode === 'client' && !document.clientViewed) {
      const updatedDocuments = documents.map(doc => {
        if (doc.id === document.id) {
          return {
            ...doc,
            clientViewed: true,
            clientViewedAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
        }
        return doc;
      });

      const updatedOrder: Order = {
        ...order,
        legalDocuments: updatedDocuments,
        updatedAt: new Date().toISOString(),
      };

      updateOrder(updatedOrder);
      if (onUpdate) onUpdate(updatedOrder);
    }

    // Open document (in real app, would open in new tab or viewer)
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank');
    } else {
      toast.info(
        language === 'pl' ? 'Podgląd dokumentu' : 'Document preview',
        {
          description: language === 'pl' 
            ? 'Funkcja podglądu zostanie wkrótce dodana'
            : 'Preview feature coming soon'
        }
      );
    }
  };

  const handleDownloadDocument = (document: LegalDocument) => {
    // In real app, would trigger download
    toast.info(
      language === 'pl' ? 'Pobieranie dokumentu' : 'Downloading document',
      {
        description: document.fileName || document.title
      }
    );
  };

  const handleSignDocument = (documentId: string) => {
    const updatedDocuments = documents.map(doc => {
      if (doc.id === documentId) {
        return {
          ...doc,
          clientSigned: true,
          clientSignedAt: new Date().toISOString(),
          clientSignatureMethod: 'ACCEPTANCE' as const,
          status: 'SIGNED' as const,
          updatedAt: new Date().toISOString(),
        };
      }
      return doc;
    });

    const updatedOrder: Order = {
      ...order,
      legalDocuments: updatedDocuments,
      updatedAt: new Date().toISOString(),
    };

    updateOrder(updatedOrder);
    if (onUpdate) onUpdate(updatedOrder);

    // Add activity log entry
    const document = updatedDocuments.find(d => d.id === documentId);
    if (document) {
      if (!updatedOrder.activityLog) updatedOrder.activityLog = [];
      updatedOrder.activityLog.push({
        id: `log_${Date.now()}`,
        projectId: order.id,
        userId: currentUserId,
        userName: 'Current User',
        userType: 'client',
        action: 'document_signed',
        description: `Client signed document: ${document.title}`,
        timestamp: new Date().toISOString(),
      });
    }

    toast.success(
      language === 'pl' ? 'Dokument podpisany' : 'Document signed',
      {
        description: language === 'pl' 
          ? 'Dziękujemy za podpisanie dokumentu'
          : 'Thank you for signing the document'
      }
    );
  };

  return (
    <>
      <ContractsLegalTab
        orderId={order.id}
        documents={documents}
        viewMode={viewMode}
        currentUserId={currentUserId}
        projectData={projectData}
        onAddDocument={() => setShowAddDocumentModal(true)}
        onToggleVisibility={handleToggleVisibility}
        onViewDocument={handleViewDocument}
        onDownloadDocument={handleDownloadDocument}
        onSignDocument={viewMode === 'client' ? handleSignDocument : undefined}
      />

      {/* Add Document Modal */}
      {showAddDocumentModal && (
        <AddLegalDocumentModal
          orderId={order.id}
          onClose={() => setShowAddDocumentModal(false)}
          onSave={handleAddDocument}
        />
      )}

      {/* Share Document Confirmation Modal */}
      {documentToShare && (
        <ShareDocumentConfirmationModal
          document={documentToShare}
          onConfirm={handleConfirmShare}
          onCancel={() => setDocumentToShare(null)}
        />
      )}
    </>
  );
}
