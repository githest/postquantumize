import Scanner from "./Scanner";
import { getNewsPool, toNewsItem } from "@/lib/news";
import { getScanStats } from "@/lib/stats";
import { getLiveQTI } from "@/lib/qti-live";
import { TRACKER, GROUPS } from "@/lib/tracker";

// Rebuild the page (and its news) at most once an hour.
export const revalidate = 3600;

export default async function Page() {
  const pool = await getNewsPool().catch(() => []);
  const stats = await getScanStats();
  const { qti } = await getLiveQTI();
  const mapCounts = (["live", "native", "roadmap", "research"] as const).map(g => ({
    label: GROUPS[g].short, n: TRACKER.filter(r => r.group === g).length,
  }));
  return (
    <Scanner
      stats={stats}
      initialNews={pool.slice(0, 6).map(toNewsItem)}
      initialUpdated={pool.length ? new Date().toISOString() : ""}
      renderedAt={Date.now()}
      qti={{ score: qti.score, label: qti.band.label, color: qti.band.color }}
      mapCounts={mapCounts}
      mapTotal={TRACKER.length}
    />
  );
}
