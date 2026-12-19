import type { Metadata } from "next";
import Shell from "@/components/Shell";
import WhaleList from "./WhaleList";
import { getWhaleBoard } from "@/lib/whale-board";
import { WHALE_GROUPS } from "@/lib/whales";
import { JsonLd } from "@/lib/jsonld";

export const dynamic = "force-dynamic"; // data is cached for 6 hours in getWhaleBoard

const META_TITLE = "Whale watch: how quantum exposed are crypto's biggest wallets?";
const META_DESC = "Binance, Bitfinex, Robinhood, the US Government, Satoshi's coins, Vitalik and more: which famous wallets have their keys exposed to future quantum computers. Checked live, refreshed every 6 hours.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/whale-watch" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/whale-watch" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

// Big holders already moving coins away from exposed keys. Not all of them are on the board.
const MOVES = [
  { who: "Binance", when: "Dec 6, 2026", what: "Moved about 340,000 BTC out of cold wallets with exposed keys into fresh addresses.", url: "https://www.altcoinbuzz.io/binance-bitcoin-cold-wallet-migration" },
  { who: "River", when: "Dec 5, 2026", what: "Moved 32,231 BTC out of its public cold-storage address into nine new addresses.", url: "https://www.altcoinbuzz.io/binance-bitcoin-cold-wallet-migration" },
  { who: "OKX", when: "Dec 2026", what: "Says deep cold storage will stay at addresses whose keys have never been seen.", url: "https://www.altcoinbuzz.io/binance-bitcoin-cold-wallet-migration" },
  { who: "El Salvador", when: "Aug 29, 2025", what: "Split its national reserve of about 6,280 BTC from one public address into 14 fresh ones, citing quantum risk.", url: "https://www.theblock.co/post/368850/el-salvador-splits-bitcoin-holdings-between-14-addresses-to-enhance-security-against-quantum-threats" },
];

const CSS = `
  .ww-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); background:var(--panel, #141310); color:#f6f2e8; border-top:3px solid #c2410c; margin:8px 0 34px; }
  .ww-stat { padding:22px 20px; border-right:1px solid rgba(246,242,232,0.12); }
  .ww-stat:last-child { border-right:none; }
  .ww-k { font-size:9px; letter-spacing:0.2em; text-transform:uppercase; color:rgba(246,242,232,0.6); margin-bottom:10px; }
  .ww-v { font-family:var(--font-display); font-size:clamp(26px,4vw,40px); font-weight:600; line-height:1; }
  .ww-v.hot { color:#ff7a45; }
  .ww-s { font-size:10px; color:rgba(246,242,232,0.6); margin-top:8px; line-height:1.5; }
  .ww-moves { border:1px solid var(--border); background:var(--surface); margin:0 0 34px; }
  .ww-moves-h { padding:12px 18px; border-bottom:1px solid var(--border); background:var(--surface2); font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); }
  .ww-move { display:grid; grid-template-columns:120px 110px minmax(0,1fr); gap:14px; padding:13px 18px; border-bottom:1px solid var(--border); font-size:11px; line-height:1.6; align-items:baseline; }
  .ww-move:last-child { border-bottom:none; }
  .ww-move b { font-family:var(--font-display); font-size:17px; color:var(--ink); }
  .ww-move span { color:var(--text-dim); font-size:10px; letter-spacing:0.06em; }
  .ww-move a { text-decoration:none; }
  .ww-note { font-size:10.5px; line-height:1.8; color:var(--text-dim); border-left:2px solid var(--border2); padding-left:14px; margin:26px 0; max-width:720px; }
  @media(max-width:720px){ .ww-stats{grid-template-columns:repeat(2,minmax(0,1fr));} .ww-stat:nth-child(2){border-right:none;} .ww-stat:nth-child(-n+2){border-bottom:1px solid rgba(246,242,232,0.12);} .ww-move{grid-template-columns:1fr;gap:2px;} }
`;

const big = (n: number) => n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(0)}M` : `$${Math.round(n).toLocaleString("en-US")}`;

export default async function WhaleWatch() {
  const board = await getWhaleBoard();
  const t = board.totals;
  const pct = t.singleKeyUsd > 0 ? Math.round((t.exposedUsd / t.singleKeyUsd) * 100) : 0;
  const checkedAt = Date.parse(board.checkedAt);
  const when = new Date(checkedAt).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" });

  return (
    <Shell active="whales">
      <style>{CSS}</style>
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "Dataset", name: "Whale watch: quantum exposure of famous crypto wallets",
        description: META_DESC, url: "https://postquantumize.com/whale-watch", dateModified: board.checkedAt,
        creator: { "@type": "Organization", name: "postquantumize.com", url: "https://postquantumize.com" },
      }} />
      <div className="eyebrow" suppressHydrationWarning>{"// Whale watch · checked "}{when} UTC · refreshed every 6 hours</div>
      <h1>How exposed are crypto&apos;s biggest wallets?</h1>
      <p className="lead">
        Exchanges, governments, Satoshi&apos;s coins and crypto&apos;s best-known names, run through the same free scanner you can use on your own wallet.
        A wallet is exposed once its public key has appeared on-chain. That is what a future quantum computer would need to take the coins.
      </p>

      <div className="ww-stats">
        <div className="ww-stat"><div className="ww-k">Tracked</div><div className="ww-v">{big(t.usd)}</div><div className="ww-s">across {board.rows.length} wallets</div></div>
        <div className="ww-stat"><div className="ww-k">Sitting behind exposed keys</div><div className="ww-v hot">{big(t.exposedUsd)}</div><div className="ww-s">{pct}% of the value in single-key wallets</div></div>
        <div className="ww-stat"><div className="ww-k">Wallets exposed</div><div className="ww-v">{t.exposedCount} of {t.checked}</div><div className="ww-s">checked this round</div></div>
        <div className="ww-stat"><div className="ww-k">Moved to safety</div><div className="ww-v">{t.movedCount}</div><div className="ww-s">emptied an exposed wallet</div></div>
      </div>

      <div className="ww-moves">
        <div className="ww-moves-h">Who is moving away from exposed keys</div>
        {MOVES.map(m => (
          <div key={m.who} className="ww-move">
            <b>{m.who}</b>
            <span>{m.when}</span>
            <div>{m.what} <a href={m.url} target="_blank" rel="noopener noreferrer nofollow">Source →</a></div>
          </div>
        ))}
      </div>

      <WhaleList rows={board.rows} groups={WHALE_GROUPS} checkedAt={checkedAt} />

      <p className="ww-note">
        No computer today can break these keys. This page shows what would be at risk if one could. Wallets are publicly labelled by block explorers, analytics firms or their owners, and each one links to its source.
        Balances count the wallet&apos;s main coin only (BTC, ETH or XRP), not tokens it also holds. Know a wallet that belongs here? Email <a href="mailto:gm@postquantumize.com?subject=Whale%20watch%20suggestion">gm@postquantumize.com</a>.
      </p>
      <div className="btn-row">
        <a className="btn" href="/#wallet">Check your own wallet</a>
        <a className="btn" href="/guides/satoshi-coins-quantum">Why Satoshi&apos;s coins are first in line</a>
      </div>
    </Shell>
  );
}
