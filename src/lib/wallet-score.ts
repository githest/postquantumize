import { extraChain } from "./scan-chains";

// The wallet risk score, shared by the scanner (browser) and the share card (server),
// so a shared result always matches what the scanner showed.

export interface CoreScore {
  score: number;
  riskLevel: "HIGH" | "MEDIUM" | "LOW";
  pubKeyExposed: boolean | null;
  addressType: string;
}

// `chain` is "BTC", "SOL", or anything else for EVM (one key across every EVM chain).
export function coreScore(chain: string, addrData: any, address: string): CoreScore {
  if (addrData?.isContract) {
    return { score: 20, riskLevel: "LOW", pubKeyExposed: false, addressType: "Smart Contract (EVM)" };
  }
  let score = 40;
  let pubKeyExposed: boolean | null = null;
  let addressType: string;
  const xc = extraChain(chain);
  if (xc) {
    addressType = addrData?.exposureReason === "rekeyed" ? `${xc.name} (rekeyed)` : `${xc.name} (${xc.sig})`;
    if (addrData) {
      pubKeyExposed = addrData.pubKeyExposed ?? null;
      score = addrData.exposureReason === "rekeyed" ? 25
        : xc.utxo ? 42 + (pubKeyExposed ? 28 : 0)
        : 40 + (pubKeyExposed ? 35 : 0) + ((addrData.txCount || 0) > 50 ? 5 : 0);
      if (addrData.pqKey && !pubKeyExposed) score = 15;
    }
  } else if (chain !== "BTC") {
    addressType = chain === "SOL" ? "Solana (Ed25519)" : "EVM (all chains)";
    if (addrData) {
      // Solana addresses ARE the Ed25519 public key, so they are always exposed.
      pubKeyExposed = chain === "SOL" ? true : addrData.outgoingCount > 0;
      score = 40 + (pubKeyExposed ? 35 : 0) + ((addrData.contractInteractions || 0) > 5 ? 8 : 0) + ((addrData.txCount || 0) > 50 ? 5 : 0);
    }
  } else {
    if (addrData?.exposureReason === "p2pk") addressType = "Bitcoin early P2PK (2009 era)";
    else if (address.startsWith("1")) addressType = "Bitcoin P2PKH (Legacy)";
    else if (address.startsWith("3")) addressType = "Bitcoin P2SH (SegWit Wrapped)";
    else if (address.startsWith("bc1q")) addressType = "Bitcoin P2WPKH (Native SegWit)";
    else if (address.startsWith("bc1p")) addressType = "Bitcoin Taproot (P2TR)";
    else addressType = "Bitcoin";
    // Taproot outputs contain the public key itself: exposed from the first deposit.
    if (addrData) {
      pubKeyExposed = address.startsWith("bc1p") || addrData.exposureReason === "p2pk" ? true : addrData.pubKeyExposed;
      score = 42 + (pubKeyExposed ? 28 : 0);
    }
  }
  score = Math.min(Math.max(score, 10), 95);
  const riskLevel = score >= 70 ? "HIGH" : score >= 45 ? "MEDIUM" : "LOW";
  return { score, riskLevel, pubKeyExposed, addressType };
}

export const shortAddress = (a: string) => a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a;
