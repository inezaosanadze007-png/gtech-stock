"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import type { AllocationMethod } from "@/lib/database.types";

export type SettingsInput = {
  vatRegistered: boolean;
  defaultAllocation: AllocationMethod;
  defaultWarrantyMonths: number;
};

export type ActionResult = { error: string } | { ok: true };

export async function updateSettings(input: SettingsInput): Promise<ActionResult> {
  if (
    !Number.isInteger(input.defaultWarrantyMonths) ||
    input.defaultWarrantyMonths <= 0
  ) {
    return { error: ka.common.requiredField };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("settings")
    .update({
      vat_registered: input.vatRegistered,
      default_allocation: input.defaultAllocation,
      default_warranty_months: input.defaultWarrantyMonths,
    })
    .eq("id", true);

  if (error) return { error: ka.common.saveError };
  return { ok: true };
}
