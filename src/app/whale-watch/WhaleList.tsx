"use client";
import { useMemo, useState } from "react";
import type { WhaleRow, WhaleStatus } from "@/lib/whale-board";
import type { WhaleGroup } from "@/lib/whales";

const STATUS: Record<WhaleStatus, { label: string; color: string; bg: string }> = {
  exposed:  { label: "Key exposed",     color: "#c8201b", bg: "rgba(200,32,27,0.08)" },
  hidden:   { label: "Key hidden",      color: "#17694a", bg: "rgba(23,105,74,0.08)" },
  contract: { label: "No single key",   color: "#1f6fa8", bg: "rgba(31,111,168,0.08)" },
  moved:    { label: "Moved to safety", color: "#7d4a9e", bg: "rgba(125,74,158,0.08)" },
  empty:    { label: "Emptied",         color: "#6e685c", bg: "rgba(110,104,92,0.08)" },
  unknown:  { label: "Not checked",     color: "#6e685c", bg: "rgba(110,104,92,0.08)" },
};

const CSS = `
  .wl-bar { display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; align-items:center; margin:8px 0 18px; }
  .wl-chips { display:flex; gap:8px; flex-wrap:wrap; }
  .wl-chip { font-family:var(--font-mono); font-size:10px; letter-spacing:0.12em; text-transform:uppercase; padding:8px 12px; border:1px solid var(--border); background:var(--surface); color:var(--text-dim); cursor:pointer; }
  .wl-chip b { font-weight:600; color:var(--ink); margin-left:6px; }
  .wl-chip:hover { color:var(--ink); border-color:var(--border2); }
  .wl-chip.on { background:var(--ink); color:var(--surface); border-color:var(--ink); }
  .wl-chip.on b { color:#ff7a45; }
  .wl-sort { font-family:var(--font-mono); font-size:10px; letter-spacing:0.1em; text-transform:uppercase; color:var(--text-dim); display:flex; gap:8px; align-items:center; }
  .wl-sort select { font-family:var(--font-mono); font-size:11px; padding:7px 8px; border:1px solid var(--border); background:var(--surface); color:var(--ink); }
  .wl-list { display:grid; gap:12px; }
  .wl-card { border:1px solid var(--border); background:var(--surface); padding:18px 20px; display:grid; grid-template-columns:minmax(0,1fr) 220px; gap:18px; }
  .wl-card.hot { border-left:3px solid #c2410c; }
  .wl-name { font-family:var(--font-display); font-size:22px; font-weight:600; color:var(--ink); line-height:1.15; }
  .wl-sub { font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-dim); margin:6px 0 10px; display:flex; gap:10px; flex-wrap:wrap; }
  .wl-blurb { font-size:11px; line-height:1.75; color:var(--text-dim); }
  .wl-reason { font-size:11.5px; line-height:1.75; color:var(--text); margin-top:8px; }
  .wl-links { display:flex; gap:14px; flex-wrap:wrap; margin-top:12px; font-size:10px; letter-spacing:0.08em; text-transform:uppercase; }
  .wl-links a { text-decoration:none; border-bottom:1px solid rgba(194,65,12,0.3); }
  .wl-side { display:flex; flex-direction:column; align-items:flex-end; gap:8px; text-align:right; }
  .wl-pill { font-size:9.5px; letter-spacing:0.14em; text-transform:uppercase; padding:6px 10px; font-weight:600; }
  .wl-usd { font-family:var(--font-display); font-size:28px; font-weight:600; color:var(--ink); line-height:1; }
  .wl-bal { font-size:11px; color:var(--text-dim); }
  .wl-chg { font-size:10.5px; }
  .wl-act { font-size:10px; color:var(--text-dim); }
  .wl-new { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; color:#fbf9f3; background:#c2410c; padding:4px 7px; }
  @media(max-width:640px){ .wl-card{grid-template-columns:1fr;padding:16px;} .wl-side{align-items:flex-start;text-align:left;} .wl-name{font-size:20px;} }
`;

const usdFmt = (n: number) => n >= 1e9 ? `$${(n / 1e9).toFixed(n >= 1e11 ? 0 : 1)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${Math.round(n / 1e3)}K` : `$${Math.round(n)}`;
const coinFmt = (n: number) => n >= 1000 ? Math.round(n).toLocaleString("en-US") : n >= 1 ? n.toLocaleString("en-US", { maximumFractionDigits: 2 }) : n.toLocaleString("en-US", { maximumFractionDigits: 4 });
const ago = (ts: number, now: number) => {
  const d = Math.floor((now / 1000 - ts) / 86400);
  if (d < 1) return "today";
  if (d === 1) return "yesterday";
  if (d < 60) return `${d} days ago`;
  const m = Math.floor(d / 30.4);
  if (m < 24) return `${m} months ago`;
  return `${Math.floor(d / 365)} years ago`;
};
const explorer = (c: string, a: string) => c === "BTC" ? `https://mempool.space/address/${a}` : c === "ETH" ? `https://etherscan.io/address/${a}` : `https://bithomp.com/explorer/${a}`;
const card = (c: string, a: string) => `/r?c=${c === "ETH" ? "EVM" : c}&a=${encodeURIComponent(a)}`;

type Sort = "value" | "active" | "exposed";
const sink = (r: WhaleRow) => (r.status === "empty" || r.status === "unknown" ? 1 : 0);

export default function WhaleList({ rows, groups, checkedAt }: { rows: WhaleRow[]; groups: { key: WhaleGroup; label: string }[]; checkedAt: number }) {
  const [group, setGroup] = useState<WhaleGroup | "all">("all");
  const [sort, setSort] = useState<Sort>("value");

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const r of rows) c[r.whale.group] = (c[r.whale.group] || 0) + 1;
    return c;
  }, [rows]);

  const shown = rows
    .filter(r => group === "all" || r.whale.group === group)
    .sort((a, b) => sink(a) - sink(b) ||
      (sort === "active" ? (b.lastActive || 0) - (a.lastActive || 0)
      : sort === "exposed" ? (Number(b.status === "exposed") - Number(a.status === "exposed")) || ((b.usd || 0) - (a.usd || 0))
      : (b.usd || 0) - (a.usd || 0)));

  return (
    <>
      <style>{CSS}</style>
      <div className="wl-bar">
        <div className="wl-chips" role="group" aria-label="Filter wallets">
          <button type="button" className={`wl-chip${group === "all" ? " on" : ""}`} onClick={() => setGroup("all")}>All<b>{rows.length}</b></button>
          {groups.filter(g => counts[g.key]).map(g => (
            <button key={g.key} type="button" className={`wl-chip${group === g.key ? " on" : ""}`} onClick={() => setGroup(g.key)}>{g.label}<b>{counts[g.key]}</b></button>
          ))}
        </div>
        <label className="wl-sort">Sort
          <select value={sort} onChange={e => setSort(e.target.value as Sort)}>
            <option value="value">Biggest first</option>
            <option value="active">Recently active</option>
            <option value="exposed">Exposed first</option>
          </select>
        </label>
      </div>

      <div className="wl-list">
        {shown.map(r => {
          const s = STATUS[r.status];
          const recent = r.lastActive !== null && checkedAt / 1000 - r.lastActive < 7 * 86400;
          return (
            <article key={r.id} className={`wl-card${recent ? " hot" : ""}`} id={r.id}>
              <div>
                <div className="wl-name">{r.whale.name}</div>
                <div className="wl-sub">
                  <span>{r.whale.chain === "BTC" ? "Bitcoin" : r.whale.chain === "ETH" ? "Ethereum" : "XRP Ledger"}</span>
                  <span>{r.whale.ens ?? `${r.whale.address.slice(0, 8)}…${r.whale.address.slice(-6)}`}</span>
                </div>
                <div className="wl-blurb">{r.whale.blurb}</div>
                <div className="wl-reason">{r.reason}</div>
                <div className="wl-links">
                  <a href={card(r.whale.chain, r.whale.address)}>Result card →</a>
                  <a href={explorer(r.whale.chain, r.whale.address)} target="_blank" rel="noopener noreferrer">Explorer</a>
                  <a href={r.whale.migrated?.url ?? r.whale.source.url} target="_blank" rel="noopener noreferrer nofollow">Source: {r.whale.migrated ? "migration report" : r.whale.source.label}</a>
                </div>
              </div>
              <div className="wl-side">
                <span className="wl-pill" style={{ color: s.color, background: s.bg }}>{s.label}</span>
                {r.usd !== null && r.usd > 0 ? <div className="wl-usd">{usdFmt(r.usd)}</div> : null}
                {r.balance !== null ? <div className="wl-bal">{coinFmt(r.balance)} {r.ticker}</div> : null}
                {r.change !== null && r.change !== 0 && r.changeSince ? (
                  <div className="wl-chg" style={{ color: r.change > 0 ? "#17694a" : "#c8201b" }}>
                    {r.change > 0 ? "+" : ""}{coinFmt(r.change)} {r.ticker} since {new Date(r.changeSince + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}
                  </div>
                ) : null}
                {recent ? <span className="wl-new">Active this week</span> : null}
                {r.lastActive !== null ? <div className="wl-act" suppressHydrationWarning>Last transaction {ago(r.lastActive, checkedAt)}</div> : null}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
