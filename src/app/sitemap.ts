import type { MetadataRoute } from "next";
import { CHAIN_PROFILES } from "@/lib/chain-pages";
import { TRACKER_VERIFIED } from "@/lib/tracker";
import { weeksBetween } from "@/lib/weeks";
import { firstDay } from "@/lib/qti-history";

const SITE = "https://postquantumize.com";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const weeks = weeksBetween((await firstDay()) ?? "2026-12-05");
  const now = new Date();
  const verified = new Date(`${TRACKER_VERIFIED} UTC`);
  return [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/threat-index`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE}/quantum-safe`, lastModified: verified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/threat-index/weekly`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...weeks.map((w, i) => ({ url: `${SITE}/threat-index/weekly/${w.slug}`, lastModified: i === 0 ? now : new Date(w.end + "T23:59:59Z"), changeFrequency: (i === 0 ? "daily" : "yearly") as "daily" | "yearly", priority: 0.6 })),
    { url: `${SITE}/tracker`, lastModified: verified, changeFrequency: "weekly", priority: 0.8 },
    ...CHAIN_PROFILES.map(p => ({ url: `${SITE}/quantum-safe/${p.slug}`, lastModified: verified, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE}/guides`, lastModified: new Date("2026-12-06T00:00:00Z"), changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE}/guides/bn254-warning`, lastModified: new Date("2026-12-06T00:00:00Z"), changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE}/guides/quantum-safe-bitcoin-today`, lastModified: new Date("2026-12-06T00:00:00Z"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/guides/satoshi-coins-quantum`, lastModified: new Date("2026-12-05T00:00:00Z"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/guides/quantum-safe-vault`, lastModified: verified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/acquire`, lastModified: verified, changeFrequency: "monthly", priority: 0.3 },
  ];
}
