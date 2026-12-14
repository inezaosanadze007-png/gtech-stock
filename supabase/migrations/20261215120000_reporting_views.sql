-- Reporting views for /reports (see app/actions/reports.ts and
-- lib/reports/aggregate.ts). Each view centralizes exactly one
-- non-trivial derived figure so every report reads it from one place
-- instead of recomputing it. security_invoker so RLS is evaluated as the
-- calling role, matching the existing "authenticated_all" policies.

-- One row per sold unit. Feeds the summary cards, the monthly chart,
-- margin-by-product and revenue/margin-by-store.
create or replace view v_sale_item_margins
with (security_invoker = true) as
select
  si.id as sale_item_id,
  s.id as sale_id,
  s.date as sale_date,
  s.customer_id,
  c.name as customer_name,
  u.id as unit_id,
  u.serial,
  u.product_id,
  (p.brand || ' ' || p.model) as product_label,
  sh.supplier_id,
  si.price_gel,
  u.landed_cost_gel,
  (si.price_gel - u.landed_cost_gel) as margin_gel
from sale_items si
join sales s on s.id = si.sale_id
join customers c on c.id = s.customer_id
join units u on u.id = si.unit_id
join products p on p.id = u.product_id
join shipments sh on sh.id = u.shipment_id;

grant select on v_sale_item_margins to authenticated;

-- One row per unit currently in stock. days_in_stock is based on the
-- shipment's date, not units.created_at — for Excel-imported historical
-- stock, created_at is the import timestamp, not the real receiving
-- date, so created_at would misreport every imported unit's age. Feeds
-- the stock-value card, units-in-stock card, and slow-stock table.
create or replace view v_stock_snapshot
with (security_invoker = true) as
select
  u.id as unit_id,
  u.serial,
  u.product_id,
  (p.brand || ' ' || p.model) as product_label,
  sh.supplier_id,
  sup.name as supplier_name,
  sh.id as shipment_id,
  sh.date as shipment_date,
  u.landed_cost_gel,
  (current_date - sh.date) as days_in_stock
from units u
join products p on p.id = u.product_id
join shipments sh on sh.id = u.shipment_id
join suppliers sup on sup.id = sh.supplier_id
where u.status = 'in_stock';

grant select on v_stock_snapshot to authenticated;

-- One row per unit that was ever sold (regardless of current status),
-- with whether it has ever had a warranty claim. Feeds warranty-return-
-- rate by product and by supplier (all-time, not date-filtered — see
-- CLAUDE.md-adjacent decision in the reports plan: a short date range
-- makes a return rate noisy/misleading on small sample sizes).
-- sale_items.unit_id is unique, so this join already yields at most one
-- row per unit — no distinct needed.
create or replace view v_unit_warranty_stats
with (security_invoker = true) as
select
  u.id as unit_id,
  u.product_id,
  (p.brand || ' ' || p.model) as product_label,
  sh.supplier_id,
  sup.name as supplier_name,
  exists (select 1 from warranty_claims wc where wc.unit_id = u.id) as has_claim
from units u
join sale_items si on si.unit_id = u.id
join products p on p.id = u.product_id
join shipments sh on sh.id = u.shipment_id
join suppliers sup on sup.id = sh.supplier_id;

grant select on v_unit_warranty_stats to authenticated;
