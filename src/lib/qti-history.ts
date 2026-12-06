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

export interface Headline { t: string; u: string; s: string }
// signals holds the five signal values plus news7, and from Dec 2026 `top`: that day's
// top headlines, used by the weekly report.
export interface QTIPoint { day: string; score: number; signals?: Record<string, number> & { top?: Headline[] } }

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

export async function readRange(from: string, to: string): Promise<QTIPoint[]> {
  const client = db();
  if (!client) return [];
  try {
    const { data, error } = await client.from("qti_history").select("day,score,signals").gte("day", from).lte("day", to).order("day", { ascending: true });
    return error || !data ? [] : (data as QTIPoint[]);
  } catch {
    return [];
  }
}

export async function firstDay(): Promise<string | null> {
  const client = db();
  if (!client) return null;
  try {
    const { data } = await client.from("qti_history").select("day").order("day", { ascending: true }).limit(1);
    return data?.[0]?.day ?? null;
  } catch {
    return null;
  }
}

export async function saveSnapshot(q: QTIResult, news7: number, top: Headline[] = []): Promise<string | null> {
  const client = db();
  if (!client) return "Supabase not configured";
  const day = q.computedAt.slice(0, 10);
  const signals = { ...Object.fromEntries(q.signals.map(s => [s.key, Math.round(s.value)])), news7, top: top.slice(0, 6) };
  const { error } = await client.from("qti_history").upsert({ day, score: q.score, signals }, { onConflict: "day" });
  return error ? error.message : null;
}
