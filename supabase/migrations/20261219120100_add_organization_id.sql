-- Multi-tenancy, step 2: organization_id on every business table.
-- Added nullable -> backfilled to the one seeded org -> set not null ->
-- FK'd, so this is safe to run against the existing data: no row is ever
-- without a value, and no table is briefly unconstrained.
-- No default value yet: get_current_org_id() (next migration) doesn't
-- exist yet, and these columns are filled explicitly below anyway.

-- ---------------------------------------------------------------------
-- suppliers
-- ---------------------------------------------------------------------

alter table suppliers add column organization_id uuid;
update suppliers set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table suppliers alter column organization_id set not null;
alter table suppliers add constraint suppliers_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_suppliers_organization on suppliers(organization_id);

-- ---------------------------------------------------------------------
-- customers
-- ---------------------------------------------------------------------

alter table customers add column organization_id uuid;
update customers set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table customers alter column organization_id set not null;
alter table customers add constraint customers_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_customers_organization on customers(organization_id);

-- ---------------------------------------------------------------------
-- products — barcode uniqueness becomes per-organization
-- ---------------------------------------------------------------------

alter table products add column organization_id uuid;
update products set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table products alter column organization_id set not null;
alter table products add constraint products_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_products_organization on products(organization_id);

alter table products drop constraint products_barcode_key;
alter table products add constraint products_organization_id_barcode_key
  unique (organization_id, barcode);

-- ---------------------------------------------------------------------
-- shipments
-- ---------------------------------------------------------------------

alter table shipments add column organization_id uuid;
update shipments set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table shipments alter column organization_id set not null;
alter table shipments add constraint shipments_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_shipments_organization on shipments(organization_id);

-- ---------------------------------------------------------------------
-- cost_types
-- ---------------------------------------------------------------------

alter table cost_types add column organization_id uuid;
update cost_types set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table cost_types alter column organization_id set not null;
alter table cost_types add constraint cost_types_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_cost_types_organization on cost_types(organization_id);

-- ---------------------------------------------------------------------
-- shipment_costs
-- ---------------------------------------------------------------------

alter table shipment_costs add column organization_id uuid;
update shipment_costs set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table shipment_costs alter column organization_id set not null;
alter table shipment_costs add constraint shipment_costs_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_shipment_costs_organization on shipment_costs(organization_id);

-- ---------------------------------------------------------------------
-- supplier_payments
-- ---------------------------------------------------------------------

alter table supplier_payments add column organization_id uuid;
update supplier_payments set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table supplier_payments alter column organization_id set not null;
alter table supplier_payments add constraint supplier_payments_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_supplier_payments_organization on supplier_payments(organization_id);

-- ---------------------------------------------------------------------
-- units — serial uniqueness becomes per-organization. idx_units_serial
-- (plain, non-unique index on serial alone) is kept as-is: serial lookup
-- is the most important screen in the app and should stay a direct
-- index hit, not a scan that leads with organization_id.
-- ---------------------------------------------------------------------

alter table units add column organization_id uuid;
update units set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table units alter column organization_id set not null;
alter table units add constraint units_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_units_organization on units(organization_id);

alter table units drop constraint units_serial_key;
alter table units add constraint units_organization_id_serial_key
  unique (organization_id, serial);

-- ---------------------------------------------------------------------
-- sales
-- ---------------------------------------------------------------------

alter table sales add column organization_id uuid;
update sales set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table sales alter column organization_id set not null;
alter table sales add constraint sales_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_sales_organization on sales(organization_id);

-- ---------------------------------------------------------------------
-- sale_items — unit_id stays globally unique: it already identifies a
-- single, already-org-scoped unit, so no change needed there.
-- ---------------------------------------------------------------------

alter table sale_items add column organization_id uuid;
update sale_items set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table sale_items alter column organization_id set not null;
alter table sale_items add constraint sale_items_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_sale_items_organization on sale_items(organization_id);

-- ---------------------------------------------------------------------
-- warranty_claims
-- ---------------------------------------------------------------------

alter table warranty_claims add column organization_id uuid;
update warranty_claims set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table warranty_claims alter column organization_id set not null;
alter table warranty_claims add constraint warranty_claims_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete restrict;
create index idx_warranty_claims_organization on warranty_claims(organization_id);

-- ---------------------------------------------------------------------
-- settings — was a single global row (id boolean primary key default
-- true). Becomes one row per organization, keyed by organization_id.
-- ---------------------------------------------------------------------

alter table settings add column organization_id uuid;
update settings set organization_id = (select id from organizations where name = 'GTech Distribution');
alter table settings alter column organization_id set not null;

alter table settings drop constraint settings_pkey;
alter table settings drop column id;

alter table settings add constraint settings_pkey primary key (organization_id);
alter table settings add constraint settings_organization_id_fkey
  foreign key (organization_id) references organizations(id) on delete cascade;
