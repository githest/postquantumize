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

export const TRACKER_VERIFIED = "Dec 19, 2026";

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
    note: "Falcon-signed State Proofs since 2022. Native Falcon-1024 accounts arrived with Algorand 5.0 in Q3 2026. Post-quantum consensus (VRF) is still in research, targeted by end of 2027.",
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
    name: "Sui", chain: "Sui", group: "live",
    scheme: "ML-DSA-65 (FIPS 204)", status: "Mainnet",
    note: "Opt-in ML-DSA-65 accounts went live on mainnet on December 9, 2026. Existing accounts can switch keys without changing address or moving assets, but are only quantum safe once the old key is removed. Public release in the Slush wallet is planned for January 2027, and validator signatures for February 2027.",
    url: "https://www.sui.io/blog/post-quantum-signatures-mainnet", x: "SuiNetwork",
    existingChain: true, keywords: ["sui", "mysten"],
  },
  {
    name: "Zcash", chain: "Zcash", group: "live",
    scheme: "Bonsai hash-based signatures (transparent)", status: "Mainnet",
    note: "NU8 activated on mainnet at block 3,685,000 on December 17, 2026, adding opt-in post-quantum Bonsai signatures for transparent addresses. Existing addresses keep working but are not protected until funds move to Bonsai addresses, and balances there are public. Shielded pools are not post-quantum yet. Wallet support is early, and Bonsai's external audit is not listed as complete in its specification.",
    url: "https://panews.io/articles/01a2822b-f57e-70a0-8675-0ad5d1b3c683",
    existingChain: true, keywords: ["zcash", "zec"],
  },
  {
    name: "Solana", chain: "Solana", group: "roadmap",
    scheme: "ML-DSA-44 · hash-based consensus later", status: "Target Feb 2027",
    note: "On December 17, 2026, Solana moved its mainnet target for post-quantum signatures from March 31 to February 2027, starting with ML-DSA-44. Holders would opt in by moving to new keys. The same month targets an extra post-quantum check that keeps finalized blocks from being reversed. The full consensus upgrade (Quantumglow) is still expected by the end of 2027. These are targets, the proposals are still drafts, and nothing is active on mainnet. An optional app-level Winternitz vault already exists there.",
    url: "https://solana.com/news/solana-accelerates-post-quantum-roadmap-to-february-including-consensus", x: "solana",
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
    scheme: "Hash-based consensus, PQ account keys", status: "Devnet · target Q1 2027 (Hegotá)",
    note: "The Ethereum Foundation put every team on post-quantum and post-AI security (\"PQAI #2: Cryptographic War Mode\", Dec 8, 2026). The first joint Hegotá devnet went live on Dec 14. On Dec 17 core developers confirmed the key pieces for Hegotá: frame transactions (EIP-8141), switching an account to a post-quantum key in one transaction while keeping its address (EIP-7851), and limits on old-style signature checks in apps (EIP-8151). The spec freeze is targeted for Dec 29. Hegotá is targeted for Q1 2027, possibly early Q2, followed by Izar for consensus, with the Foundation aiming for a post-quantum Ethereum in the first half of 2027. There is no migration deadline for holders, and the Foundation advises waiting for Hegotá rather than rushing into today's quantum-safe wallet setups.",
    url: "https://pq.ethereum.org/",
    existingChain: true, keywords: ["ethereum", "vitalik"],
  },
  {
    name: "Aptos", chain: "Aptos", group: "roadmap",
    scheme: "SLH-DSA-SHA2-128s (FIPS 205)", status: "Testnet · mainnet vote open",
    note: "AIP-137 (opt-in hash-based account signatures) went live on public testnet on December 10, 2026. The on-chain vote to enable it on mainnet opened on December 18 and is due to close on December 21. It needs at least 300 million APT voting. If it passes, accounts could switch while keeping their address, once their wallet supports it.",
    url: "https://crypto.news/aptos-quantum-resistant-mainnet-governance-vote/", x: "Aptos",
    existingChain: true, keywords: ["aptos"],
  },
  {
    name: "Stellar", chain: "Stellar", group: "roadmap",
    scheme: "PQ signers (Soroban, then protocol)", status: "Target Q1 2027",
    note: "Since Protocol 30 (November 2026), smart contract accounts can verify post-quantum ML-DSA signatures on mainnet. Post-quantum signers for classic accounts, which most holders use, are targeted for Q1 2027, with no need to change address.",
    url: "https://stellar.org/blog/foundation-news/stellars-quantum-preparedness-update", x: "StellarOrg",
    existingChain: true, keywords: ["stellar"],
  },

  // ── Proposals, testnets and research ─────────────────────────────────────
  {
    name: "Bitcoin (BIP-360)", chain: "Bitcoin", group: "research",
    scheme: "P2MR output (removes Taproot key path)", status: "Draft BIP",
    note: "Draft BIP merged in February 2026 to cut public key exposure. On Dec 17, 2026, Bitcoin developers published Waystone, a revised soft fork design built on BIP-360 outputs. Users would pick a larger elliptic curve (P-521), hash-based SHRINCS signatures (draft BIP 363), or both. Only the options with SHRINCS are post-quantum. Draft BIPs are targeted by end of January 2027. Nothing is activated.",
    url: "https://bitcoinmagazine.com/news/bitcoin-developers-publish-waystone",
    existingChain: true, keywords: ["bitcoin", "bip-360", "bip 360", "p2mr"],
  },
  {
    name: "BNB Chain", chain: "BNB Smart Chain", group: "research",
    scheme: "ML-DSA-65 and SLH-DSA for smart accounts", status: "Devnet · testnet Dec 21",
    note: "The Hooke hard fork is scheduled for the Chapel testnet on December 21, 2026, adding ML-DSA-65 and SLH-DSA signature checks that smart accounts can use. Mainnet is reported for mid to late January 2027, with no exact date announced. Only assets in a smart account that requires a post-quantum signature would be protected. Regular accounts and validator votes are unchanged. An earlier test of pqSTARK vote aggregation cut throughput by about 40%.",
    url: "https://www.cryptotimes.io/2026/12/17/bnb-chain-brings-post-quantum-signatures-to-testnet-on-dec-21-ahead-of-its-own-timeline/", x: "BNBCHAIN",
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
