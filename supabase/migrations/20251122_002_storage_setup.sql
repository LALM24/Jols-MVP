-- Storage Buckets Setup
-- Created: 2025-11-22

-- Create profile-pics bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-pics', 'profile-pics', true)
ON CONFLICT (id) DO NOTHING;

-- RLS Policies for profile-pics bucket
-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Allow authenticated users to upload profile pics" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read of profile pics" ON storage.objects;
DROP POLICY IF EXISTS "Allow update of own profile pics" ON storage.objects;

-- Allow authenticated users to upload to profile-pics bucket
CREATE POLICY "Allow authenticated users to upload profile pics"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-pics'
  AND auth.role() = 'authenticated'
);

-- Allow anyone to read profile pictures (public bucket)
CREATE POLICY "Allow public read of profile pics"
ON storage.objects FOR SELECT
USING (bucket_id = 'profile-pics');

-- Allow users to update their own uploads
CREATE POLICY "Allow update of own profile pics"
ON storage.objects FOR UPDATE
USING (bucket_id = 'profile-pics' AND auth.role() = 'authenticated')
WITH CHECK (bucket_id = 'profile-pics' AND auth.role() = 'authenticated');
