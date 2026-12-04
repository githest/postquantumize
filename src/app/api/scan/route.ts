import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { scanAddress, type ScanResult } from "@/lib/scan";

const supabase = process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY
  ? createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
  : null;

export async function POST(req: NextRequest) {
  try {
    const { address, chain, l2Chain } = await req.json() as {
      address: string; chain: "ETH" | "BTC" | "SOL" | "L2"; l2Chain?: string;
    };
    if (!address || !chain) {
      return NextResponse.json({ success: false, error: "Missing address or chain" }, { status: 400 });
    }
    const result: ScanResult = await scanAddress(chain === "L2" ? (l2Chain || "BASE") : chain, address);
    // Track scan anonymously — no wallet address stored
    try {
      if (supabase) {
        await supabase.from("scans").insert({
          chain: result.chain,
          risk_level: result.pubKeyExposed === true ? "HIGH" :
                      result.pubKeyExposed === false ? "LOW" : "UNKNOWN",
          is_exposed: result.pubKeyExposed === true,
          is_contract: result.isContract,
        });
      }
    } catch { /* analytics failure should never break the scan */ }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Scan failed";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}