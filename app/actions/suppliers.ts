"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";

export type SupplierInput = {
  name: string;
  country: string;
  contact: string;
  notes: string;
};

export type ActionResult = { error: string } | { ok: true; id: string };

function validate(input: SupplierInput): string | null {
  if (!input.name.trim()) return ka.common.requiredField;
  return null;
}

export async function createSupplier(input: SupplierInput): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("suppliers")
    .insert({
      name: input.name.trim(),
      country: input.country.trim() || null,
      contact: input.contact.trim() || null,
      notes: input.notes.trim() || null,
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: data.id };
}

export async function updateSupplier(
  id: string,
  input: SupplierInput,
): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("suppliers")
    .update({
      name: input.name.trim(),
      country: input.country.trim() || null,
      contact: input.contact.trim() || null,
      notes: input.notes.trim() || null,
    })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}

export async function setSupplierArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("suppliers")
    .update({ archived })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}
