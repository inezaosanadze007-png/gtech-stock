// Hand-written to match the shape of `supabase gen types typescript`.
// Keep in sync with supabase/migrations/20261213120000_init_schema.sql
// and the multi-tenancy migrations (20261219120000_create_organizations.sql,
// 20261219120100_add_organization_id.sql, 20261219120200_org_scoped_rls.sql).
// Regenerate with the Supabase CLI once the project is linked:
//   supabase gen types typescript --linked > lib/database.types.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AllocationMethod = "by_value" | "by_quantity";
export type Currency = "USD" | "GEL";
export type ShipmentStatus = "draft" | "finalized";
export type UnitStatus =
  | "in_stock"
  | "sold"
  | "returned"
  | "in_repair"
  | "replaced"
  | "written_off";
export type WarrantyClaimStatus =
  | "open"
  | "sent_to_supplier"
  | "repaired"
  | "replaced"
  | "refunded"
  | "rejected";
export type MemberRole = "owner" | "staff" | "viewer";

export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          organization_id: string;
          user_id: string;
          role: MemberRole;
          created_at: string;
        };
        Insert: {
          organization_id: string;
          user_id: string;
          role: MemberRole;
          created_at?: string;
        };
        Update: {
          organization_id?: string;
          user_id?: string;
          role?: MemberRole;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organization_members_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      settings: {
        Row: {
          organization_id: string;
          vat_registered: boolean;
          default_allocation: AllocationMethod;
          default_warranty_months: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          organization_id?: string;
          vat_registered?: boolean;
          default_allocation?: AllocationMethod;
          default_warranty_months?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          organization_id?: string;
          vat_registered?: boolean;
          default_allocation?: AllocationMethod;
          default_warranty_months?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "settings_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: true;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      suppliers: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          country: string | null;
          contact: string | null;
          notes: string | null;
          archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          name: string;
          country?: string | null;
          contact?: string | null;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          country?: string | null;
          contact?: string | null;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "suppliers_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      customers: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          tax_id: string | null;
          contact_person: string | null;
          phone: string | null;
          address: string | null;
          notes: string | null;
          archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          name: string;
          tax_id?: string | null;
          contact_person?: string | null;
          phone?: string | null;
          address?: string | null;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          tax_id?: string | null;
          contact_person?: string | null;
          phone?: string | null;
          address?: string | null;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "customers_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      products: {
        Row: {
          id: string;
          organization_id: string;
          brand: string;
          model: string;
          name: string;
          capacity: string | null;
          barcode: string | null;
          warranty_months: number;
          notes: string | null;
          archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          brand: string;
          model: string;
          name: string;
          capacity?: string | null;
          barcode?: string | null;
          warranty_months?: number;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          brand?: string;
          model?: string;
          name?: string;
          capacity?: string | null;
          barcode?: string | null;
          warranty_months?: number;
          notes?: string | null;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      shipments: {
        Row: {
          id: string;
          organization_id: string;
          supplier_id: string;
          date: string;
          supplier_invoice_no: string | null;
          allocation_method: AllocationMethod;
          rate: number;
          rate_source: string;
          status: ShipmentStatus;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          supplier_id: string;
          date: string;
          supplier_invoice_no?: string | null;
          allocation_method?: AllocationMethod;
          rate: number;
          rate_source?: string;
          status?: ShipmentStatus;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          supplier_id?: string;
          date?: string;
          supplier_invoice_no?: string | null;
          allocation_method?: AllocationMethod;
          rate?: number;
          rate_source?: string;
          status?: ShipmentStatus;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shipments_supplier_id_fkey";
            columns: ["supplier_id"];
            isOneToOne: false;
            referencedRelation: "suppliers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipments_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      cost_types: {
        Row: {
          id: string;
          organization_id: string;
          name_ka: string;
          default_currency: Currency;
          include_in_landed_cost: boolean;
          is_import_vat: boolean;
          sort_order: number;
          archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          name_ka: string;
          default_currency: Currency;
          include_in_landed_cost?: boolean;
          is_import_vat?: boolean;
          sort_order?: number;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name_ka?: string;
          default_currency?: Currency;
          include_in_landed_cost?: boolean;
          is_import_vat?: boolean;
          sort_order?: number;
          archived?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "cost_types_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      shipment_costs: {
        Row: {
          id: string;
          organization_id: string;
          shipment_id: string;
          cost_type_id: string;
          amount: number;
          currency: Currency;
          date: string;
          rate: number;
          rate_source: string;
          amount_gel: number;
          note: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          shipment_id: string;
          cost_type_id: string;
          amount: number;
          currency: Currency;
          date: string;
          rate: number;
          rate_source?: string;
          amount_gel: number;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          shipment_id?: string;
          cost_type_id?: string;
          amount?: number;
          currency?: Currency;
          date?: string;
          rate?: number;
          rate_source?: string;
          amount_gel?: number;
          note?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "shipment_costs_shipment_id_fkey";
            columns: ["shipment_id"];
            isOneToOne: false;
            referencedRelation: "shipments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipment_costs_cost_type_id_fkey";
            columns: ["cost_type_id"];
            isOneToOne: false;
            referencedRelation: "cost_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "shipment_costs_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      supplier_payments: {
        Row: {
          id: string;
          organization_id: string;
          shipment_id: string;
          date: string;
          amount_usd: number;
          rate: number;
          rate_source: string;
          amount_gel: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          shipment_id: string;
          date: string;
          amount_usd: number;
          rate: number;
          rate_source?: string;
          amount_gel: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          shipment_id?: string;
          date?: string;
          amount_usd?: number;
          rate?: number;
          rate_source?: string;
          amount_gel?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "supplier_payments_shipment_id_fkey";
            columns: ["shipment_id"];
            isOneToOne: false;
            referencedRelation: "shipments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "supplier_payments_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      units: {
        Row: {
          id: string;
          organization_id: string;
          serial: string;
          product_id: string;
          shipment_id: string;
          unit_cost_usd: number;
          rate: number;
          unit_cost_gel: number;
          allocated_cost_gel: number;
          landed_cost_gel: number;
          status: UnitStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          serial: string;
          product_id: string;
          shipment_id: string;
          unit_cost_usd: number;
          rate: number;
          unit_cost_gel: number;
          allocated_cost_gel?: number;
          landed_cost_gel: number;
          status?: UnitStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          serial?: string;
          product_id?: string;
          shipment_id?: string;
          unit_cost_usd?: number;
          rate?: number;
          unit_cost_gel?: number;
          allocated_cost_gel?: number;
          landed_cost_gel?: number;
          status?: UnitStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "units_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "units_shipment_id_fkey";
            columns: ["shipment_id"];
            isOneToOne: false;
            referencedRelation: "shipments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "units_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      sales: {
        Row: {
          id: string;
          organization_id: string;
          customer_id: string;
          date: string;
          invoice_no: string | null;
          rate: number;
          rate_source: string;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          customer_id: string;
          date: string;
          invoice_no?: string | null;
          rate: number;
          rate_source?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          customer_id?: string;
          date?: string;
          invoice_no?: string | null;
          rate?: number;
          rate_source?: string;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sales_customer_id_fkey";
            columns: ["customer_id"];
            isOneToOne: false;
            referencedRelation: "customers";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sales_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      sale_items: {
        Row: {
          id: string;
          organization_id: string;
          sale_id: string;
          unit_id: string;
          price_gel: number;
          price_usd: number | null;
          warranty_end: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          sale_id: string;
          unit_id: string;
          price_gel: number;
          price_usd?: number | null;
          warranty_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          sale_id?: string;
          unit_id?: string;
          price_gel?: number;
          price_usd?: number | null;
          warranty_end?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "sale_items_sale_id_fkey";
            columns: ["sale_id"];
            isOneToOne: false;
            referencedRelation: "sales";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sale_items_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: true;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "sale_items_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      warranty_claims: {
        Row: {
          id: string;
          organization_id: string;
          unit_id: string;
          date_received: string;
          issue: string;
          status: WarrantyClaimStatus;
          resolution: string | null;
          closed_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id?: string;
          unit_id: string;
          date_received: string;
          issue: string;
          status?: WarrantyClaimStatus;
          resolution?: string | null;
          closed_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          unit_id?: string;
          date_received?: string;
          issue?: string;
          status?: WarrantyClaimStatus;
          resolution?: string | null;
          closed_date?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "warranty_claims_unit_id_fkey";
            columns: ["unit_id"];
            isOneToOne: false;
            referencedRelation: "units";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "warranty_claims_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      v_sale_item_margins: {
        Row: {
          sale_item_id: string;
          sale_id: string;
          sale_date: string;
          customer_id: string;
          customer_name: string;
          unit_id: string;
          serial: string;
          product_id: string;
          product_label: string;
          supplier_id: string;
          price_gel: number;
          landed_cost_gel: number;
          margin_gel: number;
        };
        Relationships: [];
      };
      v_stock_snapshot: {
        Row: {
          unit_id: string;
          serial: string;
          product_id: string;
          product_label: string;
          supplier_id: string;
          supplier_name: string;
          shipment_id: string;
          shipment_date: string;
          landed_cost_gel: number;
          days_in_stock: number;
        };
        Relationships: [];
      };
      v_unit_warranty_stats: {
        Row: {
          unit_id: string;
          product_id: string;
          product_label: string;
          supplier_id: string;
          supplier_name: string;
          has_claim: boolean;
        };
        Relationships: [];
      };
    };
    Functions: {
      get_current_org_id: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      import_products: {
        Args: { payload: Json };
        Returns: void;
      };
      import_stores: {
        Args: { payload: Json };
        Returns: void;
      };
      import_stock: {
        Args: { payload: Json };
        Returns: void;
      };
      import_sales: {
        Args: { payload: Json };
        Returns: void;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
