import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { scanAddress, type ScanResult } from "@/lib/scan";
import { validTarget } from "@/lib/wallet-card";

const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
  : null;

// Best-effort limit: 10 scans a minute per IP, per server instance. It stops casual abuse
// of the data sources behind the scanner; a Vercel firewall rule can make it strict.
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some(t => now - t < WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_PER_WINDOW;
}

const bad = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

export async function POST(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  if (limited(ip)) {
    return NextResponse.json({ success: false, error: "Too many scans in a short time. Please wait a minute and try again." }, { status: 429, headers: { "Retry-After": "60" } });
  }

  let body: unknown;
  try { body = await req.json(); } catch { return bad("Request must be JSON"); }
  const { address, chain } = (body ?? {}) as { address?: unknown; chain?: unknown };
  if (typeof address !== "string" || typeof chain !== "string") return bad("Missing address or chain");

  // Addresses go into URLs of providers that carry our API keys, so only well-formed
  // addresses for a known chain are passed on.
  const a = address.trim();
  const c = chain.trim().toUpperCase();
  if (a.length > 120 || c.length > 12 || !validTarget(c, a)) return bad("That doesn't look like a valid address for the chosen chain");

  try {
    const result: ScanResult = await scanAddress(c, a);
    // Anonymous count only: the address is never stored.
    try {
      if (supabase) {
        await supabase.from("scans").insert({
          chain: result.chain,
          risk_level: result.pubKeyExposed === true ? "HIGH" : result.pubKeyExposed === false ? "LOW" : "UNKNOWN",
          is_exposed: result.pubKeyExposed === true,
          is_contract: result.isContract,
        });
      }
    } catch { /* analytics never breaks a scan */ }
    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[scan]", c, err instanceof Error ? err.message : err);
    return bad("The scan could not be completed right now. Please try again in a moment.", 502);
  }
}
