import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import { buildWeekly } from "@/lib/weekly";
import { firstDay } from "@/lib/qti-history";
import { weekFromSlug, weekOf, fmtDay } from "@/lib/weeks";
import { band } from "@/lib/qti";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

export const revalidate = 3600;
const OG = [{ url: "/threat-index/opengraph-image", width: 1200, height: 675 }];

export async function generateMetadata({ params }: { params: Promise<{ week: string }> }): Promise<Metadata> {
  const w = weekFromSlug((await params).week);
  if (!w) return {};
  const title = `Quantum Threat Index, week ${w.week} ${w.year} (${fmtDay(w.start)} to ${fmtDay(w.end)}) | postquantumize`;
  const description = `What moved crypto's quantum exposure score in week ${w.week} of ${w.year}: the score, all five signals, Bitcoin's move and the week's post-quantum headlines.`;
  return { title, description, alternates: { canonical: `/threat-index/weekly/${w.slug}` },
    openGraph: { type: "article", title, description, url: `/threat-index/weekly/${w.slug}`, images: OG },
    twitter: { card: "summary_large_image", title, description, images: ["/threat-index/opengraph-image"] } };
}

const CSS = `
  .wk-top { display:grid; grid-template-columns:repeat(4,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:16px; }
  .wk-c { background:var(--surface); padding:14px 16px; }
  .wk-k { font-size:9px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); margin-bottom:5px; }
  .wk-v { font-family:var(--font-display); font-weight:800; font-size:26px; color:#141310; }
  .wk-sum { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:14px 18px; margin-bottom:6px; }
  .wk-sum li { font-size:12px; line-height:1.85; margin-left:16px; }
  .sig { width:100%; border-collapse:collapse; font-size:12px; }
  .sig th { text-align:left; font-size:9px; letter-spacing:0.16em; text-transform:uppercase; color:var(--text-dim); font-weight:400; padding:9px 14px; border-bottom:1px solid var(--border); }
  .sig td { padding:10px 14px; border-bottom:1px solid var(--border); }
  .hl a { display:block; padding:11px 16px; border-bottom:1px solid var(--border); text-decoration:none; color:var(--text); font-size:12px; line-height:1.6; }
  .hl a:hover { background:var(--surface2); color:#141310; }
  .hl span { color:var(--text-dim); font-size:10px; }
  .wk-nav { display:flex; justify-content:space-between; gap:10px; margin-top:26px; flex-wrap:wrap; }
  @media(max-width:640px){ .wk-top{grid-template-columns:repeat(2,1fr);} }
`;

function Spark({ points }: { points: { day: string; score: number }[] }) {
  if (points.length < 2) return null;
  const w = 640, h = 120, pad = 22;
  const lo = Math.max(0, Math.min(...points.map(p => p.score)) - 5), hi = Math.min(100, Math.max(...points.map(p => p.score)) + 5);
  const x = (i: number) => pad + (i * (w - pad * 2)) / (points.length - 1);
  const y = (v: number) => h - pad - ((v - lo) / Math.max(1, hi - lo)) * (h - pad * 2);
  const d = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.score).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" role="img" aria-label="Daily Threat Index this week">
      <path d={d} fill="none" stroke="#b26a00" strokeWidth="2.5" />
      {points.map((p, i) => <g key={p.day}><circle cx={x(i)} cy={y(p.score)} r="3.5" fill={band(p.score).ink} /><text x={x(i)} y={h - 4} fontSize="10" fill="#6e685c" textAnchor="middle" fontFamily="monospace">{fmtDay(p.day)}</text><text x={x(i)} y={y(p.score) - 8} fontSize="10" fill="#2b2925" textAnchor="middle" fontFamily="monospace">{p.score}</text></g>)}
    </svg>
  );
}

export default async function WeeklyPage({ params }: { params: Promise<{ week: string }> }) {
  const w = weekFromSlug((await params).week);
  if (!w || w.start > weekOf(new Date()).start) notFound();
  const [r, first] = await Promise.all([buildWeekly(w), firstDay()]);
  if (!r) notFound();

  const prev = weekOf(new Date(Date.parse(w.start + "T00:00:00Z") - 86400000));
  const next = weekOf(new Date(Date.parse(w.end + "T00:00:00Z") + 86400000));
  const path = `/threat-index/weekly/${w.slug}`;
  const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

  return (
    <Shell active="index">
      <style>{CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Threat Index", "/threat-index"], ["Weekly reports", "/threat-index/weekly"], [`Week ${w.week} ${w.year}`, path]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: `Quantum Threat Index, week ${w.week} ${w.year}`,
        datePublished: w.start, dateModified: r.points[r.points.length - 1].day, mainEntityOfPage: SITE + path,
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE },
        isBasedOn: SITE + "/threat-index" }} />

      <div className="eyebrow">// <a href="/threat-index/weekly" style={{ color: "inherit", textDecoration: "none" }}>Weekly report</a> · {fmtDay(w.start)} to {fmtDay(w.end)}, {w.year}{r.inProgress ? " · in progress, updated daily" : ""}</div>
      <h1>Quantum Threat Index: week {w.week}</h1>

      <div className="wk-top">
        <div className="wk-c"><div className="wk-k">{r.inProgress ? "Latest" : "Close"}</div><div className="wk-v" style={{ color: r.closeBand.ink }}>{r.close} <span style={{ fontSize: 14 }}>{r.closeBand.label}</span></div></div>
        <div className="wk-c"><div className="wk-k">Change</div><div className="wk-v">{sign(r.change)}</div></div>
        <div className="wk-c"><div className="wk-k">High / low</div><div className="wk-v">{r.high} / {r.low}</div></div>
        <div className="wk-c"><div className="wk-k">BTC this week</div><div className="wk-v" style={{ color: r.btc ? (r.btc.change < 0 ? "var(--red)" : "var(--green)") : "var(--text-dim)" }}>{r.btc ? `${r.btc.change > 0 ? "+" : ""}${r.btc.change.toFixed(1)}%` : "n/a"}</div></div>
      </div>

      <div className="wk-sum"><div className="v-k" style={{ fontSize: 9, letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--green)", marginBottom: 6 }}>This week</div><ul>{r.summary.map(s => <li key={s}>{s}</li>)}</ul></div>

      <h2>Daily readings</h2>
      <div className="box" style={{ padding: "12px 14px" }}>{r.points.length > 1 ? <Spark points={r.points} /> : <p className="muted">One reading so far. The chart fills in as the week goes on.</p>}</div>

      <h2>The five signals</h2>
      <div className="box">
        <table className="sig"><thead><tr><th>Signal</th><th>Start of week</th><th>{r.inProgress ? "Now" : "End of week"}</th><th>Change</th></tr></thead>
          <tbody>{r.signals.map(s => <tr key={s.key}><td style={{ color: "#141310" }}>{s.name}</td><td>{s.start}</td><td>{s.end}</td><td style={{ color: s.delta > 0 ? "var(--amber)" : s.delta < 0 ? "var(--green)" : "var(--text-dim)" }}>{s.delta === 0 ? "no change" : sign(s.delta)}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="muted" style={{ marginTop: 8 }}>Each signal is 0 to 100; higher means more exposure. <a href="/threat-index">How the score works</a>.</p>

      <h2>Post-quantum headlines</h2>
      {r.headlines.length ? (
        <div className="box hl">{r.headlines.map(h => <a key={h.u} href={h.u} target="_blank" rel="noreferrer">{h.t} <span>· {h.s}</span></a>)}</div>
      ) : <p className="muted">Headlines are saved with each daily reading, starting this week. See the <a href="/">latest news</a> on the homepage.</p>}

      <div className="wk-nav">
        {first && prev.end >= first ? <a className="btn" href={`/threat-index/weekly/${prev.slug}`}>← Week {prev.week}</a> : <a className="btn" href="/threat-index/weekly">All weeks</a>}
        {r.inProgress ? <a className="btn" href="/threat-index">Live index</a> : <a className="btn" href={`/threat-index/weekly/${next.slug}`}>Week {next.week} →</a>}
      </div>
      <p className="muted" style={{ marginTop: 18 }}>Want this on your site? <a href="/threat-index#embed">Embed the live index</a>. Educational only, not financial advice.</p>
    </Shell>
  );
}
