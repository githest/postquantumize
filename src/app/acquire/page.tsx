import type { Metadata } from "next";
import AcquireClient from "./AcquireClient";
import { getScanStats } from "@/lib/stats";
import { getBTCMarket } from "@/lib/market";
import { getLiveQTI } from "@/lib/qti-live";
import { CHAIN_STAGES } from "@/lib/stages";
import { CHAIN_PROFILES } from "@/lib/chain-pages";
import { GUIDES } from "@/lib/guides";

export const revalidate = 3600;

const META_TITLE = "Acquire postquantumize.com | The post-quantum domain, product built";
const META_DESC = "For sale: postquantumize.com with a live wallet scanner across 28 chains, a daily Quantum Threat Index, a 24-chain PQ Map, chain pages, guides, codebase, data, brand and handover.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/acquire" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/acquire" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

// About 6.1 million BTC sit in addresses whose public key is already visible (Glassnode, Dec 16, 2026).
const EXPOSED_BTC = 6_110_000;

export default async function AcquirePage() {
  const [stats, market, live] = await Promise.all([
    getScanStats(),
    getBTCMarket().catch(() => null),
    getLiveQTI().catch(() => null),
  ]);
  const ready = CHAIN_STAGES.filter(c => c.cells.accounts.stage === "optin" || c.cells.accounts.stage === "default").length;
  return (
    <AcquireClient
      stats={stats}
      atRisk={market ? EXPOSED_BTC * market.price : null}
      btcPrice={market?.price ?? null}
      qti={live ? { score: live.qti.score, label: live.qti.band.label, ink: live.qti.band.ink } : null}
      counts={{ chainPages: CHAIN_PROFILES.length, mapChains: CHAIN_STAGES.length, ready, guides: GUIDES.length }}
      renderedAt={Date.now()}
    />
  );
}
