import { whaleImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { getWhaleBoard } from "@/lib/whale-board";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const dynamic = "force-dynamic";
export const alt = "Whale watch: how exposed crypto's biggest wallets are to future quantum computers, from postquantumize.com";

export default async function Image() {
  const b = await getWhaleBoard();
  const fmt = (n: number) => n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `$${Math.round(n / 1e6)}M` : `$${Math.round(n / 1e3)}K`;
  const top = [...b.rows].filter(r => r.usd).sort((x, y) => (y.usd || 0) - (x.usd || 0)).slice(0, 4)
    .map(r => ({ name: r.whale.name, status: r.status, usd: fmt(r.usd || 0) }));
  return whaleImage({ ...b.totals, top }, await siteLive());
}
