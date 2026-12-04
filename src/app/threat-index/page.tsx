import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { computeQTI, band, MANUAL, DEADLINES } from "@/lib/qti";
import { readHistory } from "@/lib/qti-history";
import { getNewsPool } from "@/lib/news";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Quantum Threat Index: how exposed is crypto? | postquantumize.com",
  description: "A daily 0 to 100 score for crypto's exposure to future quantum computers, built from five published signals: exposed BTC, hardware progress, policy deadlines, news volume and chain readiness.",
  alternates: { canonical: "/threat-index" },
};

const CSS = `
  .qti-top { display:grid; grid-template-columns:340px 1fr; gap:1px; background:var(--border); border:1px solid var(--border); }
  .qti-g { background:var(--surface); padding:22px 20px; display:flex; flex-direction:column; align-items:center; }
  .qti-sig { background:var(--surface); padding:18px 20px; display:flex; flex-direction:column; gap:14px; justify-content:center; }
  .sig-h { display:flex; justify-content:space-between; font-size:11px; margin-bottom:5px; }
  .sig-bar { height:8px; background:#0b2213; }
  .sig-fill { height:8px; }
  .sig-d { font-size:10px; color:var(--text-dim); margin-top:5px; line-height:1.6; }
  .note-safe { font-size:11px; color:var(--text); border:1px solid var(--border); background:var(--surface2); padding:12px 16px; margin-top:14px; line-height:1.7; }
  .meth p { font-size:11px; line-height:1.85; margin-bottom:10px; }
  .meth table { width:100%; border-collapse:collapse; font-size:11px; margin:6px 0 14px; }
  .meth td, .meth th { border:1px solid var(--border); padding:8px 10px; text-align:left; vertical-align:top; line-height:1.6; }
  .meth th { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; color:var(--text-dim); background:var(--surface2); font-weight:400; }
  @media(max-width:760px){ .qti-top{grid-template-columns:1fr;} }
`;

function Gauge({ score }: { score: number }) {
  // Semicircle gauge, 180 degrees, five colored bands.
  const cx = 150, cy = 150, r = 120;
  const pt = (v: number) => { const a = Math.PI * (1 - v / 100); return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
  const arc = (a: number, b: number) => { const [x1, y1] = pt(a); const [x2, y2] = pt(b); return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };
  const segs = [[0, 20, "#00ff6a"], [20, 40, "#4fc3f7"], [40, 60, "#ffb800"], [60, 80, "#ff8a3b"], [80, 100, "#ff3b3b"]] as const;
  const [nx, ny] = (() => { const a = Math.PI * (1 - score / 100); return [cx + (r - 18) * Math.cos(a), cy - (r - 18) * Math.sin(a)]; })();
  const b = band(score);
  return (
    <svg viewBox="0 0 300 190" width="300" height="190" role="img" aria-label={`Quantum Threat Index ${score} of 100, ${b.label}`}>
      {segs.map(([a, z, c]) => <path key={a} d={arc(a + 0.8, z - 0.8)} stroke={c} strokeWidth="18" fill="none" opacity="0.85" />)}
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#fff" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#fff" />
      <text x={cx} y={cy + 36} textAnchor="middle" fontFamily="Syne, sans-serif" fontWeight="800" fontSize="40" fill={b.color}>{score}</text>
    </svg>
  );
}

function History({ points }: { points: { day: string; score: number }[] }) {
  if (points.length < 2) return <p className="muted">History builds up from today: one snapshot is saved every day.</p>;
  const w = 900, h = 160, pad = 24;
  const xs = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const ys = (v: number) => h - pad - (v / 100) * (h - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"} ${xs(i).toFixed(1)} ${ys(p.score).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Threat Index history">
      {[20, 40, 60, 80].map(v => <line key={v} x1={pad} x2={w - pad} y1={ys(v)} y2={ys(v)} stroke="#0d2b16" />)}
      <path d={d} fill="none" stroke="#00ff6a" strokeWidth="2" />
      <text x={pad} y={h - 4} fontSize="10" fill="#4a6b52" fontFamily="monospace">{points[0].day}</text>
      <text x={w - pad} y={h - 4} fontSize="10" fill="#4a6b52" fontFamily="monospace" textAnchor="end">{points[points.length - 1].day}</text>
    </svg>
  );
}

export default async function ThreatIndexPage() {
  const pool = await getNewsPool().catch(() => []);
  const q = computeQTI(pool);
  const history = await readHistory();
  const b = band(q.score);

  return (
    <Shell active="index">
      <style>{CSS}</style>
      <div className="eyebrow">// Quantum Threat Index · updated hourly</div>
      <h1>How exposed is crypto to quantum computers?</h1>
      <p className="lead">One score from 0 to 100, built from five public signals. It measures exposure and momentum, not a countdown. The full method is below.</p>

      <div className="qti-top">
        <div className="qti-g">
          <Gauge score={q.score} />
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 24, color: b.color }}>{b.label}</div>
          <div className="muted" style={{ marginTop: 4 }}>0 Low · 21 Guarded · 41 Elevated · 61 High · 81 Severe</div>
        </div>
        <div className="qti-sig">
          {q.signals.map(s => (
            <div key={s.key}>
              <div className="sig-h"><span>{s.name} <span className="muted">· weight {Math.round(s.weight * 100)}%</span></span><span style={{ color: "#fff" }}>{Math.round(s.value)}</span></div>
              <div className="sig-bar"><div className="sig-fill" style={{ width: `${Math.round(s.value)}%`, background: band(s.value).color }} /></div>
              <div className="sig-d">{s.detail}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="note-safe">No computer today can break the keys that protect Bitcoin, Ethereum or Solana. A high score means the industry has a lot of exposure and a short runway to fix it, not that funds are at risk right now.</div>

      <div className="btn-row">
        <a className="btn" href="/api/share/threat" download="postquantumize-threat-index.png">Download index image</a>
        <a className="btn" href={`https://x.com/intent/post?text=${encodeURIComponent(`Quantum Threat Index for crypto today: ${q.score}/100, ${b.label}.`)}&url=${encodeURIComponent("https://postquantumize.com/threat-index")}`} target="_blank" rel="noreferrer">Share on X</a>
        <a className="btn" href="/">Check your wallet</a>
      </div>

      <h2>History</h2>
      <div className="box" style={{ padding: "14px 16px" }}><History points={history} /></div>

      <h2>How the score works</h2>
      <div className="meth">
        <p>The index is a weighted average of five signals, each scored from 0 to 100. The weights are a judgment call, which is why every input and formula is published here.</p>
        <table>
          <thead><tr><th>Signal</th><th>Weight</th><th>Formula</th><th>Updates</th></tr></thead>
          <tbody>
            <tr><td>Exposure</td><td>30%</td><td>Share of BTC behind a visible public key, where 50% scores 100.</td><td>Manual, monthly</td></tr>
            <tr><td>Hardware progress</td><td>25%</td><td>Best logical qubits shown vs logical qubits needed to break 256-bit curves, on a log scale starting at 10 logical qubits, where real error correction began.</td><td>Manual, on milestones</td></tr>
            <tr><td>Policy urgency</td><td>15%</td><td>Average closeness of official deadlines within a five-year window.</td><td>Automatic</td></tr>
            <tr><td>News heat</td><td>15%</td><td>Post-quantum stories per day this week vs the 30-day average. A normal week scores 50.</td><td>Automatic, hourly</td></tr>
            <tr><td>Readiness gap</td><td>15%</td><td>Share of established chains on the PQ Map without post-quantum keys live on mainnet.</td><td>Automatic, from the PQ Map</td></tr>
          </tbody>
        </table>
        <p><strong style={{ color: "#fff" }}>Current manual inputs</strong> (last updated {MANUAL.updated}):</p>
        <table>
          <tbody>
            {[MANUAL.btcExposedPct, MANUAL.logicalQubitsBest, MANUAL.logicalQubitsNeeded].map(m => (
              <tr key={m.label}><td>{m.label}</td><td style={{ color: "#fff" }}>{m.value.toLocaleString("en-US")}{m === MANUAL.btcExposedPct ? "%" : ""}</td><td><a href={m.url} target="_blank" rel="noreferrer">{m.source}</a></td></tr>
            ))}
          </tbody>
        </table>
        <p><strong style={{ color: "#fff" }}>Deadlines tracked:</strong> {DEADLINES.map(d => `${d.label} (${d.date})`).join(" · ")}.</p>
      </div>
    </Shell>
  );
}
