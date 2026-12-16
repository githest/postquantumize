// Quantum Threat Index (QTI): one 0-100 score for how exposed crypto is to a future
// quantum computer, built from five published signals. The method is shown in full
// on /threat-index. Two inputs are manual: update them (with source and date) when
// new research comes out.

import { TRACKER } from "./tracker";
import type { RawItem } from "./news";

// ── Manual inputs (update monthly or on major news) ─────────────────────────
export const MANUAL = {
  btcExposedPct: {
    value: 35.4,
    label: "Share of BTC supply in addresses with an exposed public key",
    source: "Glassnode, Nov 2026",
    url: "https://cryptobriefing.com/glassnode-bitcoin-public-key-exposure-quantum/",
  },
  logicalQubitsBest: {
    value: 96,
    label: "Most error-corrected (logical) qubits demonstrated",
    source: "QuEra, Jan 2026",
    url: "https://quantumzeitgeist.com/top-quantum-hardware-companies/",
  },
  logicalQubitsNeeded: {
    value: 1200,
    label: "Logical qubits estimated to break 256-bit elliptic-curve keys",
    source: "Google Quantum AI, Mar 2026",
    url: "https://northeasttimes.com/2026/09/08/ethereum-foundation-gives-itself-until-2029-to-guard-against-quantum-attacks/",
  },
  updated: "Dec 4, 2026",
};

export const DEADLINES = [
  { label: "CNSA 2.0 procurement gate (US national security systems)", date: "2027-01-01" },
  { label: "Ethereum base-layer quantum resistance target", date: "2029-12-31" },
  { label: "Google internal post-quantum deadline", date: "2029-12-31" },
  { label: "NIST deprecates quantum-vulnerable public-key crypto", date: "2030-12-31" },
];

const HARDWARE_BASELINE = 10;
const WEIGHTS = { exposure: 0.30, hardware: 0.25, policy: 0.15, news: 0.15, readiness: 0.15 };
const clamp = (n: number) => Math.max(0, Math.min(100, n));
const DAY = 86400000;

export function weekCount(pool: RawItem[], now = Date.now()) {
  return pool.filter(i => now - i.date.getTime() <= 7 * DAY).length;
}

export interface Signal {
  key: keyof typeof WEIGHTS;
  name: string;
  weight: number;
  value: number;   // 0-100
  detail: string;
}

export interface QTIResult {
  score: number;
  band: { label: string; color: string; ink: string };
  signals: Signal[];
  computedAt: string;
}

export function band(score: number) {
  if (score <= 20) return { label: "Low", color: "#00ff6a", ink: "#17694a" };
  if (score <= 40) return { label: "Guarded", color: "#4fc3f7", ink: "#1f6fa8" };
  if (score <= 60) return { label: "Elevated", color: "#ffb800", ink: "#b26a00" };
  if (score <= 80) return { label: "High", color: "#ff8a3b", ink: "#d4580f" };
  return { label: "Severe", color: "#ff3b3b", ink: "#c8201b" };
}

export interface NewsBaseline { avgWeek: number | null; days: number }

// `baseline` is the average weekly story count from saved daily snapshots. Feeds only
// return their most recent items, so a 30-day window measured from the feed itself is
// always too small and makes every week look like a spike.
export function computeQTI(pool: RawItem[], now = Date.now(), baseline: NewsBaseline = { avgWeek: null, days: 0 }): QTIResult {
  // 1. Exposure: half the supply exposed would score 100.
  const exposure = clamp((MANUAL.btcExposedPct.value / 50) * 100);

  // 2. Hardware: orders of magnitude achieved toward the logical qubits needed, on a log
  //    scale that starts at 10 logical qubits (roughly where real error correction began).
  const L0 = Math.log10(HARDWARE_BASELINE);
  const hardware = clamp(((Math.log10(MANUAL.logicalQubitsBest.value) - L0) / (Math.log10(MANUAL.logicalQubitsNeeded.value) - L0)) * 100);

  // 3. Policy urgency: each deadline counts more as it gets closer (5-year window).
  const urg = DEADLINES.map(d => {
    const days = (new Date(d.date + "T00:00:00Z").getTime() - now) / DAY;
    return days < 0 ? 1 : Math.max(0, 1 - days / 1825);
  });
  const policy = clamp((urg.reduce((a, b) => a + b, 0) / urg.length) * 100);
  const nextDeadline = DEADLINES
    .map(d => ({ ...d, days: Math.ceil((new Date(d.date + "T00:00:00Z").getTime() - now) / DAY) }))
    .filter(d => d.days >= 0).sort((a, b) => a.days - b.days)[0];

  // 4. News heat: post-quantum stories this week vs the average week in our own history.
  //    Neutral 50 until there are at least 7 days of saved history.
  const week = weekCount(pool, now);
  const news = baseline.avgWeek && baseline.avgWeek > 0 ? clamp(50 * (week / baseline.avgWeek)) : 50;

  // 5. Readiness gap: established chains without post-quantum keys live on mainnet.
  const existing = TRACKER.filter(r => r.existingChain);
  const notLive = existing.filter(r => r.group !== "live").length;
  const readiness = clamp((notLive / existing.length) * 100);

  const signals: Signal[] = [
    { key: "exposure", name: "Exposure", weight: WEIGHTS.exposure, value: exposure,
      detail: `${MANUAL.btcExposedPct.value}% of BTC sits behind a visible public key (${MANUAL.btcExposedPct.source}).` },
    { key: "hardware", name: "Hardware progress", weight: WEIGHTS.hardware, value: hardware,
      detail: `${MANUAL.logicalQubitsBest.value} logical qubits shown vs about ${MANUAL.logicalQubitsNeeded.value.toLocaleString("en-US")} needed (log scale from 10).` },
    { key: "policy", name: "Policy urgency", weight: WEIGHTS.policy, value: policy,
      detail: nextDeadline ? `Next deadline in ${nextDeadline.days} days: ${nextDeadline.label}.` : "All tracked deadlines have passed." },
    { key: "news", name: "News heat", weight: WEIGHTS.news, value: news,
      detail: baseline.avgWeek
        ? `${week} post-quantum stories in the last 7 days vs ${Math.round(baseline.avgWeek)} in an average week (a normal week scores 50).`
        : `Building a baseline from daily history (${baseline.days} of 7 days so far). Held at a neutral 50 until then.` },
    { key: "readiness", name: "Readiness gap", weight: WEIGHTS.readiness, value: readiness,
      detail: `${notLive} of ${existing.length} established chains we track have no post-quantum keys live on mainnet.` },
  ];

  const score = Math.round(signals.reduce((a, s) => a + s.value * s.weight, 0));
  return { score, band: band(score), signals, computedAt: new Date(now).toISOString() };
}
