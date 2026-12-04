import { ImageResponse } from "next/og";
import { GROUPS, TRACKER, TRACKER_VERIFIED, type Group } from "./tracker";
import { band, type QTIResult } from "./qti";
import { shareFonts } from "./share-fonts";

// Branded share images. Every image carries the postquantumize.com URL in the footer
// so it travels with the picture when people post it.

export const SHARE_SIZE = { width: 1200, height: 675 };
const opts = () => ({ ...SHARE_SIZE, fonts: shareFonts() });
const SYNE = "Syne";

const C = {
  bg: "#020a06", surface: "#061209", border: "#123a1e", green: "#00ff6a", greenDim: "#00c44f",
  text: "#b8d4be", dim: "#5e8467", white: "#ffffff",
};
const GROUP_COLOR: Record<Group, string> = { live: "#00ff6a", native: "#4fc3f7", roadmap: "#ffb800", research: "#ce93d8" };

function Frame({ kicker, title, children, footRight }: { kicker: string; title: string; children: React.ReactNode; footRight: string }) {
  return (
    <div style={{ width: "100%", height: "100%", background: C.bg, display: "flex", flexDirection: "column", padding: "40px 48px 0", fontFamily: "Mono", position: "relative" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 5, background: C.green, display: "flex" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 22 }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 16, letterSpacing: 4, color: C.greenDim, textTransform: "uppercase", marginBottom: 10 }}>{kicker}</div>
          <div style={{ display: "flex", fontFamily: SYNE, fontSize: 30, fontWeight: 700, color: C.white, letterSpacing: -0.5, whiteSpace: "nowrap" }}>{title}</div>
        </div>
      </div>
      <div style={{ display: "flex", flex: 1 }}>{children}</div>
      {/* Footer with the site URL, always visible */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", height: 76, marginTop: 18, borderTop: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", fontFamily: SYNE, fontSize: 30, fontWeight: 800 }}>
            <span style={{ color: "#2f5236" }}>post</span><span style={{ color: C.green }}>quantum</span><span style={{ color: C.white }}>ize</span>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: C.green, padding: "6px 14px", border: `1px solid ${C.greenDim}` }}>postquantumize.com</div>
        </div>
        <div style={{ display: "flex", fontSize: 17, color: C.dim }}>{footRight}</div>
      </div>
    </div>
  );
}

export function trackerImage() {
  const order: Group[] = ["live", "native", "roadmap", "research"];
  return new ImageResponse(
    <Frame kicker="PQ Map · post-quantum crypto" title="Who is actually building post-quantum crypto?" footRight={`Verified ${TRACKER_VERIFIED} · sources on site`}>
      <div style={{ display: "flex", flexWrap: "wrap", width: "100%", gap: 14 }}>
        {order.map(g => (
          <div key={g} style={{ display: "flex", flexDirection: "column", width: 545, height: 196, background: C.surface, border: `1px solid ${C.border}`, padding: "16px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <div style={{ display: "flex", width: 12, height: 12, borderRadius: 6, background: GROUP_COLOR[g] }} />
              <div style={{ display: "flex", fontFamily: SYNE, fontSize: 21, fontWeight: 700, color: GROUP_COLOR[g] }}>{GROUPS[g].title}</div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {TRACKER.filter(r => r.group === g).map(r => (
                <div key={r.name} style={{ display: "flex", fontSize: 18, color: C.white, padding: "6px 11px", border: `1px solid ${C.border}`, background: "#081a0d" }}>{r.name}</div>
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
  const bands = [
    { to: 20, c: "#00ff6a" }, { to: 40, c: "#4fc3f7" }, { to: 60, c: "#ffb800" }, { to: 80, c: "#ff8a3b" }, { to: 100, c: "#ff3b3b" },
  ];
  const day = new Date(q.computedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  return new ImageResponse(
    <Frame kicker="Quantum Threat Index · crypto" title="How exposed is crypto to quantum computers?" footRight={`${day} · method on site`}>
      <div style={{ display: "flex", width: "100%", gap: 34 }}>
        <div style={{ display: "flex", flexDirection: "column", width: 420, justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14 }}>
            <div style={{ display: "flex", fontSize: 124, fontFamily: SYNE, fontWeight: 800, color: b.color, lineHeight: 1 }}>{q.score}</div>
            <div style={{ display: "flex", fontSize: 30, color: C.dim, marginBottom: 22 }}>/100</div>
          </div>
          <div style={{ display: "flex", fontFamily: SYNE, fontSize: 32, fontWeight: 800, color: b.color, marginTop: 6 }}>{b.label}</div>
          <div style={{ display: "flex", width: 400, height: 30, marginTop: 18, position: "relative", alignItems: "center" }}>
            {bands.map((x, i) => <div key={i} style={{ display: "flex", flex: 1, height: 16, background: x.c, opacity: 0.85, marginRight: i < 4 ? 3 : 0 }} />)}
            <div style={{ display: "flex", position: "absolute", left: Math.max(0, Math.min(394, (q.score / 100) * 400 - 3)), top: 0, width: 6, height: 30, background: C.white }} />
          </div>
          <div style={{ display: "flex", fontSize: 16, color: C.dim, marginTop: 6 }}>No computer can break these keys today.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", gap: 16 }}>
          {q.signals.map(s => (
            <div key={s.key} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 19, color: C.text, marginBottom: 6 }}>
                <span>{s.name} <span style={{ color: C.dim }}>· {Math.round(s.weight * 100)}%</span></span>
                <span style={{ color: C.white }}>{Math.round(s.value)}</span>
              </div>
              <div style={{ display: "flex", width: "100%", height: 10, background: "#0b2213" }}>
                <div style={{ display: "flex", width: `${Math.round(s.value)}%`, height: 10, background: band(s.value).color }} />
              </div>
            </div>
          ))}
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

// Static copy of the site's Threat Index gauge. `w` is the drawn width in pixels.
function Dial({ score, w = 140, stroke = 10 }: { score: number; w?: number; stroke?: number }) {
  const k = w / 140, cx = 70 * k, cy = 66 * k, r = 54 * k;
  const pt = (v: number, rad = r) => { const a = Math.PI * (1 - v / 100); return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; };
  const arc = (a: number, z: number) => { const [x1, y1] = pt(a); const [x2, y2] = pt(z); return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };
  const bands: [number, number, string][] = [[0, 20, "#00ff6a"], [20, 40, "#4fc3f7"], [40, 60, "#ffb800"], [60, 80, "#ff8a3b"], [80, 100, "#ff3b3b"]];
  const [nx, ny] = pt(score, r - 12 * k);
  return (
    <svg width={w} height={76 * k} viewBox={`0 0 ${w} ${76 * k}`}>
      {bands.map(([a, z, c]) => <path key={a} d={arc(a + 1, z - 1)} stroke={c} strokeWidth={stroke} fill="none" opacity="0.9" />)}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#ffffff" strokeWidth={3 * Math.sqrt(k)} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={5 * Math.sqrt(k)} fill="#ffffff" />
    </svg>
  );
}
const MiniDial = ({ score }: { score: number }) => <Dial score={score} />;

export function walletImage(w: WalletCard) {
  const color = w.riskLevel === "HIGH" ? "#ff3b3b" : w.riskLevel === "MEDIUM" ? "#ffb800" : "#00ff6a";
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
        <div style={{ display: "flex", flexDirection: "column", width: 400, justifyContent: "center" }}>
          {w.ensName ? <div style={{ display: "flex", fontFamily: SYNE, fontSize: 30, fontWeight: 700, color: C.white, marginBottom: 4 }}>{w.ensName}</div> : null}
          <div style={{ display: "flex", fontSize: w.ensName ? 21 : 26, color: C.text, marginBottom: 8 }}>{sub}</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 12 }}>
            <div style={{ display: "flex", fontSize: 124, fontFamily: SYNE, fontWeight: 800, color, lineHeight: 1 }}>{w.score}</div>
            <div style={{ display: "flex", fontSize: 30, color: C.dim, marginBottom: 22 }}>/100</div>
          </div>
          <div style={{ display: "flex", fontFamily: SYNE, fontSize: 30, fontWeight: 800, color, marginTop: 6 }}>{levelText}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", gap: 18 }}>
          {[["Public key", keyText], ["Next step", w.nextStep]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", flexDirection: "column", padding: "14px 18px", border: `1px solid ${C.border}`, background: C.surface }}>
              <div style={{ display: "flex", fontSize: 15, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>{k}</div>
              <div style={{ display: "flex", fontSize: 24, color: C.white }}>{v}</div>
            </div>
          ))}
          {typeof w.qti === "number" ? (
            <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 18px", border: `1px solid ${C.border}`, background: C.surface }}>
              <MiniDial score={w.qti} />
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", fontSize: 15, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>Quantum Threat Index today</div>
                <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                  <div style={{ display: "flex", fontFamily: SYNE, fontSize: 34, fontWeight: 800, color: band(w.qti).color }}>{w.qti}</div>
                  <div style={{ display: "flex", fontSize: 22, color: band(w.qti).color }}>{band(w.qti).label}</div>
                  <div style={{ display: "flex", fontSize: 15, color: C.dim }}>all of crypto</div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", padding: "14px 18px", border: `1px solid ${C.border}`, background: C.surface }}>
              <div style={{ display: "flex", fontSize: 15, letterSpacing: 3, color: C.dim, textTransform: "uppercase", marginBottom: 6 }}>Address type</div>
              <div style={{ display: "flex", fontSize: 24, color: C.white }}>{w.addressType}</div>
            </div>
          )}
          <div style={{ display: "flex", fontSize: 16, color: C.dim }}>No computer can break these keys today. This measures future exposure.</div>
        </div>
      </div>
    </Frame>,
    opts()
  );
}


// Homepage link preview: the question, the scan's reach, and today's live index.
export function homeImage(qti: number | null) {
  const b = qti === null ? null : band(qti);
  return new ImageResponse(
    <Frame kicker="Free wallet check · live data" title="Post-quantum crypto, measured" footRight="Scan any wallet free">
      <div style={{ display: "flex", width: "100%", gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: SYNE, fontSize: 56, fontWeight: 800, lineHeight: 1.02, letterSpacing: -1.5, color: C.white }}>
            <div style={{ display: "flex" }}>Is your wallet</div>
            <div style={{ display: "flex", color: C.green }}>exposed to</div>
            <div style={{ display: "flex" }}>quantum</div>
            <div style={{ display: "flex" }}>computers?</div>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 26 }}>
            {["26 EVM chains", "Bitcoin", "Solana", "Free scan"].map((t, i) => (
              <div key={t} style={{ display: "flex", fontSize: 18, color: i === 3 ? C.green : C.text, padding: "7px 13px", border: `1px solid ${i === 3 ? C.greenDim : C.border}`, background: C.surface }}>{t}</div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: "center", padding: "26px 20px 22px", border: `1px solid ${C.border}`, background: C.surface }}>
          <div style={{ display: "flex", fontSize: 15, letterSpacing: 4, color: C.dim, textTransform: "uppercase", marginBottom: 16 }}>Quantum Threat Index</div>
          {qti === null ? (
            <div style={{ display: "flex", fontFamily: SYNE, fontSize: 40, fontWeight: 800, color: C.white }}>Live daily</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <Dial score={qti} w={300} stroke={20} />
              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 8 }}>
                <div style={{ display: "flex", fontFamily: SYNE, fontSize: 72, fontWeight: 800, color: b!.color, lineHeight: 1 }}>{qti}</div>
                <div style={{ display: "flex", fontFamily: SYNE, fontSize: 28, fontWeight: 800, color: b!.color }}>{b!.label}</div>
              </div>
            </div>
          )}
          <div style={{ display: "flex", fontSize: 16, color: C.dim, marginTop: 12 }}>How exposed crypto is today, out of 100</div>
        </div>
      </div>
    </Frame>,
    opts()
  );
}

// Link preview for /acquire.
export function acquireImage(scans: string | null) {
  const items = ["postquantumize.com domain", "Live Next.js app and full code", "Wallet scanner: 26 EVM chains, BTC, SOL", "Quantum Threat Index and PQ Map", "@postquantumize X account and brand"];
  return new ImageResponse(
    <Frame kicker="For sale · postquantumize.com" title="Own a live post-quantum crypto brand" footRight="Details and offers on site">
      <div style={{ display: "flex", width: "100%", gap: 40, alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 540 }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: SYNE, fontSize: 58, fontWeight: 800, lineHeight: 1.02, letterSpacing: -1.5, color: C.white }}>
            <div style={{ display: "flex" }}>This project</div>
            <div style={{ display: "flex", color: C.green }}>is for sale.</div>
          </div>
          <div style={{ display: "flex", fontSize: 21, color: C.text, marginTop: 22, lineHeight: 1.4 }}>Post-quantum is becoming one of crypto&apos;s biggest stories. Take over a site that already covers it.</div>
          {scans ? <div style={{ display: "flex", fontSize: 18, color: C.green, marginTop: 16 }}>{scans} wallets scanned so far</div> : null}
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 12 }}>
          {items.map(t => (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 21, color: C.white, padding: "13px 18px", border: `1px solid ${C.border}`, background: C.surface }}>
              <div style={{ display: "flex", width: 10, height: 10, background: C.green }} />{t}
            </div>
          ))}
        </div>
      </div>
    </Frame>,
    opts()
  );
}
