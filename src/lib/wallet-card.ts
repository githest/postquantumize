import { scanAddress, EVM_CHAIN_KEYS } from "./scan";
import { coreScore, shortAddress } from "./wallet-score";
import { fixSteps } from "./fix-steps";
import type { WalletCard } from "./share-images";

// Builds a share card by scanning the wallet on the server, so a shared result can't be
// faked by editing the link. Nothing is stored.

const VALID: Record<string, RegExp> = {
  EVM: /^0x[0-9a-fA-F]{40}$/,
  BTC: /^(1|3)[1-9A-HJ-NP-Za-km-z]{25,34}$|^bc1[02-9ac-hj-np-z]{11,87}$/,
  SOL: /^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
};

export function validTarget(c: string, a: string): boolean {
  if (c === "BTC") return VALID.BTC.test(a);
  if (c === "SOL") return VALID.SOL.test(a);
  return EVM_CHAIN_KEYS.includes(c) && VALID.EVM.test(a);
}

export async function buildWalletCard(c: string, a: string): Promise<WalletCard | null> {
  if (!validTarget(c, a)) return null;
  const raw = await scanAddress(c, a);
  if (!raw.success) return null;
  const scorerChain = c === "BTC" || c === "SOL" || c === "ETH" ? c : "L2";
  const core = coreScore(scorerChain, raw, a);
  const first = fixSteps(raw.chain, raw, a)[0];
  return {
    chainName: raw.chainName || c, short: shortAddress(a), score: core.score, riskLevel: core.riskLevel,
    exposed: core.pubKeyExposed, addressType: core.addressType, nextStep: first?.title ?? "Keep this wallet receive-only",
  };
}
