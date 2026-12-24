export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      accounting_workspaces: {
        Row: {
          id: string
          name: string
          organization_id: string
          workspace_key: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          name: string
          organization_id: string
          workspace_key: string
        }
        Update: {
          id?: string
          name?: string
          organization_id?: string
          workspace_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "accounting_workspaces_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_audit_logs: {
        Row: {
          action: string
          advance_id: string
          created_at: string
          description: string | null
          id: string
          new_data: Json | null
          old_data: Json | null
          organization_id: string | null
          user_email: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          advance_id: string
          created_at?: string
          description?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Update: {
          action?: string
          advance_id?: string
          created_at?: string
          description?: string | null
          id?: string
          new_data?: Json | null
          old_data?: Json | null
          organization_id?: string | null
          user_email?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "advance_audit_logs_advance_id_fkey"
            columns: ["advance_id"]
            isOneToOne: false
            referencedRelation: "employee_advances"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_installments: {
        Row: {
          advance_id: string
          amount: number
          created_at: string
          deducted_at: string | null
          due_date: string
          id: string
          installment_number: number
          organization_id: string | null
          paid_amount: number
          payroll_reference: string | null
          remaining_after: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advance_id: string
          amount?: number
          created_at?: string
          deducted_at?: string | null
          due_date: string
          id?: string
          installment_number: number
          organization_id?: string | null
          paid_amount?: number
          payroll_reference?: string | null
          remaining_after?: number
          status?: string
          updated_at?: string
        }
        Update: {
          advance_id?: string
          amount?: number
          created_at?: string
          deducted_at?: string | null
          due_date?: string
          id?: string
          installment_number?: number
          organization_id?: string | null
          paid_amount?: number
          payroll_reference?: string | null
          remaining_after?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_installments_advance_id_fkey"
            columns: ["advance_id"]
            isOneToOne: false
            referencedRelation: "employee_advances"
            referencedColumns: ["id"]
          },
        ]
      }
      advance_payments: {
        Row: {
          advance_id: string
          amount: number
          created_at: string
          created_by: string | null
          id: string
          installment_id: string | null
          method: string
          notes: string | null
          organization_id: string | null
          payment_date: string
          payroll_reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advance_id: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_id?: string | null
          method?: string
          notes?: string | null
          organization_id?: string | null
          payment_date?: string
          payroll_reference?: string | null
          updated_at?: string
        }
        Update: {
          advance_id?: string
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          installment_id?: string | null
          method?: string
          notes?: string | null
          organization_id?: string | null
          payment_date?: string
          payroll_reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "advance_payments_advance_id_fkey"
            columns: ["advance_id"]
            isOneToOne: false
            referencedRelation: "employee_advances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advance_payments_installment_id_fkey"
            columns: ["installment_id"]
            isOneToOne: false
            referencedRelation: "advance_installments"
            referencedColumns: ["id"]
          },
        ]
      }
      advanced_loads_reports: {
        Row: {
          created_at: string
          created_by: string | null
          filter_company_id: string | null
          filter_driver_id: string | null
          filter_end_date: string | null
          filter_load_type_id: string | null
          filter_search_text: string | null
          filter_start_date: string | null
          id: string
          loads_data: Json | null
          notes: string | null
          organization_id: string | null
          report_date: string
          report_name: string
          total_amount: number
          total_commission: number
          total_loads: number
          total_quantity: number
          unique_companies: number
          unique_drivers: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          filter_company_id?: string | null
          filter_driver_id?: string | null
          filter_end_date?: string | null
          filter_load_type_id?: string | null
          filter_search_text?: string | null
          filter_start_date?: string | null
          id?: string
          loads_data?: Json | null
          notes?: string | null
          organization_id?: string | null
          report_date?: string
          report_name: string
          total_amount?: number
          total_commission?: number
          total_loads?: number
          total_quantity?: number
          unique_companies?: number
          unique_drivers?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          filter_company_id?: string | null
          filter_driver_id?: string | null
          filter_end_date?: string | null
          filter_load_type_id?: string | null
          filter_search_text?: string | null
          filter_start_date?: string | null
          id?: string
          loads_data?: Json | null
          notes?: string | null
          organization_id?: string | null
          report_date?: string
          report_name?: string
          total_amount?: number
          total_commission?: number
          total_loads?: number
          total_quantity?: number
          unique_companies?: number
          unique_drivers?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "advanced_loads_reports_filter_company_id_fkey"
            columns: ["filter_company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advanced_loads_reports_filter_driver_id_fkey"
            columns: ["filter_driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advanced_loads_reports_filter_load_type_id_fkey"
            columns: ["filter_load_type_id"]
            isOneToOne: false
            referencedRelation: "load_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "advanced_loads_reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      archived_documents: {
        Row: {
          amount: number | null
          created_at: string
          created_by: string | null
          description: string | null
          doc_date: string | null
          entity_id: string | null
          entity_type: string | null
          file_name: string | null
          file_path: string
          file_size: number | null
          file_type: string | null
          id: string
          organization_id: string | null
          party_name: string | null
          reference_number: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          doc_date?: string | null
          entity_id?: string | null
          entity_type?: string | null
          file_name?: string | null
          file_path: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          organization_id?: string | null
          party_name?: string | null
          reference_number?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          amount?: number | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          doc_date?: string | null
          entity_id?: string | null
          entity_type?: string | null
          file_name?: string | null
          file_path?: string
          file_size?: number | null
          file_type?: string | null
          id?: string
          organization_id?: string | null
          party_name?: string | null
          reference_number?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      attendance_records: {
        Row: {
          attendance_date: string
          check_in_location: string | null
          check_in_time: string | null
          check_out_location: string | null
          check_out_time: string | null
          created_at: string
          employee_id: string
          id: string
          notes: string | null
          organization_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendance_date?: string
          check_in_location?: string | null
          check_in_time?: string | null
          check_out_location?: string | null
          check_out_time?: string | null
          created_at?: string
          employee_id: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          updated_at?: string
        }
        Update: {
          attendance_date?: string
          check_in_location?: string | null
          check_in_time?: string | null
          check_out_location?: string | null
          check_out_time?: string | null
          created_at?: string
          employee_id?: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          address: string | null
          code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          manager_name: string | null
          name_ar: string
          name_en: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          manager_name?: string | null
          name_ar: string
          name_en: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          manager_name?: string | null
          name_ar?: string
          name_en?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      chart_of_accounts: {
        Row: {
          balance: number
          basic_salary: number | null
          code: string
          created_at: string | null
          hire_date: string | null
          id: string
          is_active: boolean | null
          job_title: string | null
          level: number | null
          name_ar: string
          name_en: string
          organization_id: string | null
          parent_id: string | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          balance?: number
          basic_salary?: number | null
          code: string
          created_at?: string | null
          hire_date?: string | null
          id?: string
          is_active?: boolean | null
          job_title?: string | null
          level?: number | null
          name_ar: string
          name_en: string
          organization_id?: string | null
          parent_id?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          balance?: number
          basic_salary?: number | null
          code?: string
          created_at?: string | null
          hire_date?: string | null
          id?: string
          is_active?: boolean | null
          job_title?: string | null
          level?: number | null
          name_ar?: string
          name_en?: string
          organization_id?: string | null
          parent_id?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chart_of_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chart_of_accounts_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      collection_receipts: {
        Row: {
          amount: number
          amount_in_words: string | null
          created_at: string | null
          created_by: string | null
          credit_account_id: string
          debit_account_id: string
          description: string | null
          id: string
          journal_entry_id: string | null
          journal_entry_number: string | null
          organization_id: string | null
          receipt_date: string
          receipt_number: string
          received_from: string | null
          recipient_name: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          amount_in_words?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id: string
          debit_account_id: string
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          journal_entry_number?: string | null
          organization_id?: string | null
          receipt_date: string
          receipt_number: string
          received_from?: string | null
          recipient_name?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          amount_in_words?: string | null
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string
          debit_account_id?: string
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          journal_entry_number?: string | null
          organization_id?: string | null
          receipt_date?: string
          receipt_number?: string
          received_from?: string | null
          recipient_name?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collection_receipts_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_receipts_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_receipts_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "collection_receipts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          account_id: string | null
          address: string | null
          commercial_registration: string | null
          created_at: string | null
          delivery_commission: number
          driver_commission: number
          email: string | null
          id: string
          is_active: boolean | null
          name: string
          opening_balance: number
          organization_id: string | null
          phone: string | null
          tax_number: string | null
          total_balance: number | null
          total_quantity: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          delivery_commission?: number
          driver_commission?: number
          email?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          opening_balance?: number
          organization_id?: string | null
          phone?: string | null
          tax_number?: string | null
          total_balance?: number | null
          total_quantity?: number | null
          updated_at?: string | null
        }
        Update: {
          account_id?: string | null
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          delivery_commission?: number
          driver_commission?: number
          email?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          opening_balance?: number
          organization_id?: string | null
          phone?: string | null
          tax_number?: string | null
          total_balance?: number | null
          total_quantity?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "companies_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "companies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_driver_commissions: {
        Row: {
          amount: number
          commission_type: Database["public"]["Enums"]["driver_commission_type"]
          company_id: string
          created_at: string | null
          id: string
          organization_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          commission_type: Database["public"]["Enums"]["driver_commission_type"]
          company_id: string
          created_at?: string | null
          id?: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          commission_type?: Database["public"]["Enums"]["driver_commission_type"]
          company_id?: string
          created_at?: string | null
          id?: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_driver_commissions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_driver_commissions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_load_type_prices: {
        Row: {
          company_id: string
          cost_price: number
          created_at: string | null
          id: string
          is_active: boolean | null
          load_type_id: string
          organization_id: string | null
          sale_price: number
          unit_price: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id: string
          cost_price?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          load_type_id: string
          organization_id?: string | null
          sale_price?: number
          unit_price?: number
          updated_at?: string | null
        }
        Update: {
          company_id?: string
          cost_price?: number
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          load_type_id?: string
          organization_id?: string | null
          sale_price?: number
          unit_price?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_load_type_prices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_load_type_prices_load_type_id_fkey"
            columns: ["load_type_id"]
            isOneToOne: false
            referencedRelation: "load_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_load_type_prices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_loads_reports: {
        Row: {
          company_id: string | null
          created_at: string | null
          id: string
          organization_id: string | null
          report_date: string
          total_amount: number | null
          total_loads: number | null
          total_quantity: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          organization_id?: string | null
          report_date: string
          total_amount?: number | null
          total_loads?: number | null
          total_quantity?: number | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          id?: string
          organization_id?: string | null
          report_date?: string
          total_amount?: number | null
          total_loads?: number | null
          total_quantity?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_loads_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_loads_reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          address: string | null
          commercial_registration: string | null
          company_name: string
          created_at: string | null
          id: string
          organization_id: string | null
          phone: string | null
          supplier_name: string | null
          tax_number: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          commercial_registration?: string | null
          company_name?: string
          created_at?: string | null
          id?: string
          organization_id?: string | null
          phone?: string | null
          supplier_name?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          commercial_registration?: string | null
          company_name?: string
          created_at?: string | null
          id?: string
          organization_id?: string | null
          phone?: string | null
          supplier_name?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "company_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_centers: {
        Row: {
          code: string
          created_at: string | null
          id: string
          is_active: boolean | null
          name_ar: string
          name_en: string
          organization_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name_ar: string
          name_en: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name_ar?: string
          name_en?: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cost_centers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      crusher_lookups: {
        Row: {
          created_at: string
          extra: string | null
          id: string
          kind: string
          name: string
          organization_id: string
          program: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          extra?: string | null
          id?: string
          kind: string
          name: string
          organization_id: string
          program?: string
        }
        Update: {
          created_at?: string
          extra?: string | null
          id?: string
          kind?: string
          name?: string
          organization_id?: string
          program?: string
        }
        Relationships: []
      }
      crusher_shipments: {
        Row: {
          client_name: string | null
          created_at: string
          created_by: string | null
          doc_number: number
          driver_name: string | null
          empty_weight: number | null
          entry_at: string
          establishment: string | null
          exit_at: string | null
          full_weight: number | null
          id: string
          invoice_number: string
          invoice_pdf_path: string
          invoice_value: number | null
          kilometers: number | null
          material_type: string | null
          net_weight: number | null
          organization_id: string
          previous_serial: string
          program: string
          serial_number: string | null
          shipment_number: string | null
          supplier_name: string | null
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          created_at?: string
          created_by?: string | null
          doc_number?: number
          driver_name?: string | null
          empty_weight?: number | null
          entry_at?: string
          establishment?: string | null
          exit_at?: string | null
          full_weight?: number | null
          id?: string
          invoice_number: string
          invoice_pdf_path: string
          invoice_value?: number | null
          kilometers?: number | null
          material_type?: string | null
          net_weight?: never
          organization_id: string
          previous_serial: string
          program?: string
          serial_number?: string | null
          shipment_number?: string | null
          supplier_name?: string | null
        }
        Update: {
          client_name?: string | null
          created_at?: string
          created_by?: string | null
          doc_number?: number
          driver_name?: string | null
          empty_weight?: number | null
          entry_at?: string
          establishment?: string | null
          exit_at?: string | null
          full_weight?: number | null
          id?: string
          invoice_number?: string
          invoice_pdf_path?: string
          invoice_value?: number | null
          kilometers?: number | null
          material_type?: string | null
          net_weight?: never
          organization_id?: string
          previous_serial?: string
          program?: string
          serial_number?: string | null
          shipment_number?: string | null
          supplier_name?: string | null
        }
        Relationships: []
      }
      custody_expenses: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          description: string | null
          expense_date: string
          expense_type: string
          id: string
          organization_id: string | null
          representative_id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_date: string
          expense_type: string
          id?: string
          organization_id?: string | null
          representative_id: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_date?: string
          expense_type?: string
          id?: string
          organization_id?: string | null
          representative_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custody_expenses_expense_type_fkey"
            columns: ["expense_type"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custody_expenses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custody_expenses_representative_id_fkey"
            columns: ["representative_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      custody_journal_entries: {
        Row: {
          amount: number
          created_at: string
          credit_account_id: string
          credit_account_name: string | null
          custody_expense_id: string | null
          debit_account_id: string
          debit_account_name: string | null
          description: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          organization_id: string | null
          tax_amount: number | null
          total_amount: number
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          credit_account_id: string
          credit_account_name?: string | null
          custody_expense_id?: string | null
          debit_account_id: string
          debit_account_name?: string | null
          description?: string | null
          entry_date: string
          id?: string
          journal_entry_id?: string | null
          organization_id?: string | null
          tax_amount?: number | null
          total_amount: number
        }
        Update: {
          amount?: number
          created_at?: string
          credit_account_id?: string
          credit_account_name?: string | null
          custody_expense_id?: string | null
          debit_account_id?: string
          debit_account_name?: string | null
          description?: string | null
          entry_date?: string
          id?: string
          journal_entry_id?: string | null
          organization_id?: string | null
          tax_amount?: number | null
          total_amount?: number
        }
        Relationships: [
          {
            foreignKeyName: "custody_journal_entries_custody_expense_id_fkey"
            columns: ["custody_expense_id"]
            isOneToOne: true
            referencedRelation: "custody_expenses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custody_journal_entries_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "custody_journal_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      custody_representatives: {
        Row: {
          created_at: string | null
          current_custody: number | null
          id: string
          name: string
          organization_id: string | null
          remaining_custody: number | null
          total_custody: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          current_custody?: number | null
          id?: string
          name: string
          organization_id?: string | null
          remaining_custody?: number | null
          total_custody?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          current_custody?: number | null
          id?: string
          name?: string
          organization_id?: string | null
          remaining_custody?: number | null
          total_custody?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custody_representatives_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      custody_requests: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          description: string
          id: string
          organization_id: string
          request_date: string
          request_number: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          organization_id: string
          request_date?: string
          request_number: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          description?: string
          id?: string
          organization_id?: string
          request_date?: string
          request_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "custody_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      custody_transfers: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          description: string | null
          expense_type: string | null
          id: string
          organization_id: string | null
          recipient_name: string
          transfer_date: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_type?: string | null
          id?: string
          organization_id?: string | null
          recipient_name: string
          transfer_date: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          expense_type?: string | null
          id?: string
          organization_id?: string | null
          recipient_name?: string
          transfer_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "custody_transfers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      data_cards: {
        Row: {
          category: string
          created_at: string
          id: string
          notes: string
          number: string
          organization_id: string
          phone: string
          secret: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          notes?: string
          number?: string
          organization_id: string
          phone?: string
          secret?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          notes?: string
          number?: string
          organization_id?: string
          phone?: string
          secret?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      data_document_folders: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_document_folders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      data_documents: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size: number
          folder_id: string | null
          id: string
          is_important: boolean
          mime_type: string
          organization_id: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size?: number
          folder_id?: string | null
          id?: string
          is_important?: boolean
          mime_type: string
          organization_id: string
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size?: number
          folder_id?: string | null
          id?: string
          is_important?: boolean
          mime_type?: string
          organization_id?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "data_documents_folder_org_fk"
            columns: ["organization_id", "folder_id"]
            isOneToOne: false
            referencedRelation: "data_document_folders"
            referencedColumns: ["organization_id", "id"]
          },
          {
            foreignKeyName: "data_documents_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_locations: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      delivery_receipts: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_name: string | null
          driver_id: string | null
          driver_signature: string | null
          empty_weight: number | null
          entry_time: string | null
          exit_time: string | null
          full_weight: number | null
          id: string
          material_type: string | null
          net_weight: number | null
          organization_id: string | null
          receipt_number: string
          receiver_signature: string | null
          supervisor_signature: string | null
          supplier_company: string | null
          truck_number: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_name?: string | null
          driver_id?: string | null
          driver_signature?: string | null
          empty_weight?: number | null
          entry_time?: string | null
          exit_time?: string | null
          full_weight?: number | null
          id?: string
          material_type?: string | null
          net_weight?: number | null
          organization_id?: string | null
          receipt_number: string
          receiver_signature?: string | null
          supervisor_signature?: string | null
          supplier_company?: string | null
          truck_number?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_name?: string | null
          driver_id?: string | null
          driver_signature?: string | null
          empty_weight?: number | null
          entry_time?: string | null
          exit_time?: string | null
          full_weight?: number | null
          id?: string
          material_type?: string | null
          net_weight?: number | null
          organization_id?: string | null
          receipt_number?: string
          receiver_signature?: string | null
          supervisor_signature?: string | null
          supplier_company?: string | null
          truck_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_receipts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_system_users: {
        Row: {
          created_at: string | null
          id: string
          is_active: boolean | null
          organization_id: string | null
          password_hash: string
          updated_at: string | null
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          organization_id?: string | null
          password_hash: string
          updated_at?: string | null
          username: string
        }
        Update: {
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          organization_id?: string | null
          password_hash?: string
          updated_at?: string | null
          username?: string
        }
        Relationships: []
      }
      diesel_records: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          date: string
          driver_id: string | null
          id: string
          liters: number
          notes: string | null
          organization_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          driver_id?: string | null
          id?: string
          liters?: number
          notes?: string | null
          organization_id?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          date?: string
          driver_id?: string | null
          id?: string
          liters?: number
          notes?: string | null
          organization_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "diesel_records_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_commissions_reports: {
        Row: {
          created_at: string | null
          driver_id: string | null
          id: string
          organization_id: string | null
          report_date: string
          total_amount: number | null
          total_commissions: number | null
          total_loads: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          driver_id?: string | null
          id?: string
          organization_id?: string | null
          report_date: string
          total_amount?: number | null
          total_commissions?: number | null
          total_loads?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          driver_id?: string | null
          id?: string
          organization_id?: string | null
          report_date?: string
          total_amount?: number | null
          total_commissions?: number | null
          total_loads?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_commissions_reports_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_commissions_reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_payments: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          driver_id: string
          id: string
          notes: string | null
          organization_id: string | null
          payment_date: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          driver_id: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          payment_date?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          driver_id?: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          payment_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_payments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "driver_payments_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      driver_transfer_receipts: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          description: string | null
          driver_id: string
          id: string
          organization_id: string | null
          receipt_number: string
          transfer_date: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          driver_id: string
          id?: string
          organization_id?: string | null
          receipt_number: string
          transfer_date?: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          driver_id?: string
          id?: string
          organization_id?: string | null
          receipt_number?: string
          transfer_date?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "driver_transfer_receipts_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
        ]
      }
      drivers: {
        Row: {
          created_at: string | null
          establishment_name: string | null
          id: string
          iqama_expiry: string | null
          iqama_number: string | null
          is_active: boolean | null
          medical_insurance_expiry: string | null
          name: string
          name_ar: string | null
          operation_card_expiry: string | null
          operation_card_number: string | null
          organization_id: string | null
          phone: string | null
          sort_order: number | null
          updated_at: string | null
          vehicle_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          establishment_name?: string | null
          id?: string
          iqama_expiry?: string | null
          iqama_number?: string | null
          is_active?: boolean | null
          medical_insurance_expiry?: string | null
          name: string
          name_ar?: string | null
          operation_card_expiry?: string | null
          operation_card_number?: string | null
          organization_id?: string | null
          phone?: string | null
          sort_order?: number | null
          updated_at?: string | null
          vehicle_number?: string | null
        }
        Update: {
          created_at?: string | null
          establishment_name?: string | null
          id?: string
          iqama_expiry?: string | null
          iqama_number?: string | null
          is_active?: boolean | null
          medical_insurance_expiry?: string | null
          name?: string
          name_ar?: string | null
          operation_card_expiry?: string | null
          operation_card_number?: string | null
          organization_id?: string | null
          phone?: string | null
          sort_order?: number | null
          updated_at?: string | null
          vehicle_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "drivers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_advances: {
        Row: {
          advance_date: string
          advance_number: string
          advance_type: string
          amount: number
          approved_at: string | null
          approved_by: string | null
          bank_account_number: string | null
          bank_name: string | null
          basic_salary: number
          cancelled_at: string | null
          cancelled_reason: string | null
          created_at: string
          created_by: string | null
          department: string | null
          employee_id: string
          employee_name: string | null
          employee_number: string | null
          first_installment_date: string
          frequency: string
          id: string
          installment_amount: number
          installments_count: number
          last_installment_date: string | null
          notes: string | null
          organization_id: string | null
          paid_amount: number
          position: string | null
          reason: string | null
          rejected_reason: string | null
          remaining_amount: number
          residence_number: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          advance_date?: string
          advance_number: string
          advance_type?: string
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          basic_salary?: number
          cancelled_at?: string | null
          cancelled_reason?: string | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          employee_id: string
          employee_name?: string | null
          employee_number?: string | null
          first_installment_date?: string
          frequency?: string
          id?: string
          installment_amount?: number
          installments_count?: number
          last_installment_date?: string | null
          notes?: string | null
          organization_id?: string | null
          paid_amount?: number
          position?: string | null
          reason?: string | null
          rejected_reason?: string | null
          remaining_amount?: number
          residence_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          advance_date?: string
          advance_number?: string
          advance_type?: string
          amount?: number
          approved_at?: string | null
          approved_by?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          basic_salary?: number
          cancelled_at?: string | null
          cancelled_reason?: string | null
          created_at?: string
          created_by?: string | null
          department?: string | null
          employee_id?: string
          employee_name?: string | null
          employee_number?: string | null
          first_installment_date?: string
          frequency?: string
          id?: string
          installment_amount?: number
          installments_count?: number
          last_installment_date?: string | null
          notes?: string | null
          organization_id?: string | null
          paid_amount?: number
          position?: string | null
          reason?: string | null
          rejected_reason?: string | null
          remaining_amount?: number
          residence_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employee_advances_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      employee_transactions: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          date: string
          description: string | null
          employee_id: string
          id: string
          organization_id: string | null
          remaining_balance: number | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string | null
          created_by?: string | null
          date: string
          description?: string | null
          employee_id: string
          id?: string
          organization_id?: string | null
          remaining_balance?: number | null
          type: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          date?: string
          description?: string | null
          employee_id?: string
          id?: string
          organization_id?: string | null
          remaining_balance?: number | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employee_transactions_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employee_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          account_id: string | null
          address: string | null
          bank_account_number: string | null
          bank_name: string | null
          created_at: string | null
          department: string | null
          email: string | null
          employee_number: string | null
          hire_date: string
          housing_allowance: number | null
          id: string
          name: string
          national_id: string | null
          organization_id: string | null
          other_allowances: number | null
          phone: string | null
          position: string
          residence_number: string | null
          salary: number
          status: string | null
          transport_allowance: number | null
          updated_at: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          address?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_number?: string | null
          hire_date: string
          housing_allowance?: number | null
          id?: string
          name: string
          national_id?: string | null
          organization_id?: string | null
          other_allowances?: number | null
          phone?: string | null
          position: string
          residence_number?: string | null
          salary: number
          status?: string | null
          transport_allowance?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          account_id?: string | null
          address?: string | null
          bank_account_number?: string | null
          bank_name?: string | null
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_number?: string | null
          hire_date?: string
          housing_allowance?: number | null
          id?: string
          name?: string
          national_id?: string | null
          organization_id?: string | null
          other_allowances?: number | null
          phone?: string | null
          position?: string
          residence_number?: string | null
          salary?: number
          status?: string | null
          transport_allowance?: number | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "employees_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "employees_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      establishments: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      global_material_prices: {
        Row: {
          cost_price: number
          created_at: string
          id: string
          load_type_id: string
          organization_id: string | null
          sale_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cost_price?: number
          created_at?: string
          id?: string
          load_type_id: string
          organization_id?: string | null
          sale_price?: number
          updated_at?: string
        }
        Update: {
          cost_price?: number
          created_at?: string
          id?: string
          load_type_id?: string
          organization_id?: string | null
          sale_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "global_material_prices_load_type_id_fkey"
            columns: ["load_type_id"]
            isOneToOne: false
            referencedRelation: "load_types"
            referencedColumns: ["id"]
          },
        ]
      }
      hr_journal_settings: {
        Row: {
          auto_post: boolean
          employees_parent_account_id: string | null
          organization_id: string
          payment_account_id: string | null
          salary_expense_account_id: string | null
          updated_at: string
          violation_account_id: string | null
        }
        ComputedFields: never
        Insert: {
          auto_post?: boolean
          employees_parent_account_id?: string | null
          organization_id: string
          payment_account_id?: string | null
          salary_expense_account_id?: string | null
          updated_at?: string
          violation_account_id?: string | null
        }
        Update: {
          auto_post?: boolean
          employees_parent_account_id?: string | null
          organization_id?: string
          payment_account_id?: string | null
          salary_expense_account_id?: string | null
          updated_at?: string
          violation_account_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "hr_journal_settings_employees_parent_account_id_fkey"
            columns: ["employees_parent_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_journal_settings_payment_account_id_fkey"
            columns: ["payment_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_journal_settings_salary_expense_account_id_fkey"
            columns: ["salary_expense_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "hr_journal_settings_violation_account_id_fkey"
            columns: ["violation_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      invoice_items: {
        Row: {
          account_id: string | null
          created_at: string | null
          description: string
          id: string
          invoice_id: string
          quantity: number
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          created_at?: string | null
          description: string
          id?: string
          invoice_id: string
          quantity: number
          total: number
          unit_price: number
        }
        Update: {
          account_id?: string | null
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string
          quantity?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          created_at: string | null
          created_by: string | null
          customer_supplier: string
          date: string
          discount_amount: number | null
          id: string
          invoice_number: string
          net_amount: number
          notes: string | null
          organization_id: string | null
          status: string | null
          tax_amount: number | null
          total_amount: number
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          customer_supplier: string
          date: string
          discount_amount?: number | null
          id?: string
          invoice_number: string
          net_amount: number
          notes?: string | null
          organization_id?: string | null
          status?: string | null
          tax_amount?: number | null
          total_amount: number
          type: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          customer_supplier?: string
          date?: string
          discount_amount?: number | null
          id?: string
          invoice_number?: string
          net_amount?: number
          notes?: string | null
          organization_id?: string | null
          status?: string | null
          tax_amount?: number | null
          total_amount?: number
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_documents: {
        Row: {
          account_number: string | null
          amount: number
          beneficiary_name: string | null
          created_at: string
          created_by: string | null
          credit_account_id: string | null
          debit_account_id: string | null
          doc_date: string | null
          extracted_data: Json | null
          id: string
          image_path: string | null
          journal_entry_id: string | null
          notes: string | null
          organization_id: string | null
          reference_number: string | null
          sender_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          account_number?: string | null
          amount?: number
          beneficiary_name?: string | null
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          doc_date?: string | null
          extracted_data?: Json | null
          id?: string
          image_path?: string | null
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          reference_number?: string | null
          sender_name?: string | null
          updated_at?: string
        }
        Update: {
          account_number?: string | null
          amount?: number
          beneficiary_name?: string | null
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          doc_date?: string | null
          extracted_data?: Json | null
          id?: string
          image_path?: string | null
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          reference_number?: string | null
          sender_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_documents_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_documents_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_documents_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entries: {
        Row: {
          created_at: string | null
          created_by: string | null
          date: string
          description: string | null
          entry_number: string
          id: string
          organization_id: string | null
          reference: string | null
          universal_serial: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          date: string
          description?: string | null
          entry_number: string
          id?: string
          organization_id?: string | null
          reference?: string | null
          universal_serial?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          date?: string
          description?: string | null
          entry_number?: string
          id?: string
          organization_id?: string | null
          reference?: string | null
          universal_serial?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entries_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_attachments: {
        Row: {
          created_at: string
          created_by: string | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          journal_entry_id: string
          mime_type: string | null
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          journal_entry_id: string
          mime_type?: string | null
          organization_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          journal_entry_id?: string
          mime_type?: string | null
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_attachments_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_entry_lines: {
        Row: {
          account_id: string
          branch_id: string | null
          cost_center_id: string | null
          created_at: string | null
          credit: number | null
          debit: number | null
          description: string | null
          id: string
          journal_entry_id: string
          project_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          branch_id?: string | null
          cost_center_id?: string | null
          created_at?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          journal_entry_id: string
          project_id?: string | null
        }
        Update: {
          account_id?: string
          branch_id?: string | null
          cost_center_id?: string | null
          created_at?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          journal_entry_id?: string
          project_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_entry_lines_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_cost_center_id_fkey"
            columns: ["cost_center_id"]
            isOneToOne: false
            referencedRelation: "cost_centers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "journal_entry_lines_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      leaves: {
        Row: {
          approved_by: string | null
          created_at: string | null
          employee_id: string
          end_date: string
          id: string
          organization_id: string | null
          reason: string | null
          start_date: string
          status: string | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          approved_by?: string | null
          created_at?: string | null
          employee_id: string
          end_date: string
          id?: string
          organization_id?: string | null
          reason?: string | null
          start_date: string
          status?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          approved_by?: string | null
          created_at?: string | null
          employee_id?: string
          end_date?: string
          id?: string
          organization_id?: string | null
          reason?: string | null
          start_date?: string
          status?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leaves_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leaves_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      ledger_entries: {
        Row: {
          account_id: string
          balance: number | null
          branch_id: string | null
          created_at: string | null
          created_by: string | null
          credit: number | null
          debit: number | null
          description: string | null
          entry_date: string
          id: string
          journal_entry_id: string | null
          organization_id: string | null
          reference: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          balance?: number | null
          branch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          entry_date: string
          id?: string
          journal_entry_id?: string | null
          organization_id?: string | null
          reference?: string | null
        }
        Update: {
          account_id?: string
          balance?: number | null
          branch_id?: string | null
          created_at?: string | null
          created_by?: string | null
          credit?: number | null
          debit?: number | null
          description?: string | null
          entry_date?: string
          id?: string
          journal_entry_id?: string | null
          organization_id?: string | null
          reference?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ledger_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ledger_entries_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      load_invoice_items: {
        Row: {
          created_at: string | null
          description: string
          id: string
          invoice_id: string | null
          load_id: string | null
          quantity: number
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          invoice_id?: string | null
          load_id?: string | null
          quantity?: number
          total?: number
          unit_price?: number
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string | null
          load_id?: string | null
          quantity?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "load_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "load_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "load_invoice_items_load_id_fkey"
            columns: ["load_id"]
            isOneToOne: false
            referencedRelation: "loads"
            referencedColumns: ["id"]
          },
        ]
      }
      load_invoices: {
        Row: {
          company_id: string | null
          created_at: string | null
          created_by: string | null
          date: string
          id: string
          invoice_number: string
          notes: string | null
          organization_id: string | null
          payment_type: string | null
          status: string | null
          subtotal: number | null
          supplier_id: string | null
          tax_amount: number | null
          total_amount: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          id?: string
          invoice_number: string
          notes?: string | null
          organization_id?: string | null
          payment_type?: string | null
          status?: string | null
          subtotal?: number | null
          supplier_id?: string | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Update: {
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          id?: string
          invoice_number?: string
          notes?: string | null
          organization_id?: string | null
          payment_type?: string | null
          status?: string | null
          subtotal?: number | null
          supplier_id?: string | null
          tax_amount?: number | null
          total_amount?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "load_invoices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "load_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "load_invoices_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      load_types: {
        Row: {
          commission_rate: number | null
          created_at: string | null
          id: string
          is_active: boolean | null
          name: string
          organization_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Update: {
          commission_rate?: number | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          organization_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "load_types_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      loads: {
        Row: {
          commission_amount: number | null
          company_id: string | null
          created_at: string | null
          created_by: string | null
          date: string
          delivery_commission: number
          delivery_from: string | null
          delivery_to: string | null
          driver_commission: number
          driver_id: string | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          load_date: string | null
          load_number: string
          load_type_id: string | null
          notes: string | null
          organization_id: string | null
          quantity: number | null
          status: string | null
          total_amount: number | null
          truck_number: string | null
          unit_price: number | null
          unload_date: string | null
          unload_quantity: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          commission_amount?: number | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          delivery_commission?: number
          delivery_from?: string | null
          delivery_to?: string | null
          driver_commission?: number
          driver_id?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          load_date?: string | null
          load_number: string
          load_type_id?: string | null
          notes?: string | null
          organization_id?: string | null
          quantity?: number | null
          status?: string | null
          total_amount?: number | null
          truck_number?: string | null
          unit_price?: number | null
          unload_date?: string | null
          unload_quantity?: number | null
          updated_at?: string | null
        }
        Update: {
          commission_amount?: number | null
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          delivery_commission?: number
          delivery_from?: string | null
          delivery_to?: string | null
          driver_commission?: number
          driver_id?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          load_date?: string | null
          load_number?: string
          load_type_id?: string | null
          notes?: string | null
          organization_id?: string | null
          quantity?: number | null
          status?: string | null
          total_amount?: number | null
          truck_number?: string | null
          unit_price?: number | null
          unload_date?: string | null
          unload_quantity?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loads_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loads_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loads_load_type_id_fkey"
            columns: ["load_type_id"]
            isOneToOne: false
            referencedRelation: "load_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      loads_reports: {
        Row: {
          average_load_amount: number
          company_id: string
          created_at: string | null
          end_date: string
          id: string
          notes: string | null
          organization_id: string | null
          report_date: string
          start_date: string
          total_amount: number
          total_loads: number
          total_quantity: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          average_load_amount?: number
          company_id: string
          created_at?: string | null
          end_date: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          report_date?: string
          start_date: string
          total_amount?: number
          total_loads?: number
          total_quantity?: number
          updated_at?: string | null
        }
        Update: {
          average_load_amount?: number
          company_id?: string
          created_at?: string | null
          end_date?: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          report_date?: string
          start_date?: string
          total_amount?: number
          total_loads?: number
          total_quantity?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "loads_reports_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "loads_reports_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_cost_items: {
        Row: {
          created_at: string
          id: string
          item_name: string
          item_type: string
          maintenance_request_id: string
          notes: string | null
          organization_id: string | null
          quantity: number
          spare_part_id: string | null
          total_price: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          item_name: string
          item_type?: string
          maintenance_request_id: string
          notes?: string | null
          organization_id?: string | null
          quantity?: number
          spare_part_id?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          item_name?: string
          item_type?: string
          maintenance_request_id?: string
          notes?: string | null
          organization_id?: string | null
          quantity?: number
          spare_part_id?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_cost_items_maintenance_request_id_fkey"
            columns: ["maintenance_request_id"]
            isOneToOne: false
            referencedRelation: "maintenance_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_purchase_invoice_items: {
        Row: {
          created_at: string
          id: string
          invoice_id: string
          item_name: string
          organization_id: string | null
          quantity: number
          spare_part_id: string | null
          total_price: number
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_id: string
          item_name: string
          organization_id?: string | null
          quantity: number
          spare_part_id?: string | null
          total_price: number
          unit_price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_id?: string
          item_name?: string
          organization_id?: string | null
          quantity?: number
          spare_part_id?: string | null
          total_price?: number
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_purchase_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "maintenance_purchase_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_purchase_invoice_items_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_purchase_invoice_items_spare_part_id_fkey"
            columns: ["spare_part_id"]
            isOneToOne: false
            referencedRelation: "spare_parts"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_purchase_invoices: {
        Row: {
          created_at: string
          created_by: string | null
          credit_account_id: string | null
          debit_account_id: string | null
          id: string
          invoice_date: string
          invoice_number: string
          journal_entry_id: string | null
          notes: string | null
          organization_id: string | null
          subtotal: number
          supplier_name: string
          tax_amount: number
          tax_rate: number
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          subtotal?: number
          supplier_name: string
          tax_amount?: number
          tax_rate?: number
          total_amount?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          credit_account_id?: string | null
          debit_account_id?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          subtotal?: number
          supplier_name?: string
          tax_amount?: number
          tax_rate?: number
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_purchase_invoices_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_purchase_invoices_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_purchase_invoices_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_purchase_invoices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_requests: {
        Row: {
          completed_date: string | null
          cost: number | null
          created_at: string | null
          description: string
          id: string
          organization_id: string | null
          priority: string | null
          requested_by: string | null
          status: string | null
          updated_at: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          completed_date?: string | null
          cost?: number | null
          created_at?: string | null
          description: string
          id?: string
          organization_id?: string | null
          priority?: string | null
          requested_by?: string | null
          status?: string | null
          updated_at?: string | null
          vehicle_id: string
        }
        Update: {
          completed_date?: string | null
          cost?: number | null
          created_at?: string | null
          description?: string
          id?: string
          organization_id?: string | null
          priority?: string | null
          requested_by?: string | null
          status?: string | null
          updated_at?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "maintenance_requests_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      mileage_records: {
        Row: {
          created_at: string | null
          date: string
          id: string
          mileage: number
          notes: string | null
          organization_id: string | null
          recorded_by: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          date: string
          id?: string
          mileage: number
          notes?: string | null
          organization_id?: string | null
          recorded_by?: string | null
          vehicle_id: string
        }
        Update: {
          created_at?: string | null
          date?: string
          id?: string
          mileage?: number
          notes?: string | null
          organization_id?: string | null
          recorded_by?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "mileage_records_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "mileage_records_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      oil_change_records: {
        Row: {
          cost: number | null
          created_at: string | null
          date: string
          id: string
          mileage: number
          notes: string | null
          organization_id: string | null
          performed_by: string | null
          vehicle_id: string
        }
        ComputedFields: never
        Insert: {
          cost?: number | null
          created_at?: string | null
          date: string
          id?: string
          mileage: number
          notes?: string | null
          organization_id?: string | null
          performed_by?: string | null
          vehicle_id: string
        }
        Update: {
          cost?: number | null
          created_at?: string | null
          date?: string
          id?: string
          mileage?: number
          notes?: string | null
          organization_id?: string | null
          performed_by?: string | null
          vehicle_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oil_change_records_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oil_change_records_vehicle_id_fkey"
            columns: ["vehicle_id"]
            isOneToOne: false
            referencedRelation: "vehicles"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          address: string | null
          commercial_registration: string | null
          created_at: string | null
          database_initialized: boolean | null
          email: string | null
          id: string
          is_active: boolean | null
          last_accessed_at: string | null
          name: string
          name_en: string | null
          phone: string | null
          tax_number: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          database_initialized?: boolean | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          last_accessed_at?: string | null
          name: string
          name_en?: string | null
          phone?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          database_initialized?: boolean | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          last_accessed_at?: string | null
          name?: string
          name_en?: string | null
          phone?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      payment_receipts: {
        Row: {
          amount: number
          company_id: string | null
          created_at: string | null
          created_by: string | null
          date: string
          description: string | null
          id: string
          organization_id: string | null
          receipt_number: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          description?: string | null
          id?: string
          organization_id?: string | null
          receipt_number: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          company_id?: string | null
          created_at?: string | null
          created_by?: string | null
          date?: string
          description?: string | null
          id?: string
          organization_id?: string | null
          receipt_number?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payment_receipts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_receipts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_vouchers: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          credit_account_id: string
          debit_account_id: string
          description: string | null
          id: string
          journal_entry_id: string | null
          journal_entry_number: string | null
          organization_id: string | null
          updated_at: string | null
          voucher_date: string
          voucher_number: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          credit_account_id: string
          debit_account_id: string
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          journal_entry_number?: string | null
          organization_id?: string | null
          updated_at?: string | null
          voucher_date: string
          voucher_number: string
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string
          debit_account_id?: string
          description?: string | null
          id?: string
          journal_entry_id?: string | null
          journal_entry_number?: string | null
          organization_id?: string | null
          updated_at?: string | null
          voucher_date?: string
          voucher_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_vouchers_credit_account_id_fkey"
            columns: ["credit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_vouchers_debit_account_id_fkey"
            columns: ["debit_account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payment_vouchers_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      period_cost_entries: {
        Row: {
          amount: number
          cost_type: string
          created_at: string
          created_by: string | null
          end_date: string
          id: string
          notes: string | null
          organization_id: string | null
          start_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          cost_type: string
          created_at?: string
          created_by?: string | null
          end_date: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          start_date: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cost_type?: string
          created_at?: string
          created_by?: string | null
          end_date?: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          start_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      personal_reminders: {
        Row: {
          created_at: string
          details: string
          id: string
          kind: string
          organization_id: string
          remind_at: string | null
          table_rows: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          details?: string
          id?: string
          kind?: string
          organization_id: string
          remind_at?: string | null
          table_rows?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          details?: string
          id?: string
          kind?: string
          organization_id?: string
          remind_at?: string | null
          table_rows?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "personal_reminders_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          email: string | null
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          email?: string | null
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      projects: {
        Row: {
          code: string
          created_at: string | null
          end_date: string | null
          id: string
          is_active: boolean | null
          name_ar: string
          name_en: string
          organization_id: string | null
          start_date: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          name_ar: string
          name_en: string
          organization_id?: string | null
          start_date?: string | null
          updated_at?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          end_date?: string | null
          id?: string
          is_active?: boolean | null
          name_ar?: string
          name_en?: string
          organization_id?: string | null
          start_date?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      purchase_orders: {
        Row: {
          amount: number
          created_at: string | null
          created_by: string | null
          credit_account_id: string
          debit_account_id: string
          description: string
          id: string
          order_date: string
          order_number: string
          organization_id: string | null
          supplier_name: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          credit_account_id: string
          debit_account_id: string
          description: string
          id?: string
          order_date: string
          order_number: string
          organization_id?: string | null
          supplier_name: string
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          created_by?: string | null
          credit_account_id?: string
          debit_account_id?: string
          description?: string
          id?: string
          order_date?: string
          order_number?: string
          organization_id?: string | null
          supplier_name?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      route_distances: {
        Row: {
          created_at: string
          distance_km: number
          from_location: string
          id: string
          notes: string | null
          organization_id: string | null
          to_location: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          distance_km?: number
          from_location: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          to_location: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          distance_km?: number
          from_location?: string
          id?: string
          notes?: string | null
          organization_id?: string | null
          to_location?: string
          updated_at?: string
        }
        Relationships: []
      }
      samman_activity_logs: {
        Row: {
          action: string
          created_at: string
          description: string | null
          id: string
          organization_id: string
          user_id: string | null
          username: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          description?: string | null
          id?: string
          organization_id: string
          user_id?: string | null
          username?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          description?: string | null
          id?: string
          organization_id?: string
          user_id?: string | null
          username?: string | null
        }
        Relationships: []
      }
      samman_client_material_prices: {
        Row: {
          client_id: string
          created_at: string
          id: string
          material_type_id: string
          organization_id: string
          unit_price: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          material_type_id: string
          organization_id: string
          unit_price: number
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          material_type_id?: string
          organization_id?: string
          unit_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "samman_client_material_prices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "samman_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_client_material_prices_material_type_id_fkey"
            columns: ["material_type_id"]
            isOneToOne: false
            referencedRelation: "samman_material_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_client_material_prices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_clients: {
        Row: {
          address: string | null
          created_at: string
          diesel_city: string | null
          id: string
          kilometers_per_shipment: number
          name: string
          organization_id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          diesel_city?: string | null
          id?: string
          kilometers_per_shipment?: number
          name: string
          organization_id: string
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          diesel_city?: string | null
          id?: string
          kilometers_per_shipment?: number
          name?: string
          organization_id?: string
          phone?: string | null
        }
        Relationships: []
      }
      samman_commission_rules: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          from_location: string | null
          id: string
          max_weight: number | null
          min_weight: number
          organization_id: string
          to_location: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by: string
          from_location?: string | null
          id?: string
          max_weight?: number | null
          min_weight: number
          organization_id: string
          to_location?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          from_location?: string | null
          id?: string
          max_weight?: number | null
          min_weight?: number
          organization_id?: string
          to_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "samman_commission_rules_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_companies: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
          registration_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
          registration_number?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          registration_number?: string | null
        }
        Relationships: []
      }
      samman_drivers: {
        Row: {
          created_at: string
          driver_name: string
          id: string
          is_hidden: boolean
          last_reset_date: string | null
          organization_id: string
          total_kilometers: number
          vehicle_number: string | null
          vehicle_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          driver_name: string
          id?: string
          is_hidden?: boolean
          last_reset_date?: string | null
          organization_id: string
          total_kilometers?: number
          vehicle_number?: string | null
          vehicle_type?: string | null
        }
        Update: {
          created_at?: string
          driver_name?: string
          id?: string
          is_hidden?: boolean
          last_reset_date?: string | null
          organization_id?: string
          total_kilometers?: number
          vehicle_number?: string | null
          vehicle_type?: string | null
        }
        Relationships: []
      }
      samman_employees: {
        Row: {
          created_at: string
          hourly_rate: number | null
          id: string
          name: string
          organization_id: string
          profession: string | null
          residence_number: string | null
          salary: number
          start_date: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          hourly_rate?: never
          id?: string
          name: string
          organization_id: string
          profession?: string | null
          residence_number?: string | null
          salary?: number
          start_date?: string | null
        }
        Update: {
          created_at?: string
          hourly_rate?: never
          id?: string
          name?: string
          organization_id?: string
          profession?: string | null
          residence_number?: string | null
          salary?: number
          start_date?: string | null
        }
        Relationships: []
      }
      samman_invoice_settings: {
        Row: {
          organization_id: string
          serial_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          organization_id: string
          serial_enabled?: boolean
        }
        Update: {
          organization_id?: string
          serial_enabled?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "samman_invoice_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_material_types: {
        Row: {
          created_at: string
          id: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
        }
        Relationships: []
      }
      samman_overtime_records: {
        Row: {
          created_at: string
          created_by: string | null
          employee_id: string
          hourly_rate: number
          hours: number
          id: string
          notes: string | null
          organization_id: string
          record_date: string
          total_amount: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          employee_id: string
          hourly_rate?: number
          hours?: number
          id?: string
          notes?: string | null
          organization_id: string
          record_date?: string
          total_amount?: never
        }
        Update: {
          created_at?: string
          created_by?: string | null
          employee_id?: string
          hourly_rate?: number
          hours?: number
          id?: string
          notes?: string | null
          organization_id?: string
          record_date?: string
          total_amount?: never
        }
        Relationships: [
          {
            foreignKeyName: "samman_overtime_records_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "samman_employees"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_serial_numbers: {
        Row: {
          cancelled_at: string | null
          cancelled_by: string | null
          created_at: string
          created_by: string | null
          id: string
          organization_id: string
          reusable: boolean
          serial_code: string
          status: string
          used_at: string | null
          used_by_shipment_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          organization_id: string
          reusable?: boolean
          serial_code: string
          status?: string
          used_at?: string | null
          used_by_shipment_id?: string | null
        }
        Update: {
          cancelled_at?: string | null
          cancelled_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          organization_id?: string
          reusable?: boolean
          serial_code?: string
          status?: string
          used_at?: string | null
          used_by_shipment_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "samman_serial_used_by_fk"
            columns: ["used_by_shipment_id"]
            isOneToOne: false
            referencedRelation: "samman_shipments"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_shipments: {
        Row: {
          approval_status: string
          approved_at: string | null
          approved_by: string | null
          auto_invoice_number: boolean
          client_id: string | null
          client_name: string | null
          commission_amount: number | null
          commission_from: string | null
          commission_to: string | null
          company_id: string | null
          company_name: string | null
          company_registration: string | null
          created_at: string
          created_by: string | null
          diesel_amount: number | null
          diesel_city: string | null
          document_number: number
          drive_file_id: string | null
          drive_file_url: string | null
          drive_invoice_file_id: string | null
          drive_invoice_file_url: string | null
          driver_id: string | null
          driver_name: string | null
          driver_signature: string | null
          empty_weight: number
          entry_date: string
          exit_date: string | null
          full_weight: number
          id: string
          invoice_number: string | null
          invoice_pdf_path: string | null
          invoice_value: number
          kilometers: number
          manager_signature: string | null
          material_type_id: string | null
          net_weight: number | null
          organization_id: string
          pdf_path: string | null
          previous_serial_code: string | null
          previous_serial_id: string | null
          price_per_ton: number | null
          print_number: number
          receiver_signature: string | null
          serial_code: string | null
          serial_enforced: boolean
          serial_id: string | null
          shipment_number: string | null
          supplier_id: string | null
          supplier_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          auto_invoice_number?: boolean
          client_id?: string | null
          client_name?: string | null
          commission_amount?: number | null
          commission_from?: string | null
          commission_to?: string | null
          company_id?: string | null
          company_name?: string | null
          company_registration?: string | null
          created_at?: string
          created_by?: string | null
          diesel_amount?: number | null
          diesel_city?: string | null
          document_number?: number
          drive_file_id?: string | null
          drive_file_url?: string | null
          drive_invoice_file_id?: string | null
          drive_invoice_file_url?: string | null
          driver_id?: string | null
          driver_name?: string | null
          driver_signature?: string | null
          empty_weight?: number
          entry_date?: string
          exit_date?: string | null
          full_weight?: number
          id?: string
          invoice_number?: string | null
          invoice_pdf_path?: string | null
          invoice_value?: number
          kilometers?: number
          manager_signature?: string | null
          material_type_id?: string | null
          net_weight?: never
          organization_id: string
          pdf_path?: string | null
          previous_serial_code?: string | null
          previous_serial_id?: string | null
          price_per_ton?: number | null
          print_number?: number
          receiver_signature?: string | null
          serial_code?: string | null
          serial_enforced?: boolean
          serial_id?: string | null
          shipment_number?: string | null
          supplier_id?: string | null
          supplier_name?: string | null
          updated_at?: string
        }
        Update: {
          approval_status?: string
          approved_at?: string | null
          approved_by?: string | null
          auto_invoice_number?: boolean
          client_id?: string | null
          client_name?: string | null
          commission_amount?: number | null
          commission_from?: string | null
          commission_to?: string | null
          company_id?: string | null
          company_name?: string | null
          company_registration?: string | null
          created_at?: string
          created_by?: string | null
          diesel_amount?: number | null
          diesel_city?: string | null
          document_number?: number
          drive_file_id?: string | null
          drive_file_url?: string | null
          drive_invoice_file_id?: string | null
          drive_invoice_file_url?: string | null
          driver_id?: string | null
          driver_name?: string | null
          driver_signature?: string | null
          empty_weight?: number
          entry_date?: string
          exit_date?: string | null
          full_weight?: number
          id?: string
          invoice_number?: string | null
          invoice_pdf_path?: string | null
          invoice_value?: number
          kilometers?: number
          manager_signature?: string | null
          material_type_id?: string | null
          net_weight?: never
          organization_id?: string
          pdf_path?: string | null
          previous_serial_code?: string | null
          previous_serial_id?: string | null
          price_per_ton?: number | null
          print_number?: number
          receiver_signature?: string | null
          serial_code?: string | null
          serial_enforced?: boolean
          serial_id?: string | null
          shipment_number?: string | null
          supplier_id?: string | null
          supplier_name?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "samman_shipments_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "samman_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "samman_companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_driver_id_fkey"
            columns: ["driver_id"]
            isOneToOne: false
            referencedRelation: "samman_drivers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_material_type_id_fkey"
            columns: ["material_type_id"]
            isOneToOne: false
            referencedRelation: "samman_material_types"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_previous_serial_id_fkey"
            columns: ["previous_serial_id"]
            isOneToOne: false
            referencedRelation: "samman_serial_numbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_serial_id_fkey"
            columns: ["serial_id"]
            isOneToOne: false
            referencedRelation: "samman_serial_numbers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "samman_shipments_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "samman_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      samman_suppliers: {
        Row: {
          address: string | null
          created_at: string
          id: string
          name: string
          organization_id: string
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          id?: string
          name: string
          organization_id: string
          phone?: string | null
        }
        Update: {
          address?: string | null
          created_at?: string
          id?: string
          name?: string
          organization_id?: string
          phone?: string | null
        }
        Relationships: []
      }
      samman_vehicle_diesel_settings: {
        Row: {
          created_at: string
          dammam_amount: number | null
          id: string
          jubail_amount: number | null
          organization_id: string
          other_amount: number | null
          riyadh_amount: number | null
          vehicle_name: string
          vehicle_type: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          dammam_amount?: number | null
          id?: string
          jubail_amount?: number | null
          organization_id: string
          other_amount?: number | null
          riyadh_amount?: number | null
          vehicle_name: string
          vehicle_type?: string | null
        }
        Update: {
          created_at?: string
          dammam_amount?: number | null
          id?: string
          jubail_amount?: number | null
          organization_id?: string
          other_amount?: number | null
          riyadh_amount?: number | null
          vehicle_name?: string
          vehicle_type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "samman_vehicle_diesel_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      site_visits: {
        Row: {
          city: string | null
          country: string | null
          created_at: string
          id: string
          ip: string | null
          isp: string | null
          latitude: number | null
          longitude: number | null
          path: string | null
          referrer: string | null
          region: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          isp?: string | null
          latitude?: number | null
          longitude?: number | null
          path?: string | null
          referrer?: string | null
          region?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          city?: string | null
          country?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          isp?: string | null
          latitude?: number | null
          longitude?: number | null
          path?: string | null
          referrer?: string | null
          region?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      smart_journal_account_order: {
        Row: {
          account_order: string[]
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          account_order?: string[]
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          account_order?: string[]
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      smart_journal_account_visibility: {
        Row: {
          account_id: string
          created_at: string
          id: string
          is_visible: boolean
          organization_id: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          id?: string
          is_visible?: boolean
          organization_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          id?: string
          is_visible?: boolean
          organization_id?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_journal_account_visibility_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_journal_account_visibility_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_journal_drafts: {
        Row: {
          account_code: string
          account_id: string
          account_name: string
          created_at: string
          credit: number | null
          debit: number | null
          description: string | null
          id: string
          organization_id: string | null
          session_id: string
          sort_order: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_code: string
          account_id: string
          account_name: string
          created_at?: string
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          organization_id?: string | null
          session_id: string
          sort_order?: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          account_code?: string
          account_id?: string
          account_name?: string
          created_at?: string
          credit?: number | null
          debit?: number | null
          description?: string | null
          id?: string
          organization_id?: string | null
          session_id?: string
          sort_order?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "smart_journal_drafts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "smart_journal_drafts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      smart_journal_templates: {
        Row: {
          created_at: string
          description: string | null
          entry_lines: NonNullable<Json>
          id: string
          is_default: boolean | null
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          entry_lines?: NonNullable<Json>
          id?: string
          is_default?: boolean | null
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string | null
          entry_lines?: NonNullable<Json>
          id?: string
          is_default?: boolean | null
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      spare_parts: {
        Row: {
          category: string | null
          code: string
          created_at: string | null
          description: string | null
          id: string
          location: string | null
          min_quantity: number | null
          name: string
          organization_id: string | null
          quantity: number | null
          total_maintenance_used: number
          total_purchased: number
          unit_price: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          code: string
          created_at?: string | null
          description?: string | null
          id?: string
          location?: string | null
          min_quantity?: number | null
          name: string
          organization_id?: string | null
          quantity?: number | null
          total_maintenance_used?: number
          total_purchased?: number
          unit_price?: number | null
          updated_at?: string | null
        }
        Update: {
          category?: string | null
          code?: string
          created_at?: string | null
          description?: string | null
          id?: string
          location?: string | null
          min_quantity?: number | null
          name?: string
          organization_id?: string | null
          quantity?: number | null
          total_maintenance_used?: number
          total_purchased?: number
          unit_price?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "spare_parts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      spare_parts_purchases: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          invoice_number: string | null
          organization_id: string | null
          purchase_date: string
          quantity: number
          spare_part_id: string
          supplier: string | null
          total_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          invoice_number?: string | null
          organization_id?: string | null
          purchase_date: string
          quantity: number
          spare_part_id: string
          supplier?: string | null
          total_price: number
          unit_price: number
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          invoice_number?: string | null
          organization_id?: string | null
          purchase_date?: string
          quantity?: number
          spare_part_id?: string
          supplier?: string | null
          total_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "spare_parts_purchases_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spare_parts_purchases_spare_part_id_fkey"
            columns: ["spare_part_id"]
            isOneToOne: false
            referencedRelation: "spare_parts"
            referencedColumns: ["id"]
          },
        ]
      }
      stock_transactions: {
        Row: {
          created_at: string | null
          created_by: string | null
          id: string
          notes: string | null
          organization_id: string | null
          quantity: number
          reference_id: string | null
          reference_type: string | null
          spare_part_id: string
          transaction_date: string
          type: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          quantity: number
          reference_id?: string | null
          reference_type?: string | null
          spare_part_id: string
          transaction_date: string
          type: string
        }
        Update: {
          created_at?: string | null
          created_by?: string | null
          id?: string
          notes?: string | null
          organization_id?: string | null
          quantity?: number
          reference_id?: string | null
          reference_type?: string | null
          spare_part_id?: string
          transaction_date?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_transactions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "stock_transactions_spare_part_id_fkey"
            columns: ["spare_part_id"]
            isOneToOne: false
            referencedRelation: "spare_parts"
            referencedColumns: ["id"]
          },
        ]
      }
      suppliers: {
        Row: {
          address: string | null
          commercial_registration: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          name: string
          name_en: string | null
          organization_id: string | null
          phone: string | null
          tax_number: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          name_en?: string | null
          organization_id?: string | null
          phone?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          name_en?: string | null
          organization_id?: string | null
          phone?: string | null
          tax_number?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transfer_request_items: {
        Row: {
          account_id: string | null
          amount: number
          created_at: string
          description: string
          has_tax: boolean | null
          id: string
          is_tax_row: boolean | null
          parent_item_id: string | null
          serial_number: number
          transfer_request_id: string
        }
        ComputedFields: never
        Insert: {
          account_id?: string | null
          amount: number
          created_at?: string
          description: string
          has_tax?: boolean | null
          id?: string
          is_tax_row?: boolean | null
          parent_item_id?: string | null
          serial_number: number
          transfer_request_id: string
        }
        Update: {
          account_id?: string | null
          amount?: number
          created_at?: string
          description?: string
          has_tax?: boolean | null
          id?: string
          is_tax_row?: boolean | null
          parent_item_id?: string | null
          serial_number?: number
          transfer_request_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfer_request_items_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_request_items_parent_item_id_fkey"
            columns: ["parent_item_id"]
            isOneToOne: false
            referencedRelation: "transfer_request_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_request_items_transfer_request_id_fkey"
            columns: ["transfer_request_id"]
            isOneToOne: false
            referencedRelation: "transfer_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      transfer_requests: {
        Row: {
          approved_at: string | null
          approved_by: string | null
          created_at: string
          created_by: string | null
          id: string
          journal_entry_id: string | null
          notes: string | null
          organization_id: string | null
          posted_at: string | null
          posted_by: string | null
          request_date: string
          request_number: number
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          request_date?: string
          request_number?: number
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          approved_at?: string | null
          approved_by?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          journal_entry_id?: string | null
          notes?: string | null
          organization_id?: string | null
          posted_at?: string | null
          posted_by?: string | null
          request_date?: string
          request_number?: number
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transfer_requests_journal_entry_id_fkey"
            columns: ["journal_entry_id"]
            isOneToOne: false
            referencedRelation: "journal_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transfer_requests_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_client_prices: {
        Row: {
          client_id: string
          created_at: string
          created_by: string
          id: string
          item_name: string
          organization_id: string
          price: number
          unit: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          client_id: string
          created_at?: string
          created_by?: string
          id?: string
          item_name: string
          organization_id: string
          price: number
          unit?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          created_by?: string
          id?: string
          item_name?: string
          organization_id?: string
          price?: number
          unit?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_client_prices_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "transport_clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "transport_client_prices_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_clients: {
        Row: {
          address: string | null
          commercial_registration: string | null
          created_at: string
          created_by: string
          delivery_commission: number
          driver_commission: number
          email: string | null
          id: string
          name: string
          notes: string | null
          organization_id: string
          phone: string | null
          tax_number: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string
          created_by?: string
          delivery_commission?: number
          driver_commission?: number
          email?: string | null
          id?: string
          name: string
          notes?: string | null
          organization_id: string
          phone?: string | null
          tax_number?: string | null
          updated_at?: string
        }
        Update: {
          address?: string | null
          commercial_registration?: string | null
          created_at?: string
          created_by?: string
          delivery_commission?: number
          driver_commission?: number
          email?: string | null
          id?: string
          name?: string
          notes?: string | null
          organization_id?: string
          phone?: string | null
          tax_number?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_clients_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_commission_rules: {
        Row: {
          amount: number
          created_at: string
          created_by: string
          from_location: string | null
          id: string
          max_weight: number | null
          min_weight: number
          organization_id: string
          to_location: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          created_by?: string
          from_location?: string | null
          id?: string
          max_weight?: number | null
          min_weight: number
          organization_id: string
          to_location?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string
          from_location?: string | null
          id?: string
          max_weight?: number | null
          min_weight?: number
          organization_id?: string
          to_location?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transport_commission_rules_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_load_contacts: {
        Row: {
          created_at: string
          created_by: string
          id: string
          kind: string
          name: string
          organization_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          id?: string
          kind: string
          name: string
          organization_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          id?: string
          kind?: string
          name?: string
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_load_contacts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      transport_loads: {
        Row: {
          client_name: string | null
          commission: number
          created_at: string
          created_by: string
          delivery_date: string
          delivery_weight: number
          driver_name: string
          from_location: string | null
          id: string
          invoice_number: string
          loading_date: string
          organization_id: string
          supplier_name: string
          to_location: string | null
          vehicle_number: string
        }
        ComputedFields: never
        Insert: {
          client_name?: string | null
          commission: number
          created_at?: string
          created_by?: string
          delivery_date: string
          delivery_weight: number
          driver_name: string
          from_location?: string | null
          id?: string
          invoice_number: string
          loading_date: string
          organization_id: string
          supplier_name: string
          to_location?: string | null
          vehicle_number: string
        }
        Update: {
          client_name?: string | null
          commission?: number
          created_at?: string
          created_by?: string
          delivery_date?: string
          delivery_weight?: number
          driver_name?: string
          from_location?: string | null
          id?: string
          invoice_number?: string
          loading_date?: string
          organization_id?: string
          supplier_name?: string
          to_location?: string | null
          vehicle_number?: string
        }
        Relationships: [
          {
            foreignKeyName: "transport_loads_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_balance_entries: {
        Row: {
          account_id: string
          branch_id: string | null
          closing_balance: number | null
          closing_credit: number | null
          closing_debit: number | null
          created_at: string | null
          id: string
          opening_balance: number | null
          opening_credit: number | null
          opening_debit: number | null
          organization_id: string | null
          period_credit: number | null
          period_debit: number | null
          period_end: string
          period_start: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          branch_id?: string | null
          closing_balance?: number | null
          closing_credit?: number | null
          closing_debit?: number | null
          created_at?: string | null
          id?: string
          opening_balance?: number | null
          opening_credit?: number | null
          opening_debit?: number | null
          organization_id?: string | null
          period_credit?: number | null
          period_debit?: number | null
          period_end: string
          period_start: string
          updated_at?: string | null
        }
        Update: {
          account_id?: string
          branch_id?: string | null
          closing_balance?: number | null
          closing_credit?: number | null
          closing_debit?: number | null
          created_at?: string | null
          id?: string
          opening_balance?: number | null
          opening_credit?: number | null
          opening_debit?: number | null
          organization_id?: string | null
          period_credit?: number | null
          period_debit?: number | null
          period_end?: string
          period_start?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trial_balance_entries_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trial_balance_entries_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      useful_links: {
        Row: {
          color: string | null
          created_at: string
          created_by: string | null
          description: string | null
          icon: string | null
          id: string
          organization_id: string | null
          title: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          organization_id?: string | null
          title: string
          updated_at?: string
          url: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          icon?: string | null
          id?: string
          organization_id?: string | null
          title?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "useful_links_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_module_permissions: {
        Row: {
          can_create: boolean | null
          can_delete: boolean | null
          can_edit: boolean | null
          can_view: boolean | null
          created_at: string | null
          id: string
          module_name: string
          updated_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          can_create?: boolean | null
          can_delete?: boolean | null
          can_edit?: boolean | null
          can_view?: boolean | null
          created_at?: string | null
          id?: string
          module_name: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          can_create?: boolean | null
          can_delete?: boolean | null
          can_edit?: boolean | null
          can_view?: boolean | null
          created_at?: string | null
          id?: string
          module_name?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_organizations: {
        Row: {
          created_at: string | null
          id: string
          organization_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          organization_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          organization_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_organizations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string | null
          id: string
          organization_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          organization_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          organization_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      vehicles: {
        Row: {
          color: string | null
          created_at: string | null
          current_mileage: number | null
          driver_name: string | null
          id: string
          last_oil_change_date: string | null
          last_oil_change_mileage: number | null
          license_plate: string
          model: string
          notes: string | null
          organization_id: string | null
          status: string | null
          updated_at: string | null
          year: number
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string | null
          current_mileage?: number | null
          driver_name?: string | null
          id?: string
          last_oil_change_date?: string | null
          last_oil_change_mileage?: number | null
          license_plate: string
          model: string
          notes?: string | null
          organization_id?: string | null
          status?: string | null
          updated_at?: string | null
          year: number
        }
        Update: {
          color?: string | null
          created_at?: string | null
          current_mileage?: number | null
          driver_name?: string | null
          id?: string
          last_oil_change_date?: string | null
          last_oil_change_mileage?: number | null
          license_plate?: string
          model?: string
          notes?: string | null
          organization_id?: string | null
          status?: string | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "vehicles_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      watched_accounts: {
        Row: {
          account_id: string
          created_at: string
          created_by: string | null
          id: string
          organization_id: string | null
        }
        ComputedFields: never
        Insert: {
          account_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          organization_id?: string | null
        }
        Update: {
          account_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          organization_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "watched_accounts_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "chart_of_accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "watched_accounts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_accounts: {
        Row: {
          account_type: string
          code: string
          id: string
          name: string
          parent_id: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          account_type: string
          code: string
          id?: string
          name: string
          parent_id?: string | null
          workspace_id: string
        }
        Update: {
          account_type?: string
          code?: string
          id?: string
          name?: string
          parent_id?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_accounts_parent_id_workspace_id_fkey"
            columns: ["parent_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "workspace_accounts"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "workspace_accounts_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "accounting_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_journal_lines: {
        Row: {
          account_id: string
          credit: number
          debit: number
          description: string
          id: string
          journal_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          account_id: string
          credit?: number
          debit?: number
          description?: string
          id?: string
          journal_id: string
          workspace_id: string
        }
        Update: {
          account_id?: string
          credit?: number
          debit?: number
          description?: string
          id?: string
          journal_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_journal_lines_account_id_workspace_id_fkey"
            columns: ["account_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "workspace_accounts"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "workspace_journal_lines_journal_id_workspace_id_fkey"
            columns: ["journal_id", "workspace_id"]
            isOneToOne: false
            referencedRelation: "workspace_journals"
            referencedColumns: ["id", "workspace_id"]
          },
          {
            foreignKeyName: "workspace_journal_lines_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "accounting_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_journals: {
        Row: {
          created_at: string
          created_by: string
          date: string
          description: string
          entry_number: string
          id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          date: string
          description: string
          entry_number: string
          id?: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string
          date?: string
          description?: string
          entry_number?: string
          id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_journals_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "accounting_workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      zatca_certificates: {
        Row: {
          binary_security_token: string
          certificate_type: string
          common_name: string | null
          created_at: string
          created_by: string | null
          csr_pem: string | null
          environment: string
          id: string
          is_active: boolean
          label: string
          notes: string | null
          organization_id: string | null
          private_key_pem: string
          secret: string
          updated_at: string
          valid_from: string | null
          valid_to: string | null
        }
        ComputedFields: never
        Insert: {
          binary_security_token: string
          certificate_type?: string
          common_name?: string | null
          created_at?: string
          created_by?: string | null
          csr_pem?: string | null
          environment?: string
          id?: string
          is_active?: boolean
          label: string
          notes?: string | null
          organization_id?: string | null
          private_key_pem: string
          secret: string
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Update: {
          binary_security_token?: string
          certificate_type?: string
          common_name?: string | null
          created_at?: string
          created_by?: string | null
          csr_pem?: string | null
          environment?: string
          id?: string
          is_active?: boolean
          label?: string
          notes?: string | null
          organization_id?: string | null
          private_key_pem?: string
          secret?: string
          updated_at?: string
          valid_from?: string | null
          valid_to?: string | null
        }
        Relationships: []
      }
      zatca_invoices: {
        Row: {
          buyer_address: Json | null
          buyer_name: string | null
          buyer_vat: string | null
          cleared_at: string | null
          created_at: string
          created_by: string | null
          currency: string
          discount_amount: number
          environment: string
          icv: number
          id: string
          invoice_hash: string | null
          invoice_number: string
          invoice_subtype: string
          invoice_type: string
          invoice_uuid: string
          issue_date: string
          issue_time: string
          items: NonNullable<Json>
          notes: string | null
          organization_id: string | null
          pih: string | null
          qr_base64: string | null
          rejection_reason: string | null
          reported_at: string | null
          seller_address: Json | null
          seller_crn: string | null
          seller_name: string
          seller_vat: string
          signed_xml: string | null
          status: string
          subtotal: number
          tax_amount: number
          total_with_tax: number
          updated_at: string
          xml_content: string | null
          zatca_response: Json | null
          zatca_uuid: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_address?: Json | null
          buyer_name?: string | null
          buyer_vat?: string | null
          cleared_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_amount?: number
          environment?: string
          icv?: number
          id?: string
          invoice_hash?: string | null
          invoice_number: string
          invoice_subtype?: string
          invoice_type?: string
          invoice_uuid?: string
          issue_date?: string
          issue_time?: string
          items?: NonNullable<Json>
          notes?: string | null
          organization_id?: string | null
          pih?: string | null
          qr_base64?: string | null
          rejection_reason?: string | null
          reported_at?: string | null
          seller_address?: Json | null
          seller_crn?: string | null
          seller_name: string
          seller_vat: string
          signed_xml?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          total_with_tax?: number
          updated_at?: string
          xml_content?: string | null
          zatca_response?: Json | null
          zatca_uuid?: string | null
        }
        Update: {
          buyer_address?: Json | null
          buyer_name?: string | null
          buyer_vat?: string | null
          cleared_at?: string | null
          created_at?: string
          created_by?: string | null
          currency?: string
          discount_amount?: number
          environment?: string
          icv?: number
          id?: string
          invoice_hash?: string | null
          invoice_number?: string
          invoice_subtype?: string
          invoice_type?: string
          invoice_uuid?: string
          issue_date?: string
          issue_time?: string
          items?: NonNullable<Json>
          notes?: string | null
          organization_id?: string | null
          pih?: string | null
          qr_base64?: string | null
          rejection_reason?: string | null
          reported_at?: string | null
          seller_address?: Json | null
          seller_crn?: string | null
          seller_name?: string
          seller_vat?: string
          signed_xml?: string | null
          status?: string
          subtotal?: number
          tax_amount?: number
          total_with_tax?: number
          updated_at?: string
          xml_content?: string | null
          zatca_response?: Json | null
          zatca_uuid?: string | null
        }
        Relationships: []
      }
      zatca_settings: {
        Row: {
          additional_number: string | null
          building_number: string | null
          city: string | null
          country_code: string | null
          created_at: string
          crn: string | null
          device_common_name: string | null
          device_serial_number: string | null
          district: string | null
          egs_model: string | null
          environment: string
          id: string
          invoice_counter: number
          invoice_prefix: string | null
          is_active: boolean
          logo_url: string | null
          organization_id: string | null
          plot_identification: string | null
          postal_code: string | null
          seller_name_ar: string | null
          seller_name_en: string | null
          street_name: string | null
          updated_at: string
          vat_number: string | null
        }
        ComputedFields: never
        Insert: {
          additional_number?: string | null
          building_number?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          crn?: string | null
          device_common_name?: string | null
          device_serial_number?: string | null
          district?: string | null
          egs_model?: string | null
          environment?: string
          id?: string
          invoice_counter?: number
          invoice_prefix?: string | null
          is_active?: boolean
          logo_url?: string | null
          organization_id?: string | null
          plot_identification?: string | null
          postal_code?: string | null
          seller_name_ar?: string | null
          seller_name_en?: string | null
          street_name?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          additional_number?: string | null
          building_number?: string | null
          city?: string | null
          country_code?: string | null
          created_at?: string
          crn?: string | null
          device_common_name?: string | null
          device_serial_number?: string | null
          district?: string | null
          egs_model?: string | null
          environment?: string
          id?: string
          invoice_counter?: number
          invoice_prefix?: string | null
          is_active?: boolean
          logo_url?: string | null
          organization_id?: string | null
          plot_identification?: string | null
          postal_code?: string | null
          seller_name_ar?: string | null
          seller_name_en?: string | null
          street_name?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      zatca_submissions: {
        Row: {
          cleared_invoice: string | null
          created_at: string
          created_by: string | null
          duration_ms: number | null
          environment: string
          errors: Json | null
          id: string
          invoice_id: string | null
          message: string | null
          organization_id: string | null
          qr_code: string | null
          request_payload: Json | null
          response_payload: Json | null
          result: string | null
          status_code: number | null
          submission_type: string
          warnings: Json | null
          zatca_uuid: string | null
        }
        ComputedFields: never
        Insert: {
          cleared_invoice?: string | null
          created_at?: string
          created_by?: string | null
          duration_ms?: number | null
          environment?: string
          errors?: Json | null
          id?: string
          invoice_id?: string | null
          message?: string | null
          organization_id?: string | null
          qr_code?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          result?: string | null
          status_code?: number | null
          submission_type: string
          warnings?: Json | null
          zatca_uuid?: string | null
        }
        Update: {
          cleared_invoice?: string | null
          created_at?: string
          created_by?: string | null
          duration_ms?: number | null
          environment?: string
          errors?: Json | null
          id?: string
          invoice_id?: string | null
          message?: string | null
          organization_id?: string | null
          qr_code?: string | null
          request_payload?: Json | null
          response_payload?: Json | null
          result?: string | null
          status_code?: number | null
          submission_type?: string
          warnings?: Json | null
          zatca_uuid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "zatca_submissions_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "zatca_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_samman_shipment: {
        Args: { p_changes: Json; p_shipment_id: string }
        Returns: undefined
      }
      calculate_account_level: { Args: { account_id: string }; Returns: number }
      can_access_accounting_workspace: {
        Args: { p_action?: string; p_workspace: string }
        Returns: boolean
      }
      create_journal_entry_with_number: {
        Args: { p_date: string; p_description: string }
        Returns: {
          created_at: string
          date: string
          description: string
          entry_number: string
          id: string
        }[]
      }
      delete_empty_chart_accounts: {
        Args: { p_confirm?: boolean; p_organization_id: string }
        Returns: {
          account_code: string
          account_id: string
          account_name: string
          deleted: boolean
        }[]
      }
      generate_company_loads_report: {
        Args: { p_organization_id?: string; p_report_date: string }
        Returns: undefined
      }
      generate_driver_commissions_report: {
        Args: { p_organization_id?: string; p_report_date: string }
        Returns: undefined
      }
      generate_loads_report: {
        Args: {
          p_company_id: string
          p_end_date: string
          p_organization_id?: string
          p_start_date: string
        }
        Returns: string
      }
      generate_universal_serial: { Args: { prefix: string }; Returns: string }
      get_user_organization: { Args: { _user_id: string }; Returns: string }
      get_user_organizations: { Args: { _user_id: string }; Returns: string[] }
      get_user_role: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      hr_employee_account: {
        Args: { p_create?: boolean; p_employee_id: string }
        Returns: string
      }
      hr_post_journal: {
        Args: {
          p_amount: number
          p_date: string
          p_description?: string
          p_employee_id: string
          p_event: string
          p_preview?: boolean
          p_reference?: string
        }
        Returns: Json
      }
      initialize_organization_chart_of_accounts: {
        Args: { p_organization_id: string }
        Returns: undefined
      }
      is_org_admin: { Args: { _user_id: string }; Returns: boolean }
      list_backup_storage_objects: {
        Args: { _limit: number; _offset: number }
        Returns: {
          bucket_id: string
          mimetype: string
          name: string
          size: number
        }[]
      }
      next_advance_number: { Args: Record<PropertyKey, never>; Returns: string }
      register_premium_load: { Args: { p_load: Json }; Returns: string }
      register_standard_load: { Args: { p_load: Json }; Returns: string }
      save_workspace_journal: {
        Args: {
          p_date: string
          p_description: string
          p_journal?: string
          p_lines: Json
          p_workspace: string
        }
        Returns: string
      }
      update_omar_quick_entry: {
        Args: {
          p_amount: number
          p_date: string
          p_description: string
          p_entry_id: string
          p_expense_id?: string
        }
        Returns: undefined
      }
      user_in_org: {
        Args: { _org_id: string; _user_id: string }
        Returns: boolean
      }
      verify_delivery_system_user: {
        Args: { p_password: string; p_username: string }
        Returns: boolean
      }
      workspace_trial_balance: {
        Args: { p_from?: string; p_to?: string; p_workspace: string }
        Returns: {
          account_id: string
          account_type: string
          closing: number
          code: string
          credit: number
          debit: number
          name: string
          opening: number
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "manager" | "employee" | "accountant"
      driver_commission_type:
        | "fixed"
        | "weight_less_40"
        | "weight_40_44"
        | "weight_44_49"
        | "weight_more_49"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "manager", "employee", "accountant"],
      driver_commission_type: [
        "fixed",
        "weight_less_40",
        "weight_40_44",
        "weight_44_49",
        "weight_more_49",
      ],
    },
  },
} as const
