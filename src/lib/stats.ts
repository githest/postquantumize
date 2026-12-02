import { createClient } from "@supabase/supabase-js";

// Public numbers are only shown once they are meaningful. Below this, the
// counter stays hidden so a small early number never undersells the product.
export const MIN_SCANS_TO_SHOW = 100;

import type { ScanStats } from "./stats-shared";
export { formatCount, type ScanStats } from "./stats-shared";

export async function getScanStats(): Promise<ScanStats | null> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  try {
    const db = createClient(url, key, { auth: { persistSession: false } });
    const [all, exposed] = await Promise.all([
      db.from("scans").select("*", { count: "exact", head: true }),
      db.from("scans").select("*", { count: "exact", head: true }).eq("is_exposed", true),
    ]);
    const total = all.count ?? 0;
    if (all.error || total < MIN_SCANS_TO_SHOW) return null;
    const exp = exposed.error ? null : exposed.count ?? null;
    return { total, exposedPct: exp === null ? null : Math.round((exp / total) * 100) };
  } catch {
    return null;
  }
}
