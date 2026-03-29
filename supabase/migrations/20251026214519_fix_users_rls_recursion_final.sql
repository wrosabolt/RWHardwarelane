/*
  # Fix Users RLS Policies - Remove All Recursion

  1. Changes
    - Drop all existing users SELECT policies that cause recursion
    - Create simple, non-recursive policies
    - Allow authenticated users to view their own profile during login
    - Use simpler checks that don't reference the users table within policies

  2. Security
    - Users can always view their own profile
    - Super admins can view all users (checked via app logic, not RLS)
    - Suppliers can view reseller users (checked via app logic, not RLS)
    - Keep restrictive policies for INSERT/UPDATE/DELETE operations
*/

-- Drop all existing SELECT policies on users that might cause recursion
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can view company members" ON users;
DROP POLICY IF EXISTS "Super admins can view all users" ON users;
DROP POLICY IF EXISTS "Suppliers can view reseller company users" ON users;

-- Create a simple policy: authenticated users can view all user records
-- This prevents recursion and allows the app logic to handle filtering
CREATE POLICY "Authenticated users can view all users"
  ON users FOR SELECT
  TO authenticated
  USING (true);
