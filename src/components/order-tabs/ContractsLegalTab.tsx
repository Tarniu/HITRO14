import { useState } from 'react';
import { FileText, Eye, Download, Upload, Plus, AlertCircle, CheckCircle2, Clock, Shield, FileCheck, TrendingUp, AlertTriangle, XCircle, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';
import { 
  LegalDocument, 
  LegalDocumentType, 
  LegalDocumentStatus, 
  DocumentSuggestion,
  ViewMode 
} from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';

interface ContractsLegalTabProps {
  orderId: string;
  documents: LegalDocument[];
  viewMode: ViewMode;
  currentUserId: string;
  projectData?: {
    usesActors?: boolean;
    usesModels?: boolean;
    usesVoiceover?: boolean;
    usesExternalLocation?: boolean;
    usesMusic?: boolean;
    isB2B?: boolean;
  };
  onAddDocument: () => void;
  onToggleVisibility: (documentId: string, newValue: boolean) => void;
  onViewDocument: (document: LegalDocument) => void;
  onDownloadDocument: (document: LegalDocument) => void;
  onSignDocument?: (documentId: string) => void;
}

export function ContractsLegalTab({
  orderId,
  documents,
  viewMode,
  currentUserId,
  projectData = {},
  onAddDocument,
  onToggleVisibility,
  onViewDocument,
  onDownloadDocument,
  onSignDocument,
}: ContractsLegalTabProps) {
  const { t } = useI18n();
  const [expandedSuggestions, setExpandedSuggestions] = useState(true);

  const isClient = viewMode === 'client';
  const isAdmin = viewMode === 'admin';
  const isProductionManager = viewMode === 'production_manager';
  const canManageDocuments = isAdmin || isProductionManager;

  // Filter documents based on view mode
  const visibleDocuments = isClient 
    ? documents.filter(doc => doc.visibleToClient)
    : documents;

  // Generate document suggestions based on project
  const suggestions = generateDocumentSuggestions(projectData);

  // Calculate stats
  const totalDocs = visibleDocuments.length;
  const signedDocs = visibleDocuments.filter(doc => doc.status === 'SIGNED').length;
  const pendingDocs = visibleDocuments.filter(doc => 
    doc.clientActionRequired && !doc.clientSigned
  ).length;

  // Get missing required documents (for admin/PM only)
  const missingRequiredDocs = suggestions.filter(
    suggestion => 
      suggestion.priority === 'REQUIRED' && 
      !documents.some(doc => doc.type === suggestion.type && doc.status !== 'DRAFT')
  );

  // Overall legal status
  const legalStatus = missingRequiredDocs.length > 0 
    ? 'incomplete' 
    : pendingDocs > 0 
    ? 'pending' 
    : 'complete';

  return (
    <div className="space-y-8 pb-8 px-2">
      {/* ========================================
          HEADER SECTION
      ======================================== */}
      <div className="flex items-start justify-between gap-6 py-3">
        <div className="flex items-start gap-5">
          <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg flex-shrink-0">
            <FileCheck className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">
              {isClient ? t('Dokumenty prawne i umowy') : t('Contracts & Legal')}
            </h2>
            <p className="text-sm text-gray-600 max-w-2xl leading-relaxed">
              {isClient 
                ? t('Tutaj znajdziesz wszystkie umowy i dokumenty prawne związane z Twoim projektem. Jeśli coś jest niejasne, skontaktuj się z opiekunem produkcji.')
                : t('Zarządzaj dokumentami, widocznością dla klienta i brakującymi elementami.')}
            </p>
          </div>
        </div>
        {canManageDocuments && (
          <Button onClick={onAddDocument} className="shrink-0">
            <Plus className="h-4 w-4 mr-2" />
            {t('Dodaj dokument')}
          </Button>
        )}
      </div>

      {/* ========================================
          OVERALL STATUS BANNER
      ======================================== */}
      <Card className={`border-2 ${
        legalStatus === 'complete' 
          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
          : legalStatus === 'pending'
          ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200'
          : 'bg-gradient-to-r from-red-50 to-rose-50 border-red-200'
      }`}>
        <CardContent className="p-8">
          <div className="flex items-center gap-5">
            {legalStatus === 'complete' && (
              <>
                <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-7 h-7 text-green-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-green-900 mb-2">
                    {t('Status prawny projektu: Kompletny')} ✅
                  </h3>
                  <p className="text-sm text-green-800 leading-relaxed">
                    {t('Wszystkie wymagane dokumenty są podpisane i gotowe.')}
                  </p>
                </div>
              </>
            )}
            {legalStatus === 'pending' && (
              <>
                <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <Clock className="w-7 h-7 text-amber-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-amber-900 mb-2">
                    {t('Status prawny projektu: Oczekujące')}
                  </h3>
                  <p className="text-sm text-amber-800 leading-relaxed">
                    {pendingDocs} {t('dokumentów oczekuje na podpis lub akceptację.')}
                  </p>
                </div>
              </>
            )}
            {legalStatus === 'incomplete' && (
              <>
                <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-7 h-7 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900 mb-2">
                    {t('Status prawny projektu: Brakuje dokumentów')}
                  </h3>
                  <p className="text-sm text-red-800 leading-relaxed">
                    {missingRequiredDocs.length} {t('wymaganych dokumentów nie zostało jeszcze dodanych.')}
                  </p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ========================================
          STATS CARDS
      ======================================== */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Total Documents */}
        <Card className="border border-gray-200 overflow-hidden shadow-sm">
          <CardContent className="p-0">
            <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-blue-600 opacity-40" />
              </div>
              <p className="text-sm text-blue-900 mb-3 font-medium">{t('Łącznie dokumentów')}</p>
              <p className="text-4xl font-bold text-blue-900">{totalDocs}</p>
            </div>
          </CardContent>
        </Card>

        {/* Signed Documents */}
        <Card className="border border-gray-200 overflow-hidden shadow-sm">
          <CardContent className="p-0">
            <div className="p-8 bg-gradient-to-br from-green-50 to-emerald-50">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                </div>
                <TrendingUp className="w-5 h-5 text-green-600 opacity-40" />
              </div>
              <p className="text-sm text-green-900 mb-3 font-medium">{t('Podpisane')}</p>
              <p className="text-4xl font-bold text-green-900">{signedDocs}</p>
            </div>
          </CardContent>
        </Card>

        {/* Pending Documents */}
        <Card className="border border-gray-200 overflow-hidden shadow-sm">
          <CardContent className="p-0">
            <div className="p-8 bg-gradient-to-br from-amber-50 to-orange-50">
              <div className="flex items-center justify-between mb-4">
                <div className="w-11 h-11 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-amber-600" />
                </div>
                {pendingDocs > 0 && (
                  <AlertCircle className="w-5 h-5 text-amber-600 opacity-40" />
                )}
              </div>
              <p className="text-sm text-amber-900 mb-3 font-medium">{t('Oczekujące')}</p>
              <p className="text-4xl font-bold text-amber-900">{pendingDocs}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ========================================
          MISSING REQUIRED DOCUMENTS (ADMIN/PM)
      ======================================== */}
      {canManageDocuments && missingRequiredDocs.length > 0 && (
        <Card className="border-2 border-red-200 bg-red-50">
          <CardHeader>
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-red-900">
                  {t('Brakuje standardowych dokumentów prawnych')}
                </CardTitle>
                <CardDescription className="text-red-800 mt-1">
                  {t('Dla tego typu projektu zalecamy dodać następujące dokumenty:')}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {missingRequiredDocs.map(suggestion => (
                <div 
                  key={suggestion.type}
                  className="flex items-start justify-between p-4 bg-white rounded-lg border border-red-200 gap-4"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <XCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                      <h4 className="font-semibold text-gray-900">{suggestion.title}</h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">{suggestion.description}</p>
                    <p className="text-xs text-gray-500">
                      <strong>{t('Powód:')}</strong> {suggestion.reason}
                    </p>
                  </div>
                  <Button 
                    size="sm"
                    onClick={onAddDocument}
                    className="shrink-0 bg-red-600 hover:bg-red-700"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    {t('Dodaj')}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========================================
          CLIENT PENDING ACTIONS ALERT
      ======================================== */}
      {isClient && pendingDocs > 0 && (
        <Card className="border-2 border-blue-200 bg-blue-50 shadow-sm">
          <CardContent className="p-7">
            <div className="flex items-start gap-5">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-blue-900 mb-3">
                  {t('Masz dokumenty oczekujące na akceptację')}
                </h3>
                <p className="text-sm text-blue-800 leading-relaxed">
                  {t('Bez podpisania wymaganych dokumentów nie będziemy mogli kontynuować projektu.')}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ========================================
          DOCUMENT SUGGESTIONS (ADMIN/PM)
      ======================================== */}
      {canManageDocuments && suggestions.length > 0 && (
        <Card>
          <CardHeader 
            className="cursor-pointer hover:bg-gray-50 transition-colors" 
            onClick={() => setExpandedSuggestions(!expandedSuggestions)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Info className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">
                    {t('Sugerowane dokumenty dla tego projektu')}
                  </CardTitle>
                  <CardDescription>
                    {t('Standardowe dokumenty dla tego typu produkcji')}
                  </CardDescription>
                </div>
              </div>
              <Button variant="ghost" size="sm">
                {expandedSuggestions ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </Button>
            </div>
          </CardHeader>
          {expandedSuggestions && (
            <CardContent className="space-y-3 pt-0">
              {suggestions.map((suggestion, index) => {
                const existingDoc = documents.find(doc => doc.type === suggestion.type);
                return (
                  <div 
                    key={`${suggestion.type}-${index}`}
                    className="flex items-start justify-between p-4 border rounded-lg gap-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-medium text-gray-900">{suggestion.title}</h4>
                        <Badge variant={
                          suggestion.priority === 'REQUIRED' ? 'destructive' :
                          suggestion.priority === 'RECOMMENDED' ? 'default' : 'secondary'
                        }>
                          {suggestion.priority === 'REQUIRED' ? t('Wymagany') :
                           suggestion.priority === 'RECOMMENDED' ? t('Zalecany') : t('Opcjonalny')}
                        </Badge>
                        {existingDoc && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            {t('Dodany')}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{suggestion.description}</p>
                      <p className="text-xs text-gray-500">
                        <strong>{t('Powód:')}</strong> {suggestion.reason}
                      </p>
                    </div>
                    {!existingDoc && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={onAddDocument}
                        className="shrink-0"
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        {t('Dodaj')}
                      </Button>
                    )}
                  </div>
                );
              })}
            </CardContent>
          )}
        </Card>
      )}

      <Separator />

      {/* ========================================
          DOCUMENTS LIST
      ======================================== */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            {isClient ? t('Twoje dokumenty') : t('Wszystkie dokumenty')}
          </h3>
          {visibleDocuments.length > 0 && (
            <p className="text-sm text-gray-500">
              {visibleDocuments.length} {visibleDocuments.length === 1 ? t('dokument') : t('dokumentów')}
            </p>
          )}
        </div>

        {visibleDocuments.length === 0 ? (
          <Card className="border-2 border-dashed border-gray-300">
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {isClient 
                  ? t('Brak dokumentów prawnych')
                  : t('Nie dodano jeszcze żadnych dokumentów')}
              </h3>
              <p className="text-sm text-gray-600 max-w-md mx-auto mb-4">
                {isClient 
                  ? t('Dokumenty prawne dla tego projektu są w przygotowaniu. Twój opiekun produkcji da Ci znać, gdy będą gotowe do wglądu.')
                  : t('Rozpocznij od dodania pierwszego dokumentu prawnego dla tego projektu.')}
              </p>
              {canManageDocuments && (
                <Button onClick={onAddDocument}>
                  <Plus className="h-4 w-4 mr-2" />
                  {t('Dodaj pierwszy dokument')}
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {visibleDocuments.map(document => (
              <DocumentCard
                key={document.id}
                document={document}
                viewMode={viewMode}
                canManageDocuments={canManageDocuments}
                onToggleVisibility={onToggleVisibility}
                onViewDocument={onViewDocument}
                onDownloadDocument={onDownloadDocument}
                onSignDocument={onSignDocument}
                t={t}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface DocumentCardProps {
  document: LegalDocument;
  viewMode: ViewMode;
  canManageDocuments: boolean;
  onToggleVisibility: (documentId: string, newValue: boolean) => void;
  onViewDocument: (document: LegalDocument) => void;
  onDownloadDocument: (document: LegalDocument) => void;
  onSignDocument?: (documentId: string) => void;
  t: (key: string) => string;
}

function DocumentCard({
  document,
  viewMode,
  canManageDocuments,
  onToggleVisibility,
  onViewDocument,
  onDownloadDocument,
  onSignDocument,
  t,
}: DocumentCardProps) {
  const isClient = viewMode === 'client';
  const needsClientAction = document.clientActionRequired && !document.clientSigned;

  return (
    <Card className={`transition-all hover:shadow-md ${
      needsClientAction ? 'border-2 border-blue-400 shadow-sm' : 'border border-gray-200'
    }`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-6">
          {/* Document Info */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            {/* Icon */}
            <div className={`p-3 rounded-lg flex-shrink-0 ${
              document.status === 'SIGNED' 
                ? 'bg-green-100' 
                : document.status === 'READY' 
                ? 'bg-blue-100' 
                : 'bg-gray-100'
            }`}>
              <FileText className={`h-6 w-6 ${
                document.status === 'SIGNED' 
                  ? 'text-green-600' 
                  : document.status === 'READY' 
                  ? 'text-blue-600' 
                  : 'text-gray-600'
              }`} />
            </div>

            {/* Content */}
            <div className="flex-1 space-y-3 min-w-0">
              {/* Title and Status */}
              <div className="flex items-start gap-2 flex-wrap">
                <h4 className="font-semibold text-gray-900 break-words">{document.title}</h4>
                <Badge variant={getStatusVariant(document.status)} className="shrink-0">
                  {getStatusIcon(document.status)}
                  <span className="ml-1">{getStatusLabel(document.status, t)}</span>
                </Badge>
              </div>
              
              {/* Document Type */}
              <p className="text-sm text-gray-600">
                {getDocumentTypeLabel(document.type, t)}
              </p>

              {/* Description */}
              {document.description && (
                <p className="text-sm text-gray-600 break-words">
                  {document.description}
                </p>
              )}

              {/* Metadata */}
              <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                <span>
                  {t('Dodano:')} {new Date(document.uploadedAt).toLocaleDateString('pl-PL')}
                </span>
                {document.fileName && (
                  <span className="truncate max-w-xs">{document.fileName}</span>
                )}
                {document.fileSize && (
                  <span>{formatFileSize(document.fileSize)}</span>
                )}
              </div>

              {/* Admin/PM visibility info */}
              {canManageDocuments && (
                <div className="flex items-center gap-3 flex-wrap">
                  {document.visibleToClient ? (
                    <>
                      <Badge variant="outline" className="text-green-600 border-green-600">
                        <Eye className="h-3 w-3 mr-1" />
                        {t('Widoczne dla klienta')}
                      </Badge>
                      {document.clientViewed && (
                        <span className="text-xs text-green-600">
                          ✓ {t('Wyświetlone')} {new Date(document.clientViewedAt!).toLocaleDateString('pl-PL')}
                        </span>
                      )}
                      {document.clientSigned && (
                        <span className="text-xs text-green-600">
                          ✓ {t('Podpisane')} {new Date(document.clientSignedAt!).toLocaleDateString('pl-PL')}
                        </span>
                      )}
                    </>
                  ) : (
                    <Badge variant="outline" className="text-gray-500 border-gray-300">
                      <Shield className="h-3 w-3 mr-1" />
                      {t('Tylko wewnętrzne')}
                    </Badge>
                  )}
                </div>
              )}

              {/* Client action required alert */}
              {isClient && needsClientAction && (
                <div className="p-5 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-4">
                    <AlertCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-blue-900 leading-relaxed">
                      <strong className="font-semibold">{t('Wymaga akcji:')}</strong> {t('Ten dokument wymaga Twojej akceptacji lub podpisu.')}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions Column */}
          <div className="flex flex-col items-end gap-3 shrink-0">
            {/* Admin/PM visibility toggle */}
            {canManageDocuments && (
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                <label className="text-xs text-gray-700 whitespace-nowrap font-medium">
                  {t('Widoczne dla klienta')}
                </label>
                <Switch
                  checked={document.visibleToClient}
                  onCheckedChange={(checked) => onToggleVisibility(document.id, checked)}
                />
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <Button
                size="sm"
                variant="outline"
                onClick={() => onViewDocument(document)}
                className="shrink-0"
              >
                <Eye className="h-4 w-4 mr-1" />
                {t('Zobacz')}
              </Button>

              <Button
                size="sm"
                variant="outline"
                onClick={() => onDownloadDocument(document)}
                className="shrink-0"
              >
                <Download className="h-4 w-4 mr-1" />
                {t('Pobierz')}
              </Button>

              {isClient && needsClientAction && onSignDocument && (
                <Button
                  size="sm"
                  onClick={() => onSignDocument(document.id)}
                  className="bg-blue-600 hover:bg-blue-700 shrink-0"
                >
                  <CheckCircle2 className="h-4 w-4 mr-1" />
                  {t('Podpisz / Zaakceptuj')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper Functions

function generateDocumentSuggestions(projectData: any): DocumentSuggestion[] {
  const suggestions: DocumentSuggestion[] = [];

  // Always suggest production contract
  suggestions.push({
    type: 'PRODUCTION_CONTRACT',
    title: 'Umowa produkcyjna',
    description: 'Podstawowa umowa regulująca współpracę przy realizacji projektu',
    reason: 'Standardowy dokument dla każdego projektu',
    priority: 'REQUIRED',
  });

  // Talent releases - REQUIRED if actors/models, otherwise OPTIONAL
  if (projectData.usesActors || projectData.usesModels) {
    suggestions.push({
      type: 'TALENT_RELEASE',
      title: 'Umowa wizerunkowa (aktorzy/modele)',
      description: 'Zgody od aktorów, modeli lub innych osób występujących w materiale',
      reason: 'W projekcie występują aktorzy lub modele',
      priority: 'REQUIRED',
    });
  } else {
    // Always suggest as optional
    suggestions.push({
      type: 'TALENT_RELEASE',
      title: 'Umowa wizerunkowa (aktorzy/modele)',
      description: 'Zgody od aktorów, modeli lub innych osób występujących w materiale',
      reason: 'Przydatna, jeśli w projekcie pojawią się osoby na ekranie',
      priority: 'OPTIONAL',
    });
  }

  // Voiceover talent release
  if (projectData.usesVoiceover) {
    suggestions.push({
      type: 'TALENT_RELEASE',
      title: 'Zgoda lektora',
      description: 'Zgoda na wykorzystanie głosu lektora',
      reason: 'Projekt zawiera lektor/voice-over',
      priority: 'REQUIRED',
    });
  }

  // Location releases - REQUIRED if external locations, otherwise OPTIONAL
  if (projectData.usesExternalLocation) {
    suggestions.push({
      type: 'LOCATION_RELEASE',
      title: 'Umowa lokacyjna',
      description: 'Zgody właścicieli lokacji na realizację zdjęć',
      reason: 'Wykorzystujecie zewnętrzne lokacje',
      priority: 'REQUIRED',
    });
  } else {
    // Always suggest as optional
    suggestions.push({
      type: 'LOCATION_RELEASE',
      title: 'Umowa lokacyjna',
      description: 'Zgody właścicieli lokacji na realizację zdjęć',
      reason: 'Przydatna, jeśli będziecie kręcić poza studiem',
      priority: 'OPTIONAL',
    });
  }

  // Music licenses
  if (projectData.usesMusic) {
    suggestions.push({
      type: 'MUSIC_LICENSE',
      title: 'Licencje muzyczne',
      description: 'Licencje na wykorzystanie muzyki w produkcji',
      reason: 'Projekt wykorzystuje muzykę spoza biblioteki klienta',
      priority: 'REQUIRED',
    });
  }

  // GDPR for B2B
  if (projectData.isB2B) {
    suggestions.push({
      type: 'GDPR_DATA_PROCESSING',
      title: 'Umowa powierzenia przetwarzania danych (RODO)',
      description: 'Umowa regulująca przetwarzanie danych osobowych',
      reason: 'Projekt B2B może zawierać dane klientów końcowych',
      priority: 'RECOMMENDED',
    });
  }

  // NDA - always recommended
  suggestions.push({
    type: 'NDA',
    title: 'Umowa o poufności (NDA)',
    description: 'Umowa o zachowaniu poufności informacji projektowych',
    reason: 'Zalecane dla ochrony informacji biznesowych',
    priority: 'RECOMMENDED',
  });

  return suggestions;
}

function getDocumentTypeLabel(type: LegalDocumentType, t: (key: string) => string): string {
  const labels: Record<LegalDocumentType, string> = {
    MASTER_SERVICE_AGREEMENT: t('Umowa główna (MSA)'),
    PRODUCTION_CONTRACT: t('Umowa produkcyjna'),
    LOCATION_RELEASE: t('Zgoda na wykorzystanie lokacji'),
    TALENT_RELEASE: t('Zgoda na wizerunek'),
    MUSIC_LICENSE: t('Licencja muzyczna'),
    STOCK_FOOTAGE_LICENSE: t('Licencja na materiały stock'),
    NDA: t('Umowa o poufności (NDA)'),
    GDPR_DATA_PROCESSING: t('Umowa RODO'),
    COPYRIGHT_TRANSFER: t('Przeniesienie praw autorskich'),
    USAGE_RIGHTS_AGREEMENT: t('Umowa o prawach użytkowania'),
    OTHER: t('Inny dokument'),
  };
  return labels[type];
}

function getStatusLabel(status: LegalDocumentStatus, t: (key: string) => string): string {
  const labels: Record<LegalDocumentStatus, string> = {
    DRAFT: t('Szkic'),
    IN_REVIEW: t('W weryfikacji'),
    READY: t('Gotowy do podpisu'),
    SIGNED: t('Podpisany'),
    EXPIRED: t('Wygasły'),
  };
  return labels[status];
}

function getStatusVariant(status: LegalDocumentStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  const variants: Record<LegalDocumentStatus, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    DRAFT: 'secondary',
    IN_REVIEW: 'default',
    READY: 'default',
    SIGNED: 'outline',
    EXPIRED: 'destructive',
  };
  return variants[status];
}

function getStatusIcon(status: LegalDocumentStatus) {
  switch (status) {
    case 'DRAFT':
      return <Upload className="h-3 w-3" />;
    case 'IN_REVIEW':
      return <Clock className="h-3 w-3" />;
    case 'READY':
      return <AlertCircle className="h-3 w-3" />;
    case 'SIGNED':
      return <CheckCircle2 className="h-3 w-3" />;
    case 'EXPIRED':
      return <AlertCircle className="h-3 w-3" />;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}