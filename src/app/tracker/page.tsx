import type { Metadata } from "next";
import Shell from "@/components/Shell";
import PQMap, { type MapRow } from "@/components/PQMap";
import { GROUPS, TRACKER, TRACKER_VERIFIED } from "@/lib/tracker";
import { getNewsPool, countMentions } from "@/lib/news";
import { slugForTracker } from "@/lib/chain-pages";
import StageTable, { StageLegend, STAGE_CSS } from "@/components/StageTable";
import { STAGES_VERIFIED } from "@/lib/stages";

export const revalidate = 3600;

const META_TITLE = "PQ Map: who is building post-quantum crypto | postquantumize.com";
const META_DESC = "Every real post-quantum effort in crypto, sorted into live, PQ-native, roadmap and research, with sources and recent news. Algorand, NEAR, QRL, Ethereum, Sui, Bitcoin BIP-360 and more.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/tracker" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/tracker" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

const LIST_CSS = `
  .pql-wrap { margin-top:44px; }
  .pql-wrap summary { cursor:pointer; list-style:none; margin-bottom:14px; }
  .pql-wrap summary::-webkit-details-marker { display:none; }
  .pql-wrap summary h2 { margin:0; }
  .pql-wrap summary::before { content:'+ '; color:var(--accent); font-family:var(--font-display); font-size:22px; }
  .pql-wrap[open] summary::before { content:'- '; }
  .pql { border:1px solid var(--border); }
  .pql-row { display:grid; grid-template-columns:1.6fr 1fr 1.4fr 0.9fr; gap:12px; padding:12px 16px; border-bottom:1px solid var(--border); font-size:11px; align-items:start; }
  .pql-row:last-child { border-bottom:none; }
  .pql-head { font-size:9px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); background:var(--surface2); }
  .pql-name { font-family:var(--font-display); font-weight:700; font-size:12px; color:#141310; }
  .pql-name a { color:#141310; text-decoration:none; }
  .pql-name a:hover { color:var(--green); }
  .pql-st { font-size:9px; letter-spacing:0.12em; text-transform:uppercase; }
  .counts { display:grid; grid-template-columns:repeat(4,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:22px; }
  .count { background:var(--surface); padding:14px 16px; }
  .count-n { font-family:var(--font-display); font-size:30px; font-weight:800; line-height:1; }
  .count-l { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; color:var(--text-dim); margin-top:6px; }
  @media(max-width:700px){ .pql-row{grid-template-columns:1fr;gap:4px;} .pql-head{display:none;} .counts{grid-template-columns:1fr 1fr;} }
`;
const COLOR = { live: "var(--green)", native: "var(--blue)", roadmap: "var(--amber)", research: "var(--purple)" } as const;

export default async function TrackerPage() {
  const pool = await getNewsPool().catch(() => []);
  const rows: MapRow[] = TRACKER.map(r => { const m = countMentions(pool, r.keywords); return { ...r, mentions: m.count, latest: m.latest }; });
  const count = (g: keyof typeof GROUPS) => rows.filter(r => r.group === g).length;

  return (
    <Shell active="map">
      <style>{LIST_CSS + STAGE_CSS}</style>
      <div className="eyebrow">// PQ Map · verified {TRACKER_VERIFIED}</div>
      <h1>Who is actually building post-quantum crypto?</h1>
      <p className="lead">
        Every chain and project with real post-quantum work, sorted by how far along it is. Each entry links to its source.
        Anything we could not verify is left off. The numbers show how many post-quantum stories mentioned a project in the last 14 days.
      </p>

      <div className="counts">
        {(["live", "native", "roadmap", "research"] as const).map(g => (
          <div key={g} className="count">
            <div className="count-n" style={{ color: COLOR[g] }}>{count(g)}</div>
            <div className="count-l">{GROUPS[g].short}</div>
          </div>
        ))}
      </div>

      <PQMap rows={rows} groups={GROUPS} />

      <div className="btn-row">
        <a className="btn" href="/api/share/tracker" download="postquantumize-pq-map.png">Download map image</a>
        <a className="btn" href={`https://x.com/intent/post?text=${encodeURIComponent("Who is actually building post-quantum crypto? Live, PQ-native, roadmap and research, with sources:")}&url=${encodeURIComponent("https://postquantumize.com/tracker")}`} target="_blank" rel="noreferrer">Share on X</a>
        <span className="muted">The image includes postquantumize.com, so credit travels with it.</span>
      </div>

      <h2 id="stages">Stage by stage</h2>
      <p className="lead">The main chains, graded on the three parts that matter most to holders. &quot;Opt-in on mainnet&quot; means you can use it today if you choose to. Tap a stage for its source. Verified {STAGES_VERIFIED}.</p>
      <StageLegend />
      <StageTable />

      <details className="pql-wrap">
      <summary><h2 style={{ display: "inline" }}>Every project, with sources</h2> <span className="muted">({rows.length} · tap to open)</span></summary>
      <div className="pql">
        <div className="pql-row pql-head"><span>Project</span><span>Chain</span><span>Signature scheme</span><span>Status</span></div>
        {rows.map(r => (
          <div key={r.name} className="pql-row">
            <span className="pql-name"><a href={r.url} {...(r.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{r.name}</a>
              <div className="muted" style={{ fontFamily: "var(--font-mono)", fontWeight: 400, marginTop: 4 }}>{r.note}{slugForTracker(r.name) ? <> <a href={`/quantum-safe/${slugForTracker(r.name)}`} >Is {r.chain.replace(/ \(own L1\)$/, "")} quantum safe? →</a></> : null}</div>
            </span>
            <span>{r.chain}</span>
            <span>{r.scheme}</span>
            <span className="pql-st" style={{ color: COLOR[r.group] }}>{r.status}<div className="muted" style={{ textTransform: "none", letterSpacing: 0 }}>{GROUPS[r.group].short}</div></span>
          </div>
        ))}
      </div>
      </details>

      <p className="muted" style={{ marginTop: 14 }}>
        Status changes fast. Found an error or building something post-quantum? Tag <a href="https://x.com/postquantumize" target="_blank" rel="noreferrer">@postquantumize</a>.
        Listing is never paid and never changes a project&apos;s status.
      </p>
    </Shell>
  );
}
