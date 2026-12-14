"use server";

import { getLastUsedRate as fetchLastUsedRate } from "@/lib/exchange-rate/last-used-rate";

export async function getLastUsedRate(): Promise<number | null> {
  return fetchLastUsedRate();
}
