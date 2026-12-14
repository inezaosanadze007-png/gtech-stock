import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { ShipmentForm } from "@/components/stock-in/shipment-form";

export default async function NewShipmentPage() {
  const supabase = await createClient();

  const [{ data: suppliers }, { data: settings }] = await Promise.all([
    supabase
      .from("suppliers")
      .select("id, name")
      .eq("archived", false)
      .order("name", { ascending: true }),
    supabase.from("settings").select("default_allocation").eq("id", true).single(),
  ]);

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.stockIn.newShipment}</h1>
      <ShipmentForm
        suppliers={suppliers ?? []}
        defaultAllocation={settings?.default_allocation ?? "by_value"}
      />
    </div>
  );
}
