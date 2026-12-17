import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { guideDates } from "@/lib/guides";
import { JsonLd, crumbs, SITE } from "@/lib/jsonld";

const PATH = "/guides/zcash-quantum-safe-addresses";
const { published: PUBLISHED, updated: UPDATED } = guideDates(PATH);
const META_TITLE = "Zcash quantum-safe addresses: what to do | postquantumize";
const META_DESC = "Zcash's NU8 upgrade added opt-in quantum-safe addresses. What they protect, what they don't, and what ZEC and Sapling holders should do now.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: PATH },
  openGraph: { type: "article", title: META_TITLE, description: META_DESC, url: PATH, images: [{ url: "/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/opengraph-image"] },
};

const FAQ: [string, string][] = [
  ["Is Zcash quantum safe now?", "Partly, and only if you opt in. Since the NU8 upgrade on December 17, 2026, transparent ZEC can be held at post-quantum addresses that use Bonsai signatures. Existing addresses and the shielded pools still rely on elliptic-curve cryptography."],
  ["Do I have to move my ZEC?", "To get quantum protection, yes: only ZEC moved to one of the new addresses is protected, and nothing is moved for you. But not yet. Old addresses stay valid with no deadline, no computer can break these keys today, the audit isn't finished and most wallets can't use the new addresses. Move once your wallet supports them, starting with a small amount."],
  ["Are quantum-safe Zcash addresses private?", "No. They are transparent addresses, so balances, amounts and links between payments are public, much like Bitcoin. Moving shielded ZEC there gives up its privacy."],
  ["What happens to ZEC in the Sapling pool?", "You keep full access and can move it out at any time. Since NU8, no new funds can enter Sapling. The Zcash Foundation encourages Sapling users to move to the newer Ironwood pool soon, in smaller steps rather than all at once."],
  ["What does quantum recoverable mean?", "Funds in the Ironwood pool are stored in a way meant to let owners prove ownership and move to a future post-quantum pool. That recovery system is not built yet, so it is a safety net, not full quantum protection."],
  ["Which wallets support the new addresses?", "Support is early. Zodl said on December 10, 2026 that it was working to support NU8 at activation, subject to testing. We have not confirmed a release. Check your wallet's official release notes."],
];

const SOURCES: [string, string][] = [
  ["PANews: Zcash mainnet activates NU8 with Bonsai addresses (Dec 17, 2026)", "https://panews.io/articles/01a2822b-f57e-70a0-8675-0ad5d1b3c683"],
  ["Zcash Foundation: Zebra 8.0.0 is out, NU8 activates at block 3,685,000 (Dec 15, 2026)", "https://zfnd.org/zebra-8-0-0-is-out-nu8-activates-on-mainnet-at-block-3-685-000"],
  ["Zcash Community Forum: NU8 updates from the Zcash Foundation (Dec 11, 2026)", "https://forum.zcashcommunity.com/t/nu8-updates/60063"],
  ["Zcash Community Forum: Preparing Zodl for NU8 (Dec 10, 2026)", "https://forum.zcashcommunity.com/t/preparing-zodl-for-nu8/60055"],
  ["ZIP 273: post-quantum transparent outputs (draft)", "https://zips.z.cash/zip-0273"],
  ["ZIP 274: the Bonsai signature scheme (draft)", "https://zips.z.cash/zip-0274"],
  ["ZIP 219: closing the Sapling pool to new funds (draft)", "https://zips.z.cash/zip-0219"],
  ["ZIP 2005: quantum recoverability", "https://zips.z.cash/zip-2005"],
  ["ZecHub: Ironwood explained", "https://zechub.wiki/zcash-tech/ironwood"],
  ["Altcoin Buzz: Zcash ships quantum-proof payments that keep every amount public (Dec 16, 2026)", "https://www.altcoinbuzz.io/zcash-ships-quantum-proof-payments-that-keep-every-amount-public"],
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

export default function ZcashGuide() {
  return (
    <Shell active="guide">
      <style>{CSS}</style>
      <JsonLd data={crumbs([["Home", "/"], ["Guides", "/guides"], ["Zcash quantum-safe addresses", PATH]])} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: "Zcash now has quantum-safe addresses: what ZEC holders should do", description: META_DESC,
        datePublished: PUBLISHED, dateModified: UPDATED, mainEntityOfPage: SITE + PATH, image: SITE + "/opengraph-image",
        author: { "@type": "Organization", name: "postquantumize", url: SITE }, publisher: { "@type": "Organization", name: "postquantumize", url: SITE } }} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
        mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />

      <div className="art">
        <div className="eyebrow">// Guide · Zcash</div>
        <h1>Zcash now has quantum-safe addresses: what ZEC holders should do</h1>
        <div className="meta">Published December 17, 2026 · about 4 minutes · sources at the end</div>

        <div className="tldr">
          <div className="tldr-k">Short version</div>
          <ul>
            <li>Zcash&apos;s NU8 upgrade went live on mainnet on December 17, 2026. It adds opt-in addresses designed to resist quantum computers.</li>
            <li><strong>To get quantum protection, you have to move your ZEC to one of the new addresses.</strong> Nothing changes for coins that stay where they are.</li>
            <li><strong>But there is no deadline, and you shouldn&apos;t rush.</strong> The audit isn&apos;t finished and most wallets can&apos;t use the new addresses yet. Update your wallet, then wait.</li>
            <li>The new addresses are <strong>public</strong>. They protect transparent ZEC only, not shielded ZEC.</li>
            <li>If you hold ZEC in the old Sapling pool, plan a move to Ironwood. There is no deadline.</li>
          </ul>
        </div>

        <h2>What changed</h2>
        <p>Zcash has two kinds of addresses. <strong>Transparent</strong> ones work like Bitcoin, with everything public. <strong>Shielded</strong> ones hide who paid whom and how much. Until now, both relied on elliptic-curve cryptography, which a large enough quantum computer could break.</p>
        <p>NU8 activated at block 3,685,000 and added a new type of transparent address. It is spent with <strong>Bonsai</strong>, a signature scheme built only on hash functions, which are believed to hold up well against quantum computers. The trade is size: each Bonsai signature is 7,812 bytes, and a simple spend needs a fee of at least 4,000 zatoshis (0.00004 ZEC).</p>
        <div className="stats">
          <div className="stat"><div className="stat-v">Dec 17</div><div className="stat-k">NU8 active on mainnet, 2026</div></div>
          <div className="stat"><div className="stat-v">7,812</div><div className="stat-k">bytes in one Bonsai signature</div></div>
          <div className="stat"><div className="stat-v">0.00004</div><div className="stat-k">ZEC minimum fee for a single-key spend</div></div>
        </div>

        <h2>What is protected, and what isn&apos;t</h2>
        <div className="sides">
          <div className="side"><div className="side-k">Protected</div>Transparent ZEC that you move to a new post-quantum address. Nothing is moved for you, so holding ZEC alone does not make it quantum safe.</div>
          <div className="side"><div className="side-k">Not protected yet</div>ZEC at existing transparent addresses, and ZEC in the shielded pools. Both still depend on elliptic-curve cryptography.</div>
        </div>
        <div className="callout">The new addresses are not private. Balances, amounts and links between payments are visible to everyone. Moving shielded ZEC there swaps privacy for quantum protection, so think before you do it.</div>

        <h2>What about shielded ZEC?</h2>
        <p>Shielded funds do not have post-quantum signatures, but the newest pool, <strong>Ironwood</strong>, has a safety net. Live since July 28, 2026, it stores funds in a way that is <strong>quantum recoverable</strong>: if elliptic curves were ever broken, owners should be able to prove the funds are theirs and move them to a future post-quantum pool. That recovery system has not been built yet, and it must be in place in time to help.</p>
        <p>Funds in the older Sprout, Sapling and Orchard pools do not get that safety net. Moving them to Ironwood does.</p>

        <h2>If you hold ZEC in Sapling</h2>
        <p>Since NU8, no new funds can enter the <strong>Sapling</strong> pool. You keep full access to what is there and can move it out, with no cut-off date set. The Zcash Foundation encourages Sapling users to move to Ironwood soon.</p>
        <p>The amount you move between pools is visible on-chain. The Foundation notes that moving everything quickly and at once can reveal more than moving it in smaller steps over time.</p>

        <h2>Why not move everything now?</h2>
        <p>Two reasons. First, <strong>the audit</strong>. Bonsai is new, and its specification says an external audit is in progress. We found no sign that it has finished. Second, <strong>wallet support</strong> is early. Zodl said on December 10 that it was working to support NU8 at activation, subject to testing. Your wallet has to support the new addresses before you can use them safely.</p>

        <h2>So what should you do?</h2>
        <ol style={{ marginLeft: 18, fontSize: 12, lineHeight: 1.85 }}>
          <li style={{ marginBottom: 8 }}><strong>Update your wallet</strong> from its official source. After NU8, wallets that have not been updated can&apos;t send.</li>
          <li style={{ marginBottom: 8 }}><strong>Back up your recovery phrase.</strong> Never share it. No upgrade needs you to type it into a website.</li>
          <li style={{ marginBottom: 8 }}><strong>If you use transparent addresses,</strong> avoid reusing them. An address that has never spent keeps its public key hidden.</li>
          <li style={{ marginBottom: 8 }}><strong>If you hold Sapling or Orchard funds,</strong> plan a gradual move to Ironwood.</li>
          <li style={{ marginBottom: 8 }}><strong>When your wallet adds post-quantum addresses,</strong> check the audit status, then try a small amount first.</li>
        </ol>
        <p>Expect scams around any upgrade. There is no deadline, and nobody needs to &quot;migrate&quot; your ZEC for you.</p>

        <div className="cta">
          <div><div className="cta-t">How does Zcash compare?</div><div className="muted">24 major chains, graded stage by stage, with sources.</div></div>
          <a className="btn" href="/tracker#stages">Open the PQ Map</a>
        </div>

        <h2>Common questions</h2>
        {FAQ.map(([q, a]) => <div key={q} className="qa"><div className="qa-q">{q}</div><div className="qa-a">{a}</div></div>)}

        <h2>Sources</h2>
        <ul className="src">{SOURCES.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}</ul>
        <p className="muted" style={{ marginTop: 18 }}>Educational only, not financial advice. See also: <a href="/quantum-safe/zcash">Is Zcash quantum safe?</a> · <a href="/threat-index">Quantum Threat Index</a></p>
      </div>
    </Shell>
  );
}
