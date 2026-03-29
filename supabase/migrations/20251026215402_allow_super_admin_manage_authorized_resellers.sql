/*
  # Allow Super Admins to Manage Authorized Resellers

  1. Changes
    - Add INSERT policy for super admins to manage authorized_resellers for any supplier
    - Add UPDATE policy for super admins (if needed in future)
    - Super admins can create authorization relationships between any supplier and reseller

  2. Security
    - Only users from super_admin companies can insert/modify authorizations
    - Regular suppliers can still only manage their own authorizations
    - Maintains existing policies for suppliers and resellers
*/

-- Allow super admins to insert authorized_resellers for any supplier company
CREATE POLICY "Super admins can insert authorizations"
  ON authorized_resellers FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  );

-- Allow super admins to update authorizations (for future use)
CREATE POLICY "Super admins can update authorizations"
  ON authorized_resellers FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  );

-- Allow super admins to delete authorizations
CREATE POLICY "Super admins can delete authorizations"
  ON authorized_resellers FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  );
