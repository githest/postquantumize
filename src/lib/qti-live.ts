import { computeQTI, weekCount, type QTIResult } from "./qti";
import { readHistory, newsBaseline, type QTIPoint, type Headline } from "./qti-history";
import { getNewsPool } from "./news";

// One place that builds today's index from live news plus saved history.
export async function getLiveQTI(now = Date.now()): Promise<{ qti: QTIResult; history: QTIPoint[]; news7: number; top: Headline[] }> {
  const [pool, history] = await Promise.all([getNewsPool().catch(() => []), readHistory(60)]);
  const today = new Date(now).toISOString().slice(0, 10);
  const qti = computeQTI(pool, now, newsBaseline(history, today));
  // Headlines from the last 24 hours (newest first) for the daily snapshot.
  const top = pool.filter(i => now - i.date.getTime() < 86400000)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 6).map(i => ({ t: i.title, u: i.url, s: i.source }));
  return { qti, history, news7: weekCount(pool, now), top };
}
