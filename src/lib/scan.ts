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
  exposureReason?: "spent" | "taproot" | "p2pk" | null;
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

// Early Bitcoin (mostly 2009 to 2011 mining rewards) paid straight to a public key
// ("pay to public key", P2PK) instead of to an address hash. Those coins show the key
// on-chain from day one. mempool.space files them under the key, not the 1... address,
// so we ask blockchain.info, which maps them to the matching 1... address and returns
// each output's script.
const P2PK_SCRIPT = /^(41[0-9a-f]{130}|21[0-9a-f]{66})ac$/i;
interface P2PKInfo { found: boolean; firstTs: number | null; firstHash: string | null; unspentSats: number; head: any }

async function getJSON(url: string, ms = 5000): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, next: { revalidate: 3600 } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function checkP2PK(address: string): Promise<P2PKInfo | null> {
  try {
    const base = `https://blockchain.info/rawaddr/${address}`;
    const head = await getJSON(`${base}?limit=1`);
    const n = Number(head?.n_tx) || 0;
    if (n === 0) return { found: false, firstTs: null, firstHash: null, unspentSats: 0, head };
    // P2PK payments are the oldest ones, so read the earliest 50 transactions.
    const page = n > 1 ? await getJSON(`${base}?limit=50&offset=${Math.max(0, n - 50)}`) : head;
    const txs: any[] = Array.isArray(page?.txs) ? page.txs : [];
    let firstTs: number | null = null, firstHash: string | null = null, unspentSats = 0, found = false;
    for (const tx of txs) {
      for (const o of tx.out || []) {
        if (o.addr !== address || typeof o.script !== "string" || !P2PK_SCRIPT.test(o.script)) continue;
        found = true;
        if (!o.spent) unspentSats += Number(o.value) || 0;
        if (firstTs === null || tx.time < firstTs) { firstTs = tx.time; firstHash = tx.hash; }
      }
    }
    return { found, firstTs, firstHash, unspentSats, head };
  } catch { return null; }
}

// The Genesis address receives so many small donations that public explorers refuse to
// look it up. Its exposure is historical fact: block 0 (Jan 3, 2009) paid 50 BTC
// straight to the public key behind this address.
const GENESIS = "1A1zP1eP5QGefi2DMPTfTL5SLmv7Divfna";
const GENESIS_RESULT: ScanResult = {
  success: true, chain: "BTC", chainName: "Bitcoin", dataSource: "Genesis block (block 0)", address: GENESIS,
  txCount: null, txCountCapped: false, outgoingCount: 0, balance: null, balanceTicker: "BTC",
  contractInteractions: null, firstOutTxTimestamp: 1231006505,
  firstOutTxHash: "4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b",
  pubKeyExposed: true, isContract: false, exposureReason: "p2pk",
};

async function fetchBTC(address: string): Promise<ScanResult> {
  if (address === GENESIS) return GENESIS_RESULT;
  // P2PK only exists for legacy 1... addresses.
  const [res, p2pk] = await Promise.all([
    fetch(`https://mempool.space/api/address/${address}`),
    address.startsWith("1") ? checkP2PK(address) : Promise.resolve(null),
  ]);
  let txCount: number, outputCount: number, balSats: number, source = "mempool.space";
  if (res.ok) {
    const data = await res.json();
    txCount     = data.chain_stats?.tx_count || 0;
    outputCount = data.chain_stats?.spent_txo_count || 0;
    // P2PK coins are not counted in mempool.space's address balance, so add them.
    balSats     = (data.chain_stats?.funded_txo_sum || 0) - (data.chain_stats?.spent_txo_sum || 0) + (p2pk?.unspentSats || 0);
  } else if (p2pk?.head) {
    // mempool.space refuses some very busy addresses (such as the Genesis address).
    // blockchain.info's totals already include P2PK coins.
    const h = p2pk.head;
    txCount     = Number(h.n_tx) || 0;
    outputCount = Number(h.total_sent) > 0 ? 1 : 0;
    balSats     = Number(h.final_balance) || 0;
    source      = "blockchain.info";
  } else {
    throw new Error(`Mempool HTTP ${res.status}`);
  }
  const isTaproot   = address.startsWith("bc1p");
  const isP2PK      = p2pk?.found === true;
  const exposureReason: ScanResult["exposureReason"] =
    isTaproot ? "taproot" : isP2PK ? "p2pk" : outputCount > 0 ? "spent" : null;
  return {
    success: true, chain: "BTC", chainName: "Bitcoin",
    dataSource: isP2PK && source === "mempool.space" ? "mempool.space + blockchain.info" : source, address,
    txCount, txCountCapped: false, outgoingCount: outputCount,
    balance: (balSats / 1e8).toFixed(8), balanceTicker: "BTC",
    contractInteractions: null,
    firstOutTxTimestamp: isP2PK ? p2pk!.firstTs : null, firstOutTxHash: isP2PK ? p2pk!.firstHash : null,
    // Exposed if it has spent, if it is Taproot (key in the output), or if it holds
    // early pay-to-public-key coins (key in the output since the day they were mined).
    pubKeyExposed: exposureReason !== null, isContract: false,
    exposureReason,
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
