// "Is X quantum safe?" pages, one per chain on the PQ Map. Status, scheme and sources
// come from the tracker; this file adds what each chain signs with today and what
// holders can do. Keep it factual and update with the tracker.
import { TRACKER, type TrackerRow } from "./tracker";

type Family = "btc" | "evm" | "ed25519-addr" | "hashed-ed25519" | "pq-native";

export interface ChainProfile {
  slug: string;
  name: string;                 // display name used in titles
  tracker: string;              // TrackerRow.name
  signsWith: string;            // default account signatures today
  family: Family;
  scan: "BTC" | "ETH" | "SOL" | null; // scanner support
  extra?: string;               // one chain-specific sentence
}

export const CHAIN_PROFILES: ChainProfile[] = [
  { slug: "bitcoin", name: "Bitcoin", tracker: "Bitcoin (BIP-360)", signsWith: "ECDSA and Schnorr signatures on the secp256k1 curve", family: "btc", scan: "BTC",
    extra: "Taproot (bc1p) addresses and many early 2009 to 2011 coins show the public key without any spend, which is why Satoshi-era coins come up first in quantum research." },
  { slug: "ethereum", name: "Ethereum", tracker: "Ethereum", signsWith: "ECDSA on the secp256k1 curve", family: "evm", scan: "ETH",
    extra: "Ethereum L2s such as Base, Arbitrum and Optimism use the same keys, so one outgoing transaction on any EVM chain exposes the key on all of them." },
  { slug: "solana", name: "Solana", tracker: "Solana", signsWith: "Ed25519", family: "ed25519-addr", scan: "SOL" },
  { slug: "bnb-chain", name: "BNB Chain", tracker: "BNB Chain", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH" },
  { slug: "algorand", name: "Algorand", tracker: "Algorand", signsWith: "Ed25519 by default, with Falcon post-quantum accounts available", family: "ed25519-addr", scan: null },
  { slug: "near", name: "NEAR", tracker: "NEAR", signsWith: "Ed25519 by default, with ML-DSA post-quantum keys available", family: "ed25519-addr", scan: null,
    extra: "NEAR access keys are stored in account state, so an account's current public keys are readable on-chain." },
  { slug: "sui", name: "Sui", tracker: "Sui", signsWith: "Ed25519, secp256k1 or secp256r1", family: "hashed-ed25519", scan: null },
  { slug: "aptos", name: "Aptos", tracker: "Aptos", signsWith: "Ed25519 by default", family: "hashed-ed25519", scan: null },
  { slug: "stellar", name: "Stellar", tracker: "Stellar", signsWith: "Ed25519", family: "ed25519-addr", scan: null },
  { slug: "zcash", name: "Zcash", tracker: "Zcash", signsWith: "Bitcoin-style ECDSA for transparent addresses, and elliptic-curve signatures in the shielded pools", family: "btc", scan: null },
  { slug: "bitcoin-cash", name: "Bitcoin Cash", tracker: "Quantumroot", signsWith: "ECDSA and Schnorr on the secp256k1 curve, like Bitcoin", family: "btc", scan: null },
  { slug: "qrl", name: "QRL", tracker: "QRL", signsWith: "XMSS hash-based signatures", family: "pq-native", scan: null },
  { slug: "quantus", name: "Quantus", tracker: "Quantus", signsWith: "ML-DSA-87", family: "pq-native", scan: null },
  { slug: "naoris", name: "Naoris Protocol", tracker: "Naoris Protocol", signsWith: "ML-DSA", family: "pq-native", scan: null },
  { slug: "abelian", name: "Abelian", tracker: "Abelian", signsWith: "lattice-based signatures", family: "pq-native", scan: null },
  { slug: "qorechain", name: "QoreChain", tracker: "QoreChain", signsWith: "ML-DSA-87, with a classical co-signature", family: "pq-native", scan: null },
  { slug: "cellframe", name: "Cellframe", tracker: "Cellframe", signsWith: "several post-quantum schemes, including Dilithium", family: "pq-native", scan: null },
  { slug: "neptune-cash", name: "Neptune Cash", tracker: "Neptune Cash", signsWith: "hash-based zk-STARK proofs", family: "pq-native", scan: null },
];

export const rowFor = (p: ChainProfile): TrackerRow => TRACKER.find(r => r.name === p.tracker)!;
export const profileBySlug = (slug: string) => CHAIN_PROFILES.find(p => p.slug === slug);
export const slugForTracker = (trackerName: string) => CHAIN_PROFILES.find(p => p.tracker === trackerName)?.slug ?? null;

const plain = (scheme: string) => scheme.replace(/ \([^)]*\)$/, "");

export function verdict(p: ChainProfile): { short: string; color: string; text: string } {
  const r = rowFor(p);
  switch (r.group) {
    case "native":
      return { short: "Yes, by design", color: "var(--blue)",
        text: `${p.name} was built with post-quantum signatures (${plain(r.scheme)}) from the start. As a newer network, its real-world safety also depends on how mature its implementation and validator set are.` };
    case "live":
      return { short: "Partly, opt-in", color: "var(--green)",
        text: `Post-quantum protection is live on ${p.name} mainnet (${plain(r.scheme)}), but only for users who opt in. Accounts that don't switch still rely on ${p.signsWith.split(",")[0]}.` };
    case "roadmap":
      return { short: "Not yet, plan in place", color: "var(--amber)",
        text: `${p.name} has a published post-quantum plan (${r.status}), but today's accounts still use ${p.signsWith}, which a large enough quantum computer could break.` };
    default:
      return { short: "Not yet", color: "var(--red)",
        text: `${p.name} has no post-quantum protection on mainnet yet. Accounts use ${p.signsWith}. Work so far is at the proposal, research or testnet stage (${r.status}).` };
  }
}

export function exposure(p: ChainProfile): string {
  switch (p.family) {
    case "btc": return "Most address types hide the public key behind a hash until the address spends. After that, the key is public for good.";
    case "evm": return "An address hides its public key until its first outgoing transaction. After that, the key is public for good.";
    case "ed25519-addr": return "The address is the public key itself, so every account's key is visible from the start.";
    case "hashed-ed25519": return "Addresses are derived from a hash of the public key, which becomes visible once the account signs its first transaction.";
    case "pq-native": return "Keys use post-quantum signatures, so a visible public key does not help a quantum attacker the way it would with today's elliptic-curve keys.";
  }
}

export function holderSteps(p: ChainProfile): string[] {
  const r = rowFor(p);
  switch (p.family) {
    case "btc": return [
      p.scan ? "Check whether your address has revealed its key. Our scanner checks Bitcoin for free, including Taproot and early-coin cases." : "Avoid reusing addresses: each address that spends reveals its key.",
      "For long-term savings, use a fresh SegWit (bc1q) address that has never spent, and spend from a different wallet.",
      p.slug === "bitcoin" ? "Follow BIP-360 and future post-quantum output types. Moving to one when it activates is the long-term fix." : "Watch for post-quantum upgrades on this chain and move funds once one is live.",
    ];
    case "evm": return [
      "Check whether your wallet has sent a transaction on any EVM chain. Ours checks 26 at once.",
      "Keep long-term holdings in a fresh wallet that has never sent anything, and use a separate wallet day to day.",
      "For larger balances, a timelocked multisig limits what one stolen key can do.",
    ];
    case "ed25519-addr": return r.group === "live" ? [
      `Switch to ${p.name}'s post-quantum option (${plain(r.scheme)}) for long-term holdings. It suits advanced users for now.`,
      "Moving to a new regular account does not help, since every address shows its key.",
      "Follow the chain's announcements as post-quantum support widens.",
    ] : [
      "Moving to a new regular account does not help, since every address shows its key.",
      `Follow ${p.name}'s post-quantum plan and move to quantum-safe accounts once they are available.`,
    ];
    case "hashed-ed25519": return [
      "An account that has never signed still has a hidden key, so keep long-term holdings in one.",
      `Watch ${p.name}'s post-quantum rollout (${r.status}) and move to quantum-safe accounts once available.`,
    ];
    case "pq-native": return [
      "Use the chain's official wallets so your keys use its post-quantum scheme.",
      "Judge it like any newer network: liquidity, validator spread and audit history matter as much as the signature scheme.",
    ];
  }
}

export function faq(p: ChainProfile) {
  const v = verdict(p);
  return [
    { q: `Is ${p.name} quantum safe?`, a: `${v.short}. ${v.text}` },
    { q: `What signatures does ${p.name} use today?`, a: `${p.name} accounts use ${p.signsWith}. ${exposure(p)}` },
    { q: `What should ${p.name} holders do now?`, a: holderSteps(p).join(" ") },
  ];
}
