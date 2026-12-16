import type { Metadata } from "next";
import Shell from "@/components/Shell";

const META_TITLE = "Post-quantum crypto guides | postquantumize";
const META_DESC = "Plain-English guides to quantum risk in crypto: Satoshi's coins, quantum-safe Bitcoin today, protecting your wallet, and hands-on quantum-safe setups.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: "/guides" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/guides", images: [{ url: "/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/opengraph-image"] },
};

const GUIDES: { href: string; title: string; blurb: string; date: string }[] = [
  { href: "/guides/bn254-warning", title: "The BN254 warning: is your crypto affected?", blurb: "The Ethereum Foundation says BN254 is no longer safe. Normal wallets are fine; Tornado Cash users should withdraw calmly. Who's affected and the scams to avoid.", date: "Dec 6, 2026" },
  { href: "/guides/quantum-safe-bitcoin-today", title: "Can you make Bitcoin quantum safe today?", blurb: "Espresso's PQSB put quantum-resistant spends on mainnet with no fork. How it works, what it costs, and why it isn't for your savings yet.", date: "Dec 6, 2026" },
  { href: "/guides/satoshi-coins-quantum", title: "Satoshi's coins and the quantum threat", blurb: "Why 1.1M BTC from 2009 is first in line, this week's \"Satoshi wallet\" scare, and the freeze debate.", date: "Dec 5, 2026" },
  { href: "/guides/quantum-safe-vault", title: "Your first quantum-safe vault on Ethereum (testnet)", blurb: "Hands-on: set up a post-quantum multisig vault on Sepolia and send your first transfer.", date: "Dec 2026" },
];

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
      <p className="lead">Plain-English guides with sources. New ones every week.</p>
      <div className="gl">{GUIDES.map(g => <a key={g.href} href={g.href}><div className="gl-t">{g.title}</div><div className="gl-b">{g.blurb}</div><div className="gl-d">{g.date}</div></a>)}</div>
    </Shell>
  );
}
