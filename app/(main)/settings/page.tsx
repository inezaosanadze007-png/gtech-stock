import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { SettingsForm } from "@/components/settings/settings-form";
import { CostTypesManager } from "@/components/settings/cost-types-manager";

export default async function SettingsPage() {
  const supabase = await createClient();

  const [{ data: settings }, { data: costTypes }] = await Promise.all([
    supabase.from("settings").select("*").eq("id", true).single(),
    supabase.from("cost_types").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-8 p-4 md:p-8">
      <h1 className="text-xl font-semibold text-zinc-900">{ka.settings.title}</h1>

      {settings && <SettingsForm settings={settings} />}

      <CostTypesManager costTypes={costTypes ?? []} />

      <Link
        href="/settings/import"
        className="block rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-center text-sm font-medium text-zinc-700 hover:bg-zinc-50"
      >
        {ka.import.title}
      </Link>
    </div>
  );
}
