import { useState } from 'react';
import { X, Upload, FileText, AlertCircle } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Alert, AlertDescription } from '../ui/alert';
import { LegalDocumentType, LegalDocumentStatus } from '../../types/core';
import { useI18n } from '../../contexts/I18nContext';

interface AddLegalDocumentModalProps {
  orderId: string;
  onClose: () => void;
  onSave: (documentData: {
    type: LegalDocumentType;
    title: string;
    description?: string;
    status: LegalDocumentStatus;
    requiredForThisProject: boolean;
    clientActionRequired: boolean;
    visibleToClient: boolean;
    internalNotes?: string;
    file?: File;
  }) => void;
}

export function AddLegalDocumentModal({
  orderId,
  onClose,
  onSave,
}: AddLegalDocumentModalProps) {
  const { t } = useI18n();
  
  const [type, setType] = useState<LegalDocumentType>('PRODUCTION_CONTRACT');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<LegalDocumentStatus>('DRAFT');
  const [requiredForThisProject, setRequiredForThisProject] = useState(true);
  const [clientActionRequired, setClientActionRequired] = useState(false);
  const [visibleToClient, setVisibleToClient] = useState(false);
  const [internalNotes, setInternalNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validate file type (PDF, DOC, DOCX)
      const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(selectedFile.type)) {
        setError(t('Dozwolone są tylko pliki PDF, DOC i DOCX'));
        return;
      }
      
      // Validate file size (max 10MB)
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError(t('Plik nie może być większy niż 10 MB'));
        return;
      }

      setFile(selectedFile);
      setError('');
      
      // Auto-fill title if empty
      if (!title) {
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSubmit = () => {
    // Validation
    if (!title.trim()) {
      setError(t('Tytuł dokumentu jest wymagany'));
      return;
    }

    onSave({
      type,
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      requiredForThisProject,
      clientActionRequired,
      visibleToClient,
      internalNotes: internalNotes.trim() || undefined,
      file: file || undefined,
    });
  };

  // Auto-fill title based on type
  const handleTypeChange = (newType: LegalDocumentType) => {
    setType(newType);
    if (!title || title === getDocumentTypeDefaultTitle(type, t)) {
      setTitle(getDocumentTypeDefaultTitle(newType, t));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl">{t('Dodaj dokument prawny')}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {t('Dodaj umowę lub inny dokument prawny do projektu')}
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Document Type */}
          <div className="space-y-2">
            <Label htmlFor="type">{t('Typ dokumentu')} *</Label>
            <Select value={type} onValueChange={(value) => handleTypeChange(value as LegalDocumentType)}>
              <SelectTrigger id="type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PRODUCTION_CONTRACT">
                  {t('Umowa produkcyjna')}
                </SelectItem>
                <SelectItem value="MASTER_SERVICE_AGREEMENT">
                  {t('Umowa główna (MSA)')}
                </SelectItem>
                <SelectItem value="TALENT_RELEASE">
                  {t('Zgoda na wizerunek')}
                </SelectItem>
                <SelectItem value="LOCATION_RELEASE">
                  {t('Zgoda na wykorzystanie lokacji')}
                </SelectItem>
                <SelectItem value="MUSIC_LICENSE">
                  {t('Licencja muzyczna')}
                </SelectItem>
                <SelectItem value="STOCK_FOOTAGE_LICENSE">
                  {t('Licencja na materiały stock')}
                </SelectItem>
                <SelectItem value="NDA">
                  {t('Umowa o poufności (NDA)')}
                </SelectItem>
                <SelectItem value="GDPR_DATA_PROCESSING">
                  {t('Umowa RODO')}
                </SelectItem>
                <SelectItem value="COPYRIGHT_TRANSFER">
                  {t('Przeniesienie praw autorskich')}
                </SelectItem>
                <SelectItem value="USAGE_RIGHTS_AGREEMENT">
                  {t('Umowa o prawach użytkowania')}
                </SelectItem>
                <SelectItem value="OTHER">
                  {t('Inny dokument')}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">{t('Tytuł dokumentu')} *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('np. Umowa produkcyjna - Projekt XYZ')}
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">{t('Opis (opcjonalnie)')}</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('Dodatkowy opis dokumentu widoczny dla klienta')}
              rows={3}
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="file">{t('Plik dokumentu')}</Label>
            <div className="border-2 border-dashed rounded-lg p-6">
              {file ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded">
                      <FileText className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setFile(null)}
                  >
                    {t('Usuń')}
                  </Button>
                </div>
              ) : (
                <label htmlFor="file" className="cursor-pointer block text-center">
                  <Upload className="h-12 w-12 mx-auto mb-3 text-muted-foreground" />
                  <p className="text-sm font-medium mb-1">
                    {t('Kliknij aby wybrać plik')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t('PDF, DOC, DOCX - maksymalnie 10 MB')}
                  </p>
                  <input
                    id="file"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Status */}
          <div className="space-y-2">
            <Label htmlFor="status">{t('Status dokumentu')}</Label>
            <Select value={status} onValueChange={(value) => setStatus(value as LegalDocumentStatus)}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DRAFT">{t('Szkic')}</SelectItem>
                <SelectItem value="IN_REVIEW">{t('W weryfikacji')}</SelectItem>
                <SelectItem value="READY">{t('Gotowy do podpisu')}</SelectItem>
                <SelectItem value="SIGNED">{t('Podpisany')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Switches */}
          <div className="space-y-4 border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="required">{t('Wymagany dla tego projektu')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('Czy ten dokument jest wymagany standardowo dla tego typu projektu?')}
                </p>
              </div>
              <Switch
                id="required"
                checked={requiredForThisProject}
                onCheckedChange={setRequiredForThisProject}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="clientAction">{t('Wymaga działania klienta')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('Czy klient musi podpisać lub zaakceptować ten dokument?')}
                </p>
              </div>
              <Switch
                id="clientAction"
                checked={clientActionRequired}
                onCheckedChange={setClientActionRequired}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="visibleToClient">{t('Widoczny dla klienta')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('Czy klient powinien widzieć ten dokument od razu?')}
                </p>
              </div>
              <Switch
                id="visibleToClient"
                checked={visibleToClient}
                onCheckedChange={setVisibleToClient}
              />
            </div>
          </div>

          {visibleToClient && (
            <Alert variant="default" className="border-blue-500 bg-blue-50">
              <AlertCircle className="h-4 w-4 text-blue-600" />
              <AlertDescription className="text-blue-800">
                {t('Ten dokument będzie natychmiast widoczny dla klienta po zapisaniu.')}
              </AlertDescription>
            </Alert>
          )}

          {/* Internal Notes */}
          <div className="space-y-2">
            <Label htmlFor="internalNotes">{t('Notatki wewnętrzne (nie widoczne dla klienta)')}</Label>
            <Textarea
              id="internalNotes"
              value={internalNotes}
              onChange={(e) => setInternalNotes(e.target.value)}
              placeholder={t('Wewnętrzne uwagi dla zespołu...')}
              rows={3}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t p-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            {t('Anuluj')}
          </Button>
          <Button onClick={handleSubmit}>
            {t('Dodaj dokument')}
          </Button>
        </div>
      </div>
    </div>
  );
}

function getDocumentTypeDefaultTitle(type: LegalDocumentType, t: (key: string) => string): string {
  const titles: Record<LegalDocumentType, string> = {
    MASTER_SERVICE_AGREEMENT: t('Umowa główna (MSA)'),
    PRODUCTION_CONTRACT: t('Umowa produkcyjna'),
    LOCATION_RELEASE: t('Zgoda na wykorzystanie lokacji'),
    TALENT_RELEASE: t('Zgoda na wizerunek'),
    MUSIC_LICENSE: t('Licencja muzyczna'),
    STOCK_FOOTAGE_LICENSE: t('Licencja na materiały stock'),
    NDA: t('Umowa o poufności'),
    GDPR_DATA_PROCESSING: t('Umowa powierzenia przetwarzania danych'),
    COPYRIGHT_TRANSFER: t('Przeniesienie praw autorskich'),
    USAGE_RIGHTS_AGREEMENT: t('Umowa o prawach użytkowania'),
    OTHER: t('Dokument prawny'),
  };
  return titles[type];
}
