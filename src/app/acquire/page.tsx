import type { Metadata } from "next";
import AcquireClient from "./AcquireClient";
import { getScanStats } from "@/lib/stats";

export const revalidate = 3600;

const META_TITLE = "Acquire postquantumize.com | Post-quantum wallet checker for sale";
const META_DESC = "Domain, live product, codebase, Quantum Threat Index, PQ Map, search content, X account and brand for postquantumize.com, a post-quantum vulnerability checker for crypto wallets.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/acquire" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/acquire" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

export default async function AcquirePage() {
  return <AcquireClient stats={await getScanStats()} />;
}
