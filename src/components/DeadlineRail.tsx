"use client";
import { useEffect, useState } from "react";
import { MILESTONES, DEFAULT_MILESTONE } from "@/lib/milestones";

type Tile = { name: string; slug: string | null; a: string };

const pad = (n: number) => String(n).padStart(2, "0");
function left(target: number, now: number) {
  const ms = Math.max(0, target - now);
  return {
    d: Math.floor(ms / 864e5),
    h: Math.floor((ms % 864e5) / 36e5),
    m: Math.floor((ms % 36e5) / 6e4),
    s: Math.floor((ms % 6e4) / 1e3),
  };
}

const CSS = `
.dr { margin:-6px 0 50px; }
.dr-k { font-size:10px; letter-spacing:0.26em; text-transform:uppercase; color:var(--text-dim); display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.dr-k b { color:var(--accent); font-weight:500; }
.dr-title { font-family:var(--font-display); font-weight:600; font-size:clamp(20px,2.6vw,30px); color:var(--ink); margin:10px 0 4px; letter-spacing:-0.01em; }
.dr-title em { color:var(--accent); }
.dr-digits { display:flex; align-items:flex-end; gap:clamp(10px,2.4vw,34px); margin:6px 0 6px; flex-wrap:wrap; }
.dr-u { display:flex; flex-direction:column; }
.dr-n { font-family:var(--font-display); font-weight:700; font-size:clamp(64px,12vw,150px); line-height:0.92; color:var(--ink); letter-spacing:-0.04em; font-variant-numeric:tabular-nums lining-nums; }
.dr-u.sec .dr-n { color:var(--accent); }
.dr-l { font-size:10px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); margin-top:8px; }
.dr-sep { font-family:var(--font-display); font-size:clamp(40px,7vw,90px); color:var(--border2); line-height:1; padding-bottom:clamp(18px,3vw,36px); }
.dr-when { font-size:11px; color:var(--text-dim); margin-bottom:26px; }
.dr-when .est { color:var(--amber); border:1px solid currentColor; padding:1px 6px; margin-left:8px; font-size:9px; letter-spacing:0.18em; text-transform:uppercase; }
.dr-rail { position:relative; display:grid; grid-template-columns:repeat(5,1fr); margin:0 0 0; }
.dr-rail::before { content:''; position:absolute; left:10%; right:10%; top:9px; height:2px; background:var(--border2); }
.dr-fill { position:absolute; left:10%; top:9px; height:2px; background:var(--ink); transition:width .35s ease; }
.dr-stop { position:relative; background:none; border:none; padding:0 4px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:10px; font-family:var(--font-mono); color:var(--text-dim); text-align:center; }
.dr-stop:disabled { cursor:default; }
.dr-dot { width:20px; height:20px; border-radius:50%; background:var(--bg); border:2px solid var(--border2); transition:all .2s; }
.dr-stop:hover:not(:disabled) .dr-dot { border-color:var(--ink); }
.dr-stop.on .dr-dot { background:var(--accent); border-color:var(--accent); box-shadow:0 0 0 5px rgba(194,65,12,0.14); }
.dr-stop.past .dr-dot { background:var(--ink); border-color:var(--ink); }
.dr-sn { font-size:11px; letter-spacing:0.08em; text-transform:uppercase; color:var(--text); }
.dr-stop.on .dr-sn { color:var(--accent); font-weight:600; }
.dr-sd { font-size:10px; color:var(--text-dim); }
.dr-card { display:grid; grid-template-columns:minmax(0,1.5fr) minmax(0,1fr); gap:0; margin-top:24px; border:1px solid var(--border); background:var(--surface); }
.dr-what { padding:20px 22px; border-right:1px solid var(--border); }
.dr-ck { font-size:9px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); margin-bottom:8px; }
.dr-wt { font-family:var(--font-display); font-size:17px; line-height:1.55; color:var(--ink); }
.dr-side { padding:20px 22px; display:flex; flex-direction:column; gap:14px; }
.dr-ready b { font-family:var(--font-display); font-size:26px; color:var(--ink); font-weight:700; }
.dr-ready span { font-size:11px; color:var(--text-dim); margin-left:6px; }
.dr-bar { height:6px; background:var(--surface2); margin-top:8px; }
.dr-bar i { display:block; height:100%; background:var(--green); }
.dr-names { font-size:10.5px; color:var(--text-dim); margin-top:6px; line-height:1.6; }
.dr-names a { color:var(--text); text-decoration:underline; text-underline-offset:2px; }
.dr-links { display:flex; flex-direction:column; gap:6px; }
.dr-links a { font-size:11px; letter-spacing:0.06em; color:var(--ink); text-decoration:none; border-bottom:1px solid var(--border); padding-bottom:6px; }
.dr-links a:hover { color:var(--accent); }
.dr-cta { display:inline-flex; align-items:center; gap:10px; margin-top:22px; padding:13px 20px; background:var(--ink); color:#fbf9f3; border:none; font-family:var(--font-mono); font-size:11px; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; }
.dr-cta:hover { background:var(--accent); }
@media(max-width:760px) {
  .dr-card { grid-template-columns:minmax(0,1fr); }
  .dr-what { border-right:none; border-bottom:1px solid var(--border); }
  .dr-sep { display:none; }
  .dr-digits { gap:16px; }
  .dr-n { font-size:clamp(48px,15vw,72px); }
  .dr-sn { font-size:9px; letter-spacing:0.04em; }
  .dr-sd { font-size:9px; }
}
`;

export default function DeadlineRail({ renderedAt, grid }: { renderedAt: number; grid: Tile[] }) {
  const [sel, setSel] = useState(DEFAULT_MILESTONE);
  const [now, setNow] = useState(renderedAt);
  useEffect(() => {
    const t = () => setNow(Date.now());
    t();
    const id = setInterval(t, 1000);
    return () => clearInterval(id);
  }, []);

  const idx = MILESTONES.findIndex(m => m.key === sel);
  const m = MILESTONES[idx];
  const c = left(Date.parse(m.date), now);
  const ready = grid.filter(g => g.a === "optin" || g.a === "default");
  // Rail has 5 slots: Today + 4 milestones. Fill runs from Today's dot to the selected one.
  const fillPct = (idx + 1) * 20;

  const goScan = () => {
    const el = document.getElementById("wallet");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => (el as HTMLInputElement | null)?.focus({ preventScroll: true }), 450);
  };

  return (
    <section className="dr" aria-label="Post-quantum deadline countdown">
      <style>{CSS}</style>
      <div className="dr-k"><span className="live-dot" />Live countdown · <b>pick a deadline below</b></div>
      <div className="dr-title">Time left until <em>{m.title}</em></div>
      <div className="dr-digits" suppressHydrationWarning>
        <div className="dr-u"><div className="dr-n" suppressHydrationWarning>{c.d.toLocaleString("en-US")}</div><div className="dr-l">Days</div></div>
        <div className="dr-sep">:</div>
        <div className="dr-u"><div className="dr-n" suppressHydrationWarning>{pad(c.h)}</div><div className="dr-l">Hours</div></div>
        <div className="dr-sep">:</div>
        <div className="dr-u"><div className="dr-n" suppressHydrationWarning>{pad(c.m)}</div><div className="dr-l">Minutes</div></div>
        <div className="dr-sep">:</div>
        <div className="dr-u sec"><div className="dr-n" suppressHydrationWarning>{pad(c.s)}</div><div className="dr-l">Seconds</div></div>
      </div>
      <div className="dr-when">Counting to {m.when}{m.estimate && <span className="est">Target date</span>}</div>

      <div className="dr-rail" role="tablist">
        <div className="dr-fill" style={{ width: `${fillPct}%` }} />
        <button className="dr-stop past" disabled><span className="dr-dot" /><span className="dr-sn">Today</span><span className="dr-sd">Scan now</span></button>
        {MILESTONES.map(x => (
          <button key={x.key} role="tab" aria-selected={x.key === sel} className={`dr-stop ${x.key === sel ? "on" : ""}`} onClick={() => setSel(x.key)}>
            <span className="dr-dot" />
            <span className="dr-sn">{x.short}</span>
            <span className="dr-sd">{x.when}</span>
          </button>
        ))}
      </div>

      <div className="dr-card">
        <div className="dr-what">
          <div className="dr-ck">What happens {m.estimate ? "then" : `on ${m.when}`}</div>
          <div className="dr-wt">{m.what}</div>
        </div>
        <div className="dr-side">
          <div>
            <div className="dr-ck">Ready today</div>
            <div className="dr-ready"><b>{ready.length} of {grid.length}</b><span>chains let holders use post-quantum keys on mainnet</span></div>
            <div className="dr-bar"><i style={{ width: `${Math.round(ready.length / Math.max(1, grid.length) * 100)}%` }} /></div>
            <div className="dr-names">
              {ready.map((r, i) => (
                <span key={r.name}>{i > 0 && ", "}{r.slug ? <a href={`/quantum-safe/${r.slug}`}>{r.name}</a> : r.name}</span>
              ))}
            </div>
          </div>
          <div className="dr-links">
            {m.links.map(l => <a key={l.href} href={l.href}>{l.label} →</a>)}
          </div>
        </div>
      </div>

      <button className="dr-cta" onClick={goScan}>Check if your wallet is exposed ↓</button>
    </section>
  );
}
