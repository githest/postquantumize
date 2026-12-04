import { homeImage, SHARE_SIZE } from "@/lib/share-images";
import { getLiveQTI } from "@/lib/qti-live";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Is your wallet exposed to quantum computers? Free check at postquantumize.com, plus today's Quantum Threat Index";
export const revalidate = 3600;

export default async function Image() {
  const score = await getLiveQTI().then(l => l.qti.score).catch(() => null);
  return homeImage(score);
}
