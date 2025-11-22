-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Users can insert their own record" ON users;
DROP POLICY IF EXISTS "Users can read their own record" ON users;
DROP POLICY IF EXISTS "Users can update their own record" ON users;
DROP POLICY IF EXISTS "Users can read profiles for discovery" ON users;

-- Allow authenticated users to insert records (for signup)
CREATE POLICY "Authenticated users can insert records"
ON users FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Allow users to read their own record
CREATE POLICY "Users can read their own record"
ON users FOR SELECT
USING (auth.uid() = id);

-- Allow authenticated users to update records (for onboarding updates)
CREATE POLICY "Authenticated users can update records"
ON users FOR UPDATE
WITH CHECK (auth.role() = 'authenticated');

-- Allow reading other users' profiles for discovery (public profiles)
CREATE POLICY "Users can read public profiles"
ON users FOR SELECT
USING (profile_completed = true);
