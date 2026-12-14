import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { SaleList } from "@/components/sale/sale-list";

export default async function SalePage() {
  const supabase = await createClient();

  const [{ data: sales }, { data: customers }, { data: items }, { data: units }] =
    await Promise.all([
      supabase.from("sales").select("*"),
      supabase.from("customers").select("id, name"),
      supabase.from("sale_items").select("sale_id, unit_id, price_gel"),
      supabase.from("units").select("id, serial"),
    ]);

  const customerNameById = new Map((customers ?? []).map((c) => [c.id, c.name]));
  const serialByUnitId = new Map((units ?? []).map((u) => [u.id, u.serial]));

  const serialsById = new Map<string, string[]>();
  const totalById = new Map<string, number>();

  for (const item of items ?? []) {
    const serial = serialByUnitId.get(item.unit_id);
    if (serial) {
      const list = serialsById.get(item.sale_id) ?? [];
      list.push(serial);
      serialsById.set(item.sale_id, list);
    }
    totalById.set(item.sale_id, (totalById.get(item.sale_id) ?? 0) + item.price_gel);
  }

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">{ka.sale.title}</h1>
        <Link
          href="/sale/new"
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.sale.newSale}
        </Link>
      </div>

      <SaleList
        sales={sales ?? []}
        customerNameById={customerNameById}
        serialsById={serialsById}
        totalById={totalById}
      />
    </div>
  );
}
