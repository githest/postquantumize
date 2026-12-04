import { trackerImage } from "@/lib/share-images";

export const revalidate = 3600;

export async function GET() {
  const img = trackerImage();
  img.headers.set("Content-Disposition", 'inline; filename="postquantumize-pq-map.png"');
  return img;
}
