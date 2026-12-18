import { newsImage, SHARE_SIZE } from "@/lib/share-images";
import { siteLive } from "@/lib/share-live";
import { getNewsFeed } from "@/lib/news";

export const size = SHARE_SIZE;
export const contentType = "image/png";
export const revalidate = 3600;
export const alt = "Post-quantum crypto news, updated hourly, from postquantumize.com";

export default async function Image() {
  const items = await getNewsFeed(60).catch(() => []);
  const week = items.filter(i => Date.now() - new Date(i.date).getTime() < 7 * 86400000).length;
  return newsImage(items, week || items.length, await siteLive());
}
