// PQ Tracker / PQ Map data: post-quantum work across crypto.
// Keep this list factual. Every row needs a source. When you re-check a row,
// update its `status`/`note` and bump TRACKER_VERIFIED.

export type Group = "live" | "native" | "roadmap" | "research";

export interface TrackerRow {
  name: string;
  chain: string;
  group: Group;
  scheme: string;
  status: string;       // short badge text
  note: string;         // one or two plain sentences
  url: string;          // primary or best available source
  x?: string;           // X handle, for tagging when sharing
  existingChain: boolean; // true = an established chain retrofitting PQ (used by the Threat Index)
  keywords: string[];   // lower-case phrases used to match news headlines
}

export const TRACKER_VERIFIED = "Dec 4, 2026";

export const GROUPS: Record<Group, { title: string; short: string; blurb: string }> = {
  live:     { title: "Post-quantum live (opt-in)",     short: "Live opt-in",  blurb: "Established chains where users can already switch to post-quantum keys." },
  native:   { title: "Built post-quantum from day one", short: "PQ-native",    blurb: "Newer networks that launched with post-quantum signatures from block one." },
  roadmap:  { title: "Active migration roadmaps",       short: "Roadmap",      blurb: "Chains with a published plan and dates, not live on mainnet yet." },
  research: { title: "Proposals, testnets and research", short: "Research",    blurb: "Drafts, research reports and testnet tools. No mainnet protection yet." },
};

export const TRACKER: TrackerRow[] = [
  // ── Live (opt-in) ────────────────────────────────────────────────────────
  {
    name: "Algorand", chain: "Algorand", group: "live",
    scheme: "Falcon-1024 (lattice)", status: "Mainnet",
    note: "Falcon-signed State Proofs since 2022. Falcon-authorized accounts and transactions are live on mainnet.",
    url: "https://algorand.co/technology/post-quantum", x: "Algorand",
    existingChain: true, keywords: ["algorand"],
  },
  {
    name: "NEAR", chain: "NEAR", group: "live",
    scheme: "ML-DSA-65 (FIPS 204)", status: "Mainnet",
    note: "Opt-in post-quantum account keys live since upgrade 2.13 on July 20, 2026. Users rotate keys in one transaction, no asset migration. Validator consensus targeted for end of 2027.",
    url: "https://cryptobriefing.com/near-protocol-post-quantum-key-support/", x: "NEARProtocol",
    existingChain: true, keywords: ["near protocol", "nearcore", "near one"],
  },
  {
    name: "Solana", chain: "Solana", group: "live",
    scheme: "Winternitz one-time (hash-based)", status: "Opt-in vault",
    note: "The open-source Winternitz Vault lets users hold funds behind hash-based keys today. Protocol-wide post-quantum signatures have only been tested on a testnet with Project Eleven.",
    url: "https://decrypt.co/352961/solana-aptos-harden-blockchains-future-quantum-attacks", x: "solana",
    existingChain: true, keywords: ["solana", "winternitz"],
  },

  // ── Built post-quantum from day one ──────────────────────────────────────
  {
    name: "QRL", chain: "QRL (own L1)", group: "native",
    scheme: "XMSS · ML-DSA-87 in QRL 2.0", status: "Mainnet",
    note: "XMSS-signed mainnet since 2018. QRL 2.0 (EVM-compatible, ML-DSA-87) is on Testnet V2.",
    url: "https://www.theqrl.org/", x: "QRLedger",
    existingChain: false, keywords: ["qrl", "quantum resistant ledger"],
  },
  {
    name: "Abelian", chain: "Abelian (own L1)", group: "native",
    scheme: "Lattice (Dilithium/Kyber-based)", status: "Mainnet",
    note: "Proof-of-work privacy chain running lattice-based signatures since its April 2022 genesis.",
    url: "https://coinmarketcap.com/currencies/abelian/", x: "PQabelian",
    existingChain: false, keywords: ["abelian"],
  },
  {
    name: "Quantus", chain: "Quantus (own L1)", group: "native",
    scheme: "ML-DSA-87 (FIPS 204)", status: "Mainnet",
    note: "Proof-of-work chain with only post-quantum address types. Mainnet launched September 9, 2026.",
    url: "https://news.bitcoin.com/security/quantus-targets-2-7-trillion-crypto-risk-with-quantum-safe-mainnet/", x: "QuantusNetwork",
    existingChain: false, keywords: ["quantus"],
  },
  {
    name: "Naoris Protocol", chain: "Naoris (own L1)", group: "native",
    scheme: "ML-DSA, ML-KEM (FIPS 204/203)", status: "Mainnet",
    note: "Mainnet launched April 1, 2026 on NIST post-quantum standards. Validator set started invite-only.",
    url: "https://crypto.news/naoris-launches-first-nist-approved-quantum-resistant/", x: "NaorisProtocol",
    existingChain: false, keywords: ["naoris"],
  },
  {
    name: "QoreChain", chain: "QoreChain (own L1)", group: "native",
    scheme: "ML-DSA-87 + ML-KEM-1024", status: "Mainnet",
    note: "Cosmos SDK-based chain, mainnet since June 7, 2026. Post-quantum signature is mandatory, with a classical co-signature kept for tooling compatibility.",
    url: "https://thequantuminsider.com/2026/07/03/qorechain-first-post-quantum-blockchain-transaction/", x: "QoreChain",
    existingChain: false, keywords: ["qorechain"],
  },
  {
    name: "Cellframe", chain: "Cellframe (own L1)", group: "native",
    scheme: "Multiple PQ signatures (incl. Dilithium)", status: "Mainnet",
    note: "Sharded network that supports several post-quantum signature algorithms and can swap them without a hard fork.",
    url: "https://cellframe.net/", x: "cellframenet",
    existingChain: false, keywords: ["cellframe"],
  },
  {
    name: "Neptune Cash", chain: "Neptune (own L1)", group: "native",
    scheme: "zk-STARKs (hash-based)", status: "Mainnet",
    note: "Proof-of-work privacy chain built on zk-STARKs, which rely on hash functions. A separate community fork trades as Neptune Privacy (XNT).",
    url: "https://neptune.cash/", x: "NeptunePrivacy",
    existingChain: false, keywords: ["neptune cash", "neptune privacy"],
  },

  // ── Active migration roadmaps ────────────────────────────────────────────
  {
    name: "Ethereum", chain: "Ethereum", group: "roadmap",
    scheme: "Hash-based consensus, PQ account keys", status: "Target Dec 2029",
    note: "Ethereum Foundation targets base-layer quantum resistance by December 2029 across several hard forks. Weekly post-quantum devnets are running.",
    url: "https://pq.ethereum.org/", x: "ethereum",
    existingChain: true, keywords: ["ethereum", "vitalik"],
  },
  {
    name: "Sui", chain: "Sui", group: "roadmap",
    scheme: "ML-DSA-65 accounts · SLH-DSA vaults", status: "Devnet · Q1 2027",
    note: "First native post-quantum devnet transaction in October 2026. Optional quantum-safe accounts targeted for mainnet in Q1 2027, keeping existing addresses.",
    url: "https://www.sui.io/blog/making-sui-quantum-ready", x: "SuiNetwork",
    existingChain: true, keywords: ["sui", "mysten"],
  },
  {
    name: "Aptos", chain: "Aptos", group: "roadmap",
    scheme: "SLH-DSA-SHA2-128s (FIPS 205)", status: "AIP-137 accepted",
    note: "Accepted proposal for opt-in hash-based account signatures, including hybrid classical plus post-quantum MultiKey accounts.",
    url: "https://cryptobriefing.com/aptos-aip-137-post-quantum-signatures/", x: "Aptos",
    existingChain: true, keywords: ["aptos"],
  },
  {
    name: "Stellar", chain: "Stellar", group: "roadmap",
    scheme: "PQ signers (Soroban, then protocol)", status: "Roadmap 2026-27",
    note: "Quantum Preparedness Plan: post-quantum verification in Soroban contracts first, then a 2027 protocol upgrade so every account can add a quantum-safe signer.",
    url: "https://stellar.org/blog/foundation-news/introducing-the-quantum-preparedness-plan", x: "StellarOrg",
    existingChain: true, keywords: ["stellar"],
  },
  {
    name: "Zcash", chain: "Zcash", group: "roadmap",
    scheme: "PQ signature opcodes (transparent pool)", status: "Target Jan 2027",
    note: "Developers target post-quantum signature opcodes for transparent payments in January 2027, with full post-quantum status planned for 2027.",
    url: "https://thepaypers.com/payments/news/zcash-developers-target-january-2027-for-quantum-resistant-payments", x: "Zcash",
    existingChain: true, keywords: ["zcash", "zec"],
  },

  // ── Proposals, testnets and research ─────────────────────────────────────
  {
    name: "Bitcoin (BIP-360)", chain: "Bitcoin", group: "research",
    scheme: "P2MR output (removes Taproot key path)", status: "Draft BIP",
    note: "Draft BIP merged in February 2026 to cut public key exposure. Not activated, and it does not add post-quantum signatures by itself.",
    url: "https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki", x: "Bitcoin",
    existingChain: true, keywords: ["bitcoin", "bip-360", "bip 360", "p2mr"],
  },
  {
    name: "BNB Chain", chain: "BNB Smart Chain", group: "research",
    scheme: "ML-DSA-44 + pqSTARK aggregation", status: "Research report",
    note: "May 2026 report tested a post-quantum BSC: compatible with existing wallets but about 40% lower throughput. No activation date committed.",
    url: "https://www.bnbchain.org/en/blog/bsc-post-quantum-cryptography-migration-report", x: "BNBCHAIN",
    existingChain: true, keywords: ["bnb chain", "bnb smart chain", "bsc"],
  },
  {
    name: "Quantumroot", chain: "Bitcoin Cash", group: "research",
    scheme: "SHA-256 based (LM-OTS)", status: "Preview",
    note: "Developer preview of post-quantum vaults for Bitcoin Cash using only hash functions.",
    url: "https://bitcoincashresearch.org/t/quantumroot-quantum-secure-vaults-for-bitcoin-cash/1663",
    existingChain: true, keywords: ["quantumroot", "bitcoin cash"],
  },
  {
    name: "SRC Co quantum-safe vault", chain: "Ethereum (app)", group: "research",
    scheme: "SLH-DSA (FIPS 205) + wallet, hybrid", status: "Testnet",
    note: "Multisig.software vault owned by PQExecutor: every action needs a post-quantum and a wallet signature, then a timelock. Sepolia only, experimental.",
    url: "/guides/quantum-safe-vault", x: "src_co_",
    existingChain: false, keywords: ["multisig.software", "src co"],
  },
];

export const groupRows = (g: Group) => TRACKER.filter(r => r.group === g);
