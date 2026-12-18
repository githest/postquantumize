import type { Metadata } from "next";
import Shell from "@/components/Shell";
import NewsList from "./NewsList";
import { getNewsFeed, NEWS_TOPICS } from "@/lib/news";
import { JsonLd } from "@/lib/jsonld";

export const revalidate = 3600;

const META_TITLE = "Post-quantum crypto news, updated hourly";
const META_DESC = "The latest post-quantum news for crypto: Bitcoin BIP-360, Ethereum, other chains, quantum computers and NIST standards. Filtered so only real PQ stories appear.";
export const metadata: Metadata = {
  title: META_TITLE,
  description: META_DESC,
  alternates: { canonical: "/news" },
  openGraph: { title: META_TITLE, description: META_DESC, url: "/news" },
  twitter: { card: "summary_large_image", title: META_TITLE, description: META_DESC },
};

export default async function NewsPage() {
  const items = await getNewsFeed(60).catch(() => []);
  const renderedAt = Date.now();
  const updated = new Date(renderedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: "UTC", hour12: false });

  return (
    <Shell active="news">
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "CollectionPage", name: META_TITLE, description: META_DESC,
        url: "https://postquantumize.com/news",
        mainEntity: { "@type": "ItemList", itemListElement: items.slice(0, 20).map((i, n) => ({ "@type": "ListItem", position: n + 1, url: i.url, name: i.title })) },
      }} />
      <div className="eyebrow" suppressHydrationWarning>{"// PQ News · updated hourly · last refresh "}{updated} UTC</div>
      <h1>Post-quantum news, only what matters</h1>
      <p className="lead">
        Every story here is about post-quantum security for crypto, pulled from Google News, The Quantum Insider, ethresear.ch, CoinDesk and Decrypt.
        Off-topic stories and reworded duplicates are filtered out. Where a story affects a chain or has a guide, the link under it explains what it means for you.
      </p>
      {items.length ? (
        <NewsList items={items} topics={NEWS_TOPICS} renderedAt={renderedAt} />
      ) : (
        <div className="box"><div style={{ padding: "22px 18px", fontSize: 11, color: "var(--text-dim)" }}>The news feeds could not be reached just now. Please check back in a few minutes.</div></div>
      )}
      <p className="muted" style={{ marginTop: 22 }}>Headlines link to the original publishers. postquantumize.com does not write or endorse these stories.</p>
    </Shell>
  );
}
