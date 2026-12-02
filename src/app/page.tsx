import Scanner from "./Scanner";
import { getNews } from "@/lib/news";
import { getScanStats } from "@/lib/stats";

// Rebuild the page (and its news) at most once an hour.
export const revalidate = 3600;

export default async function Page() {
  let initialNews: Awaited<ReturnType<typeof getNews>> = { articles: [], updated: "" };
  try {
    initialNews = await getNews();
  } catch {
    // Scanner falls back to its built-in resource list.
  }
  const stats = await getScanStats();
  return (
    <Scanner
      stats={stats}
      initialNews={initialNews.articles}
      initialUpdated={initialNews.updated}
      renderedAt={Date.now()}
    />
  );
}
