import { ka } from "@/lib/i18n/ka";
import { SupplierForm } from "@/components/suppliers/supplier-form";

export default function NewSupplierPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.suppliers.add}</h1>
      <SupplierForm />
    </div>
  );
}
