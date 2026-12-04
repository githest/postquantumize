import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { buildWalletCard, validTarget } from "@/lib/wallet-card";

// Shared wallet result. The card is recalculated from live chain data, never stored,
// and only a shortened address is shown. These pages are not indexed by search engines.

type Props = { searchParams: Promise<{ c?: string; a?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { c = "", a = "" } = await searchParams;
  const ok = validTarget(c, a);
  const img = ok ? `/api/share/wallet?c=${encodeURIComponent(c)}&a=${encodeURIComponent(a)}` : "/opengraph-image";
  return {
    title: "Wallet quantum check | postquantumize.com",
    description: "How exposed is this wallet to future quantum computers? Check yours free at postquantumize.com.",
    robots: { index: false, follow: true },
    openGraph: { images: [{ url: img, width: 1200, height: 675 }] },
    twitter: { card: "summary_large_image", images: [img] },
  };
}

const COLOR = { HIGH: "var(--red)", MEDIUM: "var(--amber)", LOW: "var(--green)" } as const;

export default async function SharedResult({ searchParams }: Props) {
  const { c = "", a = "" } = await searchParams;
  const card = await buildWalletCard(c, a).catch(() => null);
  return (
    <Shell>
      <div className="eyebrow">// Wallet quantum check</div>
      {card ? (
        <>
          <h1>This wallet scored <span style={{ color: COLOR[card.riskLevel] }}>{card.score}/100</span></h1>
          <p className="lead">{card.ensName ? `${card.ensName} · ` : ""}{card.short} · {card.networksChecked ? `${card.networksChecked} EVM chains` : card.chainName} · {card.riskLevel === "HIGH" ? "High" : card.riskLevel === "MEDIUM" ? "Medium" : "Low"} quantum exposure. {card.exposed === true ? (card.exposedOn ? `Its public key is visible on-chain, revealed on ${card.exposedOn} of ${card.networksChecked} EVM chains checked.` : "Its public key is already visible on-chain.") : card.exposed === false ? "Its public key is still hidden." : ""} Suggested next step: {card.nextStep.toLowerCase()}.</p>
          <img src={`/api/share/wallet?c=${encodeURIComponent(c)}&a=${encodeURIComponent(a)}`} alt={`Wallet quantum check: ${card.score} out of 100`} style={{ width: "100%", height: "auto", border: "1px solid var(--border)" }} />
        </>
      ) : (
        <>
          <h1>This result could not be loaded</h1>
          <p className="lead">The link may be incomplete, or the address could not be checked right now.</p>
        </>
      )}
      <div className="btn-row">
        <a className="btn" href="/">Check your own wallet</a>
        <a className="btn" href="/threat-index">See the Quantum Threat Index</a>
      </div>
      <p className="muted">No computer today can break the keys that protect crypto wallets. This score measures how exposed a wallet would be if one could.</p>
    </Shell>
  );
}
