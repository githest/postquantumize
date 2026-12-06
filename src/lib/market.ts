// Bitcoin market context for the Threat Index page. Shown next to the index, never fed
// into it: the score measures exposure, not price.
export interface BTCMarket {
  price: number;
  ch24: number | null;   // % change, 24 hours
  ch7: number | null;    // % change, 7 days
  ch30: number | null;   // % change, 30 days
  ath: number | null;
  fromAth: number | null; // % below all-time high (negative)
  source: "CoinGecko" | "Coinbase";
  asOf: string;
}

async function getJSON(url: string, ms = 5000): Promise<any> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal, next: { revalidate: 120 }, headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally { clearTimeout(t); }
}

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : null);

export async function getBTCMarket(): Promise<BTCMarket | null> {
  try {
    const rows = await getJSON("https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=bitcoin&price_change_percentage=24h,7d,30d");
    const d = Array.isArray(rows) ? rows[0] : null;
    const price = num(d?.current_price);
    if (price) {
      return {
        price,
        ch24: num(d.price_change_percentage_24h_in_currency) ?? num(d.price_change_percentage_24h),
        ch7: num(d.price_change_percentage_7d_in_currency),
        ch30: num(d.price_change_percentage_30d_in_currency),
        ath: num(d.ath), fromAth: num(d.ath_change_percentage),
        source: "CoinGecko", asOf: typeof d.last_updated === "string" ? d.last_updated : new Date().toISOString(),
      };
    }
  } catch { /* fall back below */ }
  try {
    const d = await getJSON("https://api.coinbase.com/v2/prices/BTC-USD/spot");
    const price = Number(d?.data?.amount);
    if (price > 0) return { price, ch24: null, ch7: null, ch30: null, ath: null, fromAth: null, source: "Coinbase", asOf: new Date().toISOString() };
  } catch { /* no data */ }
  return null;
}

// BTC price change between two dates (UTC days), for the weekly report.
export async function getBTCRange(from: string, to: string): Promise<{ open: number; close: number; change: number } | null> {
  try {
    const f = Math.floor(Date.parse(from + "T00:00:00Z") / 1000);
    const t = Math.min(Math.floor(Date.parse(to + "T23:59:59Z") / 1000), Math.floor(Date.now() / 1000));
    const d = await getJSON(`https://api.coingecko.com/api/v3/coins/bitcoin/market_chart/range?vs_currency=usd&from=${f}&to=${t}`);
    const p: [number, number][] = Array.isArray(d?.prices) ? d.prices : [];
    if (p.length < 2) return null;
    const open = p[0][1], close = p[p.length - 1][1];
    return { open, close, change: ((close - open) / open) * 100 };
  } catch { return null; }
}
