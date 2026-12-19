-- Multi-tenancy, step 3: the org-aware helper + the real RLS rewrite.
-- get_current_org_id() is security definer so it can read
-- organization_members without going through that table's own RLS —
-- doing it any other way would make organization_members' policy call
-- a function that queries organization_members, which recurses.
--
-- All app code today selects/inserts/updates tables with no explicit
-- organization_id filter or value (see app/actions/*.ts and the
-- import_* functions in 20261214160000_import_functions.sql) — that
-- continues to work unchanged: selects/updates are scoped by these RLS
-- policies, and inserts get organization_id for free from the column
-- default added below.

create or replace function get_current_org_id()
returns uuid
language sql
security definer
stable
set search_path = public
as $$
  select organization_id
  from organization_members
  where user_id = auth.uid()
  limit 1;
$$;

grant execute on function get_current_org_id() to authenticated;

-- ---------------------------------------------------------------------
-- Column defaults — inserts that don't set organization_id explicitly
-- get the caller's org automatically.
-- ---------------------------------------------------------------------

alter table suppliers alter column organization_id set default get_current_org_id();
alter table customers alter column organization_id set default get_current_org_id();
alter table products alter column organization_id set default get_current_org_id();
alter table shipments alter column organization_id set default get_current_org_id();
alter table cost_types alter column organization_id set default get_current_org_id();
alter table shipment_costs alter column organization_id set default get_current_org_id();
alter table supplier_payments alter column organization_id set default get_current_org_id();
alter table units alter column organization_id set default get_current_org_id();
alter table sales alter column organization_id set default get_current_org_id();
alter table sale_items alter column organization_id set default get_current_org_id();
alter table warranty_claims alter column organization_id set default get_current_org_id();
alter table settings alter column organization_id set default get_current_org_id();

-- ---------------------------------------------------------------------
-- organizations / organization_members policies, now that the helper
-- exists. Replaces the temporary non-recursive "own_membership" policy
-- from the previous migration with the real org-scoped one.
-- ---------------------------------------------------------------------

create policy "org_select" on organizations
  for select to authenticated
  using (id = get_current_org_id());

drop policy "own_membership" on organization_members;

create policy "org_members_select" on organization_members
  for select to authenticated
  using (organization_id = get_current_org_id());

-- ---------------------------------------------------------------------
-- Business tables — drop the old "any authenticated user, any row"
-- policy, replace with "only rows in the caller's organization".
-- ---------------------------------------------------------------------

drop policy "authenticated_all" on settings;
create policy "org_scoped_all" on settings
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on suppliers;
create policy "org_scoped_all" on suppliers
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on customers;
create policy "org_scoped_all" on customers
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on products;
create policy "org_scoped_all" on products
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on shipments;
create policy "org_scoped_all" on shipments
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on cost_types;
create policy "org_scoped_all" on cost_types
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on shipment_costs;
create policy "org_scoped_all" on shipment_costs
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on supplier_payments;
create policy "org_scoped_all" on supplier_payments
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on units;
create policy "org_scoped_all" on units
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on sales;
create policy "org_scoped_all" on sales
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on sale_items;
create policy "org_scoped_all" on sale_items
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());

drop policy "authenticated_all" on warranty_claims;
create policy "org_scoped_all" on warranty_claims
  for all to authenticated
  using (organization_id = get_current_org_id())
  with check (organization_id = get_current_org_id());
