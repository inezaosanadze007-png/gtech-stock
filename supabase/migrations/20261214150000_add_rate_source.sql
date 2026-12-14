-- Rates are now always typed in by hand (see CLAUDE.md "Currency" — no
-- more NBG/Frankfurter auto-fetch). This records where each stored rate
-- came from; always 'manual' today, left open (no check constraint) so
-- other sources can be added later without another migration.

alter table shipments add column rate_source text not null default 'manual';
alter table supplier_payments add column rate_source text not null default 'manual';
alter table shipment_costs add column rate_source text not null default 'manual';
alter table sales add column rate_source text not null default 'manual';
