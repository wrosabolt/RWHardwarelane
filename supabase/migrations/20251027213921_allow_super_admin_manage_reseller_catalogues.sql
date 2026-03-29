/*
  # Allow Super Admins to Manage Reseller Catalogues

  1. Changes
    - Add INSERT policy for super admins to manage reseller_catalogues for any reseller
    - Add UPDATE policy for super admins to update any reseller catalogue items
    - Add DELETE policy for super admins to delete any reseller catalogue items
    - Super admins can manage products in any reseller's catalogue

  2. Security
    - Only users from super_admin companies can insert/update/delete catalogue items
    - Regular resellers can still only manage their own catalogues
    - Maintains existing policies for resellers
*/

-- Allow super admins to insert catalogue items for any reseller company
CREATE POLICY "Super admins can insert reseller catalogue items"
  ON reseller_catalogues FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  );

-- Allow super admins to update reseller catalogue items
CREATE POLICY "Super admins can update reseller catalogue items"
  ON reseller_catalogues FOR UPDATE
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

-- Allow super admins to delete reseller catalogue items
CREATE POLICY "Super admins can delete reseller catalogue items"
  ON reseller_catalogues FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM users u
      JOIN companies c ON u.company_id = c.id
      WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
    )
  );
