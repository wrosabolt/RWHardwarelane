/*
  # Fix RLS Policies for Cross-Company User Viewing

  1. Changes
    - Add policy allowing suppliers to view users in their authorized reseller companies
    - This enables suppliers to see the users when managing reseller companies in their dashboard

  2. Security
    - Only suppliers can view reseller users they are authorized to work with
    - Authorization is validated through the authorized_resellers table
    - Super admins retain full access to all users
*/

-- Add policy for suppliers to view users in their authorized reseller companies
CREATE POLICY "Suppliers can view reseller company users"
  ON users FOR SELECT TO authenticated
  USING (
    company_id IN (
      SELECT ar.reseller_company_id
      FROM authorized_resellers ar
      JOIN users u ON u.company_id = ar.supplier_company_id
      WHERE u.id = auth.uid()
    )
  );
