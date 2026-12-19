"use client";
import { useEffect, useState, type ReactNode } from "react";
import { MILESTONES, DEFAULT_MILESTONE } from "@/lib/milestones";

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

// The homepage hero: a dark "instrument" panel with the live countdown, the deadline rail,
// and (as children) the wallet checker. The panel re-maps the colour variables so anything
// inside it, including the scanner form, switches to the dark palette on its own.
const CSS = `
.hp { --bg:#141310; --surface:#1c1a16; --surface2:#26231e; --border:#34302a; --border2:#4d473d;
      --text:#d8d2c4; --text-dim:#9a9384; --ink:#f6f2e8; --green:#5cc08d; --green-dim:#4aa679; --green-muted:#1b2a21;
      --amber:#e3a63f; --red:#f0614f; --hot:#ff7a45;
      position:relative; background:var(--bg); color:var(--text); border-top:3px solid var(--accent);
      padding:clamp(22px,4vw,44px) clamp(18px,4vw,48px) clamp(24px,4vw,40px); margin:0 0 64px; container-type:inline-size; }
.hp-k { font-size:10px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); display:flex; align-items:center; gap:8px; }
.hp-title { font-family:var(--font-display); font-weight:500; font-style:italic; font-size:clamp(20px,2.4vw,28px); color:var(--hot); margin:10px 0 0; letter-spacing:-0.01em; line-height:1.2; }
.hp-digits { display:flex; align-items:flex-start; gap:clamp(4px,1.8cqi,24px); margin:clamp(14px,2vw,22px) 0 0; max-width:100%; }
.hp-u { display:flex; flex-direction:column; align-items:center; }
.hp-n { font-family:var(--font-display); font-weight:600; font-size:clamp(34px,12.8cqi,136px); line-height:0.9; color:var(--ink); letter-spacing:0; white-space:nowrap; font-variant-numeric:tabular-nums lining-nums; }
.hp-u.sec .hp-n { color:var(--hot); }
.hp-l { font-size:10px; letter-spacing:0.28em; text-transform:uppercase; color:var(--text-dim); margin-top:12px; padding-left:0.28em; }
.hp-sep { font-family:var(--font-display); font-weight:400; font-size:clamp(26px,9cqi,100px); line-height:0.9; color:var(--border2); }
.hp-sub { font-size:11px; color:var(--text-dim); margin-top:14px; }
.hp-sub .est { color:var(--amber); border:1px solid currentColor; padding:1px 6px; margin-left:8px; font-size:9px; letter-spacing:0.16em; text-transform:uppercase; }
.hp-rail { position:relative; display:grid; grid-template-columns:repeat(5,1fr); margin:30px 0 0; }
.hp-rail::before { content:''; position:absolute; left:10%; right:10%; top:7px; height:1px; background:var(--border2); }
.hp-fill { position:absolute; left:10%; top:6.5px; height:2px; background:var(--ink); transition:width .35s ease; }
.hp-stop { position:relative; background:none; border:none; padding:0 2px; cursor:pointer; display:flex; flex-direction:column; align-items:center; gap:9px; font-family:var(--font-mono); color:var(--text-dim); }
.hp-stop:disabled { cursor:default; }
.hp-dot { width:15px; height:15px; border-radius:50%; background:var(--bg); border:1.5px solid var(--border2); transition:all .2s; }
.hp-stop:hover:not(:disabled) .hp-dot { border-color:var(--ink); }
.hp-stop.today .hp-dot { background:var(--ink); border-color:var(--ink); }
.hp-stop.on .hp-dot { background:var(--hot); border-color:var(--hot); box-shadow:0 0 0 5px rgba(255,122,69,0.18); }
.hp-sn { font-size:10.5px; letter-spacing:0.1em; text-transform:uppercase; color:var(--text); white-space:nowrap; }
.hp-stop.on .hp-sn { color:var(--hot); }
.hp-sd { font-size:10px; color:var(--text-dim); white-space:nowrap; }
.hp-note { margin:22px 0 0; padding:16px 0 0; border-top:1px solid var(--border); font-family:var(--font-display); font-size:clamp(15px,1.6vw,18px); line-height:1.55; color:var(--text); max-width:820px; }
.hp-note a { font-family:var(--font-mono); font-size:11px; letter-spacing:0.06em; color:var(--ink); text-decoration:none; border-bottom:1px solid var(--border2); margin-left:8px; white-space:nowrap; }
.hp-note a:hover { color:var(--hot); border-color:var(--hot); }
.hp-check { margin-top:30px; padding-top:28px; border-top:1px solid var(--border); }
@media(max-width:600px) {
  .hp-l { font-size:8.5px; letter-spacing:0.18em; margin-top:8px; }
  .hp-sn { font-size:8.5px; letter-spacing:0.04em; }
  .hp-sd { font-size:8.5px; }
  .hp-rail { margin-top:24px; }
}
`;

export default function DeadlineRail({ renderedAt, children }: { renderedAt: number; children?: ReactNode }) {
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
  const years = Math.round((c.d / 365.25) * 10) / 10;

  return (
    <section className="hp" aria-label="Post-quantum deadline countdown and wallet checker">
      <style>{CSS}</style>
      <div className="hp-k"><span className="live-dot" />Live · time left until</div>
      <div className="hp-title">{m.title.charAt(0).toUpperCase() + m.title.slice(1)}</div>

      <div className="hp-digits" role="timer" aria-live="off">
        <div className="hp-u"><div className="hp-n" suppressHydrationWarning>{c.d}</div><div className="hp-l">Days</div></div>
        <div className="hp-sep">:</div>
        <div className="hp-u"><div className="hp-n" suppressHydrationWarning>{pad(c.h)}</div><div className="hp-l">Hours</div></div>
        <div className="hp-sep">:</div>
        <div className="hp-u"><div className="hp-n" suppressHydrationWarning>{pad(c.m)}</div><div className="hp-l">Min</div></div>
        <div className="hp-sep">:</div>
        <div className="hp-u sec"><div className="hp-n" suppressHydrationWarning>{pad(c.s)}</div><div className="hp-l">Sec</div></div>
      </div>
      <div className="hp-sub" suppressHydrationWarning>
        {years >= 1 ? `About ${years} years · ` : ""}{m.when}{m.estimate && <span className="est">Target date</span>}
      </div>

      <div className="hp-rail" role="tablist" aria-label="Pick a deadline">
        <div className="hp-fill" style={{ width: `${(idx + 1) * 20}%` }} />
        <button className="hp-stop today" disabled><span className="hp-dot" /><span className="hp-sn">Today</span><span className="hp-sd">Now</span></button>
        {MILESTONES.map(x => (
          <button key={x.key} role="tab" aria-selected={x.key === sel} className={`hp-stop ${x.key === sel ? "on" : ""}`} onClick={() => setSel(x.key)}>
            <span className="hp-dot" />
            <span className="hp-sn">{x.short}</span>
            <span className="hp-sd">{x.rail}</span>
          </button>
        ))}
      </div>

      <p className="hp-note">{m.line}<a href={m.links[0].href}>{m.links[0].label} →</a></p>

      {children && <div className="hp-check">{children}</div>}
    </section>
  );
}
