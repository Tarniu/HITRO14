-- Fix users insert policy to allow profile creation during first login
DROP POLICY IF EXISTS "users_insert_own" ON users;
DROP POLICY IF EXISTS "Enable insert for service role during registration" ON users;

-- Allow authenticated users to insert their own profile during first login
CREATE POLICY "users_insert_own" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id OR auth.role() = 'service_role');
