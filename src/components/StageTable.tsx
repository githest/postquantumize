import { CHAIN_STAGES, METRICS, STAGES, stageOf, type ChainStages } from "@/lib/stages";

// Server-rendered stage table. Each cell links to its source; hover or tap shows the note.
export function StageLegend() {
  return (
    <div className="stg-legend">
      {STAGES.filter(s => s.key !== "na" && s.key !== "l1").map(s => (
        <span key={s.key}><i style={{ background: s.color }} />{s.label}</span>
      ))}
    </div>
  );
}

function Chip({ c }: { c: ChainStages["cells"][keyof ChainStages["cells"]] }) {
  const s = stageOf(c.stage);
  const dim = c.stage === "na" || c.stage === "l1" || c.stage === "none";
  const body = <span className="stg-chip" style={{ borderColor: s.color, color: dim ? "var(--text-dim)" : "var(--ink)", background: dim ? "transparent" : s.color + "22" }} title={c.note}>{s.label}</span>;
  return c.url ? <a href={c.url} target="_blank" rel="noreferrer" style={{ textDecoration: "none" }}>{body}</a> : body;
}

export default function StageTable({ rows = CHAIN_STAGES }: { rows?: ChainStages[] }) {
  return (
    <div className="stg">
      <div className="stg-row stg-head">
        <div>Chain</div>{METRICS.map(m => <div key={m.key} title={m.blurb}>{m.label}</div>)}
      </div>
      {rows.map(r => (
        <div key={r.name} className="stg-row">
          <div className="stg-name">{r.slug ? <a href={`/quantum-safe/${r.slug}`}>{r.name}</a> : r.name}</div>
          {METRICS.map(m => (
            <div key={m.key} className="stg-cell" data-m={m.label}><Chip c={r.cells[m.key]} /><div className="stg-note">{r.cells[m.key].note}</div></div>
          ))}
        </div>
      ))}
    </div>
  );
}

export const STAGE_CSS = `
  .stg { border:1px solid var(--border); }
  .stg-row { display:grid; grid-template-columns:0.8fr 1fr 1fr 1fr; gap:12px; padding:12px 16px; border-bottom:1px solid var(--border); background:var(--surface); align-items:start; }
  .stg-row:last-child { border-bottom:none; }
  .stg-head { background:var(--surface2); font-size:9px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); }
  .stg-name { font-family:var(--font-display); font-weight:800; font-size:14px; color:var(--ink); }
  .stg-name a { color:var(--ink); text-decoration:none; } .stg-name a:hover { color:var(--green); }
  .stg-chip { display:inline-block; font-size:10px; letter-spacing:0.08em; padding:3px 8px; border:1px solid; white-space:nowrap; }
  .stg-note { font-size:10px; color:var(--text-dim); line-height:1.6; margin-top:6px; }
  .stg-legend { display:flex; flex-wrap:wrap; gap:6px 16px; font-size:10px; color:var(--text-dim); margin:0 0 12px; }
  .stg-legend i { display:inline-block; width:9px; height:9px; margin-right:6px; vertical-align:middle; }
  @media(max-width:760px){ .stg-row{grid-template-columns:1fr;} .stg-head{display:none;} .stg-cell::before{content:attr(data-m); display:block; font-size:9px; letter-spacing:0.16em; text-transform:uppercase; color:var(--text-dim); margin-bottom:4px;} }
`;
