import { threatImage, SHARE_SIZE } from "@/lib/share-images";
import { computeQTI } from "@/lib/qti";
import { getNewsPool } from "@/lib/news";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Quantum Threat Index for crypto, by postquantumize.com";
export const revalidate = 3600;

export default async function Image() {
  const pool = await getNewsPool().catch(() => []);
  return threatImage(computeQTI(pool));
}
