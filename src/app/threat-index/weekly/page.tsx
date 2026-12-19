import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { firstDay } from "@/lib/qti-history";
import { weeksBetween, fmtDay } from "@/lib/weeks";

export const revalidate = 3600;
const META_TITLE = "Quantum Threat Index weekly reports | postquantumize";
const META_DESC = "Every week's Quantum Threat Index: what moved crypto's quantum exposure score, the five signals, Bitcoin's move and the post-quantum headlines.";
export const metadata: Metadata = {
  title: META_TITLE, description: META_DESC, alternates: { canonical: "/threat-index/weekly" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/threat-index/weekly", images: [{ url: "/threat-index/opengraph-image", width: 1200, height: 675 }] },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC, images: ["/threat-index/opengraph-image"] },
};

const CSS = `
  .wl a { display:flex; justify-content:space-between; gap:12px; border:1px solid var(--border); background:var(--surface); padding:14px 18px; margin-bottom:8px; text-decoration:none; color:var(--text); }
  .wl a:hover { border-color:var(--green-dim); background:var(--surface2); }
  .wl b { font-family:var(--font-display); font-weight:800; color:var(--ink); font-size:15px; }
`;

export default async function WeeklyIndex() {
  const weeks = weeksBetween((await firstDay()) ?? "2026-12-05");
  return (
    <Shell active="index">
      <style>{CSS}</style>
      <div className="eyebrow">// Threat Index · weekly reports</div>
      <h1>Weekly reports</h1>
      <p className="lead">A short report for every week: what moved the Quantum Threat Index, all five signals, Bitcoin&apos;s move and the week&apos;s post-quantum headlines.</p>
      <div className="wl">{weeks.map((w, i) => (
        <a key={w.slug} href={`/threat-index/weekly/${w.slug}`}><b>Week {w.week}, {w.year}</b><span>{fmtDay(w.start)} to {fmtDay(w.end)}{i === 0 ? " · in progress" : ""}</span></a>
      ))}</div>
    </Shell>
  );
}
