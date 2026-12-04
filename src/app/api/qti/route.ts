import { NextResponse } from "next/server";
import { getLiveQTI } from "@/lib/qti-live";

export const revalidate = 900; // 15 minutes

export async function GET() {
  const { qti } = await getLiveQTI();
  return NextResponse.json({ score: qti.score, label: qti.band.label, signals: qti.signals.map(s => ({ key: s.key, value: Math.round(s.value) })), computedAt: qti.computedAt });
}
