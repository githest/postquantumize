// Builds one week's Threat Index report from the saved daily snapshots.
import { band } from "./qti";
import { readRange, type QTIPoint, type Headline } from "./qti-history";
import { getLiveQTI } from "./qti-live";
import { getBTCRange } from "./market";
import { weekOf, type Week, fmtDay } from "./weeks";
import { titleWords, overlap } from "./news";

export const SIGNAL_NAMES: Record<string, string> = {
  exposure: "Exposed supply", hardware: "Hardware progress", policy: "Policy urgency", news: "News heat", readiness: "Readiness gap",
};
const KEYS = Object.keys(SIGNAL_NAMES);

export interface WeeklyReport {
  week: Week;
  inProgress: boolean;
  points: { day: string; score: number }[];
  open: number; close: number; high: number; low: number; change: number;
  closeBand: { label: string; color: string; ink: string };
  signals: { key: string; name: string; start: number; end: number; delta: number }[];
  summary: string[];
  headlines: Headline[];
  btc: { open: number; close: number; change: number } | null;
}

function dedupe(items: Headline[]): Headline[] {
  const kept: { h: Headline; w: Set<string> }[] = [];
  for (const h of items) {
    const w = titleWords(h.t);
    if (kept.some(k => k.h.u === h.u || overlap(k.w, w) >= 0.5)) continue;
    kept.push({ h, w });
  }
  return kept.map(k => k.h);
}

export async function buildWeekly(week: Week, now = new Date()): Promise<WeeklyReport | null> {
  const inProgress = weekOf(now).slug === week.slug;
  const [rows, live, btc] = await Promise.all([
    readRange(week.start, week.end),
    inProgress ? getLiveQTI(now.getTime()).catch(() => null) : Promise.resolve(null),
    getBTCRange(week.start, week.end),
  ]);
  const pts: QTIPoint[] = [...rows];
  // Include today's live reading for the current week if it isn't saved yet.
  if (live) {
    const today = now.toISOString().slice(0, 10);
    if (!pts.some(p => p.day === today)) {
      pts.push({ day: today, score: live.qti.score, signals: { ...Object.fromEntries(live.qti.signals.map(s => [s.key, Math.round(s.value)])), top: live.top } as QTIPoint["signals"] });
    }
  }
  if (pts.length === 0) return null;

  const scores = pts.map(p => p.score);
  const first = pts[0], last = pts[pts.length - 1];
  const signals = KEYS.map(k => {
    const start = Number(first.signals?.[k] ?? NaN), end = Number(last.signals?.[k] ?? NaN);
    return { key: k, name: SIGNAL_NAMES[k], start, end, delta: isFinite(start) && isFinite(end) ? end - start : 0 };
  }).filter(s => isFinite(s.start) && isFinite(s.end));

  const change = last.score - first.score;
  const summary: string[] = [];
  const range = `${fmtDay(first.day)} to ${fmtDay(last.day)}`;
  if (pts.length === 1) summary.push(`One reading so far this week: ${last.score}, ${band(last.score).label}.`);
  else if (change === 0) summary.push(`The index held at ${last.score} (${band(last.score).label}) from ${range}.`);
  else summary.push(`The index ${change > 0 ? "rose" : "fell"} ${Math.abs(change)} point${Math.abs(change) === 1 ? "" : "s"}, from ${first.score} to ${last.score} (${band(last.score).label}), ${range}.`);
  const movers = signals.filter(s => s.delta !== 0).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 2);
  for (const m of movers) summary.push(`${m.name} ${m.delta > 0 ? "rose" : "fell"} from ${m.start} to ${m.end}.`);
  if (pts.length > 1 && movers.length === 0) summary.push("None of the five signals moved this week.");
  if (btc) summary.push(`Bitcoin ${btc.change >= 0 ? "gained" : "lost"} ${Math.abs(btc.change).toFixed(1)}% over the week. Price is shown for context only and is not part of the index.`);

  const saved = [...pts].reverse().flatMap(p => (Array.isArray(p.signals?.top) ? p.signals!.top! : []));
  // The current week also shows today's live headlines, in case today's snapshot predates them.
  const headlines = dedupe([...(live?.top ?? []), ...saved]).slice(0, 8);

  return {
    week, inProgress,
    points: pts.map(p => ({ day: p.day, score: p.score })),
    open: first.score, close: last.score, high: Math.max(...scores), low: Math.min(...scores), change,
    closeBand: band(last.score), signals, summary, headlines, btc,
  };
}
