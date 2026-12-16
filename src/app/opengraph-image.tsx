import { homeImage, SHARE_SIZE } from "@/lib/share-images";
import { getLiveQTI } from "@/lib/qti-live";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Live countdown to Google's post-quantum deadline and today's Quantum Threat Index. Is your crypto wallet quantum safe? postquantumize.com";
export const revalidate = 3600;

export default async function Image() {
  const score = await getLiveQTI().then(l => l.qti.score).catch(() => null);
  return homeImage(score);
}
