import { NextResponse } from "next/server";
import { getBTCMarket } from "@/lib/market";

export const revalidate = 120;

export async function GET() {
  const m = await getBTCMarket();
  return NextResponse.json(m ?? { error: "unavailable" }, { status: m ? 200 : 503 });
}
