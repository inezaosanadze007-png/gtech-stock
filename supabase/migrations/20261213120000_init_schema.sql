-- GTech Stock: initial schema
-- Stock, sales and warranty tracking for GTech Distribution.
-- See CLAUDE.md for the full spec this schema implements.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- updated_at trigger
-- ---------------------------------------------------------------------

create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- settings (single row)
-- ---------------------------------------------------------------------

create table settings (
  id boolean primary key default true check (id),
  vat_registered boolean not null default false,
  default_allocation text not null default 'by_value'
    check (default_allocation in ('by_value', 'by_quantity')),
  default_warranty_months integer not null default 36
    check (default_warranty_months > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_settings_updated_at
  before update on settings
  for each row execute function set_updated_at();

insert into settings (id, vat_registered, default_allocation, default_warranty_months)
values (true, false, 'by_value', 36);

-- ---------------------------------------------------------------------
-- suppliers
-- ---------------------------------------------------------------------

create table suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  country text,
  contact text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_suppliers_updated_at
  before update on suppliers
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- customers (stores)
-- ---------------------------------------------------------------------

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  tax_id text,
  contact_person text,
  phone text,
  address text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_customers_updated_at
  before update on customers
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- products
-- ---------------------------------------------------------------------

create table products (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  name text not null,
  capacity text,
  barcode text unique,
  warranty_months integer not null default 36
    check (warranty_months > 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_products_updated_at
  before update on products
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- shipments
-- ---------------------------------------------------------------------

create table shipments (
  id uuid primary key default gen_random_uuid(),
  supplier_id uuid not null references suppliers(id) on delete restrict,
  date date not null,
  supplier_invoice_no text,
  allocation_method text not null default 'by_value'
    check (allocation_method in ('by_value', 'by_quantity')),
  status text not null default 'draft'
    check (status in ('draft', 'finalized')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_shipments_supplier on shipments(supplier_id);
create index idx_shipments_date on shipments(date);

create trigger trg_shipments_updated_at
  before update on shipments
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- cost_types
-- ---------------------------------------------------------------------

create table cost_types (
  id uuid primary key default gen_random_uuid(),
  name_ka text not null,
  default_currency text not null check (default_currency in ('USD', 'GEL')),
  include_in_landed_cost boolean not null default true,
  is_import_vat boolean not null default false,
  sort_order integer not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_cost_types_updated_at
  before update on cost_types
  for each row execute function set_updated_at();

insert into cost_types (name_ka, default_currency, include_in_landed_cost, is_import_vat, sort_order) values
  ('ბანკის საკომისიო', 'USD', true, false, 1),
  ('გადასახადები', 'GEL', true, false, 2),
  ('ტრანსპორტირება', 'GEL', true, false, 3),
  ('სხვა ხარჯი', 'GEL', true, false, 4),
  ('გაუთვალისწინებელი ხარჯი', 'GEL', true, false, 5),
  ('იმპორტის დღგ', 'GEL', true, true, 6);

-- ---------------------------------------------------------------------
-- shipment_costs
-- ---------------------------------------------------------------------

create table shipment_costs (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references shipments(id) on delete cascade,
  cost_type_id uuid not null references cost_types(id) on delete restrict,
  amount numeric(14, 2) not null check (amount >= 0),
  currency text not null check (currency in ('USD', 'GEL')),
  date date not null,
  rate numeric(14, 6) not null check (rate > 0),
  amount_gel numeric(14, 2) not null check (amount_gel >= 0),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_shipment_costs_shipment on shipment_costs(shipment_id);
create index idx_shipment_costs_cost_type on shipment_costs(cost_type_id);

create trigger trg_shipment_costs_updated_at
  before update on shipment_costs
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- supplier_payments
-- ---------------------------------------------------------------------

create table supplier_payments (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references shipments(id) on delete cascade,
  date date not null,
  amount_usd numeric(14, 2) not null check (amount_usd > 0),
  rate numeric(14, 6) not null check (rate > 0),
  amount_gel numeric(14, 2) not null check (amount_gel > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_supplier_payments_shipment on supplier_payments(shipment_id);

create trigger trg_supplier_payments_updated_at
  before update on supplier_payments
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- units
-- ---------------------------------------------------------------------

create table units (
  id uuid primary key default gen_random_uuid(),
  serial text not null unique,
  product_id uuid not null references products(id) on delete restrict,
  shipment_id uuid not null references shipments(id) on delete restrict,
  unit_cost_usd numeric(14, 2) not null check (unit_cost_usd >= 0),
  rate numeric(14, 6) not null check (rate > 0),
  unit_cost_gel numeric(14, 2) not null check (unit_cost_gel >= 0),
  allocated_cost_gel numeric(14, 2) not null default 0 check (allocated_cost_gel >= 0),
  landed_cost_gel numeric(14, 2) not null check (landed_cost_gel >= 0),
  status text not null default 'in_stock'
    check (status in ('in_stock', 'sold', 'returned', 'in_repair', 'replaced', 'written_off')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_units_serial on units(serial);
create index idx_units_product on units(product_id);
create index idx_units_shipment on units(shipment_id);
create index idx_units_status on units(status);

create trigger trg_units_updated_at
  before update on units
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- sales
-- ---------------------------------------------------------------------

create table sales (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete restrict,
  date date not null,
  invoice_no text,
  rate numeric(14, 6) not null check (rate > 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_sales_customer on sales(customer_id);
create index idx_sales_date on sales(date);

create trigger trg_sales_updated_at
  before update on sales
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- sale_items
-- ---------------------------------------------------------------------

create table sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales(id) on delete cascade,
  unit_id uuid not null unique references units(id) on delete restrict,
  price_gel numeric(14, 2) not null check (price_gel >= 0),
  price_usd numeric(14, 2) check (price_usd >= 0),
  warranty_end date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_sale_items_sale on sale_items(sale_id);

create trigger trg_sale_items_updated_at
  before update on sale_items
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- warranty_claims
-- ---------------------------------------------------------------------

create table warranty_claims (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references units(id) on delete restrict,
  date_received date not null,
  issue text not null,
  status text not null default 'open'
    check (status in ('open', 'sent_to_supplier', 'repaired', 'replaced', 'refunded', 'rejected')),
  resolution text,
  closed_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_warranty_claims_unit on warranty_claims(unit_id);
create index idx_warranty_claims_status on warranty_claims(status);

create trigger trg_warranty_claims_updated_at
  before update on warranty_claims
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- exchange_rates
-- ---------------------------------------------------------------------

create table exchange_rates (
  date date primary key,
  usd_gel numeric(14, 6) not null check (usd_gel > 0),
  source text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_exchange_rates_updated_at
  before update on exchange_rates
  for each row execute function set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security — authenticated users only, on every table
-- ---------------------------------------------------------------------

alter table settings enable row level security;
alter table suppliers enable row level security;
alter table customers enable row level security;
alter table products enable row level security;
alter table shipments enable row level security;
alter table cost_types enable row level security;
alter table shipment_costs enable row level security;
alter table supplier_payments enable row level security;
alter table units enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table warranty_claims enable row level security;
alter table exchange_rates enable row level security;

create policy "authenticated_all" on settings for all to authenticated using (true) with check (true);
create policy "authenticated_all" on suppliers for all to authenticated using (true) with check (true);
create policy "authenticated_all" on customers for all to authenticated using (true) with check (true);
create policy "authenticated_all" on products for all to authenticated using (true) with check (true);
create policy "authenticated_all" on shipments for all to authenticated using (true) with check (true);
create policy "authenticated_all" on cost_types for all to authenticated using (true) with check (true);
create policy "authenticated_all" on shipment_costs for all to authenticated using (true) with check (true);
create policy "authenticated_all" on supplier_payments for all to authenticated using (true) with check (true);
create policy "authenticated_all" on units for all to authenticated using (true) with check (true);
create policy "authenticated_all" on sales for all to authenticated using (true) with check (true);
create policy "authenticated_all" on sale_items for all to authenticated using (true) with check (true);
create policy "authenticated_all" on warranty_claims for all to authenticated using (true) with check (true);
create policy "authenticated_all" on exchange_rates for all to authenticated using (true) with check (true);
