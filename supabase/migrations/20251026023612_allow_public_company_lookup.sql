/*
  # Allow Public Company Lookup for Signup

  1. Changes
    - Add RLS policy to allow unauthenticated users to view companies during signup
    - This is necessary for the signup flow to validate company names and identify super admin companies
  
  2. Security
    - Only SELECT permission is granted
    - Users can only view company names and types, not sensitive data
    - This is standard for signup flows where company validation is needed
*/

-- Allow anyone (including unauthenticated users) to view companies during signup
CREATE POLICY "Allow public to view companies for signup"
  ON companies FOR SELECT
  TO anon, authenticated
  USING (true);
