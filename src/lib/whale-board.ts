import { createClient } from "@supabase/supabase-js";
import { unstable_cache } from "next/cache";
import { btcBalanceBI, fetchBTC, scanAddress, type ScanResult } from "./scan";
import { WHALES, type Whale } from "./whales";

// Runs every Whale watch wallet through the same scanner visitors use, adds prices and
// last activity, and compares with the last saved daily snapshot. Every lookup is free
// and public; any one that fails leaves its row marked "could not check" for this round.

export type WhaleStatus = "exposed" | "hidden" | "contract" | "moved" | "empty" | "unknown";

export interface WhaleRow {
  id: string; whale: Whale;
  status: WhaleStatus;
  balance: number | null; ticker: string; usd: number | null;
  reason: string;
  exposedSince: number | null;   // unix seconds, when known
  lastActive: number | null;     // unix seconds
  change: number | null;         // balance change since the previous snapshot, in coins
  changeSince: string | null;    // day of that snapshot
}

export interface WhaleBoard {
  rows: WhaleRow[];
  totals: { usd: number; exposedUsd: number; singleKeyUsd: number; exposedCount: number; checked: number; movedCount: number };
  prices: Record<string, number>;
  checkedAt: string;
}

const ETHERSCAN_KEY = process.env.ETHERSCAN_KEY || "";
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function json(url: string, init?: RequestInit, ms = 6000): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal, cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

async function prices(): Promise<Record<string, number>> {
  const px: Record<string, number> = { BTC: 0, ETH: 0, XRP: 0 };
  try {
    const d = await json("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,ripple&vs_currencies=usd");
    px.BTC = Number(d?.bitcoin?.usd) || 0; px.ETH = Number(d?.ethereum?.usd) || 0; px.XRP = Number(d?.ripple?.usd) || 0;
  } catch {}
  // Free fallback: Coinbase public spot prices, one coin at a time.
  await Promise.all(Object.keys(px).filter(k => !px[k]).map(async k => {
    try {
      const d = await json(`https://api.coinbase.com/v2/prices/${k}-USD/spot`);
      px[k] = Number(d?.data?.amount) || 0;
    } catch {}
  }));
  return px;
}

async function lastActive(w: Whale): Promise<number | null> {
  try {
    if (w.chain === "BTC") {
      const txs = await json(`https://mempool.space/api/address/${w.address}/txs`);
      const t = Array.isArray(txs) ? txs.find((x: any) => x?.status?.block_time)?.status?.block_time : null;
      return typeof t === "number" ? t : null;
    }
    if (w.chain === "ETH") {
      const txs = await etherscan(`&address=${w.address}&page=1&offset=1&sort=desc`);
      const ts = Number(txs?.[0]?.timeStamp);
      return ts > 0 ? ts : null;
    }
    if (w.chain === "XRP") {
      const d = await json("https://xrplcluster.com/", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ method: "account_tx", params: [{ account: w.address, ledger_index_min: -1, ledger_index_max: -1, limit: 1, forward: false }] }),
      });
      const tx = d?.result?.transactions?.[0];
      const date = (tx?.tx || tx?.tx_json)?.date;
      return typeof date === "number" ? date + 946684800 : null;
    }
  } catch { /* no activity date this round */ }
  return null;
}

const ETH_RPCS = ["https://ethereum-rpc.publicnode.com", "https://eth.llamarpc.com", "https://cloudflare-eth.com"];

async function rpc(method: string, params: unknown[]): Promise<any> {
  for (const url of ETH_RPCS) {
    try {
      const d = await json(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }) }, 5000);
      if (d && d.result !== undefined && !d.error) return d.result;
    } catch { /* next RPC */ }
  }
  throw new Error(`RPC ${method} failed`);
}

async function etherscan(params: string): Promise<any[] | null> {
  try {
    const key = ETHERSCAN_KEY ? `&apikey=${ETHERSCAN_KEY}` : "";
    const d = await json(`https://api.etherscan.io/v2/api?chainid=1&module=account&action=txlist${params}${key}`);
    if (Array.isArray(d?.result)) return d.result;
    console.error("[whales] etherscan:", d?.message, typeof d?.result === "string" ? d.result : "");
  } catch (e: any) { console.error("[whales] etherscan failed:", e?.message); }
  return null;
}

// Ethereum facts come from public RPC (balance, sent count, code). Etherscan only adds
// the date of the first outgoing transaction, and its failure never changes the status.
async function scanETH(w: Whale): Promise<ScanResult> {
  const a = w.address.toLowerCase();
  const [balHex, nonceHex, code] = await Promise.all([
    rpc("eth_getBalance", [a, "latest"]), rpc("eth_getTransactionCount", [a, "latest"]), rpc("eth_getCode", [a, "latest"]),
  ]);
  const balance = Number(BigInt(balHex)) / 1e18;
  const nonce = parseInt(nonceHex, 16) || 0;
  const delegated = typeof code === "string" && code.toLowerCase().startsWith("0xef0100"); // EIP-7702 stub
  const isContract = typeof code === "string" && code.length > 100 && !delegated;
  let firstOut: number | null = null;
  if (!isContract && nonce > 0) {
    const txs = await etherscan(`&address=${a}&startblock=0&endblock=99999999&page=1&offset=100&sort=asc`);
    const first = txs?.find((t: any) => t.from?.toLowerCase() === a);
    firstOut = first ? Number(first.timeStamp) || null : null;
  }
  return {
    success: true, chain: "ETH", chainName: "Ethereum", dataSource: "Ethereum public RPC", address: w.address,
    txCount: null, txCountCapped: false, outgoingCount: nonce, balance: balance.toFixed(6), balanceTicker: "ETH",
    contractInteractions: null, firstOutTxTimestamp: firstOut, firstOutTxHash: null,
    pubKeyExposed: isContract ? false : nonce > 0, isContract, exposureReason: !isContract && nonce > 0 ? "spent" : null,
  };
}

async function scan(w: Whale): Promise<ScanResult | null> {
  try {
    if (w.chain === "BTC") {
      const r = await fetchBTC(w.address);
      // Its exposure is history, so if the early-coin lookup was busy, take the balance
      // (P2PK coins included) from blockchain.info's light endpoint instead.
      if (w.knownP2PK && r.exposureReason !== "p2pk") {
        const b = await btcBalanceBI(w.address);
        if (!b) return { ...r, exposureReason: null };
        return { ...r, balance: (b.sats / 1e8).toFixed(8), txCount: b.txCount, pubKeyExposed: true, exposureReason: "p2pk", firstOutTxTimestamp: w.minedAt ?? null, dataSource: "blockchain.info" };
      }
      return r;
    }
    if (w.chain === "ETH") return await scanETH(w);
    return await scanAddress(w.chain, w.address);
  } catch (e: any) { console.error(`[whales] ${w.id}:`, e?.message); return null; }
}

const fmtDate = (ts: number) => new Date(ts * 1000).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

function describe(w: Whale, r: ScanResult | null): { status: WhaleStatus; reason: string; exposedSince: number | null } {
  if (!r || !r.success) return { status: "unknown", reason: "Could not be checked this round. It will be tried again at the next refresh.", exposedSince: null };
  const bal = Number(r.balance) || 0;
  // Coins mined straight to a public key are only counted when the early-history lookup
  // answers. If it did not, the balance would be wrong too, so the row waits for next round.
  if (w.knownP2PK && r.exposureReason !== "p2pk") return { status: "unknown", reason: "The early-coin lookup did not answer this round. It will be tried again at the next refresh.", exposedSince: null };
  if (w.migrated && bal < 1) return { status: "moved", reason: w.migrated.note, exposedSince: null };
  if (r.isContract) {
    if (w.id === "beacon-deposit") return { status: "contract", reason: "No single key. The ETH here is secured by validators' BLS keys, which a quantum computer could also break. Ethereum plans to replace them with hash-based keys.", exposedSince: null };
    return { status: "contract", reason: "A smart contract with no single key. It is only as safe as the keys of the people who control it.", exposedSince: null };
  }
  if (r.pubKeyExposed && r.balance !== null && bal < (w.chain === "BTC" ? 0.01 : w.chain === "ETH" ? 0.1 : 100)) {
    return { status: "empty", reason: "Emptied. Its key is exposed, but its coins have already moved elsewhere.", exposedSince: r.firstOutTxTimestamp ?? null };
  }
  if (r.pubKeyExposed) {
    const since = r.firstOutTxTimestamp ?? null;
    const when = since ? ` on ${fmtDate(since)}` : "";
    const multi = w.chain === "BTC" && (w.address.startsWith("3") || w.address.length > 50);
    const reason =
      r.exposureReason === "p2pk" ? `Paid straight to its public key when it was mined${when}, the 2009 address format.`
      : r.exposureReason === "taproot" ? "A Taproot address: the key is part of the address itself."
      : multi ? `Its signers' keys were revealed the first time it sent coins${when}.`
      : `Its key was revealed the first time it sent coins${when}.`;
    return { status: "exposed", reason, exposedSince: since };
  }
  if (r.pubKeyExposed === null) return { status: "unknown", reason: "Too much history to confirm this round.", exposedSince: null };
  return { status: "hidden", reason: "It has only ever received. Its key has never appeared on-chain.", exposedSince: null };
}

// ── Daily snapshots (Supabase table whale_snapshots; optional) ────────────
function db() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

async function previousSnapshot(today: string): Promise<{ day: string; bal: Record<string, number> } | null> {
  const client = db();
  if (!client) return null;
  try {
    const { data: last } = await client.from("whale_snapshots").select("day").lt("day", today).order("day", { ascending: false }).limit(1);
    const day = last?.[0]?.day;
    if (!day) return null;
    const { data } = await client.from("whale_snapshots").select("id,balance").eq("day", day);
    const bal: Record<string, number> = {};
    for (const row of data || []) bal[row.id] = Number(row.balance);
    return { day, bal };
  } catch { return null; }
}

export async function saveWhaleSnapshot(board: WhaleBoard): Promise<string | null> {
  const client = db();
  if (!client) return "Supabase not configured";
  const day = board.checkedAt.slice(0, 10);
  const rows = board.rows.filter(r => r.balance !== null).map(r => ({ day, id: r.id, balance: r.balance, exposed: r.status === "exposed" }));
  const { error } = await client.from("whale_snapshots").upsert(rows, { onConflict: "day,id" });
  return error ? error.message : null;
}

export async function computeWhaleBoard(): Promise<WhaleBoard> {
  const checkedAt = new Date().toISOString();
  const [px, prev] = await Promise.all([prices(), previousSnapshot(checkedAt.slice(0, 10))]);

  // Etherscan's free tier allows a few calls a second, so Ethereum wallets go one at a time.
  const eth = WHALES.filter(w => w.chain === "ETH");
  const rest = WHALES.filter(w => w.chain !== "ETH");
  const results = new Map<string, { r: ScanResult | null; active: number | null }>();
  const ethRun = (async () => {
    for (const w of eth) {
      const r = await scan(w);
      const active = await lastActive(w);
      results.set(w.id, { r, active });
      await sleep(400);
    }
  })();
  const restRun = Promise.all(rest.map(async w => {
    const [r, active] = await Promise.all([scan(w), lastActive(w)]);
    results.set(w.id, { r, active });
  }));
  await Promise.all([ethRun, restRun]);

  const rows: WhaleRow[] = WHALES.map(w => {
    const { r, active } = results.get(w.id) ?? { r: null, active: null };
    const d = describe(w, r);
    const balance = r?.success && r.balance !== null && d.status !== "unknown" ? Number(r.balance) : null;
    const usd = balance !== null && px[w.chain] ? balance * px[w.chain] : null;
    const before = prev?.bal[w.id];
    const change = balance !== null && typeof before === "number" ? balance - before : null;
    return {
      id: w.id, whale: w, status: d.status, balance, ticker: w.chain, usd,
      reason: d.reason, exposedSince: d.exposedSince, lastActive: active,
      change: change !== null && Math.abs(change) > 1e-8 ? change : change === null ? null : 0,
      changeSince: prev?.day ?? null,
    };
  });

  const checked = rows.filter(r => r.status !== "unknown");
  const totals = {
    usd: rows.reduce((s, r) => s + (r.usd || 0), 0),
    exposedUsd: rows.filter(r => r.status === "exposed").reduce((s, r) => s + (r.usd || 0), 0),
    singleKeyUsd: rows.filter(r => r.status === "exposed" || r.status === "hidden").reduce((s, r) => s + (r.usd || 0), 0),
    exposedCount: rows.filter(r => r.status === "exposed").length,
    movedCount: rows.filter(r => r.status === "moved").length,
    checked: checked.length,
  };
  return { rows, totals, prices: px, checkedAt };
}

// The page and its link card share one cached run, refreshed every 6 hours.
// A round where most lookups failed is not cached, so a bad moment is not kept for 6 hours.
const cached = unstable_cache(async () => {
  const b = await computeWhaleBoard();
  if (b.totals.checked < Math.ceil(b.rows.length / 2)) throw new Error("too few wallets checked");
  if (!b.totals.usd || !b.prices.BTC || !b.prices.ETH) throw new Error("no prices this round");
  return b;
}, ["whale-board-v4"], { revalidate: 21600, tags: ["whale-board"] });

export async function getWhaleBoard(): Promise<WhaleBoard> {
  return cached().catch(() => computeWhaleBoard());
}
