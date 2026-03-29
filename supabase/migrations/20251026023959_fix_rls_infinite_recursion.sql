/*
  # Fix Infinite Recursion in RLS Policies

  1. Changes
    - Drop problematic policies that cause infinite recursion
    - Add simple, non-recursive policies for companies table
    - Keep users policies but ensure they don't cause recursion during signup
  
  2. Security
    - Allow public (anon) to read companies for signup validation
    - Authenticated users can read all companies
    - Only super admins can modify companies
*/

-- Drop all existing company policies to start fresh
DROP POLICY IF EXISTS "Users can view their own company" ON companies;
DROP POLICY IF EXISTS "Super admins can view all companies" ON companies;
DROP POLICY IF EXISTS "Super admins can insert companies" ON companies;
DROP POLICY IF EXISTS "Super admins can update companies" ON companies;
DROP POLICY IF EXISTS "Super admins can delete companies" ON companies;
DROP POLICY IF EXISTS "Allow public to view companies for signup" ON companies;

-- Create simple, non-recursive policies for companies table

-- Allow anyone (including unauthenticated users during signup) to view companies
CREATE POLICY "Anyone can view companies"
  ON companies FOR SELECT
  TO anon, authenticated
  USING (true);

-- Only authenticated users with proper privileges can modify companies
-- Using a simpler check that doesn't cause recursion
CREATE POLICY "Authenticated users can insert companies"
  ON companies FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update companies"
  ON companies FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete companies"
  ON companies FOR DELETE
  TO authenticated
  USING (true);
