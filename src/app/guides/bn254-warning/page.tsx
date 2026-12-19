import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { guideDates } from "@/lib/guides";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const PATH = "/guides/bn254-warning";
const { published: PUBLISHED, updated: UPDATED } = guideDates(PATH);
const META_TITLE = "BN254 warning: is your crypto affected? | postquantumize";
const META_DESC = "The Ethereum Foundation says the BN254 curve is no longer safe. Who is affected, who isn't, how to leave Tornado Cash safely, and scams to avoid.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: PATH },
  openGraph: { type: "article", title: META_TITLE, description: META_DESC, url: PATH },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

const FAQ: [string, string][] = [
  ["Is my ETH or my wallet affected by the BN254 warning?", "No. The Ethereum Foundation says Ethereum L1 is not at risk, and ETH and tokens held in ordinary wallets do not depend on BN254 and need no action. BN254 is used to check zero-knowledge proofs, not to sign normal transactions."],
  ["Should I withdraw from Tornado Cash?", "Yes, and soon. The Ethereum Foundation's December 6 warning said to withdraw calmly over the coming weeks. On December 16, Justin Drake of the Foundation went further and urged users to exit \"very rapidly, potentially over the coming days\". No theft has been reported. Each deposit is withdrawn with one transaction. Drake earlier suggested keeping no more than pocket change there."],
  ["Is this a quantum computer attack?", "No. The warning covers ordinary, non-quantum attackers. BN254 was always known to be breakable by a future quantum computer, but the new concern comes from cryptanalysis discovered with frontier AI, which brings that risk forward."],
  ["Has anyone been hacked yet?", "We found no report of a theft or forged withdrawal as of December 19, 2026. The Foundation has not described the attack. The warning is a precaution so users can exit before anyone exploits it."],
  ["Are RAILGUN and Privacy Pools affected?", "They also rely on BN254. The Foundation tells their users to follow guidance from those apps. Justin Drake notes RAILGUN holds less (about $100M) and, unlike Tornado Cash, can upgrade its cryptography through a 7-day governance process."],
  ["Are rollups and bridges at risk?", "Many rollups use BN254 proofs, and the Foundation asks rollups, bridges and other BN254 apps on any chain to re-check their defenses. Justin Drake says he found none that rely only on the curve for security: each has extra protections such as permissioned proving, delayed settlement watched by security councils, or multiple provers."],
  ["Someone offered to recover or migrate my Tornado Cash funds. Is it real?", "Almost certainly a scam. You can withdraw yourself with one transaction per deposit. Never share your note, which is the key to your deposit. No legitimate team, support desk or recovery service will ask for it."],
];

const SOURCES: [string, string][] = [
  ["Ethereum Foundation Blog: A security warning about the BN254 curve (Dec 6, 2026)", "https://blog.ethereum.org/2026/12/06/bn254-security-warning"],
  ["Ethereum Foundation on X: BN254 security update (Dec 6, 2026)", "https://x.com/ethereumfndn/status/2129579712187949567"],
  ["Cointelegraph: Justin Drake urges Tornado Cash users to exit in the coming days (Dec 17, 2026)", "https://cointelegraph.com/news/justin-drake-urges-tornado-cash-users-to-exit-over-the-coming-days"],
  ["Crypto Times: Justin Drake urges Tornado Cash users to exit within days (Dec 17, 2026)", "https://www.cryptotimes.io/2026/12/17/justin-drake-urges-tornado-cash-users-to-exit-within-days-over-bn254-attack-risk/"],
  ["The Hacker News: AI-generated attack goes public but stays impractical (Dec 17, 2026)", "https://thehackernews.com/2026/12/ai-generated-attack-on-bitcoin-and.html"],
  ["Justin Drake on X: message to the Ethereum community (Dec 6, 2026)", "https://x.com/drakefjustin/status/2129579814008893844"],
  ["crypto.news: Ethereum Foundation declares BN254 insecure, urges Tornado Cash withdrawals", "https://crypto.news/ethereum-foundation-bn254-security-warning-tornado/"],
  ["The Sunday Crypto Desk: Tornado Cash net withdrawals since the warning (Dec 13, 2026)", "https://thecryptodesk.substack.com/p/the-sunday-crypto-desk-13-december"],
  ["TokenPost: IoTeX says its team broke the MNT6-124 curve (Dec 15, 2026)", "https://www.tokenpost.com/news/technology/75170"],
  ["Cointelegraph: BN254 explained, including RAILGUN's response", "https://cointelegraph.com/news/bn254-explained-what-ethereums-warning-means-for-crypto"],
  ["Blockhead: Ethereum Foundation calls BN254 insecure, with Privacy Pools and RAILGUN responses", "https://www.blockhead.co/2026/12/07/ethereum-foundation-calls-bn254-curve-insecure/"],
  ["Crypto Times: Justin Drake warns crypto custodians of AI-driven cryptographic risks (Dec 4, 2026)", "https://www.cryptotimes.io/2026/12/04/justin-drake-warns-crypto-custodians-of-ai-driven-cryptographic-risks/"],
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

const WHO = `
  .who { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); margin:6px 0 20px; }
  .who-c { background:var(--surface); padding:14px 16px; font-size:12px; line-height:1.8; }
  .who-k { font-family:var(--font-display); font-weight:800; font-size:14px; margin-bottom:6px; }
  .who-c ul { margin-left:16px; }
  @media(max-width:640px){ .who{grid-template-columns:1fr;} }
  .steps-list { margin-left:18px; } .steps-list li { font-size:12px; line-height:1.85; margin-bottom:8px; color:var(--text); }
  .steps-list strong { color:var(--ink); }
`;

export default function BN254Guide() {
  return (
    <Shell active="guide">
      <style>{CSS + WHO}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Guides", "/guides"], ["The BN254 warning", PATH]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "The BN254 warning: is your crypto affected?", description: META_DESC,
        datePublished: PUBLISHED, dateModified: UPDATED, mainEntityOfPage: SITE + PATH, image: SITE + PATH + "/opengraph-image",
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />

      <div className="art">
        <div className="eyebrow">// Guide · Security alert</div>
        <h1>The BN254 warning: is your crypto affected?</h1>
        <div className="meta">Updated December 19, 2026 · about 5 minutes · sources at the end · we will update this page as the story develops</div>

        <div className="tldr">
          <div className="tldr-k">Short version</div>
          <ul>
            <li>On December 6, 2026, the Ethereum Foundation said the BN254 curve should be treated as insecure, even against ordinary (non-quantum) attackers.</li>
            <li><strong>Normal wallets are fine.</strong> ETH and tokens in ordinary accounts do not use BN254. Ethereum itself is not at risk.</li>
            <li><strong>Tornado Cash users should withdraw within days, not weeks.</strong> Justin Drake of the Foundation tightened the advice on December 16. No theft has been reported. RAILGUN and Privacy Pools users should follow those apps&apos; guidance.</li>
            <li>Expect scams. Never share your Tornado Cash note, and ignore anyone offering to &quot;recover&quot; or &quot;migrate&quot; your funds.</li>
          </ul>
        </div>

        <h2>Update (December 19): leave Tornado Cash sooner</h2>
        <p>On December 16, Justin Drake urged anyone with funds in Tornado Cash to exit &quot;very rapidly, potentially over the coming days&quot;, because a serious attack on BN254 is &quot;quite plausible&quot;. That is faster than the &quot;coming weeks&quot; in the Foundation&apos;s December 6 warning. He made the remarks at a webinar, and we have not seen a new written notice from the Foundation. He also said there is no reason to panic. Trackers put the amount still in Tornado Cash at roughly $360 million to $400 million.</p>
        <p>Separately, a Tsinghua University researcher published a largely AI-written paper on a faster way to attack elliptic curves in general. It is not practical against the keys Bitcoin and Ethereum wallets use, and it has not been fully checked. Ordinary wallets need no action.</p>

        <h2>One week on (December 14)</h2>
        <p><strong>No attack has been published, and no funds have been taken.</strong> Users are leaving Tornado Cash as advised: a net $80.8 million had been withdrawn by December 13, according to ETHBEAT. RAILGUN contributors say there is no known exploit and that a practical break would trigger an upgrade to a different proving system. Privacy Pools told its users there is no rush to withdraw. At that point the Ethereum Foundation&apos;s advice had not changed. See the December 19 update above for the latest.</p>

        <p><strong>December 17 update.</strong> IoTeX says its team broke a smaller, related curve called MNT6-124 for about $1,000 of computing. It did not break BN254: its own estimate for that is about $40 billion with today&apos;s methods, or $80 million to $300 million if better ones are found. These are IoTeX&apos;s figures and we have not seen them independently checked.</p>

        <h2>What happened</h2>
        <p>Ethereum Foundation researchers <strong>Justin Drake and Antonio Sanso</strong> published a security warning about <strong>BN254</strong>, an elliptic curve that many zero-knowledge systems use to check proofs. Their conclusion: it should no longer be trusted, even against attackers with ordinary computers.</p>
        <p>BN254 has been the standard curve for proofs on Ethereum since 2017. Drake wrote that well-resourced attackers should be assumed able to break it in practice, and that forging a single fake proof to drain Tornado Cash may now cost far less than the hundreds of millions of dollars the pool holds. The Foundation has not published the attack itself or reported any theft.</p>
        <div className="callout">This is not a quantum attack. BN254 was always expected to fall to a future quantum computer. What changed is cryptanalysis found with the help of frontier AI, which Drake says brings that day forward. He expects the methods to leak or be rediscovered, so the advice is to move now, calmly.</div>

        <h2>Who is affected, and who isn&apos;t</h2>
        <div className="who">
          <div className="who-c"><div className="who-k" style={{ color: "var(--green)" }}>Not affected, no action</div><ul>
            <li>ETH and tokens in ordinary wallets</li>
            <li>Ethereum L1 itself</li>
            <li>Most Ethereum apps</li>
            <li>Bitcoin, Solana and other chains&apos; normal accounts</li>
          </ul></div>
          <div className="who-c"><div className="who-k" style={{ color: "var(--red)" }}>Affected</div><ul>
            <li><strong>Tornado Cash:</strong> withdraw within days. Its contracts can&apos;t be upgraded.</li>
            <li><strong>RAILGUN and Privacy Pools:</strong> follow each app&apos;s guidance. RAILGUN can upgrade through governance.</li>
            <li><strong>Rollups, bridges and apps using BN254 proofs, on any chain:</strong> re-check their defenses.</li>
          </ul></div>
        </div>
        <p>On rollups, Drake said he found none that depend on BN254 alone. Each has extra layers, such as permissioned proving, delayed settlement watched by a security council, or more than one prover. His advice to them is to move to hash-based proofs in due course, without rushing contract changes.</p>

        <h2>If you have funds in Tornado Cash</h2>
        <ol className="steps-list">
          <li><strong>Act soon, but stay calm.</strong> Drake now advises leaving within days. Take the time to check each step. Each deposit is one withdrawal transaction.</li>
          <li><strong>Withdraw to a wallet you control.</strong> For better privacy, use a fresh address for each withdrawal.</li>
          <li><strong>Never share your note.</strong> It is the key to your deposit. No legitimate person or service will ask for it.</li>
          <li><strong>Only enter your note in a Tornado Cash interface you trust.</strong> Fake sites will appear. Check the address carefully.</li>
          <li><strong>Ignore &quot;recovery&quot; and &quot;migration&quot; offers.</strong> You don&apos;t need anyone&apos;s help to withdraw.</li>
        </ol>

        <h2>What this means for the bigger picture</h2>
        <p>This is the second time in a week that AI-assisted cryptanalysis has changed security advice. Earlier, Drake warned that a faster classical attack may exist on secp256k1, the curve behind Bitcoin and Ethereum signatures. He asked large custodians to stop exposing public keys, and said wallets under $10 million don&apos;t need to act for now. Bitcoin and Ethereum&apos;s plans to move to hash-based cryptography are now being pushed forward, and Drake says Ethereum aims to be post-quantum and post-AI &quot;within months&quot;.</p>
        <p>For everyday holders, the practical habit stays the same: know whether your public key is already visible on-chain, keep long-term savings in a wallet that hasn&apos;t revealed it, and follow your chain&apos;s upgrade plans on our <a href="/tracker">PQ Map</a>.</p>

        <div className="cta">
          <div><div className="cta-t">Has your wallet revealed its public key?</div><div className="muted">Separate from BN254, but it&apos;s the main quantum and AI risk for normal wallets. Free, no wallet connect.</div></div>
          <a className="btn" href="/">Scan a wallet</a>
        </div>

        <h2>Common questions</h2>
        {FAQ.map(([q, a]) => <div key={q} className="qa"><div className="qa-q">{q}</div><div className="qa-a">{a}</div></div>)}

        <h2>Sources</h2>
        <ul className="src">{SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
        <p className="muted" style={{ marginTop: 18 }}>Educational only, not financial or security advice. For an active incident, contact the app&apos;s official team or SEAL 911. See also: <a href="/threat-index">Quantum Threat Index</a> · <a href="/quantum-safe/ethereum">Is Ethereum quantum safe?</a></p>
      </div>
    </Shell>
  );
}
