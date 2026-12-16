// Lab Report style (v2): new file content gives the preview a new URL, so X and others fetch it fresh.
import { acquireImage, SHARE_SIZE } from "@/lib/share-images";
import { getScanStats, formatCount } from "@/lib/stats";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "postquantumize.com is for sale";
export const revalidate = 3600;

export default async function Image() {
  const stats = await getScanStats().catch(() => null);
  return acquireImage(stats ? formatCount(stats.total) : null);
}
