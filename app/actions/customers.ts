"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";

export type CustomerInput = {
  name: string;
  taxId: string;
  contactPerson: string;
  phone: string;
  address: string;
  notes: string;
};

export type ActionResult = { error: string } | { ok: true; id: string };

function validate(input: CustomerInput): string | null {
  if (!input.name.trim()) return ka.common.requiredField;
  return null;
}

export async function createCustomer(input: CustomerInput): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("customers")
    .insert({
      name: input.name.trim(),
      tax_id: input.taxId.trim() || null,
      contact_person: input.contactPerson.trim() || null,
      phone: input.phone.trim() || null,
      address: input.address.trim() || null,
      notes: input.notes.trim() || null,
    })
    .select("id")
    .single();

  if (error) return { error: ka.common.saveError };
  return { ok: true, id: data.id };
}

export async function updateCustomer(
  id: string,
  input: CustomerInput,
): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("customers")
    .update({
      name: input.name.trim(),
      tax_id: input.taxId.trim() || null,
      contact_person: input.contactPerson.trim() || null,
      phone: input.phone.trim() || null,
      address: input.address.trim() || null,
      notes: input.notes.trim() || null,
    })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}

export async function setCustomerArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("customers")
    .update({ archived })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}
