// Wallet lookups shared by the scan API and the share card.
// No wallet address is ever stored.

import { EVM_NETWORKS, type EVMNetwork } from "./scan-networks";

const ETHERSCAN_KEY = process.env.ETHERSCAN_KEY || "";
const HELIUS_KEY    = process.env.HELIUS_KEY    || "";

const EVM_CHAINS: Record<string, { name: string; apiBase: string; ticker: string }> = {
  ETH:      { name: "Ethereum",     apiBase: "https://api.etherscan.io/v2/api?chainid=1",    ticker: "ETH"  },
};

export interface ScanResult {
  success: boolean; chain: string; chainName: string; dataSource: string;
  address: string; txCount: number | null; txCountCapped: boolean;
  outgoingCount: number | null; balance: string | null; balanceTicker: string;
  contractInteractions: number | null; firstOutTxTimestamp: number | null;
  firstOutTxHash: string | null; pubKeyExposed: boolean | null;
  isContract: boolean; error?: string;
  networksChecked?: { name: string; outgoing: number }[];
  networksFailed?: string[];
  exposedOn?: string[];
}

async function fetchEVM(address: string, chainKey: string): Promise<ScanResult> {
  const cfg = EVM_CHAINS[chainKey];
  if (!cfg) throw new Error(`Unknown chain: ${chainKey}`);
  const addr = address.toLowerCase();
  const key  = ETHERSCAN_KEY ? `&apikey=${ETHERSCAN_KEY}` : "";
  const b    = cfg.apiBase;

  // Fetch balance, nonce (outgoing tx count), and bytecode in parallel
  const [balRes, nonceRes, codeRes] = await Promise.all([
    fetch(`${b}&module=account&action=balance&address=${addr}&tag=latest${key}`),
    fetch(`${b}&module=proxy&action=eth_getTransactionCount&address=${addr}&tag=latest${key}`),
    fetch(`${b}&module=proxy&action=eth_getCode&address=${addr}&tag=latest${key}`),
  ]);

  const balData   = await balRes.json();
  const nonceData = await nonceRes.json();
  const codeData  = await codeRes.json();

  // Parse balance
  let balFmt = "0.000000";
  try {
    if (balData.result && !/^0x/.test(balData.result)) {
      const wei = parseFloat(balData.result);
      if (!isNaN(wei)) balFmt = (wei / 1e18).toFixed(6);
    }
  } catch { balFmt = "0.000000"; }

  // Parse nonce — this is the TRUE outgoing tx count, works for all wallet sizes
  let nonce = 0;
  try {
    if (nonceData.result && nonceData.result !== "0x0") {
      nonce = parseInt(nonceData.result, 16);
    }
  } catch { nonce = 0; }

  // Smart contract detection — use bytecode length > 100 to skip EIP-7702 stubs (23 bytes)
  // AND cross-check with nonce: if nonce > 0, it's definitely an EOA regardless of bytecode
  let isContract = false;
  try {
    const code = codeData.result || "0x";
    const hasRealBytecode = typeof code === "string" && code.startsWith("0x") && code.length > 100;
    // Only mark as contract if it has real bytecode AND nonce is 0
    // (contracts can't send normal transactions, so nonce stays 0)
    isContract = hasRealBytecode && nonce === 0;
  } catch { isContract = false; }

  // If it's a contract, fetch some tx data for display but don't expose-check
  if (isContract) {
    const txRes  = await fetch(`${b}&module=account&action=txlist&address=${addr}&startblock=0&endblock=99999999&page=1&offset=500&sort=asc${key}`);
    const txData = await txRes.json();
    const txs    = Array.isArray(txData.result) ? txData.result : [];
    return {
      success: true, chain: chainKey, chainName: cfg.name,
      dataSource: "api.etherscan.io", address,
      txCount: txs.length > 0 ? txs.length : null, txCountCapped: txs.length === 500,
      outgoingCount: null, balance: balFmt, balanceTicker: cfg.ticker,
      contractInteractions: null, firstOutTxTimestamp: null, firstOutTxHash: null,
      pubKeyExposed: false, isContract: true,
    };
  }

  // For EOAs — fetch up to 500 txs to get first outgoing tx details
  const txRes  = await fetch(`${b}&module=account&action=txlist&address=${addr}&startblock=0&endblock=99999999&page=1&offset=500&sort=asc${key}`);
  const txData = await txRes.json();
  const txs    = Array.isArray(txData.result) ? txData.result as any[] : [];

  // First outgoing tx from fetched batch (for timestamp/hash)
  const outgoing = txs.filter((t: any) => t.from?.toLowerCase() === addr);
  const firstOut = outgoing[0] || null;

  return {
    success: true, chain: chainKey, chainName: cfg.name,
    dataSource: "api.etherscan.io", address,
    // Use nonce as tx count (most accurate), cap display if >= 500
    txCount: nonce > 0 ? nonce : (txs.length > 0 ? txs.length : null),
    txCountCapped: txs.length === 500,
    // Nonce = exact number of outgoing txs ever sent
    outgoingCount: nonce,
    balance: balFmt, balanceTicker: cfg.ticker,
    contractInteractions: txs.filter((t: any) => t.input && t.input !== "0x").length,
    firstOutTxTimestamp: firstOut ? parseInt(firstOut.timeStamp) : null,
    firstOutTxHash: firstOut?.hash || null,
    // Key insight: if nonce > 0, public key HAS been broadcast — no exceptions
    pubKeyExposed: nonce > 0,
    isContract: false,
  };
}

async function fetchBTC(address: string): Promise<ScanResult> {
  const res = await fetch(`https://mempool.space/api/address/${address}`);
  if (!res.ok) throw new Error(`Mempool HTTP ${res.status}`);
  const data = await res.json();
  const txCount     = data.chain_stats?.tx_count || 0;
  const outputCount = data.chain_stats?.spent_txo_count || 0;
  const funded      = data.chain_stats?.funded_txo_sum || 0;
  const spent       = data.chain_stats?.spent_txo_sum || 0;
  return {
    success: true, chain: "BTC", chainName: "Bitcoin",
    dataSource: "mempool.space", address,
    txCount, txCountCapped: false, outgoingCount: outputCount,
    balance: ((funded - spent) / 1e8).toFixed(8), balanceTicker: "BTC",
    contractInteractions: null, firstOutTxTimestamp: null, firstOutTxHash: null,
    // Taproot (bc1p) outputs contain the public key itself, so they are exposed even before spending.
    pubKeyExposed: outputCount > 0 || address.startsWith("bc1p"), isContract: false,
  };
}

async function fetchSOL(address: string): Promise<ScanResult> {
  if (!HELIUS_KEY) {
    const rpcRes = await fetch("https://api.mainnet-beta.solana.com", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [address, { commitment: "confirmed" }] }),
    });
    const rpc = await rpcRes.json();
    return {
      success: true, chain: "SOL", chainName: "Solana",
      dataSource: "api.mainnet-beta.solana.com", address,
      txCount: null, txCountCapped: false, outgoingCount: null,
      balance: ((rpc.result?.value || 0) / 1e9).toFixed(6), balanceTicker: "SOL",
      contractInteractions: null, firstOutTxTimestamp: null, firstOutTxHash: null,
      // Solana addresses are Ed25519 public keys: always exposed.
      pubKeyExposed: true, isContract: false,
    };
  }
  const [balRes, txRes] = await Promise.all([
    fetch(`https://mainnet.helius-rpc.com/?api-key=${HELIUS_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "getBalance", params: [address, { commitment: "confirmed" }] }),
    }),
    fetch(`https://api.helius.xyz/v0/addresses/${address}/transactions?api-key=${HELIUS_KEY}&limit=100`),
  ]);
  const balData = await balRes.json();
  const txData  = await txRes.json();
  const txs     = Array.isArray(txData) ? txData : [];
  const firstTx = txs.length > 0 ? txs[txs.length - 1] : null;
  return {
    success: true, chain: "SOL", chainName: "Solana",
    dataSource: "api.helius.xyz", address,
    txCount: txs.length, txCountCapped: txs.length === 100,
    outgoingCount: txs.length,
    balance: ((balData.result?.value || 0) / 1e9).toFixed(6), balanceTicker: "SOL",
    contractInteractions: txs.filter((t: any) => t.type === "SWAP" || t.type === "NFT_SALE").length,
    firstOutTxTimestamp: firstTx?.timestamp || null,
    firstOutTxHash: firstTx?.signature || null,
    pubKeyExposed: true, isContract: false, // address = public key
  };
}


// Every EVM chain uses the same key and address, so one outgoing transaction on ANY of
// them reveals the public key everywhere. We read the nonce (outgoing tx count) on each
// chain from public RPC endpoints, which need no API key. First-transaction details come
// from Etherscan for Ethereum only.
export interface NetworkCheck { key: string; name: string; outgoing: number | null; hasCode: boolean }

async function rpcCall(url: string, body: unknown, ms = 4500): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body), signal: ctl.signal, cache: "no-store",
    });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function checkNetwork(net: EVMNetwork, addr: string): Promise<NetworkCheck> {
  for (const url of net.rpcs) {
    try {
      // Two plain calls in parallel (not a JSON-RPC batch, which some public endpoints reject).
      const [n, c] = await Promise.all([
        rpcCall(url, { jsonrpc: "2.0", id: 1, method: "eth_getTransactionCount", params: [addr, "latest"] }),
        rpcCall(url, { jsonrpc: "2.0", id: 2, method: "eth_getCode", params: [addr, "latest"] }),
      ]);
      if (typeof n?.result !== "string") throw new Error("bad nonce");
      const code = typeof c?.result === "string" ? c.result : "0x";
      // > 100 hex chars skips EIP-7702 delegation stubs (23 bytes).
      return { key: net.key, name: net.name, outgoing: parseInt(n.result, 16) || 0, hasCode: code.length > 100 };
    } catch { /* try the next endpoint */ }
  }
  return { key: net.key, name: net.name, outgoing: null, hasCode: false };
}

export async function checkAllEVM(address: string): Promise<NetworkCheck[]> {
  const addr = address.toLowerCase();
  return Promise.all(EVM_NETWORKS.map(n => checkNetwork(n, addr)));
}

async function fetchEVMAll(address: string): Promise<ScanResult> {
  const [nets, eth] = await Promise.all([
    checkAllEVM(address),
    fetchEVM(address, "ETH").catch(() => null), // Etherscan: balance and first-tx details on Ethereum
  ]);
  const checked  = nets.filter(n => n.outgoing !== null);
  if (checked.length === 0 && !eth) throw new Error("Could not reach any EVM network. Please try again.");
  const exposedOn = checked.filter(n => (n.outgoing || 0) > 0).map(n => n.name);
  // Etherscan's Ethereum nonce counts too, in case the Ethereum RPC failed.
  if (eth && (eth.outgoingCount || 0) > 0 && !exposedOn.includes("Ethereum")) exposedOn.unshift("Ethereum");
  const totalOut = checked.reduce((s, n) => s + (n.outgoing || 0), 0) || eth?.outgoingCount || 0;
  const exposed  = exposedOn.length > 0;
  const isContract = !exposed && (checked.some(n => n.hasCode) || !!eth?.isContract);
  return {
    success: true, chain: "EVM", chainName: "EVM chains",
    dataSource: `${checked.length} EVM networks via public RPC`, address,
    txCount: eth?.txCount ?? (totalOut || null), txCountCapped: eth?.txCountCapped ?? false,
    outgoingCount: totalOut,
    balance: eth?.balance ?? null, balanceTicker: "ETH (Ethereum)",
    contractInteractions: eth?.contractInteractions ?? null,
    firstOutTxTimestamp: eth?.firstOutTxTimestamp ?? null, firstOutTxHash: eth?.firstOutTxHash ?? null,
    pubKeyExposed: isContract ? false : exposed,
    isContract,
    networksChecked: checked.map(n => ({ name: n.name, outgoing: n.outgoing as number })),
    networksFailed: nets.filter(n => n.outgoing === null).map(n => n.name),
    exposedOn,
  };
}

export async function scanAddress(chain: string, address: string): Promise<ScanResult> {
  if (chain === "BTC") return fetchBTC(address);
  if (chain === "SOL") return fetchSOL(address);
  // Any EVM choice (and old share links like c=BASE) scans every EVM network at once.
  return fetchEVMAll(address);
}

// Accepted in share links: "EVM" plus older per-chain keys.
export const EVM_CHAIN_KEYS = ["EVM", "L2", ...EVM_NETWORKS.map(n => n.key)];
