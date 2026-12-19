// Guide list, shared by /guides, the sitemap and the homepage "Read next" row. Newest first.
// `published` never changes. Bump `updated` whenever a guide's content changes.
const fmt = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

// `tag` and `pills` feed the guide's link card: a topic label and two short hooks.
const LIST: { href: string; title: string; blurb: string; published: string; updated: string; tag: string; pills: [string, string] }[] = [
  { href: "/guides/zcash-quantum-safe-addresses", title: "Zcash now has quantum-safe addresses: what ZEC holders should do", blurb: "NU8 is live with post-quantum addresses. You have to move ZEC to them to be protected, but not yet. What they cover and what Sapling holders should do.", published: "2026-12-17", updated: "2026-12-17", tag: "Zcash", pills: ["Live on mainnet Dec 17", "Move to be protected, no deadline"] },
  { href: "/guides/bn254-warning", title: "The BN254 warning: is your crypto affected?", blurb: "The Ethereum Foundation says BN254 is no longer safe. Normal wallets are fine; Tornado Cash users should now withdraw within days. Who's affected and the scams to avoid.", published: "2026-12-06", updated: "2026-12-19", tag: "Ethereum", pills: ["Normal wallets are fine", "Tornado Cash: withdraw within days"] },
  { href: "/guides/quantum-safe-bitcoin-today", title: "Can you make Bitcoin quantum safe today?", blurb: "Espresso's PQSB put quantum-resistant spends on mainnet with no fork. How it works, what it costs, and why it isn't for your savings yet.", published: "2026-12-06", updated: "2026-12-19", tag: "Bitcoin", pills: ["No fork needed", "Not for your savings yet"] },
  { href: "/guides/satoshi-coins-quantum", title: "Satoshi's coins and the quantum threat", blurb: "Why 1.1M BTC from 2009 is first in line, the December \"Satoshi wallet\" scare, and the freeze debate.", published: "2026-12-05", updated: "2026-12-17", tag: "Bitcoin", pills: ["1.1M BTC from 2009", "First in line"] },
  { href: "/guides/quantum-safe-vault", title: "Your first quantum-safe vault on Ethereum (testnet)", blurb: "Hands-on: set up a post-quantum multisig vault on Sepolia and send your first transfer.", published: "2026-12-02", updated: "2026-12-16", tag: "Ethereum testnet", pills: ["Hands-on, 6 steps", "Sepolia, no real funds"] },
];

export const GUIDES = LIST.map(g => ({ ...g, date: g.published === g.updated ? fmt(g.published) : `${fmt(g.published)} · updated ${fmt(g.updated)}` }));
export const guideDates = (href: string) => { const g = LIST.find(x => x.href === href)!; return { published: g.published, updated: g.updated }; };
