import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { ProductForm } from "@/components/products/product-form";

export default async function EditProductPage({
  params,
}: PageProps<"/products/[id]">) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (!product) notFound();

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.products.edit}</h1>
      <ProductForm product={product} />
    </div>
  );
}
