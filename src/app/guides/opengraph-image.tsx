import { guidesIndexImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { GUIDES } from "@/lib/guides";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = "Post-quantum crypto guides in plain language, from postquantumize.com";

export default async function Image() {
  return guidesIndexImage(GUIDES.map(g => g.title), GUIDES.length, await siteLive());
}
