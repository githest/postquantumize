// ISO weeks (Monday to Sunday, UTC) for the weekly Threat Index report.
// Slugs look like "2026-w49".
export interface Week { year: number; week: number; slug: string; start: string; end: string }

const iso = (d: Date) => d.toISOString().slice(0, 10);

function isoParts(date: Date): { year: number; week: number } {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); // Thursday decides the ISO year
  const year = d.getUTCFullYear();
  return { year, week: Math.ceil(((d.getTime() - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7) };
}

function build(year: number, week: number): Week {
  const jan4 = new Date(Date.UTC(year, 0, 4));
  const monday = new Date(jan4);
  monday.setUTCDate(jan4.getUTCDate() - ((jan4.getUTCDay() || 7) - 1) + (week - 1) * 7);
  const sunday = new Date(monday); sunday.setUTCDate(monday.getUTCDate() + 6);
  return { year, week, slug: `${year}-w${String(week).padStart(2, "0")}`, start: iso(monday), end: iso(sunday) };
}

export function weekOf(date: Date): Week {
  const { year, week } = isoParts(date);
  return build(year, week);
}

export function weekFromParts(year: number, week: number): Week | null {
  if (week < 1 || week > 53) return null;
  const w = build(year, week);
  const check = isoParts(new Date(w.start + "T00:00:00Z"));
  return check.year === year && check.week === week ? w : null;
}

export function weekFromSlug(slug: string): Week | null {
  const m = /^(\d{4})-w(\d{1,2})$/.exec(slug);
  return m ? weekFromParts(+m[1], +m[2]) : null;
}

// Every week from the first one with data up to the current week, newest first.
export function weeksBetween(firstDay: string, now = new Date()): Week[] {
  const out: Week[] = [];
  let w = weekOf(now);
  const first = weekOf(new Date(firstDay + "T00:00:00Z"));
  for (let i = 0; i < 260 && w.start >= first.start; i++) {
    out.push(w);
    const prev = new Date(w.start + "T00:00:00Z"); prev.setUTCDate(prev.getUTCDate() - 7);
    w = weekOf(prev);
  }
  return out;
}

export const fmtDay = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
