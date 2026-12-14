"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";
import type { WarrantyClaimStatus } from "@/lib/database.types";

export type ActionResult = { error: string } | { ok: true; id: string };

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

// Terminal states — reaching one of these stamps closed_date (once), moving
// back out of one clears it. See CLAUDE.md "Key behaviour".
const CLOSED_STATUSES: WarrantyClaimStatus[] = ["repaired", "replaced", "refunded", "rejected"];

export type CreateWarrantyClaimInput = {
  unitId: string;
  dateReceived: string;
  issue: string;
};

export async function createWarrantyClaim(input: CreateWarrantyClaimInput): Promise<ActionResult> {
  const issue = input.issue.trim();
  if (!input.unitId || !input.dateReceived || !issue) {
    return { error: ka.common.requiredField };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warranty_claims")
    .insert({
      unit_id: input.unitId,
      date_received: input.dateReceived,
      issue,
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: data.id };
}

export type UpdateWarrantyClaimInput = {
  status: WarrantyClaimStatus;
  resolution: string;
};

export async function updateWarrantyClaim(
  claimId: string,
  input: UpdateWarrantyClaimInput,
): Promise<ActionResult> {
  const supabase = await createClient();

  const { data: claim } = await supabase
    .from("warranty_claims")
    .select("unit_id, closed_date")
    .eq("id", claimId)
    .single();
  if (!claim) return { error: ka.common.saveError };

  const closed = CLOSED_STATUSES.includes(input.status);
  const closedDate = closed ? (claim.closed_date ?? todayIso()) : null;

  const { error } = await supabase
    .from("warranty_claims")
    .update({
      status: input.status,
      resolution: input.resolution.trim() || null,
      closed_date: closedDate,
    })
    .eq("id", claimId);

  if (error) return { error: ka.common.saveError };

  // units has no "refunded" status — a refund maps to "returned" (money and
  // unit both came back). See CLAUDE.md "Key behaviour".
  if (input.status === "replaced") {
    await supabase.from("units").update({ status: "replaced" }).eq("id", claim.unit_id);
  } else if (input.status === "refunded") {
    await supabase.from("units").update({ status: "returned" }).eq("id", claim.unit_id);
  }

  return { ok: true, id: claimId };
}
