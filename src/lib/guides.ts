// Guide list, shared by /guides and the homepage "Read next" row. Newest first.
export const GUIDES: { href: string; title: string; blurb: string; date: string }[] = [
  { href: "/guides/bn254-warning", title: "The BN254 warning: is your crypto affected?", blurb: "The Ethereum Foundation says BN254 is no longer safe. Normal wallets are fine; Tornado Cash users should withdraw calmly. Who's affected and the scams to avoid.", date: "Dec 6, 2026" },
  { href: "/guides/quantum-safe-bitcoin-today", title: "Can you make Bitcoin quantum safe today?", blurb: "Espresso's PQSB put quantum-resistant spends on mainnet with no fork. How it works, what it costs, and why it isn't for your savings yet.", date: "Dec 6, 2026" },
  { href: "/guides/satoshi-coins-quantum", title: "Satoshi's coins and the quantum threat", blurb: "Why 1.1M BTC from 2009 is first in line, this week's \"Satoshi wallet\" scare, and the freeze debate.", date: "Dec 5, 2026" },
  { href: "/guides/quantum-safe-vault", title: "Your first quantum-safe vault on Ethereum (testnet)", blurb: "Hands-on: set up a post-quantum multisig vault on Sepolia and send your first transfer.", date: "Dec 2026" },
];
