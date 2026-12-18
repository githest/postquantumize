import { scanAddress, EVM_CHAIN_KEYS } from "./scan";
import { extraChain } from "./scan-chains";
import { coreScore, shortAddress } from "./wallet-score";
import { fixSteps } from "./fix-steps";
import type { WalletCard } from "./share-images";
import { getLiveQTI } from "./qti-live";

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
  const xc = extraChain(c);
  if (xc) return xc.re.test(a);
  return EVM_CHAIN_KEYS.includes(c) && VALID.EVM.test(a);
}

// Reverse ENS lookup, confirmed by resolving the name forward again, so a card can only
// show a name that really points to this address. Any failure means no name.
async function ensNameFor(address: string): Promise<string | null> {
  const get = async (q: string) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3000);
    try {
      const r = await fetch(`https://api.ensideas.com/ens/resolve/${encodeURIComponent(q)}`, { signal: ctl.signal, next: { revalidate: 3600 } });
      return r.ok ? await r.json() : null;
    } finally { clearTimeout(t); }
  };
  try {
    const rev = await get(address);
    const name: unknown = rev?.name;
    if (typeof name !== "string" || !/^[a-z0-9-_.]+\.eth$/i.test(name) || name.length > 40) return null;
    const fwd = await get(name);
    return typeof fwd?.address === "string" && fwd.address.toLowerCase() === address.toLowerCase() ? name : null;
  } catch { return null; }
}

export async function buildWalletCard(c: string, a: string): Promise<WalletCard | null> {
  if (!validTarget(c, a)) return null;
  const isEVM = c !== "BTC" && c !== "SOL" && !extraChain(c);
  const [raw, ensName, qti] = await Promise.all([
    scanAddress(c, a),
    isEVM ? ensNameFor(a) : Promise.resolve(null),
    getLiveQTI().then(l => l.qti.score).catch(() => null),
  ]);
  if (!raw.success) return null;
  const scorerChain = c === "BTC" || c === "SOL" || extraChain(c) ? c : "EVM";
  const core = coreScore(scorerChain, raw, a);
  const first = fixSteps(raw.chain, raw, a)[0];
  return {
    chainName: raw.chainName || c, short: shortAddress(a), score: core.score, riskLevel: core.riskLevel,
    exposed: core.pubKeyExposed, addressType: core.addressType, nextStep: first?.title ?? "Keep this wallet receive-only",
    ensName, exposedOn: raw.exposedOn?.length ?? 0, networksChecked: raw.networksChecked?.length ?? 0, qti,
    keyNote: raw.exposureReason === "p2pk" && raw.firstOutTxTimestamp
      ? `Key public since ${new Date(raw.firstOutTxTimestamp * 1000).getUTCFullYear()} (early mining reward)`
      : raw.exposureReason === "taproot" ? "Key in the address itself (Taproot)"
      : raw.exposureReason === "address" ? "The address is the public key"
      : raw.exposureReason === "rekeyed" ? "Controlled by another key (rekeyed)" : null,
  };
}
