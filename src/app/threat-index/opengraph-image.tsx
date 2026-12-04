import { threatImage, SHARE_SIZE } from "@/lib/share-images";
import { getLiveQTI } from "@/lib/qti-live";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "Quantum Threat Index for crypto, by postquantumize.com";
export const revalidate = 3600;

export default async function Image() {
  return threatImage((await getLiveQTI()).qti);
}
