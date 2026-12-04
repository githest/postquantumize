"use client";
import { Analytics } from "@vercel/analytics/next";

// Embedded widgets load on other people's sites. Leave them out of page-view stats so
// the numbers reflect real visits to postquantumize.com.
export default function SiteAnalytics() {
  return <Analytics beforeSend={e => (e.url.includes("/embed/") ? null : e)} />;
}
