// Chains the scanner supports beyond EVM, Bitcoin and Solana.
// Plain data, safe to import in the browser. Server lookups live in scan.ts.
//
// Two kinds:
//  "spend":   the public key stays hidden behind a hash until the account signs or spends.
//  "address": the address IS the public key, so it is visible from the day the account exists.

import { EVM_NETWORKS } from "./scan-networks";

export type ExtraKey = "XRP" | "DOGE" | "LTC" | "TRX" | "ADA" | "XLM" | "ALGO" | "DOT" | "NEAR";

export interface ExtraChain {
  key: ExtraKey;
  name: string;           // display name
  ticker: string;
  sig: string;            // signature scheme in plain words
  kind: "spend" | "address";
  utxo?: boolean;         // Bitcoin-style coins (scored like Bitcoin)
  re: RegExp;             // address check
  placeholder: string;
  source: string;         // data source shown in the scan steps
  slug?: string;          // our chain page
  sample?: { label: string; addr: string };
  exposed: string;        // explanation when the key is visible
  hidden?: string;        // explanation when the key is still hidden ("spend" chains)
  steps: { level: string; title: string; body: string; link?: { href: string; label: string } }[];
}

const SHOR = "A large enough quantum computer running Shor's algorithm could work out the private key from it. That machine does not exist yet, so this is about preparing, not panicking.";

export const EXTRA_CHAINS: ExtraChain[] = [
  {
    key: "XRP", name: "XRP Ledger", ticker: "XRP", sig: "ECDSA secp256k1 or Ed25519", kind: "spend",
    re: /^r[rpshnaf39wBUDNEGHJKLM4PQRST7VWXYZ2bcdeCg65jkm8oFqi1tuvAxyz]{24,34}$/,
    placeholder: "r... XRP account", source: "XRP Ledger public servers", slug: "xrp-ledger",
    sample: { label: "XRP genesis account", addr: "rHb9CJAWyB4rj91VRWn96DkukG4bwdtyTh" },
    exposed: `This XRP account has signed transactions, and every signed transaction puts the signing public key on the ledger. ${SHOR}`,
    hidden: "This account has never signed a transaction, so its public key is not on the ledger yet. Receiving XRP does not reveal it; sending does.",
    steps: [
      { level: "Simple", title: "Keep long-term XRP in an account that has never sent", body: "A new XRP account keeps its key hidden until it signs its first transaction. Note that a new account needs the ledger's minimum XRP reserve to exist." },
      { level: "Know this", title: "XRP lets you swap the signing key", body: "You can assign a regular key and disable the master key, so a different key signs from then on. Today's options are still classical keys, so this is key rotation, not quantum protection yet." },
      { level: "Watch", title: "Follow the XRP Ledger's post-quantum plans", body: "Ripple is testing ML-DSA post-quantum signatures on a developer network and targets full post-quantum readiness by 2028. Nothing is live on mainnet yet.", link: { href: "/quantum-safe/xrp-ledger", label: "Is the XRP Ledger quantum safe?" } },
    ],
  },
  {
    key: "DOGE", name: "Dogecoin", ticker: "DOGE", sig: "ECDSA secp256k1", kind: "spend", utxo: true,
    re: /^[DA9][1-9A-HJ-NP-Za-km-z]{25,34}$/,
    placeholder: "D... Dogecoin address", source: "BlockCypher / Blockchair",
    exposed: `This Dogecoin address has spent coins. Like Bitcoin, spending puts the public key on-chain for good. ${SHOR}`,
    hidden: "This Dogecoin address has never spent, so its public key is still hidden behind a hash. Receiving does not reveal it; spending does.",
    steps: [
      { level: "Simple", title: "Move savings to a fresh address that has never spent", body: "A new Dogecoin address keeps its key hidden until you spend from it. Treat it as receive-only cold storage." },
      { level: "Watch", title: "No post-quantum plan announced yet", body: "Dogecoin has not published a post-quantum upgrade. Bitcoin's work (BIP-360 and BIP 363) is the closest guide to where it may go." },
    ],
  },
  {
    key: "LTC", name: "Litecoin", ticker: "LTC", sig: "ECDSA secp256k1", kind: "spend", utxo: true,
    re: /^[LM3][1-9A-HJ-NP-Za-km-z]{25,34}$|^ltc1[02-9ac-hj-np-z]{8,87}$/,
    placeholder: "L..., M... or ltc1...", source: "BlockCypher / Blockchair",
    exposed: `This Litecoin address has spent coins. Like Bitcoin, spending puts the public key on-chain for good. ${SHOR}`,
    hidden: "This Litecoin address has never spent, so its public key is still hidden behind a hash. Receiving does not reveal it; spending does.",
    steps: [
      { level: "Simple", title: "Move savings to a fresh address that has never spent", body: "A new Litecoin address keeps its key hidden until you spend from it. Treat it as receive-only cold storage." },
      { level: "Watch", title: "No post-quantum plan announced yet", body: "Litecoin usually follows Bitcoin's lead. Bitcoin's draft proposals (BIP-360 and BIP 363) are the ones to watch." },
    ],
  },
  {
    key: "TRX", name: "TRON", ticker: "TRX", sig: "ECDSA secp256k1", kind: "spend",
    re: /^T[1-9A-HJ-NP-Za-km-z]{33}$/,
    placeholder: "T... TRON address", source: "TronGrid", slug: "tron",
    exposed: `This TRON account has sent transactions, which puts its public key on-chain. That includes USDT transfers, which are signed by your account. ${SHOR}`,
    hidden: "This TRON account has never sent a transaction, so its public key is still hidden. Receiving TRX or USDT does not reveal it; sending does.",
    steps: [
      { level: "Simple", title: "Keep savings in an account that has never sent", body: "A new TRON account keeps its key hidden until its first outgoing transaction, including token transfers. Note that new TRON accounts must be activated by receiving a transfer first." },
      { level: "Watch", title: "Follow TRON's quantum security plan", body: "TRON runs Falcon-512 post-quantum accounts on its Nile testnet and targets Q1 2027 for mainnet, which still needs a vote by block producers.", link: { href: "/quantum-safe/tron", label: "Is TRON quantum safe?" } },
    ],
  },
  {
    key: "ADA", name: "Cardano", ticker: "ADA", sig: "Ed25519", kind: "spend", utxo: true,
    re: /^addr1[02-9ac-hj-np-z]{50,110}$/,
    placeholder: "addr1... Cardano address", source: "Koios", slug: "cardano",
    exposed: `This Cardano address has spent funds, which puts its payment key on-chain. ${SHOR}`,
    hidden: "This Cardano address has not spent funds, so its payment key is still hidden behind a hash. Note: if you delegate to a stake pool, your separate staking key is usually public, but it cannot move your ADA.",
    steps: [
      { level: "Simple", title: "Keep savings at addresses that have never spent", body: "Most Cardano wallets already create fresh addresses for you. Keep long-term ADA at one that has never been spent from." },
      { level: "Watch", title: "Follow Cardano's post-quantum work", body: "Cardano's draft roadmap targets basic post-quantum protection by December 2027. Nothing is live yet.", link: { href: "/quantum-safe/cardano", label: "Is Cardano quantum safe?" } },
    ],
  },
  {
    key: "XLM", name: "Stellar", ticker: "XLM", sig: "Ed25519", kind: "address",
    re: /^G[A-Z2-7]{55}$/,
    placeholder: "G... Stellar account", source: "Stellar Horizon", slug: "stellar",
    exposed: `On Stellar, a classic account's G... address is its Ed25519 public key, so it has been public since the account was created. ${SHOR}`,
    steps: [
      { level: "Know this", title: "A new Stellar account does not hide your key", body: "Every classic Stellar address is a public key, so moving to a new account does not reduce exposure the way it does on Bitcoin." },
      { level: "Watch", title: "Post-quantum support is coming to classic accounts", body: "Stellar smart contract accounts can already verify ML-DSA, and classic accounts are targeted for Q1 2027.", link: { href: "/quantum-safe/stellar", label: "Is Stellar quantum safe?" } },
    ],
  },
  {
    key: "ALGO", name: "Algorand", ticker: "ALGO", sig: "Ed25519", kind: "address",
    re: /^[A-Z2-7]{58}$/,
    placeholder: "58-character Algorand address", source: "AlgoNode", slug: "algorand",
    exposed: `A standard Algorand address is its Ed25519 public key plus a checksum, so the key has been public since the account was created. ${SHOR}`,
    steps: [
      { level: "Available now", title: "Algorand already offers post-quantum accounts", body: "Algorand supports accounts secured by Falcon, a NIST-selected post-quantum signature scheme. Check your wallet's support before moving anything, and start with a small amount.", link: { href: "/quantum-safe/algorand", label: "Is Algorand quantum safe?" } },
    ],
  },
  {
    key: "DOT", name: "Polkadot", ticker: "DOT", sig: "Sr25519", kind: "address",
    re: /^1[1-9A-HJ-NP-Za-km-z]{46,47}$/,
    placeholder: "1... Polkadot address", source: "Address format", slug: "polkadot",
    exposed: `For standard Polkadot accounts (Sr25519 or Ed25519), the address is the public key in a different encoding, so it has been public since the account was created. ${SHOR}`,
    steps: [
      { level: "Know this", title: "A new Polkadot account does not hide your key", body: "Standard Polkadot addresses encode the public key, so a fresh account is exposed from day one too." },
      { level: "Watch", title: "Follow Polkadot's post-quantum plans", body: "Polkadot researchers have proposed post-quantum accounts, but nothing is on testnet yet.", link: { href: "/quantum-safe/polkadot", label: "Is Polkadot quantum safe?" } },
    ],
  },
  {
    key: "NEAR", name: "NEAR", ticker: "NEAR", sig: "Ed25519", kind: "address",
    re: /^[0-9a-f]{64}$|^(?=.{2,64}$)([a-z0-9]+[-_])*[a-z0-9]+(\.([a-z0-9]+[-_])*[a-z0-9]+)*\.near$/,
    placeholder: "name.near or 64-character account", source: "NEAR RPC", slug: "near",
    exposed: `NEAR lists every account's access keys publicly, and 64-character accounts are the public key itself. This account's classical keys are visible on-chain. ${SHOR}`,
    steps: [
      { level: "Available now", title: "Rotate to a post-quantum key on NEAR", body: "NEAR has supported opt-in ML-DSA post-quantum keys since July 2026. You can add one and remove the old keys in a single transaction, without moving your assets. Check that your wallet supports it first.", link: { href: "/quantum-safe/near", label: "Is NEAR quantum safe?" } },
    ],
  },
];

export const extraChain = (k: string) => EXTRA_CHAINS.find(c => c.key === k);
export const EVM_COUNT = EVM_NETWORKS.length;
/** Total networks a scan can cover: every EVM network, Bitcoin, Solana and the extra chains. */
export const SCAN_CHAIN_COUNT = EVM_COUNT + 2 + EXTRA_CHAINS.length;

// Guess the chain from an address, most specific patterns first. Null if unsure.
export function detectChain(a: string): string | null {
  const s = a.trim();
  if (/^0x[0-9a-fA-F]{40}$/.test(s) || /\.eth$/i.test(s)) return "ETH";
  if (/^(1|3)[1-9A-HJ-NP-Za-km-z]{25,34}$|^bc1[02-9ac-hj-np-z]{11,87}$/.test(s)) return "BTC";
  if (/\.sol$/i.test(s)) return "SOL";
  for (const c of EXTRA_CHAINS) if (c.re.test(s)) return c.key;
  if (/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)) return "SOL";
  return null;
}
