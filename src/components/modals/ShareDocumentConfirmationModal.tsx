import { AlertCircle, Eye, FileText } from 'lucide-react';
import { Button } from '../ui/button';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Badge } from '../ui/badge';
import { LegalDocument, LegalDocumentType } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';

interface ShareDocumentConfirmationModalProps {
  document: LegalDocument;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ShareDocumentConfirmationModal({
  document,
  onConfirm,
  onCancel,
}: ShareDocumentConfirmationModalProps) {
  const { t } = useI18n();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="p-6 border-b">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 rounded">
              <Eye className="h-6 w-6 text-blue-600" />
            </div>
            <h2 className="text-xl">
              {t('Udostępnij dokument klientowi?')}
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {t('Potwierdź, że chcesz udostępnić ten dokument klientowi')}
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          {/* Document Info Card */}
          <div className="border rounded-lg p-4 bg-muted/50">
            <div className="flex items-start gap-3">
              <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold mb-1">{document.title}</p>
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">
                    {getDocumentTypeLabel(document.type, t)}
                  </Badge>
                  <Badge variant="secondary">
                    {getStatusLabel(document.status, t)}
                  </Badge>
                </div>
                {document.description && (
                  <p className="text-sm text-muted-foreground">
                    {document.description}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Warning Alert */}
          <Alert variant="default" className="border-blue-500 bg-blue-50">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-900">
              {t('Co się stanie po udostępnieniu?')}
            </AlertTitle>
            <AlertDescription className="text-blue-800 space-y-2 mt-2">
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>{t('Klient zobaczy ten dokument w zakładce "Contracts & Legal"')}</li>
                <li>{t('Klient będzie mógł wyświetlić i pobrać dokument')}</li>
                {document.clientActionRequired && (
                  <li className="font-semibold">
                    {t('Klient otrzyma powiadomienie o konieczności podpisania/akceptacji')}
                  </li>
                )}
                <li>{t('Akcja zostanie zapisana w historii projektu')}</li>
              </ul>
            </AlertDescription>
          </Alert>

          {/* Client Action Required Info */}
          {document.clientActionRequired && (
            <Alert variant="default" className="border-amber-500 bg-amber-50">
              <AlertCircle className="h-4 w-4 text-amber-600" />
              <AlertDescription className="text-amber-800">
                <p className="font-medium mb-1">
                  {t('Ten dokument wymaga działania klienta')}
                </p>
                <p className="text-sm">
                  {t('Klient będzie musiał podpisać lub zaakceptować ten dokument, zanim projekt będzie mógł kontynuować.')}
                </p>
              </AlertDescription>
            </Alert>
          )}

          {/* Additional Info */}
          <div className="text-sm text-muted-foreground space-y-2 border-t pt-4">
            <p>
              <strong>{t('Nazwa pliku:')}</strong> {document.fileName || t('Brak pliku')}
            </p>
            <p>
              <strong>{t('Dodano:')}</strong> {new Date(document.uploadedAt).toLocaleString()}
            </p>
            {document.internalNotes && (
              <div>
                <strong>{t('Notatki wewnętrzne:')}</strong>
                <p className="mt-1 p-2 bg-muted rounded text-xs">
                  {document.internalNotes}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-muted/30 flex items-center justify-between">
          <p className="text-xs text-muted-foreground max-w-xs">
            {t('Po udostępnieniu nie będziesz mógł cofnąć tej akcji bez wyjaśnienia klientowi.')}
          </p>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={onCancel}>
              {t('Anuluj')}
            </Button>
            <Button onClick={onConfirm}>
              <Eye className="h-4 w-4 mr-2" />
              {t('Udostępnij dokument')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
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

function getStatusLabel(status: string, t: (key: string) => string): string {
  const labels: Record<string, string> = {
    DRAFT: t('Szkic'),
    IN_REVIEW: t('W weryfikacji'),
    READY: t('Gotowy do podpisu'),
    SIGNED: t('Podpisany'),
    EXPIRED: t('Wygasły'),
  };
  return labels[status] || status;
}
