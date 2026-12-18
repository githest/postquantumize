// Link card for this guide, built from its entry in src/lib/guides.ts.
import { guideImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { GUIDES } from "@/lib/guides";

const g = GUIDES.find(x => x.href === "/guides/zcash-quantum-safe-addresses")!;
export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = g.title;

export default async function Image() {
  return guideImage(g, await siteLive());
}
