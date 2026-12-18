// Shared post-quantum news pipeline. Used by the homepage (server-rendered)
// and by /api/news, so both always show the same filtered items.

export interface NewsItem {
  tag: string;
  tc: string;
  title: string;
  src: string;
  url: string;
}

export interface NewsResult {
  articles: NewsItem[];
  updated: string;
}

const gn = (q: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-US&gl=US&ceid=US:en`;

const FEEDS = [
  // Targeted searches: most items here are on-topic already.
  { url: gn('"post-quantum" crypto OR bitcoin OR ethereum OR blockchain'), source: "Google News" },
  { url: gn('quantum bitcoin OR ethereum OR "crypto wallet"'), source: "Google News" },
  { url: gn('"quantum-resistant" OR "quantum-safe" OR "BIP-360" OR "Q-Day"'), source: "Google News" },
  // Post-quantum and research sources.
  { url: "https://thequantuminsider.com/feed/", source: "The Quantum Insider" },
  { url: "https://ethresear.ch/latest.rss", source: "ethresear.ch" },
  // General crypto outlets: only their quantum stories survive the filter.
  { url: "https://www.coindesk.com/arc/outboundfeeds/rss/", source: "CoinDesk" },
  { url: "https://decrypt.co/feed", source: "Decrypt" },
];

// Terms that make an item on-topic by themselves. Whole words only, so
// "short" never matches "Shor" and "administrator" never matches "NIST".
const STRONG_PQ = [
  /\bpost[- ]?quantum\b/,
  /\bquantum[- ](?:resistant|resistance|safe|secure|proof|resilien\w*|hardened|threat|attack\w*)\b/,
  /\bpqc\b/,
  /\b(?:ml-dsa|slh-dsa|ml-kem|sphincs\+?|dilithium|kyber|xmss|winternitz)\b/,
  /\bfalcon\b[^.]{0,60}\bsignature/,
  /\bbip[- ]?36[01]\b/,
  /\bp2mr\b/,
  /\bq-day\b/,
  /\bcrqcs?\b/,
  /\bshor'?s algorithm\b/,
  /\bhash-based signatures?\b/,
  /\bfips[- ]?20[345]\b/,
];

// "quantum" alone is too broad, so it also needs a crypto or cryptography word.
const QUANTUM = /\bquantum\b|\bqubits?\b/;
const CRYPTO_CONTEXT =
  /\b(?:bitcoin|btc|ethereum|eth|solana|crypto\w*|blockchains?|wallets?|encryption|signatures?|ecdsa|elliptic|private keys?|public keys?|rsa|satoshi|stablecoins?|defi)\b/;

export function isRelevant(title: string, desc: string): boolean {
  const text = `${title} ${desc}`.toLowerCase();
  if (STRONG_PQ.some(r => r.test(text))) return true;
  return QUANTUM.test(text) && CRYPTO_CONTEXT.test(text);
}

function getTag(title: string, desc: string): { tag: string; tc: string } {
  const text = `${title} ${desc}`.toLowerCase();
  if (/\b(?:breaks?|broken|threats?|attacks?|vulnerab\w*|urgent|warns?|warning)\b/.test(text)) {
    return { tag: "breaking", tc: "res-tag-b" };
  }
  if (/\b(?:research\w*|paper|study|algorithms?|qubits?|eprint|arxiv)\b/.test(text)) {
    return { tag: "research", tc: "res-tag-r" };
  }
  return { tag: "article", tc: "res-tag-a" };
}

function decode(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;|&apos;/g, "'").replace(/&#8217;/g, "'").replace(/&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"').replace(/&#8211;|&#8212;/g, "-")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&");
}

const stripTags = (s: string) => decode(s).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

function pick(item: string, tag: string): string {
  const m = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return m ? m[1] : "";
}

export interface RawItem { title: string; url: string; desc: string; source: string; date: Date }

export function extractItems(xml: string, sourceName: string): RawItem[] {
  const items: RawItem[] = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;
  while ((match = itemRegex.exec(xml)) !== null) {
    const item = match[1];
    let title = stripTags(pick(item, "title"));
    let source = stripTags(pick(item, "source")) || sourceName;
    if (source === title) source = sourceName;
    // Google News appends " - Publisher" to titles; drop it since we show the source.
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3)).trim();
    const link = decode(pick(item, "link")).trim() || decode(pick(item, "guid")).trim();
    const desc = stripTags(pick(item, "description"));
    const pubDate = pick(item, "pubDate");
    const date = new Date(pubDate);
    if (!title || !/^https?:\/\//.test(link) || isNaN(date.getTime())) continue;
    if (!isRelevant(title, desc)) continue;
    items.push({ title, url: link, desc: desc.slice(0, 200), source, date });
  }
  return items;
}

const STOP = new Set(["the","a","an","to","of","for","and","or","in","on","as","is","are","its","it","with","by","at","from","new","us","say","says","urges","urge"]);

export function titleWords(title: string): Set<string> {
  return new Set(
    title.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/)
      .map(w => w.replace(/s$/, ""))
      .filter(w => w.length > 2 && !STOP.has(w))
  );
}

export function overlap(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let shared = 0;
  for (const w of a) if (b.has(w)) shared++;
  if (shared < 3) return 0; // short titles need at least 3 shared words to count as the same story
  return shared / Math.min(a.size, b.size);
}

// Every relevant, de-duplicated item from all feeds, newest first.
// Also used by the PQ Map (mentions per project) and the Threat Index (news volume).
export async function getNewsPool(): Promise<RawItem[]> {
  const results = await Promise.allSettled(
    FEEDS.map(f =>
      fetch(f.url, {
        next: { revalidate: 3600 },
        headers: { "User-Agent": "postquantumize.com news reader" },
        signal: AbortSignal.timeout(8000),
      })
        .then(r => (r.ok ? r.text() : ""))
        .then(xml => extractItems(xml, f.source))
    )
  );

  const all: RawItem[] = [];
  for (const r of results) if (r.status === "fulfilled") all.push(...r.value);

  // Many outlets cover the same story with reworded headlines. Treat two titles as
  // the same story when they share most of their meaningful words.
  const kept: Set<string>[] = [];
  return all
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .filter(item => {
      const words = titleWords(item.title);
      if (kept.some(k => overlap(k, words) >= 0.5)) return false;
      kept.push(words);
      return true;
    });
}

export function toNewsItem(item: RawItem): NewsItem {
  return {
    ...getTag(item.title, item.desc),
    title: item.title,
    src: `${item.source} · ${item.date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}`,
    url: item.url,
  };
}

export async function getNews(limit = 6): Promise<NewsResult> {
  const pool = await getNewsPool();
  return { articles: pool.slice(0, limit).map(toNewsItem), updated: new Date().toISOString() };
}

// Count how many recent stories mention a project (whole-phrase match on title + summary).
export function countMentions(pool: RawItem[], keywords: string[], days = 14, now = Date.now()): { count: number; latest?: NewsItem } {
  const cutoff = now - days * 86400000;
  const res = keywords.map(k => new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i"));
  let count = 0; let latest: RawItem | undefined;
  for (const item of pool) {
    if (item.date.getTime() < cutoff) continue;
    const text = `${item.title} ${item.desc}`;
    if (res.some(r => r.test(text))) { count++; if (!latest) latest = item; }
  }
  return { count, latest: latest ? toNewsItem(latest) : undefined };
}

// ── News page ──────────────────────────────────────────────────────────────
// Each story gets one topic (for the filters) and up to two links into our own
// pages, so a headline leads to "what this means for you".

export type NewsTopic = "bitcoin" | "ethereum" | "chains" | "industry" | "hardware" | "standards";

export const NEWS_TOPICS: { key: NewsTopic; label: string }[] = [
  { key: "bitcoin", label: "Bitcoin" },
  { key: "ethereum", label: "Ethereum" },
  { key: "chains", label: "Other chains" },
  { key: "industry", label: "Wallets & industry" },
  { key: "hardware", label: "Quantum computers" },
  { key: "standards", label: "Standards & policy" },
];

// Chains we have a page for, by the words a headline would use.
const CHAIN_WORDS: [RegExp, string, string][] = [
  [/\b(?:bitcoin|btc|bip[- ]?36[01]|p2mr|taproot|satoshi)\b/, "bitcoin", "Bitcoin"],
  [/\b(?:ethereum|eth|vitalik|ethresear\.ch|hegot[aá]|glamsterdam)\b/, "ethereum", "Ethereum"],
  [/\bsolana\b/, "solana", "Solana"],
  [/\bzcash\b|\bzec\b/, "zcash", "Zcash"],
  [/\balgorand\b/, "algorand", "Algorand"],
  [/\bnear protocol\b|\bnear\b(?= (?:blockchain|network|foundation))/, "near", "NEAR"],
  [/\bsui\b/, "sui", "Sui"],
  [/\baptos\b/, "aptos", "Aptos"],
  [/\bstellar\b/, "stellar", "Stellar"],
  [/\b(?:xrp|ripple|xrpl)\b/, "xrp-ledger", "XRP Ledger"],
  [/\bcardano\b/, "cardano", "Cardano"],
  [/\btron\b/, "tron", "TRON"],
  [/\b(?:avalanche|avax|ava labs)\b/, "avalanche", "Avalanche"],
  [/\bpolkadot\b/, "polkadot", "Polkadot"],
  [/\bcosmos\b/, "cosmos", "Cosmos"],
  [/\b(?:ton|telegram open network)\b(?= (?:blockchain|network|foundation|wallet))/, "ton", "TON"],
  [/\bstarknet\b/, "starknet", "Starknet"],
  [/\bpolygon\b/, "polygon", "Polygon"],
  [/\bbnb chain\b|\bbinance smart chain\b|\bbnb\b/, "bnb-chain", "BNB Chain"],
  [/\bhyperliquid\b/, "hyperliquid", "Hyperliquid"],
  [/\bqrl\b|quantum resistant ledger/, "qrl", "QRL"],
  [/(?:^|[^a-z])base(?:'s)?\b(?= (?:chain|network|l2|forms|launches|working group|post-quantum|quantum))/, "base", "Base"],
  [/\barbitrum\b/, "arbitrum", "Arbitrum"],
];

// Guides, by the story they explain.
const GUIDE_WORDS: [RegExp, string, string][] = [
  [/\bbn254\b|tornado cash/, "/guides/bn254-warning", "BN254 guide"],
  [/\bsatoshi\b|\b1\.1 ?m(?:illion)? (?:btc|bitcoin)/, "/guides/satoshi-coins-quantum", "Satoshi guide"],
  [/\bpqsb\b|espresso/, "/guides/quantum-safe-bitcoin-today", "Bitcoin today guide"],
  [/\bzcash\b|\bnu8\b/, "/guides/zcash-quantum-safe-addresses", "Zcash guide"],
  [/\bsrc co\b|quantum-safe vault|post-quantum multisig/, "/guides/quantum-safe-vault", "Vault guide"],
];

const HARDWARE = /\b(?:qubits?|quantum (?:computer|computing|chip|processor|hardware|advantage|supremacy)|ibm|google quantum|willow|quantinuum|ionq|rigetti|psiquantum|atom computing|error correction|logical qubits?|crqcs?|q-day|shor'?s algorithm)\b/;
const INDUSTRY = /\b(?:binance|coinbase|kraken|okx|bybit|exchange|wallets?|ledger|trezor|metamask|phantom|custod\w*|fireblocks|bank\w*|company|firm|startup|launch\w*|partner\w*|security)\b/;
const STANDARDS = /\b(?:nist|fips[- ]?20[345]|cnsa|nsa|cisa|ncsc|white house|executive order|congress|senate|regulat\w*|sec\b|policy|ietf|rfc|standard\w*|mandate\w*|deadline|europol|g7|eu\b|european)\b/;

export interface FeedItem {
  title: string;
  url: string;
  source: string;
  date: string;          // ISO
  summary: string;
  topic: NewsTopic;
  links: { href: string; label: string }[];
}

export function classify(item: RawItem): FeedItem {
  const text = `${item.title} ${item.desc}`.toLowerCase();
  const titleText = item.title.toLowerCase();
  const chains = CHAIN_WORDS.filter(([r]) => r.test(text));
  let topic: NewsTopic;
  // The headline decides first; the summary only breaks ties.
  if (CHAIN_WORDS[0][0].test(titleText)) topic = "bitcoin";
  else if (CHAIN_WORDS[1][0].test(titleText)) topic = "ethereum";
  else if (CHAIN_WORDS.slice(2).some(([r]) => r.test(titleText))) topic = "chains";
  else if (STANDARDS.test(titleText)) topic = "standards";
  else if (HARDWARE.test(titleText)) topic = "hardware";
  else if (INDUSTRY.test(titleText)) topic = "industry";
  else if (chains[0]?.[1] === "bitcoin") topic = "bitcoin";
  else if (chains[0]?.[1] === "ethereum") topic = "ethereum";
  else if (chains.length) topic = "chains";
  else if (STANDARDS.test(text)) topic = "standards";
  else if (HARDWARE.test(text)) topic = "hardware";
  else topic = "industry";

  const links: { href: string; label: string }[] = [];
  const guide = GUIDE_WORDS.find(([r]) => r.test(text));
  if (guide) links.push({ href: guide[1], label: guide[2] });
  for (const [, slug, name] of chains) {
    if (links.length >= 2) break;
    links.push({ href: `/quantum-safe/${slug}`, label: `Is ${name} quantum safe?` });
  }
  if (!links.length && topic === "hardware") links.push({ href: "/threat-index", label: "Quantum Threat Index" });
  if (!links.length) links.push({ href: "/tracker", label: "Who is building PQ" });

  const summary = item.desc && !item.desc.toLowerCase().startsWith(item.title.toLowerCase().slice(0, 30)) ? item.desc.slice(0, 180) : "";
  return { title: item.title, url: item.url, source: item.source, date: item.date.toISOString(), summary, topic, links };
}

export async function getNewsFeed(limit = 60): Promise<FeedItem[]> {
  const pool = await getNewsPool();
  return pool.slice(0, limit).map(classify);
}
