-- Add archived flags to reference tables.
-- Products, suppliers and customers are never deleted once they may be
-- referenced elsewhere (units, shipments, sales) — they are archived
-- instead. See CLAUDE.md.

alter table products add column archived boolean not null default false;
alter table suppliers add column archived boolean not null default false;
alter table customers add column archived boolean not null default false;
