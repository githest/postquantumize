import type { MetadataRoute } from "next";
import { CHAIN_PROFILES } from "@/lib/chain-pages";
import { TRACKER_VERIFIED } from "@/lib/tracker";

const SITE = "https://postquantumize.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const verified = new Date(`${TRACKER_VERIFIED} UTC`);
  return [
    { url: `${SITE}/`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE}/threat-index`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE}/quantum-safe`, lastModified: verified, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE}/tracker`, lastModified: verified, changeFrequency: "weekly", priority: 0.8 },
    ...CHAIN_PROFILES.map(p => ({ url: `${SITE}/quantum-safe/${p.slug}`, lastModified: verified, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: `${SITE}/guides`, lastModified: new Date("2026-12-05T00:00:00Z"), changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE}/guides/satoshi-coins-quantum`, lastModified: new Date("2026-12-05T00:00:00Z"), changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE}/guides/quantum-safe-vault`, lastModified: verified, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE}/acquire`, lastModified: verified, changeFrequency: "monthly", priority: 0.3 },
  ];
}
