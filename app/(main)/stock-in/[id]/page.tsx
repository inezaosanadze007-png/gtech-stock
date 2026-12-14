import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ShipmentHeader } from "@/components/stock-in/shipment-header";
import { UnitsSection } from "@/components/stock-in/units-section";
import { PaymentsSection } from "@/components/stock-in/payments-section";
import { CostsSection } from "@/components/stock-in/costs-section";
import { Summary } from "@/components/stock-in/summary";
import { FinalizeButton } from "@/components/stock-in/finalize-button";

export default async function ShipmentPage({ params }: PageProps<"/stock-in/[id]">) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: shipment } = await supabase.from("shipments").select("*").eq("id", id).single();
  if (!shipment) notFound();

  const [
    { data: suppliers },
    { data: supplier },
    { data: products },
    { data: units },
    { data: payments },
    { data: costs },
    { data: costTypes },
    { data: settings },
  ] = await Promise.all([
    supabase.from("suppliers").select("id, name").eq("archived", false).order("name"),
    supabase.from("suppliers").select("name").eq("id", shipment.supplier_id).single(),
    supabase.from("products").select("*").eq("archived", false).order("brand").order("model"),
    supabase
      .from("units")
      .select("*")
      .eq("shipment_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("supplier_payments")
      .select("*")
      .eq("shipment_id", id)
      .order("date", { ascending: true }),
    supabase
      .from("shipment_costs")
      .select("*")
      .eq("shipment_id", id)
      .order("date", { ascending: true }),
    supabase.from("cost_types").select("*").order("sort_order", { ascending: true }),
    supabase.from("settings").select("vat_registered").eq("id", true).single(),
  ]);

  const disabled = shipment.status !== "draft";
  const totalUnitCostUsd = (units ?? []).reduce((sum, u) => sum + u.unit_cost_usd, 0);

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <ShipmentHeader
        shipment={shipment}
        supplierName={supplier?.name ?? ""}
        suppliers={suppliers ?? []}
      />

      <UnitsSection
        shipmentId={id}
        units={units ?? []}
        products={products ?? []}
        disabled={disabled}
      />

      <PaymentsSection
        shipmentId={id}
        payments={payments ?? []}
        totalUnitCostUsd={totalUnitCostUsd}
        disabled={disabled}
      />

      <CostsSection
        shipmentId={id}
        costs={costs ?? []}
        costTypes={costTypes ?? []}
        disabled={disabled}
      />

      <Summary
        units={units ?? []}
        costs={costs ?? []}
        costTypes={costTypes ?? []}
        products={products ?? []}
        vatRegistered={settings?.vat_registered ?? false}
      />

      {!disabled && <FinalizeButton shipmentId={id} />}
    </div>
  );
}
