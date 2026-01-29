-- Create verification_documents table for storing selfie + ID verification
CREATE TABLE IF NOT EXISTS public.verification_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL CHECK (document_type IN ('selfie', 'id_front', 'id_back')),
  file_path TEXT NOT NULL, -- Path in Supabase Storage
  file_size INTEGER, -- File size in bytes
  mime_type TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES public.users(id),
  metadata JSONB DEFAULT '{}'::jsonb,
  
  -- Constraints
  UNIQUE(user_id, document_type),
  
  -- Indexes
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_verification_documents_user_id ON public.verification_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_verification_documents_status ON public.verification_documents(status);

-- Enable RLS
ALTER TABLE public.verification_documents ENABLE ROW LEVEL SECURITY;

-- RLS Policies
-- Users can read their own documents
CREATE POLICY "Users can view own verification documents"
ON public.verification_documents
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Users can insert their own documents
CREATE POLICY "Users can upload own verification documents"
ON public.verification_documents
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Users can update their own pending documents (re-upload)
CREATE POLICY "Users can update own pending documents"
ON public.verification_documents
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id AND status = 'pending')
WITH CHECK (auth.uid() = user_id);

-- Admins can view all documents
CREATE POLICY "Admins can view all verification documents"
ON public.verification_documents
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND type = 'admin'
  )
);

-- Admins can update status (approve/reject)
CREATE POLICY "Admins can update verification status"
ON public.verification_documents
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND type = 'admin'
  )
);

-- Create storage bucket for verification documents
INSERT INTO storage.buckets (id, name, public)
VALUES ('verification-documents', 'verification-documents', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
-- Users can upload to their own folder
CREATE POLICY "Users can upload verification documents"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Users can view their own documents
CREATE POLICY "Users can view own verification documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'verification-documents'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Admins can view all verification documents
CREATE POLICY "Admins can view all verification documents"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'verification-documents'
  AND EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND type = 'admin'
  )
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_verification_documents_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_verification_documents_updated_at
BEFORE UPDATE ON public.verification_documents
FOR EACH ROW
EXECUTE FUNCTION public.update_verification_documents_updated_at();

-- Add verification status to users table
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS id_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS id_verified_at TIMESTAMPTZ;

-- Create index
CREATE INDEX IF NOT EXISTS idx_users_id_verified ON public.users(id_verified) WHERE type = 'talent';

COMMENT ON TABLE public.verification_documents IS 'Stores uploaded verification documents (selfie + ID) for identity verification';
COMMENT ON COLUMN public.verification_documents.document_type IS 'Type of document: selfie, id_front, or id_back';
COMMENT ON COLUMN public.verification_documents.status IS 'Verification status: pending, approved, or rejected';
