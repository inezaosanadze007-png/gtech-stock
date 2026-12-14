"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import type { Currency } from "@/lib/database.types";

export type CostTypeInput = {
  nameKa: string;
  defaultCurrency: Currency;
  includeInLandedCost: boolean;
  isImportVat: boolean;
};

export type ActionResult = { error: string } | { ok: true };

export async function createCostType(input: CostTypeInput): Promise<ActionResult> {
  if (!input.nameKa.trim()) return { error: ka.common.requiredField };

  const supabase = await createClient();

  const { data: last } = await supabase
    .from("cost_types")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { error } = await supabase.from("cost_types").insert({
    name_ka: input.nameKa.trim(),
    default_currency: input.defaultCurrency,
    include_in_landed_cost: input.includeInLandedCost,
    is_import_vat: input.isImportVat,
    sort_order: (last?.sort_order ?? 0) + 1,
  });

  if (error) return { error: ka.common.saveError };
  return { ok: true };
}

export async function updateCostType(
  id: string,
  input: CostTypeInput,
): Promise<ActionResult> {
  if (!input.nameKa.trim()) return { error: ka.common.requiredField };

  const supabase = await createClient();
  const { error } = await supabase
    .from("cost_types")
    .update({
      name_ka: input.nameKa.trim(),
      default_currency: input.defaultCurrency,
      include_in_landed_cost: input.includeInLandedCost,
      is_import_vat: input.isImportVat,
    })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true };
}

export async function setCostTypeArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cost_types")
    .update({ archived })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true };
}

export async function moveCostType(
  id: string,
  direction: "up" | "down",
): Promise<ActionResult> {
  const supabase = await createClient();
  const { data: rows, error: fetchError } = await supabase
    .from("cost_types")
    .select("id, sort_order")
    .order("sort_order", { ascending: true });

  if (fetchError || !rows) return { error: ka.common.saveError };

  const index = rows.findIndex((row) => row.id === id);
  const swapIndex = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || swapIndex < 0 || swapIndex >= rows.length) {
    return { ok: true };
  }

  const current = rows[index];
  const neighbor = rows[swapIndex];

  const [{ error: error1 }, { error: error2 }] = await Promise.all([
    supabase
      .from("cost_types")
      .update({ sort_order: neighbor.sort_order })
      .eq("id", current.id),
    supabase
      .from("cost_types")
      .update({ sort_order: current.sort_order })
      .eq("id", neighbor.id),
  ]);

  if (error1 || error2) return { error: ka.common.saveError };
  return { ok: true };
}
