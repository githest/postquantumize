// PQ Tracker: real post-quantum builds in crypto.
// Keep this list factual. Update `status` and `TRACKER_VERIFIED` whenever you re-check a row.

export type TrackerStatus = "Mainnet" | "Testnet" | "Proposal" | "Research" | "Preview";

export interface TrackerRow {
  name: string;
  chain: string;
  scheme: string;
  status: TrackerStatus;
  note: string;
  url: string;
}

export const TRACKER_VERIFIED = "Dec 3, 2026";

export const TRACKER: TrackerRow[] = [
  {
    name: "Algorand Falcon accounts",
    chain: "Algorand",
    scheme: "Falcon-1024 (lattice)",
    status: "Mainnet",
    note: "Falcon-signed State Proofs since 2022. Falcon-authorized accounts and transactions live on mainnet.",
    url: "https://algorand.co/technology/post-quantum",
  },
  {
    name: "QRL",
    chain: "QRL (own L1)",
    scheme: "XMSS · ML-DSA-87 in 2.0",
    status: "Mainnet",
    note: "XMSS-signed mainnet since 2018. QRL 2.0 (EVM-compatible, ML-DSA-87) is on Testnet V2.",
    url: "https://www.theqrl.org/",
  },
  {
    name: "Solana Winternitz Vault",
    chain: "Solana",
    scheme: "Winternitz one-time (hash-based)",
    status: "Preview",
    note: "Opt-in open-source vault program. Generates fresh keys on every transfer. Not a network-wide upgrade.",
    url: "https://thequantuminsider.com/2025/01/04/solana-takes-a-step-toward-pqc-era-with-quantum-resistant-vault/",
  },
  {
    name: "SRC Co quantum-safe vault",
    chain: "Ethereum",
    scheme: "SLH-DSA (FIPS 205) + wallet, hybrid",
    status: "Testnet",
    note: "Multisig.software vault owned by PQExecutor. Every action needs a post-quantum and a wallet signature, then a timelock. Sepolia only, experimental.",
    url: "https://multisig.wei.limo/",
  },
  {
    name: "BIP-360 (P2MR)",
    chain: "Bitcoin",
    scheme: "Pay-to-Merkle-Root output",
    status: "Proposal",
    note: "Draft BIP merged in Feb 2026. Removes Taproot's key path to cut public key exposure. Not activated.",
    url: "https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki",
  },
  {
    name: "Quantumroot",
    chain: "Bitcoin Cash",
    scheme: "SHA-256 based (LM-OTS)",
    status: "Preview",
    note: "Developer preview of post-quantum vaults using only hash functions.",
    url: "https://bitcoincashresearch.org/t/quantumroot-quantum-secure-vaults-for-bitcoin-cash/1663",
  },
  {
    name: "Post-Quantum Ethereum",
    chain: "Ethereum",
    scheme: "Roadmap (hash-based and lattice candidates)",
    status: "Research",
    note: "Ethereum Foundation's official post-quantum roadmap and research hub.",
    url: "https://pq.ethereum.org/",
  },
];
