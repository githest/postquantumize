import type { Metadata } from "next";
import Shell from "@/components/Shell";
const OG_IMAGES = [{ url: "/opengraph-image", width: 1200, height: 675, alt: "Is your wallet exposed to quantum computers? postquantumize.com" }];
import { CHAIN_PROFILES, verdict, rowFor } from "@/lib/chain-pages";
import { TRACKER_VERIFIED } from "@/lib/tracker";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const title = "Which crypto is quantum safe? Every chain's post-quantum status | postquantumize";
const description = `Is Bitcoin, Ethereum or Solana quantum safe? A plain answer for ${CHAIN_PROFILES.length} chains: what each signs with today, whether keys are exposed, post-quantum roadmaps and sources.`;
export const metadata: Metadata = { title, description, alternates: { canonical: "/quantum-safe" }, openGraph: { title, description, images: OG_IMAGES, url: "/quantum-safe" }, twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image"] } };

const CSS = `
  .ql { border:1px solid var(--border); }
  .ql a { display:grid; grid-template-columns:1.2fr 1fr 1.6fr; gap:12px; padding:13px 16px; border-bottom:1px solid var(--border); text-decoration:none; color:var(--text); font-size:11px; background:var(--surface); align-items:center; }
  .ql a:last-child { border-bottom:none; }
  .ql a:hover { background:var(--surface2); }
  .ql-n { font-family:var(--font-display); font-weight:800; font-size:14px; color:#141310; }
  .ql-v { font-size:10px; letter-spacing:0.12em; text-transform:uppercase; }
  @media(max-width:640px){ .ql a{grid-template-columns:1fr;gap:4px;} }
`;

export default function QuantumSafeIndex() {
  return (
    <Shell active="chains">
      <style>{CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Quantum safety by chain", "/quantum-safe"]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList",
        itemListElement: CHAIN_PROFILES.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: `Is ${p.name} quantum safe?`, url: `${SITE}/quantum-safe/${p.slug}` })) }} />
      <div className="eyebrow">// Quantum safety by chain · verified {TRACKER_VERIFIED}</div>
      <h1>Which crypto is quantum safe?</h1>
      <p className="lead">A plain answer for each chain: what it signs with today, whether your public key is exposed, and how far its post-quantum plan has got. Every entry links to its source.</p>
      <div className="ql">
        {CHAIN_PROFILES.map(p => { const v = verdict(p); return (
          <a key={p.slug} href={`/quantum-safe/${p.slug}`}>
            <span className="ql-n">{p.name}</span>
            <span className="ql-v" style={{ color: v.color }}>{v.short}</span>
            <span>{rowFor(p).status} · {rowFor(p).scheme}</span>
          </a>); })}
      </div>
      <p className="muted" style={{ marginTop: 14 }}>Want to know about your own wallet? <a href="/">Scan it free</a>.</p>
    </Shell>
  );
}
