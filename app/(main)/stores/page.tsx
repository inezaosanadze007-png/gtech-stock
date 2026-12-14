import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { CustomerList } from "@/components/customers/customer-list";

export default async function StoresPage() {
  const supabase = await createClient();
  const { data: customers } = await supabase
    .from("customers")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">{ka.stores.title}</h1>
        <Link
          href="/stores/new"
          className="rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-white hover:bg-accent-dark"
        >
          {ka.common.add}
        </Link>
      </div>

      <CustomerList customers={customers ?? []} />
    </div>
  );
}
