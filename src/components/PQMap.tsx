"use client";
import { useState } from "react";
import type { Group, TrackerRow } from "@/lib/tracker";
import type { NewsItem } from "@/lib/news";

export interface MapRow extends TrackerRow { mentions: number; latest?: NewsItem }

const ORDER: Group[] = ["live", "native", "roadmap", "research"];
const COLOR: Record<Group, string> = { live: "var(--green)", native: "var(--blue)", roadmap: "var(--amber)", research: "var(--purple)" };

const CSS = `
  .pqm { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); position:relative; }
  .pqm-q { background:var(--surface); padding:18px 18px 20px; min-height:190px; }
  .pqm-t { font-family:var(--font-display); font-size:14px; font-weight:700; margin-bottom:4px; }
  .pqm-b { font-size:10px; color:var(--text-dim); line-height:1.6; margin-bottom:14px; }
  .pqm-chips { display:flex; flex-wrap:wrap; gap:8px; }
  .pqm-chip { font-family:var(--font-mono); font-size:11px; padding:7px 10px; background:var(--surface2); color:var(--ink); border:1px solid var(--border2); cursor:pointer; display:flex; align-items:center; gap:7px; }
  .pqm-chip:hover, .pqm-chip.sel { border-color:currentColor; }
  .pqm-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
  .pqm-n { font-size:9px; color:var(--text-dim); }
  .pqm-axis { display:flex; justify-content:space-between; align-items:center; gap:12px; font-size:10px; color:var(--text-dim); margin:10px 2px 14px; }
  .pqm-axis .ends { font-size:9px; letter-spacing:0.18em; text-transform:uppercase; white-space:nowrap; }
  .pqm-axis .hint { text-align:center; line-height:1.5; }
  @media(max-width:700px){ .pqm-axis .ends { display:none; } .pqm-axis { justify-content:center; } }
  .pqd { border:1px solid var(--border); border-top:none; background:var(--surface2); padding:18px 20px; }
  .pqd-h { display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; align-items:baseline; margin-bottom:10px; }
  .pqd-name { font-family:var(--font-display); font-size:20px; font-weight:800; color:var(--ink); }
  .pqd-badge { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; padding:3px 8px; border:1px solid currentColor; }
  .pqd-grid { display:grid; grid-template-columns:120px 1fr; gap:6px 14px; font-size:11px; line-height:1.7; }
  .pqd-k { color:var(--text-dim); font-size:10px; letter-spacing:0.1em; text-transform:uppercase; padding-top:2px; }
  .pqd-v { color:var(--text); }
  @media(max-width:700px){ .pqm{grid-template-columns:1fr;} .pqd-grid{grid-template-columns:1fr;} .pqd-k{padding-top:6px;} }
`;

export default function PQMap({ rows, groups }: { rows: MapRow[]; groups: Record<Group, { title: string; blurb: string }> }) {
  const [sel, setSel] = useState<string>(rows.find(r => r.name === "NEAR")?.name ?? rows[0].name);
  const cur = rows.find(r => r.name === sel)!;

  return (
    <>
      <style>{CSS}</style>
      <div className="pqm" role="list">
        {ORDER.map(g => (
          <div key={g} className="pqm-q">
            <div className="pqm-t" style={{ color: COLOR[g] }}>{groups[g].title}</div>
            <div className="pqm-b">{groups[g].blurb}</div>
            <div className="pqm-chips">
              {rows.filter(r => r.group === g).map(r => (
                <button key={r.name} type="button" role="listitem"
                  className={`pqm-chip ${sel === r.name ? "sel" : ""}`}
                  style={{ color: COLOR[g] }}
                  aria-pressed={sel === r.name}
                  onClick={() => setSel(r.name)}>
                  <span className="pqm-dot" style={{ background: COLOR[g] }} />
                  <span style={{ color: "var(--ink)" }}>{r.name}</span>
                  {r.mentions > 0 && <span className="pqm-n">{r.mentions}</span>}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="pqm-axis"><span className="ends">← Live today</span><span className="hint">Tap a project for details. The small number counts its news stories in the last 14 days.</span><span className="ends">Planned →</span></div>

      <div className="pqd" aria-live="polite">
        <div className="pqd-h">
          <span className="pqd-name">{cur.name}</span>
          <span className="pqd-badge" style={{ color: COLOR[cur.group] }}>{cur.status}</span>
        </div>
        <div className="pqd-grid">
          <span className="pqd-k">Chain</span><span className="pqd-v">{cur.chain}</span>
          <span className="pqd-k">Scheme</span><span className="pqd-v">{cur.scheme}</span>
          <span className="pqd-k">What it is</span><span className="pqd-v">{cur.note}</span>
          <span className="pqd-k">In the news</span>
          <span className="pqd-v">
            {cur.mentions > 0 && cur.latest
              ? <>{cur.mentions} {cur.mentions === 1 ? "story" : "stories"} in 14 days. Latest: <a href={cur.latest.url} target="_blank" rel="noreferrer">{cur.latest.title}</a></>
              : "No post-quantum stories in the last 14 days."}
          </span>
          <span className="pqd-k">Source</span>
          <span className="pqd-v">
            <a href={cur.url} {...(cur.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{cur.url.startsWith("http") ? new URL(cur.url).hostname.replace(/^www\./, "") : "postquantumize guide"} →</a>
            {cur.x && <> · <a href={`https://x.com/${cur.x}`} target="_blank" rel="noreferrer">@{cur.x}</a></>}
          </span>
        </div>
      </div>
    </>
  );
}
