import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { saveSnapshot } from "@/lib/qti-history";
import { getLiveQTI } from "@/lib/qti-live";
import { getWhaleBoard, saveWhaleSnapshot } from "@/lib/whale-board";

// Called once a day by Vercel Cron (see vercel.json).
// 1. Supabase's free plan pauses a project after about a week without database
//    activity, which silently breaks scan logging. One tiny read a day keeps it awake.
// 2. Saves today's Quantum Threat Index score for the history chart.
// 3. Saves today's Whale watch balances, so the page can show changes since yesterday.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(req: NextRequest) {
  // When CRON_SECRET is set in Vercel, only Vercel Cron (which sends it) may call this.
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) {
    return NextResponse.json({ ok: false, error: "Supabase not configured" }, { status: 500 });
  }

  const db = createClient(url, key, { auth: { persistSession: false } });
  const { count, error } = await db.from("scans").select("*", { count: "exact", head: true });
  if (error) {
    // A failure here usually means the project is paused. Shows up in Vercel's cron logs.
    return NextResponse.json({ ok: false, error: error.message }, { status: 502 });
  }

  const { qti, news7, top } = await getLiveQTI();
  const historyError = await saveSnapshot(qti, news7, top);

  // Whale watch snapshot. Needs the whale_snapshots table; a missing table only skips this step.
  let whaleError: string | null = null;
  try {
    const board = await Promise.race([
      getWhaleBoard(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error("whale board timed out")), 40000)),
    ]);
    whaleError = await saveWhaleSnapshot(board);
  } catch (e: any) { whaleError = e?.message || "whale snapshot failed"; }

  return NextResponse.json({ ok: true, scans: count, qti: qti.score, qtiSaved: !historyError, qtiError: historyError ?? undefined, whalesSaved: !whaleError, whaleError: whaleError ?? undefined, at: new Date().toISOString() });
}
