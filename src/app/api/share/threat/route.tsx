import { threatImage } from "@/lib/share-images";
import { getLiveQTI } from "@/lib/qti-live";

export const revalidate = 3600;

export async function GET() {
  const img = threatImage((await getLiveQTI()).qti);
  img.headers.set("Content-Disposition", 'inline; filename="postquantumize-threat-index.png"');
  return img;
}
