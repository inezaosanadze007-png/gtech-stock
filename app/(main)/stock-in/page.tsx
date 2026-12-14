import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { ShipmentList } from "@/components/stock-in/shipment-list";

export default async function StockInPage() {
  const supabase = await createClient();

  const [{ data: shipments }, { data: suppliers }, { data: units }] = await Promise.all([
    supabase.from("shipments").select("*"),
    supabase.from("suppliers").select("id, name"),
    supabase.from("units").select("shipment_id, landed_cost_gel"),
  ]);

  const supplierNameById = new Map((suppliers ?? []).map((s) => [s.id, s.name]));
  const landedCostById = new Map<string, number>();
  for (const unit of units ?? []) {
    landedCostById.set(
      unit.shipment_id,
      (landedCostById.get(unit.shipment_id) ?? 0) + unit.landed_cost_gel,
    );
  }

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">{ka.stockIn.title}</h1>
        <Link
          href="/stock-in/new"
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.stockIn.newShipment}
        </Link>
      </div>

      <ShipmentList
        shipments={shipments ?? []}
        supplierNameById={supplierNameById}
        landedCostById={landedCostById}
      />
    </div>
  );
}
