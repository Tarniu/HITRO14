/**
 * Verification Documents Service
 * Handles upload and management of identity verification documents (selfie + ID)
 */

import { supabase } from '../../lib/supabase';

// Helper to safely access supabase methods
const getSupabaseClient = () => supabase as any;

export type DocumentType = 'selfie' | 'id_front' | 'id_back';
export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface VerificationDocument {
  id: string;
  user_id: string;
  document_type: DocumentType;
  file_path: string;
  file_size: number;
  mime_type: string;
  status: VerificationStatus;
  rejection_reason?: string;
  uploaded_at: string;
  reviewed_at?: string;
  reviewed_by?: string;
  metadata?: Record<string, any>;
}

export interface UploadDocumentParams {
  userId: string;
  documentType: DocumentType;
  file: File;
}

/**
 * Upload verification document to Supabase Storage
 */
export async function uploadVerificationDocument({
  userId,
  documentType,
  file,
}: UploadDocumentParams): Promise<{ success: boolean; error?: string; document?: VerificationDocument }> {
  try {
    const client = getSupabaseClient();
    
    // Check if we have storage support
    if (!client.storage) {
      return { success: false, error: 'Verification service not available in development mode' };
    }

    // Validate file
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return { success: false, error: 'File size exceeds 10MB limit' };
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return { success: false, error: 'Invalid file type. Please upload JPG, PNG, or WebP' };
    }

    // Generate unique file path
    const timestamp = Date.now();
    const fileExt = file.name.split('.').pop();
    const fileName = `${documentType}_${timestamp}.${fileExt}`;
    const filePath = `${userId}/${fileName}`;

    // Upload to Supabase Storage
    const { error: uploadError } = await client.storage
      .from('verification-documents')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      return { success: false, error: uploadError.message };
    }

    // Save metadata to database
    const { data: docData, error: dbError } = await client
      .from('verification_documents')
      .upsert({
        user_id: userId,
        document_type: documentType,
        file_path: filePath,
        file_size: file.size,
        mime_type: file.type,
        status: 'pending' as const,
        uploaded_at: new Date().toISOString(),
        metadata: {
          original_filename: file.name,
          uploaded_from: 'web',
        },
      }, {
        onConflict: 'user_id,document_type',
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database error:', dbError);
      // Try to clean up uploaded file
      await client.storage.from('verification-documents').remove([filePath]);
      return { success: false, error: dbError.message };
    }

    return { success: true, document: docData };
  } catch (error) {
    console.error('Upload error:', error);
    return { success: false, error: 'Upload failed. Please try again.' };
  }
}

/**
 * Get verification documents for a user
 */
export async function getVerificationDocuments(userId: string): Promise<{
  success: boolean;
  documents?: VerificationDocument[];
  error?: string;
}> {
  try {
    const client = getSupabaseClient();
    if (!client.storage) {
      return { success: true, documents: [] };
    }

    const { data, error } = await client
      .from('verification_documents')
      .select('*')
      .eq('user_id', userId)
      .order('uploaded_at', { ascending: false });

    if (error) {
      console.error('Get documents error:', error);
      return { success: false, error: error.message };
    }

    return { success: true, documents: data || [] };
  } catch (error) {
    console.error('Get documents error:', error);
    return { success: false, error: 'Failed to fetch documents' };
  }
}

/**
 * Get public URL for a verification document
 */
export async function getDocumentUrl(filePath: string): Promise<{ url?: string; error?: string }> {
  try {
    const client = getSupabaseClient();
    if (!client.storage) {
      return { url: undefined };
    }

    const { data } = client.storage
      .from('verification-documents')
      .getPublicUrl(filePath);

    return { url: data.publicUrl };
  } catch (error) {
    console.error('Get URL error:', error);
    return { error: 'Failed to get document URL' };
  }
}

/**
 * Delete verification document
 */
export async function deleteVerificationDocument(
  userId: string,
  documentType: DocumentType
): Promise<{ success: boolean; error?: string }> {
  try {
    const client = getSupabaseClient();
    if (!client.storage) {
      return { success: false, error: 'Service not available in development mode' };
    }

    // Get document to find file path
    const { data: doc, error: fetchError } = await client
      .from('verification_documents')
      .select('file_path')
      .eq('user_id', userId)
      .eq('document_type', documentType)
      .single();

    if (fetchError || !doc) {
      return { success: false, error: 'Document not found' };
    }

    // Delete from storage
    const { error: storageError } = await client.storage
      .from('verification-documents')
      .remove([doc.file_path]);

    if (storageError) {
      console.error('Storage delete error:', storageError);
    }

    // Delete from database
    const { error: dbError } = await client
      .from('verification_documents')
      .delete()
      .eq('user_id', userId)
      .eq('document_type', documentType);

    if (dbError) {
      console.error('Database delete error:', dbError);
      return { success: false, error: dbError.message };
    }

    return { success: true };
  } catch (error) {
    console.error('Delete error:', error);
    return { success: false, error: 'Failed to delete document' };
  }
}

/**
 * Check if user has completed ID verification
 */
export async function checkVerificationStatus(userId: string): Promise<{
  hasAll: boolean;
  documents: Record<DocumentType, VerificationStatus | null>;
  allApproved: boolean;
}> {
  const { documents } = await getVerificationDocuments(userId);
  
  const statusMap: Record<DocumentType, VerificationStatus | null> = {
    selfie: null,
    id_front: null,
    id_back: null,
  };

  documents?.forEach(doc => {
    statusMap[doc.document_type] = doc.status;
  });

  const hasAll = Object.values(statusMap).every(status => status !== null);
  const allApproved = Object.values(statusMap).every(status => status === 'approved');

  return { hasAll, documents: statusMap, allApproved };
}
