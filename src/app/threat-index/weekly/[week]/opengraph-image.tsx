// Link card for each weekly Threat Index report.
import { weeklyImage, threatImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { weekFromSlug } from "@/lib/weeks";
import { buildWeekly } from "@/lib/weekly";
import { getLiveQTI } from "@/lib/qti-live";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = "Quantum Threat Index weekly report: the score and what moved it, from postquantumize.com";

export default async function Image({ params }: { params: Promise<{ week: string }> }) {
  const w = weekFromSlug((await params).week);
  const r = w ? await buildWeekly(w).catch(() => null) : null;
  if (!w || !r) return threatImage((await getLiveQTI()).qti);
  const top = [...r.signals].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0];
  return weeklyImage({
    week: w.week, year: w.year, close: Math.round(r.close), change: Math.round(r.change), label: r.closeBand.label, ink: r.closeBand.ink,
    inProgress: r.inProgress, top: top && Math.abs(top.delta) >= 1 ? `${top.name}, ${top.delta > 0 ? "+" : ""}${Math.round(top.delta)}` : null,
  }, await siteLive());
}
