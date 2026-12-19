"use client";
import { useEffect, useState } from "react";
import type { BTCMarket } from "@/lib/market";

// Market context beside the Threat Index. Refreshes every 2 minutes while open.
const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (n: number | null) => (n === null ? "n/a" : `${n > 0 ? "+" : ""}${n.toFixed(1)}%`);
const tone = (n: number | null) => (n === null ? "var(--text-dim)" : n < 0 ? "var(--red)" : "var(--green)");

export default function MarketPanel({ initial }: { initial: BTCMarket | null }) {
  const [m, setM] = useState(initial);
  useEffect(() => {
    const load = async () => {
      try { const r = await fetch("/api/market", { cache: "no-store" }); if (r.ok) setM(await r.json()); } catch { /* keep last */ }
    };
    if (!initial) load();
    const id = setInterval(load, 120_000);
    return () => clearInterval(id);
  }, [initial]);

  return (
    <div className="mkt">
      <div className="mkt-h"><span>// Market reaction · BTC</span><span>Context only, not part of the score</span></div>
      {m ? (
        <>
          <div className="mkt-grid">
            <div className="mkt-c"><div className="mkt-k">Price</div><div className="mkt-v" style={{ color: "var(--ink)" }}>{usd(m.price)}</div></div>
            <div className="mkt-c"><div className="mkt-k">24 hours</div><div className="mkt-v" style={{ color: tone(m.ch24) }}>{pct(m.ch24)}</div></div>
            <div className="mkt-c"><div className="mkt-k">7 days</div><div className="mkt-v" style={{ color: tone(m.ch7) }}>{pct(m.ch7)}</div></div>
            <div className="mkt-c"><div className="mkt-k">30 days</div><div className="mkt-v" style={{ color: tone(m.ch30) }}>{pct(m.ch30)}</div></div>
            <div className="mkt-c"><div className="mkt-k">From all-time high</div><div className="mkt-v" style={{ color: tone(m.fromAth) }}>{pct(m.fromAth)}</div>{m.ath ? <div className="mkt-s">ATH {usd(m.ath)}</div> : null}</div>
          </div>
          <div className="mkt-f">Price moves for many reasons, so it stays out of the index. Source: {m.source} · updated {new Date(m.asOf).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</div>
        </>
      ) : (
        <div className="mkt-f">Market data is unavailable right now.</div>
      )}
    </div>
  );
}
