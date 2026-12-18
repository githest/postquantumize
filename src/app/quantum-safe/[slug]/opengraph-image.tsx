// Link card for each "Is X quantum safe?" page.
import { chainImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { profileBySlug, rowFor, verdict, CHAIN_PROFILES } from "@/lib/chain-pages";
import { stagesFor, stageOf, STAGE_RANK, METRICS } from "@/lib/stages";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = "Is this chain quantum safe? The short answer and its post-quantum stages, from postquantumize.com";
export function generateStaticParams() { return CHAIN_PROFILES.map(p => ({ slug: p.slug })); }

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = profileBySlug((await params).slug)!;
  const v = verdict(p);
  const st = stagesFor(p.slug);
  const bars = st ? METRICS.map(m => {
    const k = st.cells[m.key].stage; const s = stageOf(k);
    return { label: m.label, stage: s.label, color: s.color, rank: Math.max(0, STAGE_RANK[k]) };
  }) : null;
  return chainImage({ name: p.name, short: v.short, color: v.color, status: rowFor(p).status, bars, scan: p.scan }, await siteLive());
}
