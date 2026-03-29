/*
  # R&W Hardwarelane Database Schema

  1. New Tables
    - `companies`
      - `id` (uuid, primary key)
      - `company_name` (text, unique)
      - `company_type` (text, check constraint for 'super_admin', 'supplier', 'reseller')
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `users`
      - `id` (uuid, references auth.users)
      - `company_id` (uuid, references companies)
      - `full_name` (text)
      - `email` (text, unique)
      - `is_company_admin` (boolean)
      - `password_set` (boolean)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `supplier_catalogues`
      - Product catalog for suppliers with pricing and inventory
    
    - `authorized_resellers`
      - Junction table linking suppliers to authorized resellers
    
    - `discount_rules`
      - Category-based discount rules per supplier-reseller relationship
    
    - `reseller_catalogues`
      - Reseller's custom catalog with markup pricing

  2. Security
    - Enable RLS on all tables
    - Policies for user access based on company relationships
    - Super admins have full access to all data
    - Suppliers can manage their own catalogs and reseller authorizations
    - Resellers can view authorized supplier catalogs and manage their own selections
    - Public signup allowed through authentication flow

  3. Initial Data
    - Create WayNueng Media Limited as super_admin company
*/

-- Create companies table
CREATE TABLE IF NOT EXISTS companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text UNIQUE NOT NULL,
  company_type text NOT NULL CHECK (company_type IN ('super_admin', 'supplier', 'reseller')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create users table
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  company_id uuid REFERENCES companies(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  is_company_admin boolean DEFAULT false,
  password_set boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create supplier_catalogues table
CREATE TABLE IF NOT EXISTS supplier_catalogues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  product_code text,
  main_apn text,
  brand text,
  description text,
  category text,
  cost_average numeric(12,5) DEFAULT 0,
  cost_latest numeric(12,5) DEFAULT 0,
  cost_buy numeric(12,5) DEFAULT 0,
  price_retail numeric(12,5) DEFAULT 0,
  markup_retail numeric(12,5) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create authorized_resellers table
CREATE TABLE IF NOT EXISTS authorized_resellers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  reseller_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(supplier_company_id, reseller_company_id)
);

-- Create discount_rules table
CREATE TABLE IF NOT EXISTS discount_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  reseller_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  category text NOT NULL,
  discount_percent numeric(5,2) DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(supplier_company_id, reseller_company_id, category)
);

-- Create reseller_catalogues table
CREATE TABLE IF NOT EXISTS reseller_catalogues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reseller_company_id uuid REFERENCES companies(id) ON DELETE CASCADE NOT NULL,
  supplier_catalogue_id uuid REFERENCES supplier_catalogues(id) ON DELETE CASCADE NOT NULL,
  reseller_markup_percent numeric(5,2) DEFAULT 0,
  reseller_sell_price numeric(12,5) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(reseller_company_id, supplier_catalogue_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_company_id ON users(company_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_supplier_catalogues_company ON supplier_catalogues(supplier_company_id);
CREATE INDEX IF NOT EXISTS idx_supplier_catalogues_category ON supplier_catalogues(category);
CREATE INDEX IF NOT EXISTS idx_authorized_resellers_supplier ON authorized_resellers(supplier_company_id);
CREATE INDEX IF NOT EXISTS idx_authorized_resellers_reseller ON authorized_resellers(reseller_company_id);
CREATE INDEX IF NOT EXISTS idx_discount_rules_lookup ON discount_rules(supplier_company_id, reseller_company_id, category);
CREATE INDEX IF NOT EXISTS idx_reseller_catalogues_company ON reseller_catalogues(reseller_company_id);

-- Enable RLS
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_catalogues ENABLE ROW LEVEL SECURITY;
ALTER TABLE authorized_resellers ENABLE ROW LEVEL SECURITY;
ALTER TABLE discount_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE reseller_catalogues ENABLE ROW LEVEL SECURITY;

-- RLS Policies for companies
CREATE POLICY "Users can view their own company"
  ON companies FOR SELECT TO authenticated
  USING (id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can view all companies"
  ON companies FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Super admins can insert companies"
  ON companies FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Super admins can update companies"
  ON companies FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Super admins can delete companies"
  ON companies FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

-- RLS Policies for users
CREATE POLICY "Users can view own profile"
  ON users FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can view company members"
  ON users FOR SELECT TO authenticated
  USING (company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can view all users"
  ON users FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Company admins can insert users"
  ON users FOR INSERT TO authenticated
  WITH CHECK (company_id IN (
    SELECT company_id FROM users WHERE id = auth.uid() AND is_company_admin = true
  ));

CREATE POLICY "Super admins can insert users"
  ON users FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Allow public signup - insert users"
  ON users FOR INSERT TO authenticated
  WITH CHECK (
    id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM companies
      WHERE id = company_id
    )
  );

-- RLS Policies for supplier_catalogues
CREATE POLICY "Suppliers can view own catalogues"
  ON supplier_catalogues FOR SELECT TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Authorized resellers can view catalogues"
  ON supplier_catalogues FOR SELECT TO authenticated
  USING (supplier_company_id IN (
    SELECT ar.supplier_company_id FROM authorized_resellers ar
    JOIN users u ON u.company_id = ar.reseller_company_id
    WHERE u.id = auth.uid()
  ));

CREATE POLICY "Super admins can view all catalogues"
  ON supplier_catalogues FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Suppliers can insert own catalogues"
  ON supplier_catalogues FOR INSERT TO authenticated
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Suppliers can update own catalogues"
  ON supplier_catalogues FOR UPDATE TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()))
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Suppliers can delete own catalogues"
  ON supplier_catalogues FOR DELETE TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can manage catalogues"
  ON supplier_catalogues FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

-- RLS Policies for authorized_resellers
CREATE POLICY "Suppliers can view own authorizations"
  ON authorized_resellers FOR SELECT TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Resellers can view own authorizations"
  ON authorized_resellers FOR SELECT TO authenticated
  USING (reseller_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can view all authorizations"
  ON authorized_resellers FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Suppliers can manage authorizations"
  ON authorized_resellers FOR INSERT TO authenticated
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Suppliers can delete authorizations"
  ON authorized_resellers FOR DELETE TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

-- RLS Policies for discount_rules
CREATE POLICY "Suppliers can view own discounts"
  ON discount_rules FOR SELECT TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Resellers can view their discounts"
  ON discount_rules FOR SELECT TO authenticated
  USING (reseller_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can view all discounts"
  ON discount_rules FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Suppliers can manage discounts"
  ON discount_rules FOR ALL TO authenticated
  USING (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()))
  WITH CHECK (supplier_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

-- RLS Policies for reseller_catalogues
CREATE POLICY "Resellers can view own catalogues"
  ON reseller_catalogues FOR SELECT TO authenticated
  USING (reseller_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

CREATE POLICY "Super admins can view all reseller catalogues"
  ON reseller_catalogues FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM users u JOIN companies c ON u.company_id = c.id
    WHERE u.id = auth.uid() AND c.company_type = 'super_admin'
  ));

CREATE POLICY "Resellers can manage own catalogues"
  ON reseller_catalogues FOR ALL TO authenticated
  USING (reseller_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()))
  WITH CHECK (reseller_company_id IN (SELECT company_id FROM users WHERE id = auth.uid()));

-- Insert super admin company
INSERT INTO companies (company_name, company_type)
VALUES ('WayNueng Media Limited', 'super_admin')
ON CONFLICT (company_name) DO NOTHING;
