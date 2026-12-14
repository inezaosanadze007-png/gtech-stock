import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { SaleForm } from "@/components/sale/sale-form";

export default async function NewSalePage() {
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("id, name")
    .eq("archived", false)
    .order("name", { ascending: true });

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.sale.newSale}</h1>
      <SaleForm customers={customers ?? []} />
    </div>
  );
}
