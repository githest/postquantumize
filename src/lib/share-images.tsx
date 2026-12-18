import { ImageResponse } from "next/og";
import { CHAIN_PROFILES } from "./chain-pages";
import { GROUPS, TRACKER, TRACKER_VERIFIED, type Group } from "./tracker";
import { band, type QTIResult } from "./qti";
import { shareFonts } from "./share-fonts";
import { SCAN_CHAIN_COUNT } from "./scan-chains";

// Branded share images in the Lab Report style: paper background, ink type, one vermilion accent.
// Every image carries the |pq> mark and postquantumize.com so the URL travels with the picture.

export const SHARE_SIZE = { width: 1200, height: 675 };
const opts = () => ({ ...SHARE_SIZE, fonts: shareFonts() });

const C = {
  paper: "#f3efe6", card: "#fbf9f3", ink: "#141310", text: "#2b2925", dim: "#6e685c", line: "#d8d0c0",
  accent: "#c2410c", hot: "#ff7a45", dark: "#141310", darkText: "#d8d2c4", darkDim: "#9a9384", darkLine: "#34302a",
};
const SERIF = "Serif";
const GROUP_COLOR: Record<Group, string> = { live: "#1f7a55", native: "#1f6fa8", roadmap: "#b26a00", research: "#7d4a9e" };
const BANDS: [number, number, string][] = [[0, 20, "#17694a"], [20, 40, "#1f6fa8"], [40, 60, "#b26a00"], [60, 80, "#d4580f"], [80, 100, "#c8201b"]];
const GOOGLE_DEADLINE = Date.parse("2029-12-31");

// |pq> ket mark, drawn with divs and an SVG bracket so it renders without webfonts in SVG.
function Ket({ h = 34, ink = C.ink, accent = C.accent }: { h?: number; ink?: string; accent?: string }) {
  const k = h / 34;
  return (
    <div style={{ display: "flex", alignItems: "center", height: h }}>
      <div style={{ display: "flex", width: 3.2 * k, height: h, background: accent, borderRadius: 2 }} />
      <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 26 * k, color: ink, margin: `0 ${3 * k}px 0 ${6 * k}px`, lineHeight: 1 }}>pq</div>
      <svg width={11 * k} height={h} viewBox="0 0 11 34"><polyline points="1.5,1.5 9.5,17 1.5,32.5" fill="none" stroke={accent} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}

function Frame({ kicker, title, children, footRight }: { kicker: string; title: string; children: React.ReactNode; footRight: string }) {
  return (
    <div style={{ width: "100%", height: "100%", background: C.paper, display: "flex", flexDirection: "column", padding: "40px 52px 0", fontFamily: "Mono", position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: C.accent, display: "flex" }} />
      <div style={{ display: "flex", flexDirection: "column", marginBottom: 24 }}>
        <div style={{ display: "flex", fontSize: 15, letterSpacing: 4, color: C.dim, textTransform: "uppercase", marginBottom: 10 }}>{kicker}</div>
        <div style={{ display: "flex", fontFamily: SERIF, fontSize: 42, fontWeight: 700, color: C.ink, letterSpacing: -0.5, lineHeight: 1.05 }}>{title}</div>
      </div>
      <div style={{ display: "flex", flex: 1 }}>{children}</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 78, marginTop: 18, borderTop: `1px solid ${C.line}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Ket />
          <div style={{ display: "flex", fontSize: 22, color: C.ink, fontWeight: 700, letterSpacing: 0.5 }}>postquantumize.com</div>
        </div>
        <div style={{ display: "flex", fontSize: 17, color: C.dim }}>{footRight}</div>
      </div>
    </div>
  );
}

// Static copy of the site's Threat Index gauge. `w` is the drawn width in pixels.
function Dial({ score, w = 140, stroke = 10, needle = C.ink }: { score: number; w?: number; stroke?: number; needle?: string }) {
  const k = w / 140, cx = 70 * k, cy = 66 * k, r = 54 * k;
  const pt = (v: number, rad = r) => { const a = Math.PI * (1 - v / 100); return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; };
  const arc = (a: number, z: number) => { const [x1, y1] = pt(a); const [x2, y2] = pt(z); return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };
  const [nx, ny] = pt(score, r - 12 * k);
  return (
    <svg width={w} height={76 * k} viewBox={`0 0 ${w} ${76 * k}`}>
      {BANDS.map(([a, z, c]) => <path key={a} d={arc(a + 1, z - 1)} stroke={c} strokeWidth={stroke} fill="none" />)}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={needle} strokeWidth={3 * Math.sqrt(k)} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={5 * Math.sqrt(k)} fill={needle} />
    </svg>
  );
}

export function trackerImage() {
  const order: Group[] = ["live", "native", "roadmap", "research"];
  return new ImageResponse(
    <Frame kicker="The PQ Map · post-quantum crypto" title="Who is actually building post-quantum crypto?" footRight={`Verified ${TRACKER_VERIFIED} · sources on site`}>
      <div style={{ display: "flex", flexWrap: "wrap", width: "100%", gap: 14 }}>
        {order.map(g => (
          <div key={g} style={{ display: "flex", flexDirection: "column", width: 541, height: 178, background: C.card, border: `1px solid ${C.line}`, borderTop: `3px solid ${GROUP_COLOR[g]}`, padding: "14px 18px" }}>
            <div style={{ display: "flex", fontFamily: SERIF, fontSize: 24, fontWeight: 700, color: GROUP_COLOR[g], marginBottom: 12 }}>{GROUPS[g].title}</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {TRACKER.filter(r => r.group === g).map(r => (
                <div key={r.name} style={{ display: "flex", fontSize: 17, color: C.ink, padding: "5px 10px", border: `1px solid ${C.line}`, background: C.paper }}>{r.name}</div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Frame>,
    opts()
  );
}

export function threatImage(q: QTIResult) {
  const b = band(q.score);
  const day = new Date(q.computedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return new ImageResponse(
    <Frame kicker="Quantum Threat Index · updated daily" title="How exposed is crypto to quantum computers?" footRight={`${day} · method on site`}>
      <div style={{ display: "flex", width: "100%", gap: 40 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 400, alignItems: "center", justifyContent: "center", background: C.dark, padding: "18px 20px" }}>
          <Dial score={q.score} w={300} stroke={20} needle={C.paper} />
          <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
            <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 96, color: C.paper, lineHeight: 1 }}>{q.score}</div>
            <div style={{ display: "flex", fontSize: 24, color: C.darkDim }}>/100</div>
          </div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: C.hot }}>{b.label}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", gap: 15 }}>
          {q.signals.map(s => (
            <div key={s.key} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, color: C.text, marginBottom: 6 }}>
                <span>{s.name} <span style={{ color: C.dim }}>· {Math.round(s.weight * 100)}%</span></span>
                <span style={{ color: C.ink, fontWeight: 700 }}>{Math.round(s.value)}</span>
              </div>
              <div style={{ display: "flex", width: "100%", height: 9, background: "#e6e0d3" }}>
                <div style={{ display: "flex", width: `${Math.round(s.value)}%`, height: 9, background: band(s.value).ink }} />
              </div>
            </div>
          ))}
          <div style={{ display: "flex", fontSize: 15, color: C.dim, marginTop: 4 }}>No computer can break these keys today. This measures exposure.</div>
        </div>
      </div>
    </Frame>,
    opts()
  );
}

export interface WalletCard {
  chainName: string; short: string; score: number; riskLevel: "HIGH" | "MEDIUM" | "LOW";
  exposed: boolean | null; addressType: string; nextStep: string;
  ensName?: string | null; exposedOn?: number; networksChecked?: number;
  qti?: number | null;
  keyNote?: string | null;
}

export function walletImage(w: WalletCard) {
  const color = w.riskLevel === "HIGH" ? "#c8201b" : w.riskLevel === "MEDIUM" ? "#b26a00" : "#17694a";
  const hot = w.riskLevel === "HIGH" ? "#ff6a55" : w.riskLevel === "MEDIUM" ? "#e3a63f" : "#5cc08d";
  const levelText = w.riskLevel === "HIGH" ? "High exposure" : w.riskLevel === "MEDIUM" ? "Medium exposure" : "Low exposure";
  const evm = (w.networksChecked || 0) > 0;
  const keyText = w.keyNote ? w.keyNote : w.exposed === true
    ? (evm && w.exposedOn ? `Exposed on ${w.exposedOn} of ${w.networksChecked} EVM chains` : "Public key is visible on-chain")
    : w.exposed === false
    ? (evm ? `Hidden on all ${w.networksChecked} EVM chains` : "Public key still hidden")
    : "Exposure unknown";
  const sub = evm ? `${w.short} · ${w.networksChecked} EVM chains` : `${w.short} · ${w.chainName}`;
  return new ImageResponse(
    <Frame kicker="Wallet quantum check" title="How exposed is this wallet to quantum computers?" footRight="Check yours free">
      <div style={{ display: "flex", width: "100%", gap: 36 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 400, justifyContent: "center", background: C.dark, padding: "22px 26px", borderTop: `4px solid ${hot}` }}>
          {w.ensName ? <div style={{ display: "flex", fontFamily: SERIF, fontSize: 32, fontWeight: 700, color: C.paper, marginBottom: 2 }}>{w.ensName}</div> : null}
          <div style={{ display: "flex", fontSize: w.ensName ? 19 : 22, color: C.darkText, marginBottom: 6 }}>{sub}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <div style={{ display: "flex", fontSize: 128, fontFamily: SERIF, fontWeight: 700, color: C.paper, lineHeight: 1 }}>{w.score}</div>
            <div style={{ display: "flex", fontSize: 26, color: C.darkDim }}>/100</div>
          </div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: hot, marginTop: 2 }}>{levelText}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", gap: 14 }}>
          {[["Public key", keyText], ["Next step", w.nextStep]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", padding: "13px 18px", border: `1px solid ${C.line}`, background: C.card }}>
              <div style={{ display: "flex", fontSize: 14, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>{k}</div>
              <div style={{ display: "flex", fontSize: 22, color: k === "Public key" ? color : C.ink }}>{v}</div>
            </div>
          ))}
          {typeof w.qti === "number" ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 18px", border: `1px solid ${C.line}`, background: C.card }}>
              <Dial score={w.qti} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 14, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 4 }}>Quantum Threat Index today</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <div style={{ display: "flex", fontFamily: SERIF, fontSize: 38, fontWeight: 700, color: band(w.qti).ink }}>{w.qti}</div>
                  <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 24, color: band(w.qti).ink }}>{band(w.qti).label}</div>
                  <div style={{ display: "flex", fontSize: 15, color: C.dim }}>all of crypto</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", padding: "13px 18px", border: `1px solid ${C.line}`, background: C.card }}>
              <div style={{ display: "flex", fontSize: 14, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>Address type</div>
              <div style={{ display: "flex", fontSize: 22, color: C.ink }}>{w.addressType}</div>
            </div>
          )}
        </div>
      </div>
    </Frame>,
    opts()
  );
}

// Homepage link preview: the live countdown (the hook), the question, and today's index.
export function homeImage(qti: number | null) {
  const b = qti === null ? null : band(qti);
  const days = Math.max(0, Math.floor((GOOGLE_DEADLINE - Date.now()) / 864e5));
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", background: C.paper, display: "flex", flexDirection: "column", fontFamily: "Mono", position: "relative", padding: 40 }}>
      <div style={{ display: "flex", flex: 1, background: C.dark, borderTop: `6px solid ${C.accent}`, padding: "34px 44px", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 15, letterSpacing: 4, color: C.darkDim, textTransform: "uppercase" }}>Live countdown · time left until</div>
        <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 38, color: C.hot, marginTop: 8 }}>Google&apos;s post-quantum deadline</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 26, marginTop: 8 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 210, color: C.paper, lineHeight: 0.95, letterSpacing: -6 }}>{days}</div>
          <div style={{ display: "flex", flexDirection: "column", marginBottom: 30 }}>
            <div style={{ display: "flex", fontSize: 26, letterSpacing: 6, color: C.darkText, textTransform: "uppercase" }}>days</div>
            <div style={{ display: "flex", fontSize: 18, color: C.darkDim, marginTop: 6 }}>until Dec 31, 2029</div>
          </div>
          {b ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginLeft: "auto", marginBottom: 8 }}>
              <Dial score={qti!} w={210} stroke={15} needle={C.paper} />
              <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 46, color: C.paper }}>{qti}</div>
                <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 26, color: C.hot }}>{b.label}</div>
              </div>
              <div style={{ display: "flex", fontSize: 13, letterSpacing: 2, color: C.darkDim, textTransform: "uppercase" }}>Threat Index today</div>
            </div>
          ) : null}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 26 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Ket h={40} />
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.ink, letterSpacing: -0.5 }}>Is your crypto wallet quantum safe?</div>
        </div>
        <div style={{ display: "flex", fontSize: 21, color: C.accent, fontWeight: 700 }}>postquantumize.com</div>
      </div>
    </div>,
    opts()
  );
}

// Link preview for /acquire.
export function acquireImage(scans: string | null) {
  const days = Math.max(0, Math.floor((GOOGLE_DEADLINE - Date.now()) / 864e5));
  const stats: [string, string][] = [[String(SCAN_CHAIN_COUNT), "chains the scanner covers"], [String(CHAIN_PROFILES.length), "chain pages"], ["24", "chains on the PQ Map"], [String(days), "days to Google's 2029 deadline"]];
  return new ImageResponse(
    <Frame kicker="For sale · postquantumize.com" title="The post-quantum domain, with the product already built." footRight={scans ? `${scans} wallets checked so far` : "Details and offers on site"}>
      <div style={{ display: "flex", width: "100%", flexDirection: "column", justifyContent: "center", gap: 22 }}>
        <div style={{ display: "flex", width: "100%", background: C.dark, borderTop: `4px solid ${C.accent}` }}>
          {stats.map(([n, l], i) => (
            <div key={l} style={{ display: "flex", flexDirection: "column", flex: 1, padding: "22px 24px", borderLeft: i ? `1px solid ${C.darkLine}` : "none" }}>
              <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 76, color: i === 3 ? C.hot : C.paper, lineHeight: 1 }}>{n}</div>
              <div style={{ display: "flex", fontSize: 16, color: C.darkText, marginTop: 8, lineHeight: 1.35 }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 20, color: C.text }}>Domain · live product · full codebase · data · brand · handover support</div>
      </div>
    </Frame>,
    opts()
  );
}

// ── Per-page link cards ─────────────────────────────────────────────
// Each card: kicker, the page's own headline (the hook), page-specific facts,
// and a strip that advertises the site's live features.

export type SiteLive = { qti: number | null; ready: number; total: number };

function Strip({ live, cta, compact }: { live: SiteLive; cta: string; compact?: boolean }) {
  const b = live.qti === null ? null : band(live.qti);
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 84, borderTop: `1px solid ${C.line}`, marginTop: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <Ket />
        <div style={{ display: "flex", fontSize: 22, color: C.ink, fontWeight: 700 }}>postquantumize.com</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 16, color: C.dim }}>
        <div style={{ display: "flex", padding: "7px 12px", background: C.dark, color: C.paper, fontWeight: 700, letterSpacing: 1 }}>{cta}</div>
        {b ? <div style={{ display: "flex", padding: "7px 12px", border: `1px solid ${C.line}`, color: C.text }}>Threat Index&nbsp;<span style={{ color: b.ink, fontWeight: 700 }}>{live.qti} {b.label}</span></div> : null}
        {compact ? null : <div style={{ display: "flex", padding: "7px 12px", border: `1px solid ${C.line}`, color: C.text }}>{live.ready} of {live.total} chains ready</div>}
      </div>
    </div>
  );
}

function Card({ kicker, children, live, cta, compact }: { kicker: string; children: React.ReactNode; live: SiteLive; cta: string; compact?: boolean }) {
  return (
    <div style={{ width: "100%", height: "100%", background: C.paper, display: "flex", flexDirection: "column", padding: "38px 52px 0", fontFamily: "Mono", position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: C.accent, display: "flex" }} />
      <div style={{ display: "flex", fontSize: 16, letterSpacing: 4, color: C.accent, textTransform: "uppercase", marginBottom: 14 }}>{kicker}</div>
      <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>{children}</div>
      <Strip live={live} cta={cta} compact={compact} />
    </div>
  );
}

const Pill = ({ t, dark }: { t: string; dark?: boolean }) => (
  <div style={{ display: "flex", padding: "9px 16px", fontSize: 20, background: dark ? C.dark : C.card, color: dark ? C.paper : C.ink, border: `1px solid ${dark ? C.dark : C.line}` }}>{t}</div>
);

export function guideImage(g: { title: string; tag: string; pills: [string, string]; date: string }, live: SiteLive) {
  const i = g.title.indexOf(": ");
  const main = i > 0 ? g.title.slice(0, i) : g.title;
  const sub = i > 0 ? g.title.slice(i + 2) : null;
  const size = g.title.length > 60 ? 62 : 70;
  return new ImageResponse(
    <Card kicker={`Guide · ${g.tag}`} live={live} cta="Free wallet check">
      <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center" }}>
        <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: size, lineHeight: 1.02, color: C.ink, letterSpacing: -1.2 }}>{sub ? `${main}.` : main}</div>
        {sub ? <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: size * 0.72, lineHeight: 1.1, color: C.accent, marginTop: 8 }}>{sub.charAt(0).toUpperCase() + sub.slice(1)}{/[.?!]$/.test(sub) ? "" : "."}</div> : null}
        <div style={{ display: "flex", gap: 12, marginTop: 28, alignItems: "center" }}>
          <Pill t={g.pills[0]} dark />
          <Pill t={g.pills[1]} />
          <div style={{ display: "flex", fontSize: 16, color: C.dim, marginLeft: 8 }}>{g.date.split(" · ")[0]}</div>
        </div>
      </div>
    </Card>,
    opts()
  );
}

const VERDICT_INK: Record<string, string> = { "var(--green)": "#1f7a55", "var(--blue)": "#1f6fa8", "var(--amber)": "#b26a00", "var(--red)": "#c8201b" };

export function chainImage(c: {
  name: string; short: string; color: string; status: string;
  bars: { label: string; stage: string; color: string; rank: number }[] | null;
  scan: string | null;
}, live: SiteLive) {
  const ink = VERDICT_INK[c.color] ?? C.ink;
  return new ImageResponse(
    <Card kicker={`Chain check · ${c.name}`} live={live} cta={c.scan ? `Check your ${c.scan} wallet free` : "Free wallet check"} compact>
      <div style={{ display: "flex", flex: 1, gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: c.name.length > 10 ? 64 : 76, lineHeight: 1.0, color: C.ink, letterSpacing: -1.5 }}>Is {c.name} quantum safe?</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 50, color: ink, marginTop: 10 }}>{c.short}.</div>
          <div style={{ display: "flex", fontSize: 19, color: C.text, marginTop: 18 }}>Status: {c.status}</div>
        </div>
        {c.bars ? (
          <div style={{ display: "flex", flexDirection: "column", width: 380, gap: 18, background: C.dark, padding: "24px 26px", borderTop: `4px solid ${C.accent}` }}>
            <div style={{ display: "flex", fontSize: 13, letterSpacing: 3, color: C.darkDim, textTransform: "uppercase" }}>PQ Map stages</div>
            {c.bars.map(b => (
              <div key={b.label} style={{ display: "flex", flexDirection: "column", gap: 7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 17 }}>
                  <span style={{ color: C.darkText }}>{b.label}</span>
                  <span style={{ color: C.paper, fontWeight: 700 }}>{b.stage}</span>
                </div>
                <div style={{ display: "flex", width: "100%", height: 8, background: C.darkLine }}>
                  <div style={{ display: "flex", width: `${Math.max(4, (b.rank / 6) * 100)}%`, height: 8, background: b.rank >= 5 ? "#5cc08d" : b.rank >= 3 ? "#ff7a45" : "#9a9384" }} />
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </Card>,
    opts()
  );
}

export function weeklyImage(r: { week: number; year: number; close: number; change: number; label: string; ink: string; inProgress: boolean; top: string | null }, live: SiteLive) {
  const dir = r.change === 0 ? "flat" : r.change > 0 ? `up ${Math.abs(r.change)}` : `down ${Math.abs(r.change)}`;
  return new ImageResponse(
    <Card kicker={`Quantum Threat Index · Week ${r.week}, ${r.year}${r.inProgress ? " · so far" : ""}`} live={live} cta="Free wallet check">
      <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 44 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: C.dark, padding: "20px 30px", borderTop: `4px solid ${C.accent}` }}>
          <Dial score={r.close} w={280} stroke={19} needle={C.paper} />
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 90, color: C.paper, lineHeight: 1 }}>{r.close}</div>
            <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 34, color: C.hot }}>{r.label}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 64, lineHeight: 1.02, color: C.ink, letterSpacing: -1 }}>How exposed was crypto this week?</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: C.accent, marginTop: 10 }}>{r.close}, {dir} on the week.</div>
          {r.top ? <div style={{ display: "flex", fontSize: 19, color: C.text, marginTop: 16 }}>Biggest mover: {r.top}</div> : null}
        </div>
      </div>
    </Card>,
    opts()
  );
}

export function guidesIndexImage(titles: string[], count: number, live: SiteLive) {
  return new ImageResponse(
    <Card kicker={`Guides · ${count} so far`} live={live} cta="Free wallet check">
      <div style={{ display: "flex", flex: 1, gap: 44, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 470 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 70, lineHeight: 1.0, color: C.ink, letterSpacing: -1.2 }}>Post-quantum crypto,</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 56, color: C.accent, marginTop: 6 }}>in plain language.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 12 }}>
          {titles.slice(0, 3).map((t, i) => (
            <div key={t} style={{ display: "flex", gap: 14, padding: "13px 16px", background: i === 0 ? C.dark : C.card, border: `1px solid ${i === 0 ? C.dark : C.line}` }}>
              <div style={{ display: "flex", fontFamily: SERIF, fontSize: 24, color: i === 0 ? C.hot : C.accent }}>0{i + 1}</div>
              <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 23, lineHeight: 1.2, color: i === 0 ? C.paper : C.ink }}>{t}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>,
    opts()
  );
}

export function chainsIndexImage(tiles: { name: string; color: string }[], live: SiteLive) {
  return new ImageResponse(
    <Card kicker={`Chains · ${tiles.length} checked`} live={live} cta="Free wallet check">
      <div style={{ display: "flex", flex: 1, gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 420 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 70, lineHeight: 1.0, color: C.ink, letterSpacing: -1.2 }}>Is your chain quantum safe?</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 40, color: C.accent, marginTop: 10 }}>{live.ready} of {live.total} let you opt in today.</div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", flex: 1, gap: 7 }}>
          {tiles.slice(0, 24).map(t => (
            <div key={t.name} style={{ display: "flex", width: 140, height: 46, alignItems: "center", padding: "0 10px", background: C.card, border: `1px solid ${C.line}`, borderTop: `3px solid ${t.color}`, fontSize: 15, color: C.ink }}>{t.name}</div>
          ))}
        </div>
      </div>
    </Card>,
    opts()
  );
}

// Headlines come from outside feeds; keep to characters the embedded Latin fonts can draw.
const latin = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\u00A0-\u00FF]/g, "").trim();

export function newsImage(items: { title: string; source: string }[], count: number, live: SiteLive) {
  return new ImageResponse(
    <Card kicker={`PQ News · ${count} stories this week`} live={live} cta="Updated hourly">
      <div style={{ display: "flex", flex: 1, gap: 44, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 430 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 70, lineHeight: 1.0, color: C.ink, letterSpacing: -1.2 }}>Post-quantum news,</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontStyle: "italic", fontSize: 52, color: C.accent, marginTop: 6 }}>only what matters.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 12 }}>
          {items.slice(0, 3).map((t, i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "13px 16px", background: i === 0 ? C.dark : C.card, border: `1px solid ${i === 0 ? C.dark : C.line}` }}>
              <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 22, lineHeight: 1.2, color: i === 0 ? C.paper : C.ink }}>{latin(t.title).slice(0, 90)}</div>
              <div style={{ display: "flex", fontSize: 13, letterSpacing: 1, color: i === 0 ? C.hot : C.accent }}>{latin(t.source).toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>,
    opts()
  );
}

export function whaleImage(b: { usd: number; exposedUsd: number; singleKeyUsd: number; exposedCount: number; checked: number; top: { name: string; status: string; usd: string }[] }, live: SiteLive) {
  const big = (n: number) => n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : `$${Math.round(n / 1e6)}M`;
  const pct = b.singleKeyUsd > 0 ? Math.round((b.exposedUsd / b.singleKeyUsd) * 100) : 0;
  const ST: Record<string, [string, string]> = { exposed: ["KEY EXPOSED", "#c8201b"], hidden: ["KEY HIDDEN", "#1f7a55"], contract: ["NO SINGLE KEY", "#1f6fa8"], moved: ["MOVED TO SAFETY", "#7d4a9e"], unknown: ["NOT CHECKED", "#6e685c"] };
  return new ImageResponse(
    <Card kicker={`Whale watch · ${b.checked} famous wallets checked`} live={live} cta="Check your own wallet">
      <div style={{ display: "flex", flex: 1, gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 440 }}>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 92, lineHeight: 1, color: C.accent, letterSpacing: -2 }}>{big(b.exposedUsd)}</div>
          <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 36, lineHeight: 1.15, color: C.ink, marginTop: 10 }}>{`sits behind exposed keys in crypto's biggest wallets.`}</div>
          <div style={{ display: "flex", fontSize: 18, color: C.ink, marginTop: 14 }}>{`${b.exposedCount} of ${b.checked} wallets · ${pct}% of single-key wallet value`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 10 }}>
          {b.top.slice(0, 4).map((t, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: i === 0 ? C.dark : C.card, border: `1px solid ${i === 0 ? C.dark : C.line}` }}>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 22, color: i === 0 ? C.paper : C.ink }}>{latin(t.name)}</div>
                <div style={{ display: "flex", fontSize: 12, letterSpacing: 1, color: (ST[t.status] ?? ST.unknown)[1], marginTop: 4 }}>{(ST[t.status] ?? ST.unknown)[0]}</div>
              </div>
              <div style={{ display: "flex", fontFamily: SERIF, fontWeight: 700, fontSize: 26, color: i === 0 ? C.hot : C.accent }}>{t.usd}</div>
            </div>
          ))}
        </div>
      </div>
    </Card>,
    opts()
  );
}
