import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { CustomerForm } from "@/components/customers/customer-form";

export default async function EditStorePage({
  params,
}: PageProps<"/stores/[id]">) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: customer }, { data: sales }] = await Promise.all([
    supabase.from("customers").select("*").eq("id", id).single(),
    supabase
      .from("sales")
      .select(
        "id, date, invoice_no, sale_items(price_gel, units(serial, products(brand, model, name)))",
      )
      .eq("customer_id", id)
      .order("date", { ascending: false }),
  ]);

  if (!customer) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-4 md:p-8">
      <div>
        <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.stores.edit}</h1>
        <CustomerForm customer={customer} />
      </div>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-zinc-900">
          {ka.stores.purchaseHistory}
        </h2>

        {!sales || sales.length === 0 ? (
          <p className="py-6 text-center text-sm text-zinc-500">
            {ka.stores.noPurchases}
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
            {sales.map((sale) =>
              sale.sale_items.map((item, index) => (
                <li key={`${sale.id}-${index}`} className="px-4 py-3.5">
                  <p className="text-sm font-medium text-zinc-900">
                    {item.units?.products?.brand} {item.units?.products?.model}
                  </p>
                  <p className="text-sm text-zinc-500">
                    {item.units?.serial} · {item.price_gel.toFixed(2)} ₾
                  </p>
                </li>
              )),
            )}
          </ul>
        )}
      </div>
    </div>
  );
}
