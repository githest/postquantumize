// "Is X quantum safe?" pages, one per chain. For chains on the PQ Map, status, scheme and
// sources come from the tracker. Chains that only appear in the stage table carry their
// own summary (`own`) so they don't change the Threat Index. Keep it factual.
import { TRACKER, type TrackerRow, type Group } from "./tracker";

type Family = "btc" | "evm" | "ed25519-addr" | "hashed-ed25519" | "hashed" | "pq-native";

export interface ChainProfile {
  slug: string;
  name: string;                 // display name used in titles
  tracker?: string;             // TrackerRow.name (chains on the PQ Map)
  own?: { group: Group; scheme: string; status: string; note: string; url: string }; // chains not on the PQ Map
  verdictText?: string;         // overrides the generated short-answer text
  exposureText?: string;        // overrides the family exposure sentence
  steps?: string[];             // overrides the family holder steps
  signsWith: string;            // default account signatures today
  family: Family;
  scan: string | null; // scanner support: "ETH", "BTC", "SOL" or a key from scan-chains.ts
  extra?: string;               // one chain-specific sentence
}

export const CHAIN_PROFILES: ChainProfile[] = [
  { slug: "bitcoin", name: "Bitcoin", tracker: "Bitcoin (BIP-360)", signsWith: "ECDSA and Schnorr signatures on the secp256k1 curve", family: "btc", scan: "BTC",
    extra: "Taproot (bc1p) addresses and many early 2009 to 2011 coins show the public key without any spend, which is why Satoshi-era coins come up first in quantum research." },
  { slug: "ethereum", name: "Ethereum", tracker: "Ethereum", signsWith: "ECDSA on the secp256k1 curve", family: "evm", scan: "ETH",
    extra: "Ethereum L2s such as Base, Arbitrum and Optimism use the same keys, so one outgoing transaction on any EVM chain exposes the key on all of them. The Hegotá upgrade will let you switch your existing account to a post-quantum key without moving funds; core developers confirmed this (EIP-7851) on December 17, 2026, so the Foundation advises waiting for it rather than rushing into today's quantum-safe wallet setups. Hegotá also limits old-style signature checks (ecRecover) in apps (EIP-8151), so wallets and apps that rely on them need to review their code. Extra post-quantum signature types such as ML-DSA-44 are likely to be left out of Hegotá; the final call is due on December 29. Official tracker: pq.ethereum.org." },
  { slug: "solana", name: "Solana", tracker: "Solana", signsWith: "Ed25519", family: "ed25519-addr", scan: "SOL" },
  { slug: "bnb-chain", name: "BNB Chain", tracker: "BNB Chain", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH" },
  { slug: "algorand", name: "Algorand", tracker: "Algorand", signsWith: "Ed25519 by default, with Falcon post-quantum accounts available", family: "ed25519-addr", scan: "ALGO" },
  { slug: "near", name: "NEAR", tracker: "NEAR", signsWith: "Ed25519 by default, with ML-DSA post-quantum keys available", family: "ed25519-addr", scan: "NEAR",
    extra: "NEAR access keys are stored in account state, so an account's current public keys are readable on-chain." },
  { slug: "sui", name: "Sui", tracker: "Sui", signsWith: "Ed25519, secp256k1 or secp256r1, with ML-DSA-65 post-quantum keys available", family: "hashed-ed25519", scan: null,
    steps: [
      "Wait for your wallet to support ML-DSA-65 keys. Slush plans a public release in January 2027.",
      "When you switch, your address and assets stay put, but you must remove the old key for the account to be quantum safe.",
      "Until then, an account that has never signed still has a hidden key, so keep long-term holdings in one.",
    ] },
  { slug: "aptos", name: "Aptos", tracker: "Aptos", signsWith: "Ed25519 by default", family: "hashed-ed25519", scan: null },
  { slug: "stellar", name: "Stellar", tracker: "Stellar", signsWith: "Ed25519", family: "ed25519-addr", scan: "XLM" },
  { slug: "zcash", name: "Zcash", tracker: "Zcash", signsWith: "Bitcoin-style ECDSA for transparent addresses, and elliptic-curve signatures in the shielded pools", family: "btc", scan: null,
    steps: [
      "Wait until your wallet supports Bonsai addresses before moving funds. Support is still early, and nothing forces you to move now.",
      "Moving to a Bonsai address protects transparent funds only, and the balance is public. Don't move shielded ZEC there if privacy matters to you.",
      "If you hold ZEC in the older Sapling pool, plan a move to the newer Ironwood pool. There is no deadline, but no new funds can enter Sapling since NU8. Update your wallet before sending.",
    ] },
  { slug: "bitcoin-cash", name: "Bitcoin Cash", tracker: "Quantumroot", signsWith: "ECDSA and Schnorr on the secp256k1 curve, like Bitcoin", family: "btc", scan: null },
  { slug: "qrl", name: "QRL", tracker: "QRL", signsWith: "XMSS hash-based signatures", family: "pq-native", scan: null },
  { slug: "quantus", name: "Quantus", tracker: "Quantus", signsWith: "ML-DSA-87", family: "pq-native", scan: null },
  { slug: "naoris", name: "Naoris Protocol", tracker: "Naoris Protocol", signsWith: "ML-DSA", family: "pq-native", scan: null },
  { slug: "abelian", name: "Abelian", tracker: "Abelian", signsWith: "lattice-based signatures", family: "pq-native", scan: null },
  { slug: "qorechain", name: "QoreChain", tracker: "QoreChain", signsWith: "ML-DSA-87, with a classical co-signature", family: "pq-native", scan: null },
  { slug: "cellframe", name: "Cellframe", tracker: "Cellframe", signsWith: "several post-quantum schemes, including Dilithium", family: "pq-native", scan: null },
  { slug: "neptune-cash", name: "Neptune Cash", tracker: "Neptune Cash", signsWith: "hash-based zk-STARK proofs", family: "pq-native", scan: null },
  // ── Stage-table chains (not on the PQ Map) ──
  { slug: "xrp-ledger", name: "XRP Ledger", signsWith: "ECDSA on the secp256k1 curve or Ed25519", family: "hashed", scan: "XRP",
    own: { group: "roadmap", scheme: "ML-DSA-44 (hybrid, on devnet)", status: "Devnet · target 2028",
      note: "Ripple runs ML-DSA-44 post-quantum signatures on the AlphaNet developer network and has drafted a \"Quantum\" amendment, which still needs 80% validator support to activate. Validator testing is under way with Project Eleven, and Ripple targets full post-quantum readiness by 2028. An emergency plan would stop accepting classical signatures if a quantum break arrived first.",
      url: "https://ripple.com/insights/post-quantum-readiness-on-the-xrp-ledger/" },
    extra: "XRP Ledger accounts can also set a separate regular key, but it uses the same curves, so it doesn't change the quantum picture." },
  { slug: "tron", name: "TRON", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "hashed", scan: "TRX",
    own: { group: "roadmap", scheme: "Falcon-512 (testnet)", status: "Public testnet · target Q1 2027",
      note: "TRON runs Falcon-512 post-quantum accounts on its Nile testnet. On December 5, 2026, Justin Sun set Q1 2027 as the target for TRON's post-quantum solution. Mainnet still needs a vote by the network's block producers.",
      url: "https://en.bitcoinsistemi.com/justin-sun-sets-the-first-quarter-of-2027-as-the-target-for-tron-s-quantum-security-plan/" },
    extra: "TRON uses the same key type as Ethereum, but its own address format and its own activity, so a TRON address needs its own check. Our scanner now covers TRON." },
  { slug: "cardano", name: "Cardano", signsWith: "Ed25519", family: "hashed", scan: "ADA",
    own: { group: "research", scheme: "ML-DSA and SLH-DSA (proposed)", status: "Draft proposals · target Dec 2027",
      note: "Charles Hoskinson outlined a \"verify old, sign new\" migration in December 2026. The draft roadmap targets minimum post-quantum protection by December 2027 and a gradual rollout through December 2029. A proposal to let smart contracts check post-quantum signatures was merged as Proposed on December 8. No decision has been taken, and nothing native is live.",
      url: "https://committees.docs.intersectmbo.org/intersect-technical-steering-committee/meeting-minutes/2026-tsc-meeting-minutes/meeting-minutes-december-09-2026" } },
  { slug: "avalanche", name: "Avalanche", signsWith: "ECDSA on the secp256k1 curve on all three chains (C, P and X)", family: "evm", scan: "ETH",
    own: { group: "research", scheme: "ML-DSA (test network)", status: "Test network · no mainnet date",
      note: "Ava Labs introduced Quill on December 17, 2026. It adds an ML-DSA signature check to multisig and smart contract wallets such as Safe, and runs on a dedicated Avalanche test network. It still needs an external audit, and reaching the C-Chain takes a network upgrade approved by a validator vote. Regular accounts are not covered. Ava Labs also plans opt-in post-quantum signing on the P-Chain and X-Chain, and says the BLS signatures used for cross-chain messages will be upgraded or replaced. No mainnet dates have been published.",
      url: "https://www.avalanche.com/about/blog/introducing-quill-quantum-resistance-on-avalanche" },
    extra: "Our scanner checks the Avalanche C-Chain, where most tokens and DeFi live." },
  { slug: "hyperliquid", name: "Hyperliquid", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "research", scheme: "To be chosen, EVM-compatible", status: "Proposal due Q1 2027",
      note: "Hyperliquid called the move to post-quantum signatures a top priority in December 2026. A technical proposal is due in Q1 2027, followed by testnet and mainnet. The same scheme signs for users and validators, and HyperBFT has no BLS aggregation to replace, which keeps the change smaller.",
      url: "https://cointelegraph.com/news/hyperliquid-post-quantum-technical-proposal-q1-2027" },
    extra: "Hyperliquid accounts use Ethereum-style addresses. Our scanner checks HyperEVM, and a key revealed on any EVM chain is revealed for Hyperliquid too." },
  { slug: "polygon", name: "Polygon", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "roadmap", scheme: "ML-DSA-65 and SLH-DSA (devnet)", status: "Devnet · Amoy testnet next",
      note: "Polygon switched on native ML-DSA and SLH-DSA signature checks on its devnet in December 2026, with the Amoy testnet and then mainnet to follow. Validator signatures and the checkpoints Polygon posts to Ethereum move next. A roadmap with dates is due in early 2027, and Polygon says users will not need to move funds.",
      url: "https://blockonomi.com/polygon-rolls-out-post-quantum-signatures-on-devnet-ahead-of-amoy-and-mainnet/" } },
  { slug: "starknet", name: "Starknet", signsWith: "ECDSA on the STARK curve by default, with Falcon-512 accounts available", family: "hashed", scan: null,
    own: { group: "live", scheme: "Falcon-512 accounts", status: "Opt-in on mainnet",
      note: "Every Starknet account is a smart contract, so a wallet can verify a post-quantum signature without a network upgrade. The first Falcon-512 transfer ran on mainnet in July 2026. STARK proofs are hash-based, and StarkWare proposes its own quantum-resistant settlement layer for Q1 2027, subject to an STRK holder vote.",
      url: "https://starkware.co/blog/starknets-quantum-edge-starks-and-native-account-abstraction/" },
    exposureText: "Accounts are smart contracts that keep their public key in on-chain state, so the key is readable once the account is deployed. The upside is that an account can switch to a post-quantum signature in place, keeping the same address.",
    steps: [
      "For long-term holdings, use a wallet that supports a post-quantum (Falcon-512) account. Support is still early, so check your wallet's docs.",
      "Moving to a new regular account doesn't help, since deployed accounts show their key.",
      "Follow StarkWare's roadmap as post-quantum accounts reach mainstream wallets.",
    ] },
  { slug: "op-mainnet", name: "OP Mainnet", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "research", scheme: "To be chosen", status: "Superchain roadmap",
      note: "Optimism's post-quantum roadmap, published in January 2026, moves accounts to smart wallets that check post-quantum signatures, and moves the sequencer and batch-submitter keys off ECDSA. Every OP Stack chain inherits the same plan. As a rollup it also depends on Ethereum's own upgrade.",
      url: "https://optimism.io/blog/a-post-quantum-roadmap-for-the-superchain" } },
  { slug: "polkadot", name: "Polkadot", signsWith: "Sr25519 by default, with Ed25519 and ECDSA also supported", family: "ed25519-addr", scan: "DOT",
    own: { group: "research", scheme: "ML-DSA and Falcon (proposed)", status: "Draft RFC and research",
      note: "Web3 Foundation researchers published a roadmap to replace the signatures and VRFs used in Polkadot and JAM consensus with post-quantum ones, and a draft fellowship RFC proposes hybrid post-quantum accounts. Nothing is on testnet yet.",
      url: "https://forum.polkadot.network/t/post-quantum-cryptography-roadmap-for-polkadot-and-jam/13232" } },
  { slug: "cosmos", name: "Cosmos", signsWith: "ECDSA on the secp256k1 curve, with ML-DSA-65 available on upgraded chains", family: "hashed", scan: null,
    own: { group: "live", scheme: "ML-DSA-65", status: "Opt-in on some chains",
      note: "Cosmos SDK v0.55 adds native ML-DSA-65 keys for accounts, and CometBFT v0.40 adds them for validators. Each chain must upgrade and enable them. Dora Vota has had post-quantum accounts on mainnet since October 2026, but the Cosmos Hub had not upgraded as of December 8, and no mainnet was found to allow post-quantum validator keys.",
      url: "https://pqtracker.xyz/chains/cosmos/" },
    steps: [
      "Check whether the Cosmos chain you hold has upgraded to SDK v0.55 and enabled ML-DSA keys.",
      "If it has, create an ML-DSA account and move long-term holdings into it.",
      "If not, keep long-term holdings in an account that has never sent a transaction, since its key is still hidden.",
    ],
    verdictText: "The Cosmos stack supports post-quantum ML-DSA-65 keys, but each chain has to switch them on. Dora Vota has them for accounts on mainnet. The Cosmos Hub, home of ATOM, does not yet. Accounts that don't switch keep using secp256k1." },
  { slug: "ton", name: "TON", signsWith: "Ed25519", family: "hashed", scan: null,
    own: { group: "research", scheme: "ML-DSA-44 and SLH-DSA (backup keys only)", status: "Backup keys live · no protection yet",
      note: "Since December 16, 2026, Gram Wallet and My Wallet can register two post-quantum backup keys, derived from your existing recovery phrase, on TON mainnet. The wallet records only a fingerprint of each key on-chain. This is groundwork for a future recovery system that has no published rules yet, so it does not protect funds today. Everyday transactions are still signed with Ed25519. TON Core has promised a separate roadmap for moving wallets and validators.",
      url: "https://thedefiant.io/news/security/ton-wallets-add-optional-post-quantum-backup-keys" },
    steps: [
      "Registering backup keys is optional. TON Core recommends it for active accounts, one account at a time. Do it only inside the official wallet app. It costs a small network fee.",
      "TON Core says Telegram Wallet users and wallets that have never been activated don't need to register.",
      "A wallet that has never sent a transaction hasn't revealed its key yet. Keep long-term holdings in one and send from a separate wallet.",
    ],
    verdictText: "Some TON wallets can now register post-quantum backup keys, but that does not protect funds yet. Everyday transactions are still signed with Ed25519, which a large enough quantum computer could break." },
  { slug: "base", name: "Base", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "roadmap", scheme: "Not named yet", status: "Target Q1 2027",
      note: "Base published a post-quantum roadmap on December 4, 2026. It targets post-quantum signature support and a way to migrate existing accounts in Q1 2027, then its own signing, networking and consensus in the first half of 2027. Base calls these dates targets, not commitments, and says users do not need to do anything today. On December 17, Base launched a Post-Quantum Working Group with 33 founding members across wallets, exchanges and DeFi, including Coinbase, Ledger, Phantom, Privy, Fireblocks, Uniswap and Aave. It starts in January: members will map what must change by the end of January, test once Base testnet supports post-quantum accounts, and aim to support the mainnet launch. Joining is voluntary and non-binding, and the promised technical spec has not been published yet. As a rollup, Base also depends on Ethereum's upgrade.",
      url: "https://www.base.org/blog/post-quantum-roadmap" },
    extra: "The same key works on every EVM chain, so a key revealed on Ethereum or any other L2 is revealed for Base too. Passkey-based smart wallets use a different curve, secp256r1, which a quantum computer could also break." },
  { slug: "arbitrum", name: "Arbitrum", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "roadmap", scheme: "leanSPHINCS (preferred candidate)", status: "Target H1 2027",
      note: "Offchain Labs, the team behind Arbitrum, published a post-quantum roadmap on December 17, 2026. Most users would register a new signing key through their existing wallet and keep the same address and balances. Registration opens with the upgrade that brings Ethereum's Hegotá changes to Arbitrum, aimed at the first half of 2027 with no exact date. ECDSA would be switched off later, possibly after 2027, by each chain's governance. The plan needs Arbitrum DAO approval, and users do not need to do anything today.",
      url: "https://www.theblock.co/news/ecosystems/2026-12-17-arbitrum-developer-targets-2027-for-post-quantum-upgrades-that-would-let-users-keep-their-wallet-addresses-455922" },
    extra: "The same key works on every EVM chain, so a key revealed on Ethereum or any other L2 is revealed for Arbitrum too. As a rollup, Arbitrum also depends on Ethereum's own upgrade." },
  { slug: "x-layer", name: "X Layer", signsWith: "ECDSA on the secp256k1 curve, like Ethereum", family: "evm", scan: "ETH",
    own: { group: "research", scheme: "ML-DSA and SLH-DSA checks (testnet)", status: "Testnet demo · no account plan",
      note: "X Layer, OKX's zk rollup on Ethereum, runs a post-quantum transfer demo on its testnet. It has no published plan for native post-quantum accounts. As a rollup, it also depends on Ethereum's upgrade.",
      url: "https://web3.okx.com/xlayer/pqc-sign" },
    verdictText: "X Layer has a post-quantum demo on testnet, but no published plan for native post-quantum accounts. Accounts use the same ECDSA keys as Ethereum, and as a rollup it also depends on Ethereum's upgrade.",
    extra: "Our scanner doesn't check X Layer itself, but the same key works on every EVM chain, so a key revealed elsewhere is revealed here too." },
];

export const rowFor = (p: ChainProfile): TrackerRow => p.tracker
  ? TRACKER.find(r => r.name === p.tracker)!
  : { name: p.name, chain: p.name, group: p.own!.group, scheme: p.own!.scheme, status: p.own!.status, note: p.own!.note, url: p.own!.url, existingChain: true, keywords: [] };
export const profileBySlug = (slug: string) => CHAIN_PROFILES.find(p => p.slug === slug);
export const slugForTracker = (trackerName: string) => CHAIN_PROFILES.find(p => p.tracker && p.tracker === trackerName)?.slug ?? null;

const plain = (scheme: string) => scheme.replace(/ \([^)]*\)$/, "");

export function verdict(p: ChainProfile): { short: string; color: string; text: string } {
  const r = rowFor(p);
  const base = verdictBase(p, r);
  return p.verdictText ? { ...base, text: p.verdictText } : base;
}

function verdictBase(p: ChainProfile, r: TrackerRow): { short: string; color: string; text: string } {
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
  if (p.exposureText) return p.exposureText;
  switch (p.family) {
    case "hashed": return "Addresses are derived from a hash of the public key, so the key stays hidden until the account signs its first transaction. After that, it is public for good.";
    case "btc": return "Most address types hide the public key behind a hash until the address spends. After that, the key is public for good.";
    case "evm": return "An address hides its public key until its first outgoing transaction. After that, the key is public for good.";
    case "ed25519-addr": return "The address is the public key itself, so every account's key is visible from the start.";
    case "hashed-ed25519": return "Addresses are derived from a hash of the public key, which becomes visible once the account signs its first transaction.";
    case "pq-native": return "Keys use post-quantum signatures, so a visible public key does not help a quantum attacker the way it would with today's elliptic-curve keys.";
  }
}

export function holderSteps(p: ChainProfile): string[] {
  if (p.steps) return p.steps;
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
    case "hashed": return [
      "An account that has never sent a transaction still has a hidden key, so keep long-term holdings in one and send from a separate account.",
      `Watch ${p.name}'s post-quantum plan (${r.status}) and move to quantum-safe accounts once they are available.`,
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
