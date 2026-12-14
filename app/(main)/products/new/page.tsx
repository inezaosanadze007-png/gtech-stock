import { ka } from "@/lib/i18n/ka";
import { ProductForm } from "@/components/products/product-form";

export default function NewProductPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.products.add}</h1>
      <ProductForm />
    </div>
  );
}
