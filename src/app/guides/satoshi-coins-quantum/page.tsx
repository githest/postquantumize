import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { guideDates } from "@/lib/guides";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const PATH = "/guides/satoshi-coins-quantum";
const { published: PUBLISHED, updated: UPDATED } = guideDates(PATH);
const META_TITLE = "Satoshi's coins and the quantum threat | postquantumize";
const META_DESC = "Why Satoshi-era bitcoin is first in line if quantum computers break ECDSA, how much is exposed, and the debate over freezing old coins.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: PATH },
  openGraph: { type: "article", title: META_TITLE, description: META_DESC, url: PATH, images: [{ url: "/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/opengraph-image"] },
};

const FAQ: [string, string][] = [
  ["Could a quantum computer steal Satoshi's bitcoin?", "Not today. No existing quantum computer can derive a private key from a Bitcoin public key. If a large enough one is built, coins whose public keys are already visible, which includes most Satoshi-era mining rewards, would be the easiest targets because an attacker would not need to wait for them to move."],
  ["How many bitcoin did Satoshi mine?", "The common estimate is about 1.1 million BTC, from researcher Sergio Demian Lerner's 2013 \"Patoshi pattern\" analysis of roughly 22,000 early blocks. It identifies one early mining operation, not a person, so the link to Satoshi is strong circumstantial evidence rather than proof."],
  ["Did Satoshi's wallet move on December 5, 2026?", "A 2009 wallet labeled \"Satoshi\" by Arkham sent 50 BTC, but on-chain analysts traced the coins to the block 30,178 reward and to another early miner who had been moving coins that week. Reports citing Arkham say the roughly 1.1 million BTC attributed to Satoshi have not moved since 2010."],
  ["Why are early mining rewards more exposed than normal addresses?", "Most 2009 to 2010 mining rewards were paid straight to a public key (P2PK), so the key has been on-chain since the day the coins were mined. Modern addresses usually hide the key behind a hash until the owner spends."],
  ["Will Bitcoin freeze Satoshi's coins?", "Nothing has been decided. BIP-361, a draft by Jameson Lopp and five co-authors, sketches a multi-year path that would eventually freeze coins left in quantum-vulnerable outputs. Many Bitcoiners oppose any freeze on principle, and the draft's own authors say it is not ready for adoption."],
  ["Is my own bitcoin at risk like Satoshi's?", "Usually much less. A modern SegWit (bc1q) address that has never sent a transaction still hides its public key. Addresses that have spent before, Taproot (bc1p) addresses, and early pay-to-public-key coins do show it. You can check any address for free on postquantumize."],
];

const SOURCES: [string, string][] = [
  ["Cointelegraph Magazine: Does Satoshi actually own 1.1 million Bitcoin? (Sep 2026)", "https://cointelegraph.com/magazine/big-questions-does-satoshi-actually-own-1-million-bitcoin"],
  ["Decrypt: How many Bitcoin did Satoshi mine?", "https://decrypt.co/34810/how-many-bitcoin"],
  ["Bitcoin Magazine: Bitcoin quantum exposure at block 950,000", "https://bitcoinmagazine.com/print/the-quantum-issue-bitcoin-quantum-exposure-at-block-950000"],
  ["Glassnode: Bitcoin quantum risk dashboard (Dec 16, 2026)", "https://quantum.glassnode.com/"],
  ["Glassnode: Measuring Bitcoin's quantum-exposed supply", "https://insights.glassnode.com/measuring-bitcoins-quantum-exposed-supply/"],
  ["BIP-361: Post Quantum Migration and Legacy Signature Sunset (draft)", "https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki"],
  ["Decrypt: New Bitcoin proposal would freeze coins to counter quantum threat", "https://decrypt.co/364450"],
  ["Bitcoin Magazine: The quantum issue, to freeze coins or not", "https://bitcoinmagazine.com/print/the-quantum-issue-to-freeze-coins-or-not"],
  ["TechFlow: 50 BTC transfer mistakenly attributed to Satoshi came from block 30178 (Dec 5, 2026)", "https://www.techflowpost.com/en-US/newsletter/148461/mistaken-satoshi-50-btc-transfer-block-30178-analysis"],
  ["Crypto Briefing: Arkham-labeled Satoshi wallet sends 50 Bitcoin (Dec 5, 2026)", "https://cryptobriefing.com/satoshi-wallet-transaction-moves-bitcoin/"],
];

const CSS = `
  .art { max-width:720px; }
  .art p { font-size:13px; line-height:1.95; color:var(--text); margin-bottom:16px; }
  .art p strong { color:#141310; }
  .art h2 { margin-top:40px; }
  .meta { font-size:10px; color:var(--text-dim); letter-spacing:0.1em; margin-bottom:26px; }
  .tldr { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:16px 20px; margin-bottom:28px; }
  .tldr-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green); margin-bottom:8px; }
  .tldr ul { margin-left:18px; } .tldr li { font-size:12px; line-height:1.8; margin-bottom:4px; }
  .stats { display:grid; grid-template-columns:repeat(3,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin:6px 0 20px; }
  .stat { background:var(--surface); padding:14px 16px; }
  .stat-v { font-family:var(--font-display); font-weight:800; font-size:24px; color:#141310; }
  .stat-k { font-size:10px; color:var(--text-dim); line-height:1.5; margin-top:4px; }
  .callout { border-left:3px solid var(--amber); background:var(--surface); padding:14px 18px; margin:6px 0 20px; font-size:12px; line-height:1.85; }
  .sides { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:18px; }
  .side { background:var(--surface); padding:14px 16px; font-size:12px; line-height:1.8; }
  .side-k { font-family:var(--font-display); font-weight:800; color:#141310; margin-bottom:6px; font-size:14px; }
  .cta { border:1px solid var(--green-dim); background:rgba(23,105,74,0.04); padding:18px 22px; margin:28px 0; display:flex; justify-content:space-between; align-items:center; gap:14px; flex-wrap:wrap; }
  .cta-t { font-family:var(--font-display); font-size:17px; font-weight:800; color:#141310; }
  .qa { border-top:1px solid var(--border); padding:14px 0; }
  .qa-q { font-family:var(--font-display); font-weight:700; font-size:14px; color:#141310; margin-bottom:6px; }
  .qa-a { font-size:12px; line-height:1.85; }
  .src li { font-size:11px; line-height:1.8; margin-bottom:4px; } .src { margin-left:18px; }
  @media(max-width:640px){ .stats,.sides{grid-template-columns:1fr;} }
`;

export default function SatoshiGuide() {
  return (
    <Shell active="guide">
      <style>{CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Guides", "/guides"], ["Satoshi's coins and the quantum threat", PATH]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Satoshi's coins and the quantum threat", description: META_DESC,
        datePublished: PUBLISHED, dateModified: UPDATED, mainEntityOfPage: SITE + PATH, image: SITE + "/opengraph-image",
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />

      <div className="art">
        <div className="eyebrow">// Guide · Bitcoin</div>
        <h1>Satoshi&apos;s coins and the quantum threat</h1>
        <div className="meta">Updated December 17, 2026 · about 7 minutes · sources at the end</div>

        <div className="tldr">
          <div className="tldr-k">Short version</div>
          <ul>
            <li>About 1.1 million BTC is attributed to Satoshi, mined in 2009 and 2010 and never moved.</li>
            <li>Most of it sits in early &quot;pay to public key&quot; outputs, so the public keys have been visible for about 17 years. That makes these coins first in line if a large quantum computer is ever built.</li>
            <li>This week&apos;s &quot;Satoshi wallet moved&quot; alert was a mislabel. Satoshi&apos;s coins have not moved.</li>
            <li>Bitcoin has not decided what to do about exposed old coins. A draft proposal to eventually freeze them, BIP-361, is hotly debated.</li>
          </ul>
        </div>

        <h2>How many coins are we talking about?</h2>
        <p>In 2013, researcher Sergio Demian Lerner noticed that one early miner left a distinctive fingerprint in Bitcoin&apos;s first blocks. He called it the <strong>Patoshi pattern</strong> and traced it across roughly 22,000 blocks, worth about <strong>1.1 million BTC</strong> in mining rewards. Almost none of it has ever been spent.</p>
        <p>Because the pattern starts with the earliest blocks, most people assume the miner was Satoshi Nakamoto. That is a reasonable reading of the evidence, but it identifies a mining operation, not a person, and later analyses get slightly different totals depending on how strictly the pattern is applied.</p>

        <h2>Why these coins are first in line</h2>
        <p>A quantum computer running Shor&apos;s algorithm could, in principle, work out a private key from its public key. So the question that matters for any coin is simple: <strong>is its public key already visible on-chain?</strong></p>
        <p>For most modern addresses, the answer is no until the owner spends. The address is a hash of the key, and the key itself only appears in the spending transaction. Early Bitcoin worked differently. Most 2009 and 2010 mining rewards were paid <strong>straight to a public key</strong> (a script type called P2PK), so the key went on-chain the moment the block was mined. An attacker would not need to wait for Satoshi to move anything.</p>
        <div className="stats">
          <div className="stat"><div className="stat-v">~1.1M</div><div className="stat-k">BTC attributed to the Patoshi miner</div></div>
          <div className="stat"><div className="stat-v">~1.72M</div><div className="stat-k">BTC in P2PK outputs at block 950,000 (Bitcoin Magazine analysis)</div></div>
          <div className="stat"><div className="stat-v">~30%</div><div className="stat-k">of all BTC with a visible public key (Glassnode, Dec 16)</div></div>
        </div>
        <p>Not all exposed bitcoin is equally at risk. Exchanges and active holders can move coins to fresh addresses quickly, and they have started: Glassnode counts about 1.07 million fewer exposed BTC over the 30 days to December 16. The hard part is coins that are dormant, lost, or whose owners will never act, and Satoshi&apos;s stash is the largest example of that.</p>
        <p>We see the same thing in our own scanner. A 2009 mining reward at <a href="/?chain=BTC">1JaKri…UiAB</a>, still holding 50 BTC, has had its key on-chain since May 11, 2009. Tap &quot;2009 mining reward&quot; on the homepage to see it.</p>

        <h2>This week&apos;s &quot;Satoshi wallet moved&quot; scare</h2>
        <div className="callout">On December 5, 2026, an address that Arkham had labeled &quot;Satoshi Nakamoto: Patoshi Mining Wallet&quot; sent 50 BTC that had not moved since December 2009. Headlines spread within minutes.</div>
        <p>On-chain analysts quickly pushed back. Mempool developer mononaut traced the coins to the reward from <strong>block 30,178</strong>, which appears on a widely shared list of possible Patoshi blocks, but whose spending matches another early miner who had been moving 2009 coins all week. Reports citing Arkham said the roughly 1.1 million BTC attributed to Satoshi have not moved since 2010. Reports differ on why the label appeared: some describe a compromised labeling system, others a simple mislabel. Either way, it was not Satoshi.</p>
        <p>One detail is worth noticing. The early coins moving this week went to fresh SegWit (bc1q) addresses. Moving early P2PK coins to a new address that has never spent hides the public key behind a hash again. We don&apos;t know these owners&apos; reasons, but it is exactly what a holder worried about quantum exposure would do.</p>

        <h2>The big debate: freeze or leave them?</h2>
        <p>If a quantum computer ever becomes capable, someone could take coins whose owners are gone, possibly including Satoshi&apos;s, and sell them. Bitcoin developers disagree sharply about what to do before that happens.</p>
        <p>The best-known proposal is <strong>BIP-361, &quot;Post Quantum Migration and Legacy Signature Sunset,&quot;</strong> a draft by Jameson Lopp and five co-authors. In outline: once a post-quantum output type exists, the network would first stop accepting new payments to vulnerable address types (roughly three years after activation), then later stop accepting old-style signatures altogether, which would freeze any coins that never moved. A possible later phase would let owners recover frozen coins with a zero-knowledge proof of their seed phrase. Lopp has said he doesn&apos;t like the plan himself, but likes the alternative less, and that the draft is not ready for adoption.</p>
        <div className="sides">
          <div className="side"><div className="side-k">The case for freezing</div>Stops a quantum attacker from dumping millions of dormant coins on the market, removes the incentive for a race to steal them, and gives everyone else a hard deadline to upgrade.</div>
          <div className="side"><div className="side-k">The case against</div>Changes the rules for coins people already hold, which Bitcoin has never done. Owners who miss the deadline lose access even with valid keys, and it sets a precedent for touching anyone&apos;s coins.</div>
        </div>
        <p>Meanwhile, <a href="/quantum-safe/bitcoin">BIP-360</a>, which adds a new output type that reduces public key exposure, is still a draft and has not activated. No post-quantum signature scheme is live on Bitcoin today.</p>

        <h2>What this means for you</h2>
        <p>Your bitcoin is very likely in a better position than Satoshi&apos;s. A modern SegWit address that has never sent a transaction still hides its key. The cases that are exposed today are addresses that have spent before and still hold a balance, Taproot (bc1p) addresses, and early pay-to-public-key coins.</p>
        <p>No computer can break these keys today, and estimates of when one might range from several years to never. The practical step is cheap: know whether your keys are visible, keep long-term savings in a fresh address that has never spent, and follow Bitcoin&apos;s post-quantum upgrades.</p>

        <div className="cta">
          <div><div className="cta-t">Is your Bitcoin address exposed?</div><div className="muted">Checks spends, Taproot and early pay-to-public-key coins. Free, no sign up.</div></div>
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
