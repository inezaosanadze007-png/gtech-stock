import { ka } from "@/lib/i18n/ka";
import { CustomerForm } from "@/components/customers/customer-form";

export default function NewStorePage() {
  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.stores.add}</h1>
      <CustomerForm />
    </div>
  );
}
