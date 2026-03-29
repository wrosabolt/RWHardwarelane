export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          company_name: string
          company_type: 'super_admin' | 'supplier' | 'reseller'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          company_name: string
          company_type: 'super_admin' | 'supplier' | 'reseller'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_name?: string
          company_type?: 'super_admin' | 'supplier' | 'reseller'
          created_at?: string
          updated_at?: string
        }
      }
      users: {
        Row: {
          id: string
          company_id: string
          full_name: string
          email: string
          is_company_admin: boolean
          password_set: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          company_id: string
          full_name: string
          email: string
          is_company_admin?: boolean
          password_set?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          company_id?: string
          full_name?: string
          email?: string
          is_company_admin?: boolean
          password_set?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      supplier_catalogues: {
        Row: {
          id: string
          supplier_company_id: string
          product_code: string | null
          main_apn: string | null
          brand: string | null
          alternate_code: string | null
          dept: string | null
          flc: string | null
          description: string | null
          manufact_code: string | null
          supplier_alpha: string | null
          creditor_alpha: string | null
          category: string | null
          cost_average: number
          cost_latest: number
          cost_buy: number
          price_retail: number
          markup_retail: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          supplier_company_id: string
          product_code?: string | null
          main_apn?: string | null
          brand?: string | null
          alternate_code?: string | null
          dept?: string | null
          flc?: string | null
          description?: string | null
          manufact_code?: string | null
          supplier_alpha?: string | null
          creditor_alpha?: string | null
          category?: string | null
          cost_average?: number
          cost_latest?: number
          cost_buy?: number
          price_retail?: number
          markup_retail?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          supplier_company_id?: string
          product_code?: string | null
          main_apn?: string | null
          brand?: string | null
          category?: string | null
          description?: string | null
          cost_average?: number
          cost_latest?: number
          cost_buy?: number
          price_retail?: number
          markup_retail?: number
          updated_at?: string
        }
      }
      authorized_resellers: {
        Row: {
          id: string
          supplier_company_id: string
          reseller_company_id: string
          created_at: string
        }
        Insert: {
          id?: string
          supplier_company_id: string
          reseller_company_id: string
          created_at?: string
        }
        Update: {
          id?: string
          supplier_company_id?: string
          reseller_company_id?: string
        }
      }
      discount_rules: {
        Row: {
          id: string
          supplier_company_id: string
          reseller_company_id: string
          category: string
          discount_percent: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          supplier_company_id: string
          reseller_company_id: string
          category: string
          discount_percent: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          supplier_company_id?: string
          reseller_company_id?: string
          category?: string
          discount_percent?: number
          updated_at?: string
        }
      }
      reseller_catalogues: {
        Row: {
          id: string
          reseller_company_id: string
          supplier_catalogue_id: string
          reseller_markup_percent: number
          reseller_sell_price: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reseller_company_id: string
          supplier_catalogue_id: string
          reseller_markup_percent?: number
          reseller_sell_price?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reseller_company_id?: string
          supplier_catalogue_id?: string
          reseller_markup_percent?: number
          reseller_sell_price?: number
          updated_at?: string
        }
      }
    }
  }
}
