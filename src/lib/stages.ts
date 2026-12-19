// Stage-by-stage view of the main chains: how far each part of the protocol has moved
// toward post-quantum signatures. Researched against primary sources; update together
// with the tracker and bump STAGES_VERIFIED.
export const STAGES_VERIFIED = "Dec 19, 2026";

export const STAGES = [
  { key: "none",    label: "No public plan", short: "None",    color: "#a49d8e" },
  { key: "research",label: "Research",       short: "Research",color: "#6f8a78" },
  { key: "spec",    label: "Draft spec",     short: "Spec",    color: "#7d4a9e" },
  { key: "devnet",  label: "Devnet",         short: "Devnet",  color: "#1f6fa8" },
  { key: "testnet", label: "Public testnet", short: "Testnet", color: "#b26a00" },
  { key: "optin",   label: "Opt-in on mainnet", short: "Opt-in", color: "#1f7a55" },
  { key: "default", label: "On by default",  short: "Default", color: "#0c9a55" },
  { key: "na",      label: "Not applicable", short: "N/A",     color: "#d3ccbd" },
  { key: "l1",      label: "Follows L1",     short: "Follows L1", color: "#d3ccbd" },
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
const RAW_STAGES: ChainStages[] = [
  { name: "Bitcoin", slug: "bitcoin", cells: {
    accounts:  { stage: "spec", note: "Waystone, a revised design published Dec 17, 2026, adds a new output type where users pick a larger elliptic curve (P-521), hash-based SHRINCS signatures (draft BIP 363), or both. Only the options with SHRINCS are post-quantum. Draft BIPs are targeted by end of January 2027. Unaudited no-fork workarounds (Espresso PQSB, Fireblocks PQB) sent test spends on mainnet in Dec 2026.", url: "https://bitcoinmagazine.com/news/bitcoin-developers-publish-waystone" },
    consensus: { stage: "na", note: "Proof-of-work: blocks are not signed by validators." },
    retire:    { stage: "spec", note: "BIP-361 draft would block payments to vulnerable outputs, then freeze unmigrated coins. Not ready for adoption, per its authors.", url: "https://github.com/bitcoin/bips/blob/master/bip-0361.mediawiki" },
  }},
  { name: "Ethereum", slug: "ethereum", cells: {
    accounts:  { stage: "devnet", note: "Confirmed for Hegotá on Dec 17, 2026 (ACDE #251): EIP-7851 lets an account retire its ECDSA key and switch to a post-quantum key in one transaction, keeping the same address. Frame transactions (EIP-8141) were already scheduled. hegota-devnet-0 has run since Dec 14; devnet-1 is due Dec 21 and the spec freeze is targeted for Dec 29. Hegotá has no fork date yet (targeted for Q1 2027, possibly Q2), and there is no migration deadline for holders.", url: "https://github.com/ethereum/pm/blob/master/.github/ACDbot/artifacts/acde/2026-12-17_251/tldr.json" },
    consensus: { stage: "devnet", note: "Post-quantum validator devnets running (pq-devnet-1 since Nov 27, 2026). PQ-Orbit spec proposes replacing BLS with hash-based leanXMSS for Q1 2027; under review, not approved.", url: "https://www.cryptotimes.io/2026/12/10/ethereum-devs-cut-upgrade-scope-to-fast-track-quantum-security/" },
    retire:    { stage: "research", note: "A quantum-recovery hard fork (prove seed ownership with a STARK, freeze the rest) has been sketched, not specified.", url: EF },
  }},
  { name: "Solana", slug: "solana", cells: {
    accounts:  { stage: "devnet", note: "Post-quantum signatures have run in a test cluster since Oct 2026. Mainnet is targeted for February 2027, starting with ML-DSA-44, moved up from Mar 31. A public testnet is planned for December but not confirmed open. An app-level Winternitz vault exists today.", url: "https://solana.com/news/solana-accelerates-post-quantum-roadmap-to-february-including-consensus" },
    consensus: { stage: "spec", note: "Draft SIMD-0772 would add ML-DSA-44 validator signatures so finalized blocks cannot be reversed, targeted for February 2027. It sits beside today's votes and does not replace them. Full replacement (Quantumglow) is expected by end of 2027.", url: "https://solanacompass.com/news/solana-pulls-post-quantum-transaction-signing-forward-to-february-2027-and-adds-consensus-safety-to-the-upgrade" },
    retire:    { stage: "research", note: "Plan is to pre-register post-quantum recovery keys first; no date to retire Ed25519.", url: "https://solana.com/news/solana-is-going-post-quantum" },
  }},
  { name: "BNB Chain", slug: "bnb-chain", cells: {
    accounts:  { stage: "devnet", note: "The Hooke hard fork, scheduled for the Chapel testnet on Dec 21, 2026, adds ML-DSA-65 and SLH-DSA signature checks for smart accounts. Mainnet is reported for mid to late January 2027, with no exact date announced. Regular accounts keep using ECDSA.", url: "https://www.cryptotimes.io/2026/12/17/bnb-chain-brings-post-quantum-signatures-to-testnet-on-dec-21-ahead-of-its-own-timeline/" },
    consensus: { stage: "devnet", note: "Same test replaced BLS vote signatures with pqSTARK aggregation; about 40% lower throughput.", url: "https://www.bnbchain.org/en/blog/bsc-post-quantum-cryptography-migration-report" },
    retire:    { stage: "research", note: "The BEP-713 roadmap lists a later proposal to wind down old signatures. Not started.", url: "https://pqtracker.xyz/chains/bnb-chain/" },
  }},
  { name: "Base", slug: "base", cells: {
    accounts:  { stage: "research", note: "Roadmap published Dec 4, 2026 targets post-quantum signature support and a path to migrate existing accounts in Q1 2027. Base calls its dates targets, not commitments. On Dec 17 it launched a Post-Quantum Working Group with 33 founding members, including Coinbase, Ledger, Phantom and Uniswap, starting in January. No technical spec or testnet yet.", url: "https://x.com/base/status/2133623178404802681" },
    consensus: { stage: "l1", note: "Settles on Ethereum. Base targets H1 2027 for moving its own signing, networking and consensus to post-quantum schemes.", url: "https://www.base.org/blog/post-quantum-roadmap" },
    retire:    { stage: "research", note: "A deprecation timeline for classical-only signatures is planned, but has no date yet.", url: "https://www.base.org/blog/post-quantum-roadmap" },
  }},
  { name: "Arbitrum", slug: "arbitrum", cells: {
    accounts:  { stage: "research", note: "Offchain Labs published a roadmap on Dec 17, 2026. Users would register a post-quantum key and keep their address, starting with the upgrade that brings Ethereum's Hegotá changes, aimed at the first half of 2027. leanSPHINCS is the preferred scheme. Needs Arbitrum DAO approval.", url: "https://www.theblock.co/news/ecosystems/2026-12-17-arbitrum-developer-targets-2027-for-post-quantum-upgrades-that-would-let-users-keep-their-wallet-addresses-455922" },
    consensus: { stage: "l1", note: "Settles on Ethereum." },
    retire:    { stage: "research", note: "Key registration would stay open until each chain's governance switches off ECDSA, which Offchain Labs says could come after 2027, or sooner if a practical attack appears. A recovery option for some seed-phrase wallets is in the works.", url: "https://www.theblock.co/news/ecosystems/2026-12-17-arbitrum-developer-targets-2027-for-post-quantum-upgrades-that-would-let-users-keep-their-wallet-addresses-455922" },
  }},
  { name: "Sui", slug: "sui", cells: {
    accounts:  { stage: "optin", note: "Opt-in ML-DSA-65 accounts live on mainnet since Dec 9, 2026. Existing accounts can switch keys and keep their address, but are only protected once the old key is removed. Public release in the Slush wallet is planned for January 2027.", url: "https://www.sui.io/blog/post-quantum-signatures-mainnet" },
    consensus: { stage: "research", note: "Validator block and checkpoint signatures are planned to move to ML-DSA-44 in February 2027.", url: "https://www.sui.io/post-quantum" },
    retire:    { stage: "none", note: "Existing addresses carry over; no plan to retire Ed25519 found." },
  }},
  { name: "Aptos", slug: "aptos", cells: {
    accounts:  { stage: "testnet", note: "AIP-137 (SLH-DSA accounts) live on public testnet since Dec 10, 2026. The mainnet vote opened Dec 18 and is due to close Dec 21. Not active on mainnet yet.", url: "https://crypto.news/aptos-quantum-resistant-mainnet-governance-vote/" },
    consensus: { stage: "research", note: "Aptos Labs proposed three stages on Dec 17, 2026: Falcon signatures starting in early 2027, then SLH-DSA checkpoints, then consensus without signatures. Not final, and subject to a governance vote.", url: "https://cryptobriefing.com/aptos-labs-post-quantum-consensus-plan/" },
    retire:    { stage: "none", note: "Ed25519 stays the default; no retirement plan." },
  }},
  { name: "Algorand", slug: "algorand", cells: {
    accounts:  { stage: "optin", note: "Native Falcon-1024 accounts since Algorand 5.0 (Q3 2026), available in Pera wallet.", url: "https://algorand.co/blog/algorand-post-quantum-cryptography-roadmap" },
    consensus: { stage: "research", note: "Falcon-signed State Proofs since 2022, but committee selection (VRF) and votes are still elliptic-curve; post-quantum VRF paper expected early 2027.", url: "https://algorand.co/technology/post-quantum" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "NEAR", slug: "near", cells: {
    accounts:  { stage: "optin", note: "Opt-in ML-DSA account keys since July 20, 2026; rotate keys in one transaction.", url: "https://cryptobriefing.com/near-protocol-post-quantum-key-support/" },
    consensus: { stage: "research", note: "Post-quantum consensus targeted for end of 2027, with hybrid checkpoints as a first step targeted for early February 2027. Block production still uses elliptic-curve keys.", url: "https://www.near.org/blog/near-quantum-safe-roadmap" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Stellar", slug: "stellar", cells: {
    accounts:  { stage: "spec", note: "Smart contract accounts can verify ML-DSA signatures on mainnet since Protocol 30 (Nov 2026). Post-quantum signers for classic accounts, which most holders use, are targeted for Q1 2027.", url: "https://stellar.org/blog/foundation-news/stellars-quantum-preparedness-update" },
    consensus: { stage: "none", note: "No published plan found for validator signatures." },
    retire:    { stage: "research", note: "Stellar says it would be prepared by Q2 2027 to deprecate Ed25519 signatures, with timing decided with the community.", url: "https://stellar.org/blog/foundation-news/stellars-quantum-preparedness-update" },
  }},
  { name: "Zcash", slug: "zcash", cells: {
    accounts:  { stage: "optin", note: "NU8 activated on mainnet on Dec 17, 2026 with opt-in post-quantum Bonsai signatures for transparent addresses. Funds are covered only after moving to a Bonsai address. Wallet support is early, and the external audit is not listed as complete.", url: "https://panews.io/articles/01a2822b-f57e-70a0-8675-0ad5d1b3c683" },
    consensus: { stage: "na", note: "Proof-of-work: blocks are not signed by validators." },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "XRP Ledger", slug: "xrp-ledger", cells: {
    accounts:  { stage: "devnet", note: "ML-DSA-44 signatures running on the AlphaNet developer network; a draft \"Quantum\" amendment needs 80% validator support. Ripple targets full readiness by 2028.", url: "https://ripple.com/insights/post-quantum-readiness-on-the-xrp-ledger/" },
    consensus: { stage: "devnet", note: "Validator-level testing with Project Eleven; AlphaNet switched entirely to post-quantum signatures.", url: "https://ripple.com/insights/post-quantum-readiness-on-the-xrp-ledger/" },
    retire:    { stage: "research", note: "A Q-Day emergency plan would stop accepting classical signatures and move funds to quantum-safe accounts.", url: "https://ripple.com/insights/post-quantum-readiness-on-the-xrp-ledger/" },
  }},
  { name: "TRON", slug: "tron", cells: {
    accounts:  { stage: "testnet", note: "Falcon-512 accounts run on the Nile testnet. Justin Sun said on Dec 5, 2026 that TRON targets Q1 2027 for its post-quantum solution; mainnet still needs a vote by block producers.", url: "https://en.bitcoinsistemi.com/justin-sun-sets-the-first-quarter-of-2027-as-the-target-for-tron-s-quantum-security-plan/" },
    consensus: { stage: "testnet", note: "One Nile testnet block producer signs with Falcon-512. Not on mainnet.", url: "https://pqtracker.xyz/chains/tron/" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Cardano", slug: "cardano", cells: {
    accounts:  { stage: "spec", note: "CIP-0206, which would let smart contracts check post-quantum signatures, was merged as Proposed on Dec 8, 2026. It still needs an implementation and a hard fork. The draft roadmap targets minimum protection by December 2027.", url: "https://pqtracker.xyz/chains/cardano/" },
    consensus: { stage: "spec", note: "A Nov 28, 2026 proposal would change the signatures stake pools use to produce blocks; Mithril checkpoints with post-quantum signatures are also planned.", url: "https://crypto.news/cardano-post-quantum-migration-roadmap/" },
    retire:    { stage: "research", note: "The draft roadmap runs to December 2029. What happens to funds that never migrate would be decided by an on-chain governance vote.", url: "https://committees.docs.intersectmbo.org/intersect-technical-steering-committee/meeting-minutes/2026-tsc-meeting-minutes/meeting-minutes-december-09-2026" },
  }},
  { name: "Avalanche", slug: "avalanche", cells: {
    accounts:  { stage: "devnet", note: "Quill, which adds an ML-DSA check to multisig wallets such as Safe, runs on a dedicated test network since Dec 17, 2026. It still needs an external audit and a validator vote to reach the C-Chain. Regular accounts are not covered, and there is no mainnet date.", url: "https://www.avalanche.com/about/blog/introducing-quill-quantum-resistance-on-avalanche" },
    consensus: { stage: "research", note: "Ava Labs says the aggregated BLS signatures used for cross-chain messages will be upgraded or replaced; no dates.", url: "https://www.avalanche.com/about/blog/avalanche-publishes-working-proof-of-concept-post-quantum-signature-verification" },
    retire:    { stage: "research", note: "Ava Labs is weighing a \"cryptographic recovery mode\" proposal.", url: "https://cryptobriefing.com/?p=391243" },
  }},
  { name: "Hyperliquid", slug: "hyperliquid", cells: {
    accounts:  { stage: "research", note: "Post-quantum migration named a top priority; technical proposal due Q1 2027, then testnet and mainnet, aiming for EVM-compatible standards.", url: "https://cointelegraph.com/news/hyperliquid-post-quantum-technical-proposal-q1-2027" },
    consensus: { stage: "research", note: "Validators use the same secp256k1 scheme; HyperBFT has no BLS aggregation to replace, so the same proposal covers it.", url: "https://cointelegraph.com/news/hyperliquid-post-quantum-technical-proposal-q1-2027" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Polygon", slug: "polygon", cells: {
    accounts:  { stage: "devnet", note: "Native ML-DSA and SLH-DSA verification live on devnet (Dec 2026); Amoy testnet, then mainnet. Dated roadmap due early 2027.", url: "https://blockonomi.com/polygon-rolls-out-post-quantum-signatures-on-devnet-ahead-of-amoy-and-mainnet/" },
    consensus: { stage: "research", note: "Heimdall validator signatures and Ethereum checkpoints move to post-quantum schemes next.", url: "https://blockonomi.com/polygon-rolls-out-post-quantum-signatures-on-devnet-ahead-of-amoy-and-mainnet/" },
    retire:    { stage: "none", note: "Polygon says users will not need to move funds; no retirement plan." },
  }},
  { name: "Starknet", slug: "starknet", cells: {
    accounts:  { stage: "optin", note: "Account abstraction lets wallets verify Falcon-512 signatures today; first post-quantum mainnet transfer July 2026.", url: "https://starkware.co/blog/starknets-quantum-edge-starks-and-native-account-abstraction/" },
    consensus: { stage: "research", note: "STARK proofs are hash-based; StarkWare proposes a quantum-resistant settlement layer targeting Q1 2027, subject to an STRK vote.", url: "https://theblock.co/news/ecosystems/2026-12-03-solana-ethereum-major-blockchains-advance-post-quantum-roadmaps-fresh-cryptography-scares-449707" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "OP Mainnet", slug: "op-mainnet", cells: {
    accounts:  { stage: "research", note: "OP Superchain roadmap: accounts migrate to smart wallets that verify post-quantum signatures.", url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" },
    consensus: { stage: "l1", note: "Settles on Ethereum; sequencer and batch-submitter keys are planned to move to post-quantum signatures.", url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" },
    retire:    { stage: "research", note: "Roadmap aims to phase out ECDSA accounts over about ten years.", url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" },
  }},
  { name: "Polkadot", slug: "polkadot", cells: {
    accounts:  { stage: "spec", note: "Draft fellowship RFC for hybrid post-quantum accounts (elliptic curve plus post-quantum).", url: "https://polkadot-fellows.github.io/RFCs/new/0000-pq_accounts.html" },
    consensus: { stage: "research", note: "Web3 Foundation roadmap to replace consensus signatures and VRFs for Polkadot and JAM.", url: "https://forum.polkadot.network/t/post-quantum-cryptography-roadmap-for-polkadot-and-jam/13232" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "Cosmos stack", slug: "cosmos", cells: {
    accounts:  { stage: "optin", note: "Cosmos SDK v0.55 adds native ML-DSA-65 account keys, but each chain must enable them. Live on Dora Vota mainnet since October 2026. The Cosmos Hub has not upgraded yet.", url: "https://pqtracker.xyz/chains/cosmos/" },
    consensus: { stage: "testnet", note: "CometBFT v0.40 supports ML-DSA validator keys. PQ Tracker lists them on public testnet, with no mainnet found to allow them as of Dec 8, 2026.", url: "https://pqtracker.xyz/chains/cosmos/" },
    retire:    { stage: "none", note: "No published plan found." },
  }},
  { name: "TON", slug: "ton", cells: {
    accounts:  { stage: "research", note: "Since Dec 16, 2026, Gram Wallet and My Wallet can register post-quantum backup keys on mainnet. This records a fingerprint for a future recovery system and does not protect funds yet. Everyday transactions still use Ed25519.", url: "https://thedefiant.io/news/security/ton-wallets-add-optional-post-quantum-backup-keys" },
    consensus: { stage: "none", note: "No published plan found." },
    retire:    { stage: "research", note: "In an emergency, TON Core describes a halt and hard fork that lets wallets with registered post-quantum keys move their funds.", url: "https://www.tokenpost.com/news/technology/69496" },
  }},
  { name: "X Layer", slug: "x-layer", cells: {
    accounts:  { stage: "research", note: "A post-quantum transfer demo runs on the X Layer testnet. There is no published plan for native post-quantum accounts, and mainnet accounts still use ECDSA.", url: "https://web3.okx.com/xlayer/pqc-sign" },
    consensus: { stage: "l1", note: "Polygon CDK zk rollup settling on Ethereum." },
    retire:    { stage: "none", note: "No published plan found." },
  }},
];

// Display order: L1s roughly by size, then L2s.
const ORDER = ["Bitcoin", "Ethereum", "XRP Ledger", "BNB Chain", "Solana", "TRON", "Cardano", "Hyperliquid", "Stellar", "Sui",
  "Avalanche", "TON", "Polkadot", "NEAR", "Aptos", "Algorand", "Cosmos stack", "Zcash",
  "Polygon", "Base", "Arbitrum", "OP Mainnet", "Starknet", "X Layer"];
const rank = (n: string) => { const i = ORDER.indexOf(n); return i < 0 ? 99 : i; };
export const CHAIN_STAGES: ChainStages[] = [...RAW_STAGES].sort((a, b) => rank(a.name) - rank(b.name));

export const stagesFor = (slug: string) => CHAIN_STAGES.find(c => c.slug === slug);
