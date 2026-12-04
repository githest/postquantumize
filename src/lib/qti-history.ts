import { createClient } from "@supabase/supabase-js";
import type { QTIResult, NewsBaseline } from "./qti";

// Daily QTI snapshots live in the Supabase table `qti_history`. If the table does not
// exist yet, reads return [] and writes report the error, so the site keeps working.
//
//   create table if not exists qti_history (
//     day date primary key,
//     score int not null,
//     signals jsonb not null,
//     created_at timestamptz default now()
//   );

export interface QTIPoint { day: string; score: number; signals?: Record<string, number> }

function db() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function readHistory(limit = 90): Promise<QTIPoint[]> {
  const client = db();
  if (!client) return [];
  try {
    const { data, error } = await client.from("qti_history").select("day,score,signals").order("day", { ascending: false }).limit(limit);
    if (error || !data) return [];
    return (data as QTIPoint[]).reverse();
  } catch {
    return [];
  }
}

// Average weekly story count from the last 30 days of snapshots (excluding today).
export function newsBaseline(points: QTIPoint[], today: string): NewsBaseline {
  const cutoff = new Date(Date.parse(today) - 30 * 86400000).toISOString().slice(0, 10);
  const weeks = points
    .filter(p => p.day < today && p.day >= cutoff && typeof p.signals?.news7 === "number")
    .map(p => p.signals!.news7);
  return { avgWeek: weeks.length >= 7 ? weeks.reduce((a, b) => a + b, 0) / weeks.length : null, days: weeks.length };
}

export async function saveSnapshot(q: QTIResult, news7: number): Promise<string | null> {
  const client = db();
  if (!client) return "Supabase not configured";
  const day = q.computedAt.slice(0, 10);
  const signals = { ...Object.fromEntries(q.signals.map(s => [s.key, Math.round(s.value)])), news7 };
  const { error } = await client.from("qti_history").upsert({ day, score: q.score, signals }, { onConflict: "day" });
  return error ? error.message : null;
}
