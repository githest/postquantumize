import Scanner from "./Scanner";
import { getNewsPool, toNewsItem } from "@/lib/news";
import { getScanStats } from "@/lib/stats";
import { getLiveQTI } from "@/lib/qti-live";
import { TRACKER, GROUPS } from "@/lib/tracker";
import type { Metadata } from "next";
import { JsonLd, SITE } from "@/lib/jsonld";
import { MANUAL, DEADLINES } from "@/lib/qti";
import { CHAIN_STAGES } from "@/lib/stages";

export const metadata: Metadata = {
  title: "Post-quantum wallet checker: is your crypto quantum safe?",
  alternates: { canonical: "/" },
};

const HOME_FAQ = [
  ["Can a quantum computer steal my crypto?", "Not today. A large enough quantum computer running Shor's algorithm could work out a private key from its public key. No such computer exists yet, but research estimates have been falling, so wallets whose public key is already visible would be first in line."],
  ["How do I know if my wallet's public key is exposed?", "On Bitcoin and Ethereum-style chains, the key becomes public when an address sends its first transaction. Bitcoin Taproot addresses and many early 2009 to 2011 coins show it without any spend, and every Solana address is its own public key. Paste an address into the free checker to see where yours stands."],
  ["Which crypto is quantum safe?", "A few newer chains were built with post-quantum signatures from day one, and some established chains such as Algorand, NEAR, Sui and Zcash let users opt in. Ethereum, Solana, Aptos and others have published plans. Bitcoin's main proposal, BIP-360, is still a draft."],
];

// Rebuild the page (and its news) at most once an hour.
export const revalidate = 3600;

export default async function Page() {
  const pool = await getNewsPool().catch(() => []);
  const stats = await getScanStats();
  const { qti } = await getLiveQTI();
  const mapCounts = (["live", "native", "roadmap", "research"] as const).map(g => ({
    label: GROUPS[g].short, n: TRACKER.filter(r => r.group === g).length,
  }));
  const now = Date.now();
  const next = DEADLINES.map(d => ({ ...d, days: Math.ceil((Date.parse(d.date) - now) / 864e5) }))
    .filter(d => d.days > 0).sort((a, b) => a.days - b.days)[0];
  const optin = CHAIN_STAGES.filter(c => c.cells.accounts.stage === "optin" || c.cells.accounts.stage === "default").length;
  const facts = [
    { big: `${MANUAL.btcExposedPct.value}%`, small: "of all BTC sits behind a public key that is already visible" },
    { big: `${MANUAL.logicalQubitsBest.value} of ~${MANUAL.logicalQubitsNeeded.value.toLocaleString("en-US")}`, small: "logical qubits shown so far, versus the estimate needed to break wallet keys" },
    { big: `${optin} of ${CHAIN_STAGES.length}`, small: "major chains let holders use post-quantum keys on mainnet today" },
    ...(next ? [{ big: `${next.days} days`, small: `until the next deadline: ${next.label}` }] : []),
  ];
  const grid = CHAIN_STAGES.map(c => ({ name: c.name, slug: c.slug ?? null, a: c.cells.accounts.stage, c: c.cells.consensus.stage, r: c.cells.retire.stage }));
  return (
    <>
    <JsonLd data={{ "@context": "https://schema.org", "@type": "WebApplication", name: "postquantumize quantum wallet checker", url: SITE,
      applicationCategory: "SecurityApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      description: "Free checker that shows whether a crypto wallet's public key is exposed to future quantum computers. Covers 37 chains: 26 EVM networks, Bitcoin, Solana, XRP, Dogecoin, Litecoin, TRON, Cardano, Stellar, Algorand, Polkadot and NEAR." }} />
    <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage",
      mainEntity: HOME_FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }} />
    <Scanner
      stats={stats}
      initialNews={pool.slice(0, 6).map(toNewsItem)}
      initialUpdated={pool.length ? new Date().toISOString() : ""}
      renderedAt={Date.now()}
      qti={{ score: qti.score, label: qti.band.label, color: qti.band.ink }}
      mapCounts={mapCounts}
      mapTotal={TRACKER.length}
      facts={facts}
      grid={grid}
    />
    </>
  );
}
