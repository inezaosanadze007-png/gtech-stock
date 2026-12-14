// Server-only: the rate suggestion shown when entering a new transaction
// is simply the most recently entered rate across every transaction kind
// that carries one. See CLAUDE.md "Currency" — rates are always typed in
// manually now; this is just a convenient starting point, never saved
// without the user seeing and confirming it.

import { createClient } from "@/lib/supabase/server";

type RateRow = { rate: number; created_at: string };

export async function getLastUsedRate(): Promise<number | null> {
  const supabase = await createClient();

  const [shipments, payments, costs, sales] = await Promise.all([
    supabase
      .from("shipments")
      .select("rate, created_at")
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("supplier_payments")
      .select("rate, created_at")
      .order("created_at", { ascending: false })
      .limit(1),
    // GEL cost lines store an unused rate=1 placeholder — only USD lines
    // carry a genuinely typed-in rate.
    supabase
      .from("shipment_costs")
      .select("rate, created_at")
      .eq("currency", "USD")
      .order("created_at", { ascending: false })
      .limit(1),
    supabase
      .from("sales")
      .select("rate, created_at")
      .order("created_at", { ascending: false })
      .limit(1),
  ]);

  const candidates: RateRow[] = [shipments, payments, costs, sales].flatMap(
    (result) => result.data ?? [],
  );

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return candidates[0].rate;
}
