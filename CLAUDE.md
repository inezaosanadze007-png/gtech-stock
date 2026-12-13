# GTech Stock — project spec

## What this is
Stock, sales and warranty tracking app for GTech Distribution, a Georgian tech hardware distributor (SSDs and similar). Used by 2 people on phones and laptops with ONE shared login.

## Rules
- UI language: Georgian (ka). All labels, buttons and messages in Georgian. Code, comments and database names in English.
- Dates shown as DD.MM.YYYY. Money with 2 decimals, ₾ for GEL, $ for USD.
- Mobile-first: large tap targets, every main action within 2 taps of the home screen.
- Keep it simple. Do not add features beyond this spec without asking.
- Never commit secrets. Keys live only in .env.local. Never expose the Supabase secret/service role key to the browser.
- At the end of each phase run `npm run build` and fix every error before saying the phase is done.
- Before big changes, explain the plan and wait for my OK.

## Stack
Next.js (App Router, TypeScript), Tailwind CSS, Supabase (Postgres + Auth), @zxing/browser for camera barcode scanning, SheetJS (xlsx) for Excel import. Hosted on Vercel.

## Auth
One shared email + password account in Supabase Auth. Public sign-up disabled. Every page except /login requires login. Row Level Security on every table: only authenticated users can read or write.

## Currency
- Purchases in USD, sales in GEL. Store both.
- Rate source: official National Bank of Georgia (NBG) rate, GEL per 1 USD, from the NBG public JSON API on nbg.gov.ge. Verify the current endpoint before coding. Fallback: api.frankfurter.dev with provider NBG.
- Cache rates in exchange_rates by date. Weekends and holidays use the most recent earlier published rate.
- Every money row saves: amount, currency, rate used, rate date, amount_gel. Never recalculate old transactions with new rates.
- I can manually override the rate on any transaction (e.g. my bank's actual rate).

## Landed cost
- A shipment = one purchase from one supplier. Status: draft -> finalized.
- Direct cost per unit: supplier price in USD -> GEL at the shipment rate. If the supplier was paid in several parts, use the weighted average rate of those payments.
- Indirect shipment costs use cost types from the cost_types table. Never hard-code cost types; I add, rename, reorder and archive them in settings.
- Default cost types (from my spreadsheet ხარჯთაღრიცხვა): ბანკის საკომისიო (bank fee, default USD), გადასახადები (taxes and customs, GEL), ტრანსპორტირება (transport, GEL), სხვა ხარჯი (other, GEL), გაუთვალისწინებელი ხარჯი (unforeseen, GEL). Also seed იმპორტის დღგ (import VAT, GEL, is_import_vat = true).
- Each cost line has its own amount, currency, date, rate and note. The same type can appear more than once in a shipment.
- A shipment can have several products. Shipment costs are entered once and split across ALL units of ALL products in it.
- Allocation per shipment: by_value (default, proportional to unit GEL cost) or by_quantity (equal split).
- Setting vat_registered: if true, costs whose type has is_import_vat are recorded but NOT added to landed cost (recoverable). If false, it is added.
- landed_cost_gel = unit_cost_gel + allocated share. Totals must match exactly; put any rounding remainder on the last unit.
- While a shipment is draft, any change recalculates allocation. Finalizing locks it.

## Data model
- settings (one row): vat_registered, default_allocation, default_warranty_months
- suppliers: name, country, contact, notes
- customers (stores): name, tax_id, contact_person, phone, address, notes
- products: brand, model, name, capacity, barcode (EAN/UPC, unique, nullable), warranty_months, notes
- shipments: supplier_id, date, supplier_invoice_no, allocation_method, status, notes
- cost_types: name_ka, default_currency, include_in_landed_cost (default true), is_import_vat, sort_order, archived
- shipment_costs: shipment_id, cost_type_id, amount, currency, date, rate, amount_gel, note
- supplier_payments: shipment_id, date, amount_usd, rate, amount_gel
- units: serial (unique, required), product_id, shipment_id, unit_cost_usd, rate, unit_cost_gel, allocated_cost_gel, landed_cost_gel, status (in_stock, sold, returned, in_repair, replaced, written_off)
- sales: customer_id, date, invoice_no, rate, notes
- sale_items: sale_id, unit_id (unique), price_gel, price_usd, warranty_end
- warranty_claims: unit_id, date_received, issue, status (open, sent_to_supplier, repaired, replaced, refunded, rejected), resolution, closed_date
- exchange_rates: date (primary key), usd_gel, source

## Key behaviour
- Scanner works on iPhone Safari and Android Chrome. Also accepts typing and USB/Bluetooth scanners (keyboard input). Vibrate or beep on a successful scan.
- Duplicate serial: block it, with a Georgian error saying where that serial already is.
- Selling a serial that is not in_stock: block it and explain why.
- Lookup of a serial not in the database: show clearly that it is not a GTech unit.
- Serial lookup is the most important screen: fast, one tap from home.
