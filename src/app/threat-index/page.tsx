import type { Metadata } from "next";
import { JsonLd, SITE } from "@/lib/jsonld";
import Shell from "@/components/Shell";
import LiveGauge from "@/components/LiveGauge";
import EmbedCodes from "@/components/EmbedCodes";
import MarketPanel from "@/components/MarketPanel";
import { getBTCMarket } from "@/lib/market";
import { band, MANUAL, DEADLINES } from "@/lib/qti";
import { getLiveQTI } from "@/lib/qti-live";

export const revalidate = 3600;

const META_TITLE = "Quantum Threat Index: how exposed is crypto? | postquantumize.com";
const META_DESC = "A daily 0 to 100 score for crypto's exposure to future quantum computers, built from five published signals: exposed BTC, hardware progress, policy deadlines, news volume and chain readiness.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/threat-index" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/threat-index" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

const CSS = `
  .mkt { border:1px solid var(--border); border-top:none; background:var(--surface); }
  .mkt-h { display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:10px 16px; border-bottom:1px solid var(--border); background:var(--surface2); font-size:9px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); }
  .mkt-grid { display:grid; grid-template-columns:repeat(5,1fr); gap:1px; background:var(--border); }
  .mkt-c { background:var(--surface); padding:12px 16px; }
  .mkt-k { font-size:9px; letter-spacing:0.16em; text-transform:uppercase; color:var(--text-dim); margin-bottom:5px; }
  .mkt-v { font-family:var(--font-display); font-weight:800; font-size:20px; }
  .mkt-s { font-size:9px; color:var(--text-dim); margin-top:3px; }
  .mkt-f { font-size:10px; color:var(--text-dim); padding:9px 16px; border-top:1px solid var(--border); }
  @media(max-width:760px){ .mkt-grid{grid-template-columns:repeat(2,1fr);} }

  .emb { display:flex; flex-direction:column; gap:1px; background:var(--border); border:1px solid var(--border); }
  .emb-theme { background:var(--surface2); padding:10px 16px; font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); display:flex; gap:8px; align-items:center; }
  .emb-tg { font-family:var(--font-mono); font-size:10px; letter-spacing:0.12em; text-transform:uppercase; padding:4px 10px; border:1px solid var(--border2); background:transparent; color:var(--text-dim); cursor:pointer; }
  .emb-tg.on { color:var(--green); border-color:var(--green-dim); }
  .emb-item { background:var(--surface); padding:16px; }
  .emb-h { display:flex; gap:12px; align-items:baseline; flex-wrap:wrap; margin-bottom:10px; }
  .emb-t { font-family:var(--font-display); font-weight:800; font-size:14px; color:#141310; }
  .emb-code { font-family:var(--font-mono); font-size:11px; color:var(--text); background:var(--bg); border:1px solid var(--border); padding:10px 12px; white-space:pre-wrap; word-break:break-all; margin-bottom:10px; }

  .qti-top { display:grid; grid-template-columns:340px 1fr; gap:1px; background:var(--border); border:1px solid var(--border); }
  .qti-g { background:var(--surface); padding:22px 20px; display:flex; flex-direction:column; align-items:center; }
  .qti-sig { background:var(--surface); padding:18px 20px; display:flex; flex-direction:column; gap:14px; justify-content:center; }
  .sig-h { display:flex; justify-content:space-between; font-size:11px; margin-bottom:5px; }
  .sig-bar { height:8px; background:#e7e0d2; }
  .sig-fill { height:8px; }
  .sig-d { font-size:10px; color:var(--text-dim); margin-top:5px; line-height:1.6; }
  .note-safe { font-size:11px; color:var(--text); border:1px solid var(--border); background:var(--surface2); padding:12px 16px; margin-top:14px; line-height:1.7; }
  .meth p { font-size:11px; line-height:1.85; margin-bottom:10px; }
  .meth table { width:100%; border-collapse:collapse; font-size:11px; margin:6px 0 14px; }
  .meth td, .meth th { border:1px solid var(--border); padding:8px 10px; text-align:left; vertical-align:top; line-height:1.6; }
  .meth th { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; color:var(--text-dim); background:var(--surface2); font-weight:400; }
  @media(max-width:760px){ .qti-top{grid-template-columns:1fr;} }
`;

function History({ points }: { points: { day: string; score: number }[] }) {
  if (points.length < 2) return <p className="muted">History builds up from today: one snapshot is saved every day.</p>;
  const w = 900, h = 160, pad = 24;
  const xs = (i: number) => pad + (i / (points.length - 1)) * (w - pad * 2);
  const ys = (v: number) => h - pad - (v / 100) * (h - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"} ${xs(i).toFixed(1)} ${ys(p.score).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Threat Index history">
      {[20, 40, 60, 80].map(v => <line key={v} x1={pad} x2={w - pad} y1={ys(v)} y2={ys(v)} stroke="#d8d0c0" />)}
      <path d={d} fill="none" stroke="#17694a" strokeWidth="2" />
      <text x={pad} y={h - 4} fontSize="10" fill="#6e685c" fontFamily="monospace">{points[0].day}</text>
      <text x={w - pad} y={h - 4} fontSize="10" fill="#6e685c" fontFamily="monospace" textAnchor="end">{points[points.length - 1].day}</text>
    </svg>
  );
}

export default async function ThreatIndexPage() {
  const [{ qti: q, history }, market] = await Promise.all([getLiveQTI(), getBTCMarket()]);
  const b = band(q.score);

  return (
    <Shell active="index">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Dataset", name: "Quantum Threat Index", url: `${SITE}/threat-index`,
        description: "A daily 0 to 100 score for how exposed crypto is to future quantum computers, from five public signals: exposed BTC, logical qubit progress, policy deadlines, news volume and chain readiness.",
        creator: { "@type": "Organization", name: "postquantumize", url: SITE }, isAccessibleForFree: true,
        distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE}/api/qti` } }} />
      <style>{CSS}</style>
      <div className="eyebrow">// Quantum Threat Index · live, updated hourly</div>
      <h1>How exposed is crypto to quantum computers?</h1>
      <p className="lead">One score from 0 to 100, built from five public signals. It measures exposure and momentum, not a countdown. The full method is below.</p>

      <div className="qti-top">
        <div className="qti-g">
          <LiveGauge initialScore={q.score} />
          <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 24, color: b.ink }}>{b.label}</div>
          <div className="muted" style={{ marginTop: 4 }}>0 Low · 21 Guarded · 41 Elevated · 61 High · 81 Severe</div>
        </div>
        <div className="qti-sig">
          {q.signals.map(s => (
            <div key={s.key}>
              <div className="sig-h"><span>{s.name} <span className="muted">· weight {Math.round(s.weight * 100)}%</span></span><span style={{ color: "#141310" }}>{Math.round(s.value)}</span></div>
              <div className="sig-bar"><div className="sig-fill" style={{ width: `${Math.round(s.value)}%`, background: band(s.value).ink }} /></div>
              <div className="sig-d">{s.detail}</div>
            </div>
          ))}
        </div>
      </div>
      <MarketPanel initial={market} />
      <div className="note-safe">No computer today can break the keys that protect Bitcoin, Ethereum or Solana. A high score means the industry has a lot of exposure and a short runway to fix it, not that funds are at risk right now.</div>

      <div className="btn-row">
        <a className="btn" href="/api/share/threat" download="postquantumize-threat-index.png">Download index image</a>
        <a className="btn" href={`https://x.com/intent/post?text=${encodeURIComponent(`Quantum Threat Index for crypto today: ${q.score}/100, ${b.label}.`)}&url=${encodeURIComponent("https://postquantumize.com/threat-index")}`} target="_blank" rel="noreferrer">Share on X</a>
        <a className="btn" href="/">Check your wallet</a>
      </div>

      <h2>History</h2>
      <p className="lead" style={{ marginBottom: 12 }}>Week by week: <a href="/threat-index/weekly">weekly reports</a>.</p>
      <div className="box" style={{ padding: "14px 16px" }}><History points={history} /></div>

      <h2 id="embed">Put the index on your site</h2>
      <p className="lead">Free to use. The widget and badge update on their own and link back here, so readers can check the method.</p>
      <EmbedCodes />

      <h2>How the score works</h2>
      <div className="meth">
        <p>The index is a weighted average of five signals, each scored from 0 to 100. The weights are a judgment call, which is why every input and formula is published here.</p>
        <table>
          <thead><tr><th>Signal</th><th>Weight</th><th>Formula</th><th>Updates</th></tr></thead>
          <tbody>
            <tr><td>Exposure</td><td>30%</td><td>Share of BTC behind a visible public key, where 50% scores 100.</td><td>Manual, monthly</td></tr>
            <tr><td>Hardware progress</td><td>25%</td><td>Best logical qubits shown vs logical qubits needed to break 256-bit curves, on a log scale starting at 10 logical qubits, where real error correction began.</td><td>Manual, on milestones</td></tr>
            <tr><td>Policy urgency</td><td>15%</td><td>Average closeness of official deadlines within a five-year window.</td><td>Automatic</td></tr>
            <tr><td>News heat</td><td>15%</td><td>Post-quantum stories this week vs the average week in our saved daily history (last 30 days). A normal week scores 50. Held at 50 until 7 days of history exist.</td><td>Automatic, hourly</td></tr>
            <tr><td>Readiness gap</td><td>15%</td><td>Share of established chains on the PQ Map without post-quantum keys live on mainnet.</td><td>Automatic, from the PQ Map</td></tr>
          </tbody>
        </table>
        <p><strong style={{ color: "#141310" }}>Current manual inputs</strong> (last updated {MANUAL.updated}):</p>
        <table>
          <tbody>
            {[MANUAL.btcExposedPct, MANUAL.logicalQubitsBest, MANUAL.logicalQubitsNeeded].map(m => (
              <tr key={m.label}><td>{m.label}</td><td style={{ color: "#141310" }}>{m.value.toLocaleString("en-US")}{m === MANUAL.btcExposedPct ? "%" : ""}</td><td><a href={m.url} target="_blank" rel="noreferrer">{m.source}</a></td></tr>
            ))}
          </tbody>
        </table>
        <p><strong style={{ color: "#141310" }}>Deadlines tracked:</strong> {DEADLINES.map(d => `${d.label} (${d.date})`).join(" · ")}.</p>
      </div>
    </Shell>
  );
}
