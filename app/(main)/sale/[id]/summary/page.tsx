import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { formatDate, formatRate } from "@/lib/format";
import { Summary } from "@/components/sale/summary";

export default async function SaleSummaryPage({ params }: PageProps<"/sale/[id]/summary">) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: sale } = await supabase.from("sales").select("*").eq("id", id).single();
  if (!sale) notFound();

  const [{ data: customer }, { data: items }, { data: products }] = await Promise.all([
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
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <p className="text-base font-semibold text-zinc-900">
          {customer?.name ?? ""}
          {sale.invoice_no && ` · №${sale.invoice_no}`}
        </p>
        <p className="text-sm text-zinc-500">
          {formatDate(sale.date)} · {ka.sale.rate}: {formatRate(sale.rate)}
        </p>
      </div>

      <Summary items={items ?? []} unitById={unitById} products={products ?? []} />

      <Link href="/sale" className="block text-center text-sm font-medium text-zinc-500">
        {ka.sale.backToList}
      </Link>
    </div>
  );
}
