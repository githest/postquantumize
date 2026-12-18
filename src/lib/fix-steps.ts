import { extraChain } from "./scan-chains";
// Per-chain next steps shown after a scan and on the share card.

// ── WHAT TO DO NEXT ───────────────────────────────────────────────────────────
export interface FixStep { level: string; title: string; body: string; link?: { href: string; label: string } }

export function fixSteps(chain: string, raw: any, address: string): FixStep[] {
  if (raw.isContract) {
    return [
      { level:"Check", title:"Scan the wallets that control this contract",
        body:"The contract itself has no private key. Its admin or owner wallets do. Find them on the explorer (owner, admin or multisig signers) and scan each one here." },
      { level:"Stronger", title:"Put admin rights behind a timelocked multisig",
        body:"If one owner key is ever compromised, a timelock gives the other owners a window to see and cancel a malicious upgrade before it runs.",
        link:{ href:"https://multisig.wei.limo/", label:"multisig.software" } },
    ];
  }

  const exposed = raw.pubKeyExposed === true;
  const xc = extraChain(chain);
  if (xc) {
    if (raw.exposureReason === "rekeyed") {
      return [{ level: "Check", title: "Scan the address that controls this account",
        body: "This account is rekeyed, so its own key no longer signs. Its safety depends on the controlling address. If that one uses a Falcon post-quantum account, you are already protected." }];
    }
    if (xc.kind === "spend" && !exposed && xc.steps[0]?.level === "Simple") {
      return [{ level: "Simple", title: "Keep this address receive-only", body: `Your public key is still hidden. ${xc.key === "XRP" || xc.key === "TRX" ? "Sending any transaction" : "Spending from this address"} reveals it, so keep it for storage and do day-to-day activity from a separate one.` }, ...xc.steps.slice(1)];
    }
    return xc.steps;
  }
  const isTaproot = chain === "BTC" && address.startsWith("bc1p");
  const steps: FixStep[] = [];

  if (chain === "BTC" && raw.exposureReason === "p2pk") {
    steps.push({ level:"Simple", title:"Move early coins to a fresh SegWit address",
      body:"These coins were paid straight to the public key, so it has been visible since they were mined. If you control them, moving them to a fresh SegWit address that has never spent hides the key again behind a hash, until that address spends." });
  } else if (chain === "BTC") {
    steps.push(exposed
      ? { level:"Simple", title: isTaproot ? "Move long-term savings to a fresh SegWit address" : "Move funds to a fresh address that has never spent",
          body: isTaproot
            ? "Taproot shows your public key from the first deposit. A new bc1q address keeps the key hidden behind a hash until you spend. Use it as receive-only cold storage."
            : "Your old address has revealed its key. A brand new address keeps the key hidden behind a hash until you spend from it. Spend from it once and it is exposed too, so treat it as cold storage." }
      : { level:"Simple", title:"Keep this address receive-only",
          body:"Your public key is still hidden. Spending from this address reveals it, so keep it for storage and spend from a separate wallet." });
  }
  if (chain === "BTC") {
    steps.push({ level:"Watch", title:"Follow BIP-360",
      body:"BIP-360 proposes a new Bitcoin output type (P2MR) that removes Taproot's key path. It is a draft and not activated yet. When Bitcoin ships a post-quantum output, migrating to it is the long-term fix.",
      link:{ href:"https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki", label:"Read BIP-360" } });
    return steps;
  }

  if (chain === "SOL") {
    steps.push({ level:"Know this", title:"A fresh Solana wallet does not hide your key",
      body:"Solana addresses are the public key itself, so moving to a new wallet does not reduce quantum exposure the way it does on Bitcoin or Ethereum. Real protection will come from post-quantum signatures at the protocol or program level." });
    steps.push({ level:"Experimental", title:"Try a hash-based vault",
      body:"The Solana Winternitz Vault is an opt-in program that uses hash-based one-time signatures and rotates keys on every transfer. Advanced users only.",
      link:{ href:"https://thequantuminsider.com/2025/01/04/solana-takes-a-step-toward-pqc-era-with-quantum-resistant-vault/", label:"About the vault" } });
    return steps;
  }

  // Ethereum and EVM L2s
  steps.push(exposed
    ? { level:"Simple", title:"Move funds to a fresh wallet",
        body:"Create a new wallet with a new seed phrase, move your assets, and use it as receive-only storage. Its public key stays hidden until its first outgoing transaction." }
    : { level:"Simple", title:"Keep this wallet receive-only",
        body:"Your public key is still hidden. One outgoing transaction reveals it for good, so do your day-to-day activity from a separate wallet." });
  steps.push({ level:"Stronger", title:"Use a timelocked multisig for larger balances",
    body:"With 2-of-3 owners and a delay on every transfer, one stolen key cannot drain the wallet. The other owners get time to see and cancel a bad transaction.",
    link:{ href:"https://multisig.wei.limo/", label:"multisig.software" } });
  steps.push({ level:"Experimental", title:"Try a quantum-safe vault on testnet",
    body:"SRC Co's quantum-safe vault needs a post-quantum (SLH-DSA) signature plus your wallet signature for every action, then waits out a timelock. Sepolia testnet only for now.",
    link:{ href:"/guides/quantum-safe-vault", label:"Step-by-step guide" } });
  return steps;
}

