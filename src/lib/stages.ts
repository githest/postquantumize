// Stage-by-stage view of the main chains: how far each part of the protocol has moved
// toward post-quantum signatures. Researched against primary sources; update together
// with the tracker and bump STAGES_VERIFIED.
export const STAGES_VERIFIED = "Dec 6, 2026";

export const STAGES = [
  { key: "none",    label: "No public plan", short: "None",    color: "#3a4a3f" },
  { key: "research",label: "Research",       short: "Research",color: "#6b8573" },
  { key: "spec",    label: "Draft spec",     short: "Spec",    color: "#ce93d8" },
  { key: "devnet",  label: "Devnet",         short: "Devnet",  color: "#4fc3f7" },
  { key: "testnet", label: "Public testnet", short: "Testnet", color: "#ffb800" },
  { key: "optin",   label: "Opt-in on mainnet", short: "Opt-in", color: "#00c44f" },
  { key: "default", label: "On by default",  short: "Default", color: "#00ff6a" },
  { key: "na",      label: "Not applicable", short: "N/A",     color: "#26332b" },
  { key: "l1",      label: "Follows L1",     short: "Follows L1", color: "#26332b" },
] as const;
export type StageKey = typeof STAGES[number]["key"];
export const stageOf = (k: StageKey) => STAGES.find(s => s.key === k)!;
export const STAGE_RANK: Record<StageKey, number> = { na: -1, l1: -1, none: 0, research: 1, spec: 2, devnet: 3, testnet: 4, optin: 5, default: 6 };

export const METRICS = [
  { key: "accounts",  label: "User accounts",     blurb: "Can holders sign with post-quantum keys?" },
  { key: "consensus", label: "Consensus",         blurb: "Do validators sign blocks and votes with post-quantum keys?" },
  { key: "retire",    label: "Retiring old keys", blurb: "Is there a plan to phase out today's quantum-vulnerable keys?" },
] as const;
export type MetricKey = typeof METRICS[number]["key"];

export interface Cell { stage: StageKey; note: string; url?: string }
export interface ChainStages { name: string; slug?: string; cells: Record<MetricKey, Cell> }

const EF = "https://pq.ethereum.org/";
export const CHAIN_STAGES: ChainStages[] = [
  { name: "Bitcoin", slug: "bitcoin", cells: {
    accounts:  { stage: "spec", note: "BIP-360 (P2MR) draft cuts public key exposure; post-quantum signature types are not specified yet.", url: "https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki" },
    consensus: { stage: "na", note: "Proof-of-work: blocks are not signed by validators." },
    retire:    { stage: "spec", note: "BIP-361 draft would block payments to vulnerable outputs, then freeze unmigrated coins. Not ready for adoption, per its authors.", url: "https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki" },
  }},
  { name: "Ethereum", slug: "ethereum", cells: {
    accounts:  { stage: "spec", note: "EIP-8141 (Frame Transactions) would let accounts use a post-quantum verifier without changing address; drafted for consideration in a 2026 fork.", url: EF },
    consensus: { stage: "devnet", note: "pq-devnet-1 live since Nov 27, 2026; pq-devnet-2 with 65,536 validators on leanXMSS targeted for Dec 8.", url: "https://cointelegraph.com/news/ethereums-next-post-quantum-test-validators-clock" },
    retire:    { stage: "research", note: "A quantum-recovery hard fork (prove seed ownership with a STARK, freeze the rest) has been sketched, not specified.", url: EF },
  }},
  { name: "Solana", slug: "solana", cells: {
    accounts:  { stage: "devnet", note: "Post-quantum signatures in a test cluster since Oct 2026; recovery-key program targeted for mainnet by Mar 31, 2027. An app-level Winternitz vault exists today.", url: "https://solana.com/news/solana-is-going-post-quantum" },
    consensus: { stage: "research", note: "Quantumglow, a hash-based consensus upgrade from Anza, targeted for end of 2027.", url: "https://solana.com/news/solana-is-going-post-quantum" },
    retire:    { stage: "research", note: "Plan is to pre-register post-quantum recovery keys first; no date to retire Ed25519.", url: "https://solana.com/news/solana-is-going-post-quantum" },
  }},
  { name: "BNB Chain", slug: "bnb-chain", cells: {
    accounts:  { stage: "devnet", note: "May 2026 migration test ran ML-DSA-44 transaction signatures with existing wallets. No activation date.", url: "https://www.bnbchain.org/en/blog/bsc-post-quantum-cryptography-migration-report" },
    consensus: { stage: "devnet", note: "Same test replaced BLS vote signatures with pqSTARK aggregation; about 40% lower throughput.", url: "https://www.bnbchain.org/en/blog/bsc-post-quantum-cryptography-migration-report" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Base", cells: {
    accounts:  { stage: "research", note: "Covered by the OP Superchain roadmap (smart-wallet migration); Base calls quantum security a 2027 priority with no timeline.", url: "https://cointelegraph.com/interview/base-quantum-security-2027-priority-regulators-warn-risks" },
    consensus: { stage: "l1", note: "Settles on Ethereum; the Superchain roadmap also plans post-quantum sequencer keys.", url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" },
    retire:    { stage: "research", note: "Superchain roadmap aims to phase out ECDSA accounts over about ten years.", url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" },
  }},
  { name: "Arbitrum", cells: {
    accounts:  { stage: "none", note: "No published plan found; community forum discussion only.", url: "https://forum.arbitrum.foundation/t/post-quantum-cryptography-risk-in-arbitrum-smart-contracts-a-technical-overview/31027" },
    consensus: { stage: "l1", note: "Settles on Ethereum." },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Sui", slug: "sui", cells: {
    accounts:  { stage: "testnet", note: "ML-DSA-65 accounts on devnet in Oct 2026 and testnet on Nov 26, 2026; mainnet targeted for Q1 2027.", url: "https://www.sui.io/blog/making-sui-quantum-ready" },
    consensus: { stage: "none", note: "No published plan found for validator signatures." },
    retire:    { stage: "none", note: "Existing addresses carry over; no plan to retire Ed25519 found." },
  }},
  { name: "Aptos", slug: "aptos", cells: {
    accounts:  { stage: "devnet", note: "AIP-137 (SLH-DSA accounts) accepted April 2026; live on devnet only as of late Oct 2026.", url: "https://cryptobriefing.com/aptos-aip-137-post-quantum-signatures/" },
    consensus: { stage: "none", note: "No published plan found for validator signatures." },
    retire:    { stage: "none", note: "Ed25519 stays the default; no retirement plan." },
  }},
  { name: "Algorand", slug: "algorand", cells: {
    accounts:  { stage: "optin", note: "Native Falcon-1024 accounts since Algorand 5.0 (Q3 2026), available in Pera wallet.", url: "https://algorand.co/blog/algorand-post-quantum-cryptography-roadmap" },
    consensus: { stage: "research", note: "Falcon-signed State Proofs since 2022, but committee selection (VRF) and votes are still elliptic-curve; post-quantum VRF paper expected early 2027.", url: "https://algorand.co/technology/post-quantum" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "NEAR", slug: "near", cells: {
    accounts:  { stage: "optin", note: "Opt-in ML-DSA account keys since July 20, 2026; rotate keys in one transaction.", url: "https://cryptobriefing.com/near-protocol-post-quantum-key-support/" },
    consensus: { stage: "research", note: "Post-quantum validator consensus targeted for end of 2027; block production still uses Ed25519.", url: "https://pro.edgex.exchange/en-US/news/article/near-protocol-post-quantum-roadmap" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Stellar", slug: "stellar", cells: {
    accounts:  { stage: "research", note: "Quantum Preparedness Plan: post-quantum checks in Soroban contracts first, then a 2027 protocol upgrade for quantum-safe signers.", url: "https://stellar.org/blog/foundation-news/introducing-the-quantum-preparedness-plan" },
    consensus: { stage: "none", note: "No published plan found for validator signatures." },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Zcash", slug: "zcash", cells: {
    accounts:  { stage: "research", note: "Developers target post-quantum signature opcodes for transparent payments in January 2027.", url: "https://thepaypers.com/payments/news/zcash-developers-target-january-2027-for-quantum-resistant-payments" },
    consensus: { stage: "na", note: "Proof-of-work: blocks are not signed by validators." },
    retire:    { stage: "none", note: "No published plan found." },
  }},
];

export const stagesFor = (slug: string) => CHAIN_STAGES.find(c => c.slug === slug);
