import { GUIDES } from "@/lib/guides";
import type { Metadata } from "next";
import Shell from "@/components/Shell";

const META_TITLE = "Post-quantum crypto guides | postquantumize";
const META_DESC = "Plain-English guides to quantum risk in crypto: Zcash's new addresses, the BN254 warning, quantum-safe Bitcoin, Satoshi's coins and safe setups.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: "/guides" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/guides", images: [{ url: "/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/opengraph-image"] },
};



const CSS = `
  .gl a { display:block; border:1px solid var(--border); background:var(--surface); padding:16px 18px; margin-bottom:10px; text-decoration:none; }
  .gl a:hover { background:var(--surface2); border-color:var(--green-dim); }
  .gl-t { font-family:var(--font-display); font-weight:800; font-size:17px; color:#141310; margin-bottom:6px; }
  .gl-b { font-size:12px; color:var(--text); line-height:1.7; }
  .gl-d { font-size:10px; color:var(--text-dim); margin-top:6px; }
`;

export default function Guides() {
  return (
    <Shell active="guide">
      <style>{CSS}</style>
      <div className="eyebrow">// Guides</div>
      <h1>Post-quantum crypto, explained</h1>
      <p className="lead">Plain-English guides with sources. New ones when something important happens.</p>
      <div className="gl">{GUIDES.map(g => <a key={g.href} href={g.href}><div className="gl-t">{g.title}</div><div className="gl-b">{g.blurb}</div><div className="gl-d">{g.date}</div></a>)}</div>
    </Shell>
  );
}
