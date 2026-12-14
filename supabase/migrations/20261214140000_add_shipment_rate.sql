-- Shipments need their own USD/GEL rate: the editable, NBG-sourced
-- starting rate used to convert direct unit cost to GEL before any
-- supplier payment exists. See CLAUDE.md "Landed cost".

alter table shipments add column rate numeric(14, 6) not null check (rate > 0);
