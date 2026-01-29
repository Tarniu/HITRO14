-- Fix infinite recursion in users table RLS policies
-- Drop existing policies that cause recursion
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;
DROP POLICY IF EXISTS "Users can insert own profile" ON users;

-- Simple policies without recursion
-- Allow authenticated users to read their own profile
CREATE POLICY "users_select_own" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Allow authenticated users to insert their own profile (for registration)
CREATE POLICY "users_insert_own" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Allow authenticated users to update their own profile
CREATE POLICY "users_update_own" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Allow service role (backend) to do anything
CREATE POLICY "users_service_role_all" ON users
  FOR ALL
  USING (auth.role() = 'service_role');
