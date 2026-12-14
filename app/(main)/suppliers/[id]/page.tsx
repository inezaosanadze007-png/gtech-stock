import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { SupplierForm } from "@/components/suppliers/supplier-form";

export default async function EditSupplierPage({
  params,
}: PageProps<"/suppliers/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: supplier } = await supabase
    .from("suppliers")
    .select("*")
    .eq("id", id)
    .single();

  if (!supplier) notFound();

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.suppliers.edit}</h1>
      <SupplierForm supplier={supplier} />
    </div>
  );
}
