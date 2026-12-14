import { ka } from "@/lib/i18n/ka";
import { ImportScreen } from "@/components/import/import-screen";

export default function ImportPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <h1 className="text-xl font-semibold text-zinc-900">{ka.import.title}</h1>
      <ImportScreen />
    </div>
  );
}
