-- Bulk import from the Excel upload screen (see app/actions/import.ts and
-- lib/import/validate-*.ts). supabase-js has no cross-statement
-- transaction, so each import type gets a plpgsql function: the app layer
-- validates every row and resolves every foreign key first, then calls
-- one of these with the whole file's worth of data. A single failing
-- insert aborts the whole function body, so the import is all-or-nothing.
-- Invoker rights — same security model as the rest of the schema, relying
-- on the existing "authenticated_all" RLS policies.

create or replace function import_products(payload jsonb)
returns void
language plpgsql
as $$
begin
  insert into products (brand, model, name, capacity, barcode, warranty_months, notes)
  select brand, model, name, capacity, barcode, warranty_months, notes
  from jsonb_to_recordset(payload) as x(
    brand text, model text, name text, capacity text, barcode text,
    warranty_months integer, notes text
  );
end;
$$;

grant execute on function import_products(jsonb) to authenticated;

create or replace function import_stores(payload jsonb)
returns void
language plpgsql
as $$
begin
  insert into customers (name, tax_id, contact_person, phone, address, notes)
  select name, tax_id, contact_person, phone, address, notes
  from jsonb_to_recordset(payload) as x(
    name text, tax_id text, contact_person text, phone text, address text, notes text
  );
end;
$$;

grant execute on function import_stores(jsonb) to authenticated;

-- payload: [{ supplier_id, date, supplier_invoice_no, rate, units: [{ product_id, serial, unit_cost_usd, rate, unit_cost_gel }] }]
create or replace function import_stock(payload jsonb)
returns void
language plpgsql
as $$
declare
  shipment_row jsonb;
  new_shipment_id uuid;
begin
  for shipment_row in select * from jsonb_array_elements(payload)
  loop
    insert into shipments (supplier_id, date, supplier_invoice_no, rate, status)
    values (
      (shipment_row->>'supplier_id')::uuid,
      (shipment_row->>'date')::date,
      shipment_row->>'supplier_invoice_no',
      (shipment_row->>'rate')::numeric,
      'finalized'
    )
    returning id into new_shipment_id;

    insert into units (serial, product_id, shipment_id, unit_cost_usd, rate, unit_cost_gel, landed_cost_gel)
    select u.serial, u.product_id, new_shipment_id, u.unit_cost_usd, u.rate, u.unit_cost_gel, u.unit_cost_gel
    from jsonb_to_recordset(shipment_row->'units') as u(
      product_id uuid, serial text, unit_cost_usd numeric, rate numeric, unit_cost_gel numeric
    );
  end loop;
end;
$$;

grant execute on function import_stock(jsonb) to authenticated;

-- payload: [{ customer_id, date, invoice_no, rate, items: [{ unit_id, price_gel, price_usd, warranty_end }] }]
create or replace function import_sales(payload jsonb)
returns void
language plpgsql
as $$
declare
  sale_row jsonb;
  new_sale_id uuid;
  item record;
begin
  for sale_row in select * from jsonb_array_elements(payload)
  loop
    insert into sales (customer_id, date, invoice_no, rate)
    values (
      (sale_row->>'customer_id')::uuid,
      (sale_row->>'date')::date,
      sale_row->>'invoice_no',
      (sale_row->>'rate')::numeric
    )
    returning id into new_sale_id;

    for item in
      select * from jsonb_to_recordset(sale_row->'items') as i(
        unit_id uuid, price_gel numeric, price_usd numeric, warranty_end date
      )
    loop
      insert into sale_items (sale_id, unit_id, price_gel, price_usd, warranty_end)
      values (new_sale_id, item.unit_id, item.price_gel, item.price_usd, item.warranty_end);

      update units set status = 'sold' where id = item.unit_id;
    end loop;
  end loop;
end;
$$;

grant execute on function import_sales(jsonb) to authenticated;
