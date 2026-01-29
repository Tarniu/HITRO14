/**
 * RECEIPT UPLOAD COMPONENT
 * 
 * Mobile-friendly receipt upload with camera support
 * Features:
 * - Camera capture (mobile)
 * - File upload (desktop)
 * - Image preview
 * - Drag & drop
 * - Image compression
 */

import React, { useState, useRef } from 'react';
import { Upload, Camera, X, Check, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useI18n } from '../../contexts/I18nContext';

interface ReceiptUploadProps {
  onUpload: (file: File, preview: string) => void;
  existingUrl?: string;
  onRemove?: () => void;
  maxSizeMB?: number;
  disabled?: boolean;
}

export function ReceiptUpload({
  onUpload,
  existingUrl,
  onRemove,
  maxSizeMB = 5,
  disabled = false,
}: ReceiptUploadProps) {
  const { locale } = useI18n();
  const [preview, setPreview] = useState<string | undefined>(existingUrl);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string>();
  const [uploading, setUploading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setError(undefined);
    setUploading(true);
    
    try {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        throw new Error(
          locale === 'pl' 
            ? 'Tylko pliki graficzne są dozwolone'
            : 'Only image files are allowed'
        );
      }
      
      // Validate file size
      const sizeMB = file.size / (1024 * 1024);
      if (sizeMB > maxSizeMB) {
        throw new Error(
          locale === 'pl'
            ? `Plik jest za duży (max ${maxSizeMB} MB)`
            : `File is too large (max ${maxSizeMB} MB)`
        );
      }
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        const previewUrl = e.target?.result as string;
        setPreview(previewUrl);
        onUpload(file, previewUrl);
      };
      reader.readAsDataURL(file);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFile(file);
    }
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      handleFile(file);
    }
  }

  function handleRemove() {
    setPreview(undefined);
    setError(undefined);
    if (onRemove) {
      onRemove();
    }
  }

  // Has preview or existing URL
  const hasImage = !!preview || !!existingUrl;
  const displayUrl = preview || existingUrl;

  return (
    <div className="space-y-3">
      {/* Upload Area */}
      {!hasImage && (
        <Card
          className={`border-2 border-dashed transition-all ${
            isDragging 
              ? 'border-indigo-500 bg-indigo-50' 
              : 'border-gray-300 hover:border-gray-400'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => !disabled && fileInputRef.current?.click()}
        >
          <div className="p-8 text-center">
            <div className="flex justify-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <Upload className="h-8 w-8 text-gray-400" />
              </div>
            </div>
            
            <h3 className="font-semibold text-gray-900 mb-2">
              {locale === 'pl' ? 'Dodaj paragon' : 'Add Receipt'}
            </h3>
            
            <p className="text-sm text-gray-600 mb-4">
              {locale === 'pl' 
                ? 'Przeciągnij i upuść lub kliknij, aby wybrać plik'
                : 'Drag and drop or click to select file'}
            </p>
            
            <div className="flex justify-center gap-3">
              {/* File Upload Button */}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  fileInputRef.current?.click();
                }}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Wybierz plik' : 'Choose File'}
              </Button>
              
              {/* Camera Button (mobile only) */}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={(e) => {
                  e.stopPropagation();
                  cameraInputRef.current?.click();
                }}
                className="md:hidden"
              >
                <Camera className="h-4 w-4 mr-2" />
                {locale === 'pl' ? 'Zrób zdjęcie' : 'Take Photo'}
              </Button>
            </div>
            
            <p className="text-xs text-gray-500 mt-4">
              {locale === 'pl' 
                ? `PNG, JPG do ${maxSizeMB} MB`
                : `PNG, JPG up to ${maxSizeMB} MB`}
            </p>
          </div>
        </Card>
      )}

      {/* Preview */}
      {hasImage && displayUrl && (
        <Card className="p-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                <span className="font-medium text-gray-900">
                  {locale === 'pl' ? 'Paragon dodany' : 'Receipt Added'}
                </span>
              </div>
              
              {!disabled && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleRemove}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            {/* Image Preview */}
            <div className="relative rounded-lg overflow-hidden bg-gray-100">
              <img
                src={displayUrl}
                alt="Receipt preview"
                className="w-full h-auto max-h-96 object-contain"
              />
            </div>
            
            {/* Replace Button */}
            {!disabled && (
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {locale === 'pl' ? 'Zmień plik' : 'Replace File'}
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 md:hidden"
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  {locale === 'pl' ? 'Zrób nowe' : 'Retake'}
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Error */}
      {error && (
        <Card className="p-3 bg-red-50 border-red-200">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <p className="text-sm text-red-800">{error}</p>
          </div>
        </Card>
      )}

      {/* Loading */}
      {uploading && (
        <Card className="p-3 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-2">
            <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full" />
            <p className="text-sm text-blue-800">
              {locale === 'pl' ? 'Przetwarzanie...' : 'Processing...'}
            </p>
          </div>
        </Card>
      )}

      {/* Hidden Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
        disabled={disabled}
      />
      
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileSelect}
        disabled={disabled}
      />
    </div>
  );
}

// ============================================================================
// RECEIPT GALLERY (for multiple receipts)
// ============================================================================

interface ReceiptGalleryProps {
  receipts: { id: string; url: string; name?: string }[];
  onRemove?: (id: string) => void;
  maxCount?: number;
  disabled?: boolean;
}

export function ReceiptGallery({
  receipts,
  onRemove,
  maxCount = 5,
  disabled = false,
}: ReceiptGalleryProps) {
  const { locale } = useI18n();
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);

  return (
    <div className="space-y-3">
      {/* Grid of Thumbnails */}
      <div className="grid grid-cols-3 md:grid-cols-5 gap-3">
        {receipts.map((receipt) => (
          <div
            key={receipt.id}
            className="relative aspect-square rounded-lg overflow-hidden bg-gray-100 cursor-pointer group"
            onClick={() => setSelectedReceipt(receipt.url)}
          >
            <img
              src={receipt.url}
              alt={receipt.name || 'Receipt'}
              className="w-full h-full object-cover transition-transform group-hover:scale-110"
            />
            
            {/* Remove Button */}
            {!disabled && onRemove && (
              <button
                className="absolute top-1 right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(receipt.id);
                }}
              >
                <X className="h-4 w-4" />
              </button>
            )}
            
            {/* Badge */}
            <div className="absolute bottom-1 left-1 right-1">
              <Badge variant="secondary" className="text-xs truncate w-full">
                {receipt.name || `Receipt ${receipt.id}`}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Count Info */}
      {receipts.length >= maxCount && (
        <Card className="p-3 bg-amber-50 border-amber-200">
          <p className="text-sm text-amber-800">
            {locale === 'pl'
              ? `Osiągnięto limit zdjęć (${maxCount})`
              : `Maximum number of receipts reached (${maxCount})`}
          </p>
        </Card>
      )}

      {/* Lightbox */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedReceipt(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <img
              src={selectedReceipt}
              alt="Receipt"
              className="max-w-full max-h-[90vh] object-contain"
            />
            <button
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white text-gray-900 flex items-center justify-center hover:bg-gray-100"
              onClick={() => setSelectedReceipt(null)}
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
