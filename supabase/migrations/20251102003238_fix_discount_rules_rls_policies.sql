/*
  # Fix Discount Rules RLS Policies

  1. Changes
    - Drop the broad "FOR ALL" policy for suppliers
    - Add separate INSERT, UPDATE, and DELETE policies for suppliers
    - Add super admin management policies
  
  2. Security
    - Suppliers can only insert discounts for their own company
    - Suppliers can only update/delete their own discount rules
    - Super admins can manage all discount rules
*/

-- Drop the existing broad policy
DROP POLICY IF EXISTS "Suppliers can manage discounts" ON discount_rules;

-- Add separate policies for INSERT, UPDATE, DELETE
CREATE POLICY "Suppliers can insert own discounts"
  ON discount_rules FOR INSERT
  TO authenticated
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Suppliers can update own discounts"
  ON discount_rules FOR UPDATE
  TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()))
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Suppliers can delete own discounts"
  ON discount_rules FOR DELETE
  TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

-- Add super admin policies
CREATE POLICY "Super admins can insert discounts"
  ON discount_rules FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Super admins can update discounts"
  ON discount_rules FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Super admins can delete discounts"
  ON discount_rules FOR DELETE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));