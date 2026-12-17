import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
const OG_IMAGES = [{ url: "/opengraph-image", width: 1200, height: 675, alt: "Is your wallet exposed to quantum computers? postquantumize.com" }];
import { CHAIN_PROFILES, profileBySlug, rowFor, verdict, exposure, holderSteps, faq } from "@/lib/chain-pages";
import { GROUPS, TRACKER_VERIFIED } from "@/lib/tracker";
import { JsonLd, crumbs } from "@/lib/jsonld";
import StageTable, { STAGE_CSS } from "@/components/StageTable";
import { stagesFor } from "@/lib/stages";

export const dynamicParams = false;
export const revalidate = 86400;
export function generateStaticParams() { return CHAIN_PROFILES.map(p => ({ slug: p.slug })); }

const GUIDES_FOR: Record<string, [string, string][]> = {
  bitcoin: [["/guides/quantum-safe-bitcoin-today", "Can you make Bitcoin quantum safe today?"], ["/guides/satoshi-coins-quantum", "Satoshi's coins and the quantum threat"]],
  ethereum: [["/guides/bn254-warning", "The BN254 warning: is your crypto affected?"], ["/guides/quantum-safe-vault", "Your first quantum-safe vault (testnet)"]],
  zcash: [["/guides/zcash-quantum-safe-addresses", "Zcash's quantum-safe addresses: what holders should do"]],
};

const monthYear = () => new Date().toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = profileBySlug((await params).slug);
  if (!p) return {};
  const v = verdict(p);
  // Keep titles near 60 characters and descriptions under 155, so search results don't cut them.
  const base = `Is ${p.name} quantum safe? Status, ${monthYear()}`;
  const title = base.length <= 43 ? `${base} | postquantumize` : base;
  const tail = "What it signs with today, whether your public key is exposed, and what holders can do now.";
  const long = `${v.short} (${rowFor(p).status}). ${tail}`;
  const description = long.length <= 155 ? long : `${v.short}. ${tail}`;
  return { title, description, alternates: { canonical: `/quantum-safe/${p.slug}` }, openGraph: { title, description, images: OG_IMAGES, url: `/quantum-safe/${p.slug}` }, twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] } };
}

const CSS = `
  .verdict { border:1px solid var(--border); background:var(--surface); padding:20px 22px; margin:8px 0 26px; }
  .v-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:8px; }
  .v-big { font-family:var(--font-display); font-size:28px; font-weight:800; line-height:1.1; margin-bottom:10px; }
  .v-txt { font-size:12px; line-height:1.85; color:var(--text); }
  .facts { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); }
  .fact { background:var(--surface); padding:14px 18px; }
  .fact-k { font-size:9px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); margin-bottom:6px; }
  .fact-v { font-size:12px; color:#141310; line-height:1.6; }
  .steps { margin:0; padding:0; list-style:none; border:1px solid var(--border); }
  .steps li { padding:13px 18px; border-bottom:1px solid var(--border); font-size:12px; line-height:1.8; background:var(--surface); }
  .steps li:last-child { border-bottom:none; }
  .steps b { color:var(--green); margin-right:10px; }
  .cta { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:18px 22px; margin-top:26px; display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; }
  .cta-t { font-family:var(--font-display); font-size:17px; font-weight:800; color:#141310; }
  .qa { border-top:1px solid var(--border); padding:14px 0; }
  .qa-q { font-family:var(--font-display); font-weight:700; font-size:14px; color:#141310; margin-bottom:6px; }
  .qa-a { font-size:12px; line-height:1.8; }
  .others { display:flex; flex-wrap:wrap; gap:6px; }
  .others a { font-size:10px; padding:5px 10px; border:1px solid var(--border); color:var(--text); text-decoration:none; }
  .others a:hover { border-color:var(--green-dim); color:var(--green); }
  @media(max-width:640px){ .facts{grid-template-columns:1fr;} }
`;

export default async function ChainPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = profileBySlug((await params).slug);
  if (!p) notFound();
  const r = rowFor(p);
  const v = verdict(p);
  const qs = faq(p);
  const src = r.url.startsWith("http") ? r.url : `https://postquantumize.com${r.url}`;

  return (
    <Shell active="chains">
      <style>{CSS + STAGE_CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Quantum safety by chain", "/quantum-safe"], [p.name, `/quantum-safe/${p.slug}`]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: qs.map(x => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }} />

      <div className="eyebrow">// <a href="/quantum-safe" style={{ color: "inherit", textDecoration: "none" }}>Quantum safety by chain</a> · verified {TRACKER_VERIFIED}</div>
      <h1>Is {p.name} quantum safe?</h1>

      <div className="verdict">
        <div className="v-k">Short answer</div>
        <div className="v-big" style={{ color: v.color }}>{v.short}</div>
        <div className="v-txt">{v.text}</div>
      </div>

      <div className="facts">
        <div className="fact"><div className="fact-k">Signs with today</div><div className="fact-v">{p.signsWith}</div></div>
        <div className="fact"><div className="fact-k">Post-quantum scheme</div><div className="fact-v">{r.scheme}</div></div>
        <div className="fact"><div className="fact-k">Status</div><div className="fact-v">{r.status} · {GROUPS[r.group].short}</div></div>
        <div className="fact"><div className="fact-k">Source</div><div className="fact-v"><a href={src} target="_blank" rel="noreferrer">{new URL(src).hostname.replace(/^www\./, "")}</a></div></div>
      </div>

      <h2>Where things stand</h2>
      <p className="lead" style={{ color: "var(--text)" }}>{r.note}</p>
      {stagesFor(p.slug) ? <><h2>Stage by stage</h2><StageTable rows={[stagesFor(p.slug)!]} /><p className="muted" style={{ marginTop: 8 }}>Compare with other chains on the <a href="/tracker#stages">PQ Map</a>.</p></> : null}

      <h2>Is your {p.name} public key exposed?</h2>
      <p className="lead" style={{ color: "var(--text)" }}>
        A quantum computer running Shor&apos;s algorithm needs your public key to work out your private key. {exposure(p)} {p.extra ?? ""}
      </p>

      {GUIDES_FOR[p.slug] ? <p className="lead" style={{ color: "var(--text)" }}>Read more: {GUIDES_FOR[p.slug].map(([href, label], i) => <span key={href}>{i ? " · " : ""}<a href={href}>{label}</a></span>)}.</p> : null}

      <h2>What {p.name} holders can do now</h2>
      <ol className="steps">{holderSteps(p).map((s, i) => <li key={i}><b>{String(i + 1).padStart(2, "0")}</b>{s}</li>)}</ol>

      {p.scan ? (
        <div className="cta">
          <div><div className="cta-t">Check your {p.name} wallet</div><div className="muted">Free, no sign up, no wallet connect. Results in seconds.</div></div>
          <a className="btn" href={`/?chain=${p.scan}`}>Scan a wallet</a>
        </div>
      ) : (
        <div className="cta">
          <div><div className="cta-t">How exposed is crypto overall?</div><div className="muted">Today&apos;s Quantum Threat Index, from five public signals.</div></div>
          <a className="btn" href="/threat-index">See the index</a>
        </div>
      )}

      <h2>Common questions</h2>
      {qs.map(x => <div key={x.q} className="qa"><div className="qa-q">{x.q}</div><div className="qa-a">{x.a}</div></div>)}

      <h2>Other chains</h2>
      <div className="others">
        {CHAIN_PROFILES.filter(o => o.slug !== p.slug).map(o => <a key={o.slug} href={`/quantum-safe/${o.slug}`}>{o.name}</a>)}
      </div>
      <p className="muted" style={{ marginTop: 18 }}>Educational only, not financial advice. No computer can break these keys today. Status changes fast; see the <a href="/tracker">PQ Map</a> for the full picture.</p>
    </Shell>
  );
}
