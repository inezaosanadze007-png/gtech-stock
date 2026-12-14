"use server";

import { createClient } from "@/lib/supabase/server";
import { ka } from "@/lib/i18n/ka";

export type ProductInput = {
  brand: string;
  model: string;
  name: string;
  capacity: string;
  barcode: string;
  warrantyMonths: number;
  notes: string;
};

export type ActionResult = { error: string } | { ok: true; id: string };

function validate(input: ProductInput): string | null {
  if (!input.brand.trim()) return ka.common.requiredField;
  if (!input.model.trim()) return ka.common.requiredField;
  if (!input.name.trim()) return ka.common.requiredField;
  if (!Number.isInteger(input.warrantyMonths) || input.warrantyMonths <= 0) {
    return ka.common.requiredField;
  }
  return null;
}

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .insert({
      brand: input.brand.trim(),
      model: input.model.trim(),
      name: input.name.trim(),
      capacity: input.capacity.trim() || null,
      barcode: input.barcode.trim() || null,
      warranty_months: input.warrantyMonths,
      notes: input.notes.trim() || null,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") return { error: ka.products.duplicateBarcode };
    return { error: ka.common.saveError };
  }

  return { ok: true, id: data.id };
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<ActionResult> {
  const validationError = validate(input);
  if (validationError) return { error: validationError };

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({
      brand: input.brand.trim(),
      model: input.model.trim(),
      name: input.name.trim(),
      capacity: input.capacity.trim() || null,
      barcode: input.barcode.trim() || null,
      warranty_months: input.warrantyMonths,
      notes: input.notes.trim() || null,
    })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") return { error: ka.products.duplicateBarcode };
    return { error: ka.common.saveError };
  }

  return { ok: true, id };
}

export async function setProductArchived(
  id: string,
  archived: boolean,
): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ archived })
    .eq("id", id);

  if (error) return { error: ka.common.saveError };
  return { ok: true, id };
}
