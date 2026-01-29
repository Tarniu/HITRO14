import { useState, useRef, useEffect } from 'react';
import { useI18n } from '../../../contexts/I18nContext';
import { Mail, Phone, Camera, CheckCircle, Loader, AlertCircle, Upload, X, Info } from 'lucide-react';
import {
  uploadVerificationDocument,
  getVerificationDocuments,
  deleteVerificationDocument,
  DocumentType,
  VerificationDocument,
} from '../../../services/supabase/verificationService';

interface IdentityVerificationCardProps {
  email: string;
  phone: string;
  userId?: string;
  onVerify: (type: 'email' | 'phone' | 'selfie', status: boolean) => void;
}

export function IdentityVerificationCard({ email, phone, userId, onVerify }: IdentityVerificationCardProps) {
  const { language } = useI18n();
  const [emailStatus, setEmailStatus] = useState<'pending' | 'verified' | 'failed'>('pending');
  const [phoneStatus, setPhoneStatus] = useState<'pending' | 'verified' | 'failed'>('pending');
  const [otpCode, setOtpCode] = useState('');
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // ID Verification state
  const [showIdUpload, setShowIdUpload] = useState(false);
  const [uploadingType, setUploadingType] = useState<DocumentType | null>(null);
  const [documents, setDocuments] = useState<VerificationDocument[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRefs = {
    selfie: useRef<HTMLInputElement>(null),
    id_front: useRef<HTMLInputElement>(null),
    id_back: useRef<HTMLInputElement>(null),
  };

  // Load existing documents
  useEffect(() => {
    if (userId) {
      loadDocuments();
    }
  }, [userId]);

  const loadDocuments = async () => {
    if (!userId) return;
    const { documents: docs } = await getVerificationDocuments(userId);
    if (docs) {
      setDocuments(docs);
      // Update verification status
      const hasSelfie = docs.some(d => d.document_type === 'selfie');
      if (hasSelfie) {
        onVerify('selfie', true);
      }
    }
  };

  const handleFileSelect = async (type: DocumentType, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !userId) return;

    setUploadingType(type);
    setUploadError(null);

    const result = await uploadVerificationDocument({
      userId: userId,
      documentType: type,
      file,
    });

    if (result.success) {
      await loadDocuments();
      if (type === 'selfie') {
        onVerify('selfie', true);
      }
    } else {
      setUploadError(result.error || 'Upload failed');
    }

    setUploadingType(null);
    // Reset file input
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleDeleteDocument = async (type: DocumentType) => {
    if (!userId) return;
    setIsLoading(true);
    const result = await deleteVerificationDocument(userId, type);
    if (result.success) {
      await loadDocuments();
      if (type === 'selfie') {
        onVerify('selfie', false);
      }
    }
    setIsLoading(false);
  };

  const getDocumentStatus = (type: DocumentType) => {
    return documents.find(d => d.document_type === type);
  };

  const handleSendOTP = async () => {
    setIsLoading(true);
    setShowOtpInput(true);
    // Simulate OTP send
    setTimeout(() => {
      setIsLoading(false);
    }, 1500);
  };

  const handleVerifyOTP = () => {
    setIsLoading(true);
    // Simulate OTP verification
    setTimeout(() => {
      if (otpCode === '123456' || otpCode.length >= 4) {
        setPhoneStatus('verified');
        onVerify('phone', true);
      } else {
        setPhoneStatus('failed');
      }
      setIsLoading(false);
    }, 1000);
  };

  const handleVerifyEmail = () => {
    setIsLoading(true);
    // Simulate email verification
    setTimeout(() => {
      setEmailStatus('verified');
      onVerify('email', true);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
          <CheckCircle className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">
            {language === 'pl' ? 'Weryfikacja tożsamości' : 'Identity Verification'}
          </h3>
          <p className="text-xs text-gray-500">
            {language === 'pl' ? 'Potwierdź email i telefon' : 'Confirm email and phone'}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Email Verification */}
        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <div className="text-sm font-medium text-gray-900">{email}</div>
              <div className="text-xs text-gray-500">
                {language === 'pl' ? 'Adres email' : 'Email address'}
              </div>
            </div>
          </div>
          {emailStatus === 'verified' ? (
            <CheckCircle className="w-5 h-5 text-green-600" />
          ) : (
            <button
              onClick={handleVerifyEmail}
              disabled={isLoading}
              className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : null}
              {language === 'pl' ? 'Wyślij link' : 'Send link'}
            </button>
          )}
        </div>

        {/* Phone Verification */}
        <div className="p-4 bg-gray-50 rounded-lg space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <div className="text-sm font-medium text-gray-900">{phone}</div>
                <div className="text-xs text-gray-500">
                  {language === 'pl' ? 'Numer telefonu' : 'Phone number'}
                </div>
              </div>
            </div>
            {phoneStatus === 'verified' ? (
              <CheckCircle className="w-5 h-5 text-green-600" />
            ) : !showOtpInput ? (
              <button
                onClick={handleSendOTP}
                disabled={isLoading}
                className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                {language === 'pl' ? 'Wyślij SMS' : 'Send SMS'}
              </button>
            ) : null}
          </div>

          {showOtpInput && phoneStatus !== 'verified' && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder={language === 'pl' ? 'Kod z SMS' : 'SMS code'}
                maxLength={6}
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleVerifyOTP}
                disabled={isLoading || otpCode.length < 4}
                className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isLoading ? <Loader className="w-4 h-4 animate-spin" /> : null}
                {language === 'pl' ? 'Potwierdź' : 'Verify'}
              </button>
            </div>
          )}

          {phoneStatus === 'failed' && (
            <div className="flex items-center gap-2 text-xs text-red-600">
              <AlertCircle className="w-4 h-4" />
              <span>{language === 'pl' ? 'Nieprawidłowy kod' : 'Invalid code'}</span>
            </div>
          )}
        </div>

        {/* Selfie + ID Upload */}
        <div className="p-4 bg-gradient-to-br from-indigo-50 to-blue-50 border-2 border-indigo-200 rounded-lg">
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-start gap-3">
              <Camera className="w-5 h-5 text-indigo-600 mt-0.5" />
              <div className="flex-1">
                <div className="text-sm font-semibold text-gray-900 mb-1">
                  {language === 'pl' ? 'Selfie + ID (opcjonalne)' : 'Selfie + ID (optional)'}
                </div>
                <p className="text-xs text-gray-600 mb-2">
                  {language === 'pl'
                    ? 'Zwiększ swoje szanse na lepsze projekty poprzez weryfikację tożsamości.'
                    : 'Increase your chances for better projects through identity verification.'}
                </p>
              </div>
            </div>
            {!showIdUpload && (
              <button
                onClick={() => setShowIdUpload(!showIdUpload)}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors whitespace-nowrap"
              >
                {language === 'pl' ? 'Rozpocznij' : 'Start'}
              </button>
            )}
          </div>

          {showIdUpload && (
            <div className="space-y-3 mt-4">
              {/* Selfie Upload */}
              <div className="bg-white rounded-lg p-3 border border-indigo-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? '1. Selfie' : '1. Selfie'}
                    </span>
                  </div>
                  {getDocumentStatus('selfie') ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-600 font-medium">
                        {getDocumentStatus('selfie')?.status === 'approved' && '✓ '}
                        {language === 'pl' ? 'Przesłane' : 'Uploaded'}
                      </span>
                      <button
                        onClick={() => handleDeleteDocument('selfie')}
                        className="text-red-500 hover:text-red-600"
                        disabled={isLoading}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRefs.selfie.current?.click()}
                      disabled={uploadingType === 'selfie'}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      {uploadingType === 'selfie' ? (
                        <Loader className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      {language === 'pl' ? 'Dodaj' : 'Upload'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {language === 'pl'
                    ? 'Zdjęcie twarzy, dobrze oświetlone, patrz w kamerę'
                    : 'Face photo, well-lit, look at camera'}
                </p>
                <input
                  ref={fileInputRefs.selfie}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  capture="user"
                  className="hidden"
                  onChange={(e) => handleFileSelect('selfie', e)}
                />
              </div>

              {/* ID Front */}
              <div className="bg-white rounded-lg p-3 border border-indigo-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? '2. ID - przód' : '2. ID - front'}
                    </span>
                  </div>
                  {getDocumentStatus('id_front') ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-600 font-medium">
                        {getDocumentStatus('id_front')?.status === 'approved' && '✓ '}
                        {language === 'pl' ? 'Przesłane' : 'Uploaded'}
                      </span>
                      <button
                        onClick={() => handleDeleteDocument('id_front')}
                        className="text-red-500 hover:text-red-600"
                        disabled={isLoading}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRefs.id_front.current?.click()}
                      disabled={uploadingType === 'id_front'}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      {uploadingType === 'id_front' ? (
                        <Loader className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      {language === 'pl' ? 'Dodaj' : 'Upload'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {language === 'pl'
                    ? 'Dowód osobisty lub paszport - przednia strona'
                    : 'ID card or passport - front side'}
                </p>
                <input
                  ref={fileInputRefs.id_front}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFileSelect('id_front', e)}
                />
              </div>

              {/* ID Back */}
              <div className="bg-white rounded-lg p-3 border border-indigo-100">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Upload className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-medium text-gray-900">
                      {language === 'pl' ? '3. ID - tył' : '3. ID - back'}
                    </span>
                  </div>
                  {getDocumentStatus('id_back') ? (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-green-600 font-medium">
                        {getDocumentStatus('id_back')?.status === 'approved' && '✓ '}
                        {language === 'pl' ? 'Przesłane' : 'Uploaded'}
                      </span>
                      <button
                        onClick={() => handleDeleteDocument('id_back')}
                        className="text-red-500 hover:text-red-600"
                        disabled={isLoading}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => fileInputRefs.id_back.current?.click()}
                      disabled={uploadingType === 'id_back'}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors disabled:opacity-50"
                    >
                      {uploadingType === 'id_back' ? (
                        <Loader className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      {language === 'pl' ? 'Dodaj' : 'Upload'}
                    </button>
                  )}
                </div>
                <p className="text-xs text-gray-500">
                  {language === 'pl'
                    ? 'Dowód osobisty - tylna strona (jeśli dotyczy)'
                    : 'ID card - back side (if applicable)'}
                </p>
                <input
                  ref={fileInputRefs.id_back}
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => handleFileSelect('id_back', e)}
                />
              </div>

              {uploadError && (
                <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 p-2 rounded">
                  <AlertCircle className="w-4 h-4" />
                  <span>{uploadError}</span>
                </div>
              )}

              <div className="flex items-start gap-2 bg-indigo-50 border border-indigo-100 rounded p-2 mt-3">
                <Info className="w-4 h-4 text-indigo-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-indigo-800">
                  {language === 'pl'
                    ? 'Dokumenty są bezpiecznie przechowywane i widoczne tylko dla administratorów. Weryfikacja trwa 1-2 dni robocze.'
                    : 'Documents are securely stored and visible only to admins. Verification takes 1-2 business days.'}
                </p>
              </div>

              <button
                onClick={() => setShowIdUpload(false)}
                className="w-full text-xs text-gray-600 hover:text-gray-700 font-medium mt-2"
              >
                {language === 'pl' ? 'Ukryj' : 'Hide'}
              </button>
            </div>
          )}

          {!showIdUpload && documents.length === 0 && (
            <div className="text-xs text-gray-600 mt-2">
              💡 {language === 'pl'
                ? 'Możesz pominąć ten krok i dodać dokumenty później w ustawieniach profilu.'
                : 'You can skip this step and add documents later in profile settings.'}
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        💡 {language === 'pl'
          ? 'Weryfikacja daje Ci dostęp do lepszych projektów. Zrobisz to w 3–6 minut.'
          : 'Verification gives you access to better projects. Takes 3–6 minutes.'}
      </div>
    </div>
  );
}
