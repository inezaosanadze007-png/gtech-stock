import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { SaleHeader } from "@/components/sale/sale-header";
import { ItemsSection } from "@/components/sale/items-section";
import { Summary } from "@/components/sale/summary";

export default async function SaleDetailPage({ params }: PageProps<"/sale/[id]">) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: sale } = await supabase.from("sales").select("*").eq("id", id).single();
  if (!sale) notFound();

  const [{ data: customers }, { data: customer }, { data: items }, { data: products }] =
    await Promise.all([
      supabase.from("customers").select("id, name").eq("archived", false).order("name"),
      supabase.from("customers").select("name").eq("id", sale.customer_id).single(),
      supabase
        .from("sale_items")
        .select("*")
        .eq("sale_id", id)
        .order("created_at", { ascending: true }),
      supabase.from("products").select("id, brand, model").order("brand").order("model"),
    ]);

  const unitIds = (items ?? []).map((i) => i.unit_id);
  const { data: units } = await supabase
    .from("units")
    .select("id, serial, landed_cost_gel, product_id")
    .in("id", unitIds.length > 0 ? unitIds : ["00000000-0000-0000-0000-000000000000"]);

  const unitById = new Map((units ?? []).map((u) => [u.id, u]));

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <SaleHeader sale={sale} customerName={customer?.name ?? ""} customers={customers ?? []} />

      <ItemsSection
        saleId={id}
        items={items ?? []}
        unitById={unitById}
        products={products ?? []}
      />

      <Summary items={items ?? []} unitById={unitById} products={products ?? []} />

      <Link
        href={`/sale/${id}/summary`}
        className="block rounded-lg bg-accent px-4 py-3.5 text-center text-base font-medium text-white hover:bg-accent-dark"
      >
        {ka.sale.finish}
      </Link>
    </div>
  );
}
