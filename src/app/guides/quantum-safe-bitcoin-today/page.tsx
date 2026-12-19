import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { guideDates } from "@/lib/guides";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const PATH = "/guides/quantum-safe-bitcoin-today";
const { published: PUBLISHED, updated: UPDATED } = guideDates(PATH);
const META_TITLE = "Can you make Bitcoin quantum safe today? | postquantumize";
const META_DESC = "Quantum-resistant Bitcoin spends have reached mainnet without a fork. How Espresso's PQSB works, what it costs, its limits, and whether to use it.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: PATH },
  openGraph: { type: "article", title: META_TITLE, description: META_DESC, url: PATH },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

const FAQ: [string, string][] = [
  ["Were quantum-proof Bitcoin transactions really sent on mainnet?", "Yes. Espresso Systems confirmed on December 4, 2026 that unusual transactions spotted by mempool developer Mononaut were tests of its Practical Quantum Safe Bitcoin (PQSB) method. They were mined in real Bitcoin blocks, including block 978,456. They were small, experimental test amounts."],
  ["Does this mean Bitcoin is now quantum safe?", "No. PQSB protects only coins that someone deliberately moves into a special PQSB lock. Every other bitcoin is unchanged, and Bitcoin still has no post-quantum signature type built into the protocol."],
  ["Did Bitcoin need a soft fork for this?", "No. PQSB works under Bitcoin's current rules. It replaces the elliptic-curve signature with one-time secrets checked by hashes, plus a search puzzle the spender has to solve. That is also why it is slower and more expensive than a normal payment."],
  ["What is the difference between PQSB-legacy and PQSB-segwit?", "PQSB-legacy is stronger (124-bit classical forgery security) and signs in about 17 seconds on a laptop, but nodes won't relay it, so it has to be sent straight to a mining pool. PQSB-segwit passes through the normal network, but its default setting is 80-bit security, well below the 128 bits normally expected, and it takes longer to sign on a laptop."],
  ["Should I move my bitcoin into PQSB now?", "Not with real savings. Espresso describes the code as unaudited research, the mainnet tests used less than 0.001 BTC each, and there are no wallets for it. No computer can break Bitcoin keys today, so there is time to wait for audited tools or a protocol upgrade."],
  ["Was this the first quantum-resistant Bitcoin transaction?", "It is one of the first. Espresso's method builds on earlier work by StarkWare and Fireblocks, and Fireblocks launched its own format, PQB, on December 1, 2026, routed directly to a miner. Espresso's SegWit version is notable for going through the normal network."],
  ["When will Bitcoin get real post-quantum signatures?", "Nine Bitcoin developers, including Pieter Wuille and Matt Corallo, said on December 3, 2026 that post-quantum signatures are their top priority and that they aim to draft proposals by the end of January 2027. On December 7, ten contributors published a high-level design for it: a new output type using hash-based signatures. On December 15, a candidate signature scheme called SHRINCS was assigned BIP 363 as a draft. On December 17, the developers published a revised version called Waystone. Users would choose between a larger elliptic curve (P-521), hash-based SHRINCS signatures, or both, and could add today's curve on top but not use it alone. Only the options that include SHRINCS are post-quantum. A mechanism that would later have switched off the elliptic-curve option was dropped. These are drafts and target dates. Activation would come later, after public review and network adoption."],
];

const SOURCES: [string, string][] = [
  ["The Block: Espresso reveals quantum-safe Bitcoin method behind unusual mainnet transaction (Dec 4, 2026)", "https://theblock.co/news/ecosystems/2026-12-04-espresso-reveals-quantum-safe-bitcoin-method-behind-unusual-mainnet-transaction-450625"],
  ["crypto.news: How Espresso got a quantum-resistant Bitcoin spend mined", "https://crypto.news/espresso-bitcoin-quantum-resistant-transaction/"],
  ["Phemex News: Espresso releases quantum-safe Bitcoin method with fast spends that bypass the mempool", "https://phemex.com/news/article/espresso-releases-quantumsafe-bitcoin-method-with-fast-spends-that-bypass-the-mempool-105684"],
  ["Cointelegraph: Espresso clocks 17-second average in quantum-resistant Bitcoin test", "https://cointelegraph.com/news/espresso-clocks-average-quantum-resistant-bitcoin-test"],
  ["Espresso Systems: PQSB repository, paper and mainnet record", "https://github.com/EspressoSystems/PQSB"],
  ["Fireblocks: Post-quantum Bitcoin (PQB) launch", "https://fireblocks.com/blog/post-quantum-bitcoin-pqb-launch"],
  ["Bitcoin Magazine: Bitcoin developers make post-quantum signatures top priority, target January proposals", "https://bitcoinmagazine.com/?p=58005"],
  ["Crypto Briefing: Bitcoin developers propose new signature type to counter quantum threats (Dec 7, 2026)", "https://cryptobriefing.com/bitcoin-developers-propose-new-signature-type-to-counter-quantum-threats/"],
  ["BSC News: Bitcoin gets BIP 363, a quantum-resistant way to sign transactions (Dec 15, 2026)", "https://bsc.news/news/bitcoin-bip-363-shrincs-quantum-signatures"],
  ["Bitcoin Magazine: Bitcoin developers publish Waystone cryptography proposal (Dec 18, 2026)", "https://bitcoinmagazine.com/news/bitcoin-developers-publish-waystone"],
];

const CSS = `
  .art { max-width:720px; }
  .art p { font-size:13px; line-height:1.95; color:var(--text); margin-bottom:16px; }
  .art p strong { color:var(--ink); }
  .art h2 { margin-top:40px; }
  .meta { font-size:10px; color:var(--text-dim); letter-spacing:0.1em; margin-bottom:26px; }
  .tldr { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:16px 20px; margin-bottom:28px; }
  .tldr-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green); margin-bottom:8px; }
  .tldr ul { margin-left:18px; } .tldr li { font-size:12px; line-height:1.8; margin-bottom:4px; }
  .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin:6px 0 20px; }
  .stat { background:var(--surface); padding:14px 16px; }
  .stat-v { font-family:var(--font-display); font-weight:800; font-size:24px; color:var(--ink); }
  .stat-k { font-size:10px; color:var(--text-dim); line-height:1.5; margin-top:4px; }
  .callout { border-left:3px solid var(--amber); background:var(--surface); padding:14px 18px; margin:6px 0 20px; font-size:12px; line-height:1.85; }
  .sides { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:18px; }
  .side { background:var(--surface); padding:14px 16px; font-size:12px; line-height:1.8; }
  .side-k { font-family:var(--font-display); font-weight:800; color:var(--ink); margin-bottom:6px; font-size:14px; }
  .cta { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:18px 22px; margin:28px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; }
  .cta-t { font-family:var(--font-display); font-size:17px; font-weight:800; color:var(--ink); }
  .qa { border-top:1px solid var(--border); padding:14px 0; }
  .qa-q { font-family:var(--font-display); font-weight:700; font-size:14px; color:var(--ink); margin-bottom:6px; }
  .qa-a { font-size:12px; line-height:1.85; }
  .src li { font-size:11px; line-height:1.8; margin-bottom:4px; } .src { margin-left:18px; }
  @media(max-width:640px){ .stats,.sides{grid-template-columns:1fr;} }
`;

export default function QuantumSafeBitcoinToday() {
  return (
    <Shell active="guide">
      <style>{CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Guides", "/guides"], ["Can you make Bitcoin quantum safe today?", PATH]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Can you make Bitcoin quantum safe today? Espresso's PQSB explained", description: META_DESC,
        datePublished: PUBLISHED, dateModified: UPDATED, mainEntityOfPage: SITE + PATH, image: SITE + PATH + "/opengraph-image",
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />

      <div className="art">
        <div className="eyebrow">// Guide · Bitcoin</div>
        <h1>Can you make Bitcoin quantum safe today?</h1>
        <div className="meta">Updated December 19, 2026 · about 6 minutes · sources at the end</div>

        <div className="tldr">
          <div className="tldr-k">Short version</div>
          <ul>
            <li>In early December 2026, Espresso Systems sent quantum-resistant test payments on Bitcoin mainnet, with no soft fork. The method is called PQSB.</li>
            <li>It works by locking coins behind one-time secrets checked with hashes instead of an elliptic-curve signature. Only coins moved into a PQSB lock are protected.</li>
            <li>It is unaudited research. The tests used less than 0.001 BTC each, and the version that travels through the normal network uses a lower security setting.</li>
            <li>Bitcoin itself still has no post-quantum signatures. Developers aim to draft a proper upgrade by the end of January 2027.</li>
          </ul>
        </div>

        <h2>What happened</h2>
        <p>On December 2, mempool developer Mononaut flagged an odd-looking Bitcoin transaction. Two days later <strong>Espresso Systems</strong> said it was theirs: a live mainnet test of <strong>Practical Quantum Safe Bitcoin (PQSB)</strong>, designed by an Espresso researcher who goes by &quot;gets&quot;, with CEO Ben Fisch and chief scientist Benedikt Bünz.</p>
        <p>The SegWit test was mined in <strong>block 978,456</strong> by Luxor, after passing through ordinary Bitcoin nodes, for a 3,400 sat (about $2) fee. A second &quot;legacy&quot; version was mined by MARA Pool after being sent to it directly. The screenshots going around on X show exactly these two spends, so the claim is real. What the headlines leave out is how limited it is for now.</p>
        <div className="stats">
          <div className="stat"><div className="stat-v">~$2</div><div className="stat-k">fee for the SegWit spend in block 978,456</div></div>
          <div className="stat"><div className="stat-v">17 s</div><div className="stat-k">average puzzle time for PQSB-legacy on an M3 MacBook</div></div>
          <div className="stat"><div className="stat-v">&lt;0.001</div><div className="stat-k">BTC in each mainnet test lock</div></div>
        </div>

        <h2>How it works, in plain words</h2>
        <p>A normal Bitcoin payment is approved with an elliptic-curve signature. If a large quantum computer ever exists, it could work backwards from the public key and forge that signature. Even addresses that hide their key are exposed for a moment: the key appears when you spend, and an attacker could try to redirect the coins before the payment confirms.</p>
        <p>PQSB avoids elliptic curves for the coins it protects. You first move coins into a <strong>PQSB lock</strong> with an ordinary transaction. The lock records <strong>hashes of one-time secrets</strong> that only you know. To spend, your device solves a search puzzle tied to that exact payment, then reveals a few of the secrets. Hashes are believed to hold up well against quantum computers, so a quantum attacker gains little. Each lock is used once.</p>
        <p>The cost is size and effort. A PQSB spend is far bigger than a normal one, and the puzzle takes real computing time. That is the trade it makes to work under Bitcoin&apos;s current rules instead of waiting for an upgrade.</p>

        <h2>Two versions, two trade-offs</h2>
        <div className="sides">
          <div className="side"><div className="side-k">PQSB-legacy</div>Stronger: 124-bit classical forgery security, with about 17 seconds of puzzle solving on a laptop. But the transaction is nonstandard, so nodes won&apos;t relay it. You have to hand it straight to a mining pool. Funding one test lock cost about $18 in fees, and spending it about $3.11.</div>
          <div className="side"><div className="side-k">PQSB-segwit</div>Travels through the normal network like any payment, which is the big step forward. But its default is 80-bit security, well below the 128 bits normally expected, and signing at that level took about 72 seconds on the same laptop (about 1 second on a high-end GPU). Test fees ranged from about $1.25 to $4.12.</div>
        </div>

        <h2>The limits that matter</h2>
        <div className="callout">Espresso calls PQSB unaudited research. Its repository says the code has had no independent audit, and each mainnet test lock held less than 0.001 BTC.</div>
        <p>Beyond the audit, three things stop this from being a fix for everyday holders. There are <strong>no wallets</strong> for it, so using it today means running research code. It only covers <strong>coins someone actively moves</strong>, so it does nothing for dormant or lost coins, including the early coins attributed to Satoshi (see <a href="/guides/satoshi-coins-quantum">our Satoshi guide</a>). And the network-friendly version trades away a lot of security margin to fit Bitcoin&apos;s relay limits.</p>
        <p>It is also not alone. Espresso&apos;s work builds on earlier research by StarkWare and Fireblocks, and Fireblocks launched its own format, PQB, on December 1, sending it directly to a miner. Calling these transactions &quot;the first&quot; is fair only loosely. What stands out is that Espresso&apos;s SegWit spend needed no special deal with a miner.</p>

        <h2>Where Bitcoin&apos;s real upgrade stands</h2>
        <p>On December 3, nine Bitcoin developers, including Pieter Wuille and Matt Corallo, said post-quantum signatures are now their top priority. They aim to draft proposals by the <strong>end of January 2027</strong>: a post-quantum signature scheme, a way to use it in Bitcoin Script, and at least one new output type. On December 7, Antoine Poinsot and nine other contributors published the first high-level design for that soft fork, a new output type using hash-based signatures. On December 15, a candidate hash-based signature scheme called <strong>SHRINCS</strong> was assigned the number <strong>BIP 363</strong>. It is a draft, and further proposals would be needed to use it on Bitcoin.</p>
        <p>On December 17, the developers published a revised version called <strong>Waystone</strong>. Users would choose between a larger elliptic curve (P-521), hash-based SHRINCS signatures, or both, and could add today&apos;s curve on top but not use it alone. Only the options that include SHRINCS are post-quantum. A mechanism that would later have switched off the elliptic-curve option was dropped. The January date is for draft text with code. A soft fork would still need public review and network adoption, and no activation date exists.</p>
        <p>Espresso itself says it still favors adding quantum-resistant signatures to Bitcoin directly. PQSB is best read as a bridge and a proof that protection is possible today, not a replacement for the upgrade. You can follow every stage on our <a href="/tracker#stages">PQ Map</a>.</p>

        <h2>So what should you do?</h2>
        <p>Nothing drastic. No computer can break Bitcoin keys today. The useful steps are the same as before: find out whether your address has already revealed its public key, keep long-term savings in a fresh SegWit (bc1q) address that has never sent a transaction, and watch for audited tools or the protocol upgrade before moving real money into anything new.</p>

        <div className="cta">
          <div><div className="cta-t">Has your Bitcoin address revealed its key?</div><div className="muted">Checks spends, Taproot and early pay-to-public-key coins. Free, no sign up.</div></div>
          <a className="btn" href="/?chain=BTC">Check an address</a>
        </div>

        <h2>Common questions</h2>
        {FAQ.map(([q, a]) => <div key={q} className="qa"><div className="qa-q">{q}</div><div className="qa-a">{a}</div></div>)}

        <h2>Sources</h2>
        <ul className="src">{SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
        <p className="muted" style={{ marginTop: 18 }}>Educational only, not financial advice. See also: <a href="/quantum-safe/bitcoin">Is Bitcoin quantum safe?</a> · <a href="/threat-index">Quantum Threat Index</a></p>
      </div>
    </Shell>
  );
}
