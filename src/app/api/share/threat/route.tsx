import { threatImage } from "@/lib/share-images";
import { computeQTI } from "@/lib/qti";
import { getNewsPool } from "@/lib/news";

export const revalidate = 3600;

export async function GET() {
  const pool = await getNewsPool().catch(() => []);
  const img = threatImage(computeQTI(pool));
  img.headers.set("Content-Disposition", 'inline; filename="postquantumize-threat-index.png"');
  return img;
}
