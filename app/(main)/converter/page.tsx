import { ka } from "@/lib/i18n/ka";
import { ConverterForm } from "@/components/exchange-rate/converter-form";

export default function ConverterPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <h1 className="text-xl font-semibold text-zinc-900">{ka.exchangeRate.title}</h1>
      <ConverterForm />
    </div>
  );
}
