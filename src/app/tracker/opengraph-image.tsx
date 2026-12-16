// Lab Report style (v2): new file content gives the preview a new URL, so X and others fetch it fresh.
import { trackerImage, SHARE_SIZE } from "@/lib/share-images";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const alt = "PQ Map: who is building post-quantum crypto, by postquantumize.com";
export const revalidate = 3600;

export default function Image() {
  return trackerImage();
}
