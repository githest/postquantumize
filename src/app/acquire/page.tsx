import type { Metadata } from "next";
import AcquireClient from "./AcquireClient";
import { getScanStats } from "@/lib/stats";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Acquire postquantumize.com | Post-quantum wallet checker for sale",
  description: "Domain, codebase, analytics, X account and brand for postquantumize.com, a live post-quantum vulnerability checker for crypto wallets.",
  alternates: { canonical: "/acquire" },
};

export default async function AcquirePage() {
  return <AcquireClient stats={await getScanStats()} />;
}
