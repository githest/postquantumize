import { computeQTI, weekCount, type QTIResult } from "./qti";
import { readHistory, newsBaseline, type QTIPoint } from "./qti-history";
import { getNewsPool } from "./news";

// One place that builds today's index from live news plus saved history.
export async function getLiveQTI(now = Date.now()): Promise<{ qti: QTIResult; history: QTIPoint[]; news7: number }> {
  const [pool, history] = await Promise.all([getNewsPool().catch(() => []), readHistory(60)]);
  const today = new Date(now).toISOString().slice(0, 10);
  const qti = computeQTI(pool, now, newsBaseline(history, today));
  return { qti, history, news7: weekCount(pool, now) };
}
