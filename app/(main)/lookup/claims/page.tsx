import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import { ClaimsList } from "@/components/lookup/claims-list";

export default async function WarrantyClaimsPage() {
  const supabase = await createClient();
  const { data: claims } = await supabase
    .from("warranty_claims")
    .select("*, units(serial, products(brand, model))")
    .order("date_received", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl p-4 md:p-8">
      <h1 className="mb-4 text-xl font-semibold text-zinc-900">{ka.warrantyClaims.title}</h1>
      <ClaimsList claims={claims ?? []} />
    </div>
  );
}
