"use client";
import { useEffect, useMemo, useState } from "react";
import type { FeedItem, NewsTopic } from "@/lib/news";

const TOPIC_COLOR: Record<NewsTopic, string> = {
  bitcoin: "var(--amber)", ethereum: "var(--blue)", chains: "var(--purple)", industry: "var(--text-dim)", hardware: "var(--red)", standards: "var(--green)",
};

const NEWS_CSS = `
  .nf-chips { display:flex; gap:8px; flex-wrap:wrap; margin:6px 0 26px; }
  .nf-chip { font-family:var(--font-mono); font-size:10px; letter-spacing:0.12em; text-transform:uppercase; padding:8px 12px; border:1px solid var(--border); background:var(--surface); color:var(--text-dim); cursor:pointer; }
  .nf-chip b { font-weight:600; color:var(--ink); margin-left:6px; }
  .nf-chip:hover { color:var(--ink); border-color:var(--border2); }
  .nf-chip.on { background:var(--ink); color:var(--surface); border-color:var(--ink); }
  .nf-chip.on b { color:#ff7a45; }
  .nf-day { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin:30px 0 10px; display:flex; align-items:center; gap:12px; }
  .nf-day::after { content:''; flex:1; height:1px; background:var(--border); }
  .nf-list { border:1px solid var(--border); background:var(--surface); }
  .nf-item { display:grid; grid-template-columns:118px 1fr; gap:18px; padding:16px 18px; border-bottom:1px solid var(--border); }
  .nf-item:last-child { border-bottom:none; }
  .nf-topic { font-size:9px; letter-spacing:0.16em; text-transform:uppercase; padding-top:4px; display:flex; align-items:flex-start; gap:7px; }
  .nf-topic i { width:7px; height:7px; border-radius:50%; flex:none; margin-top:2px; }
  .nf-title { font-family:var(--font-display); font-size:19px; font-weight:600; line-height:1.25; color:var(--ink); text-decoration:none; }
  .nf-title:hover { color:var(--accent); }
  .nf-sum { font-size:11px; line-height:1.7; color:var(--text-dim); margin-top:6px; }
  .nf-meta { display:flex; flex-wrap:wrap; gap:6px 14px; align-items:center; margin-top:9px; font-size:10px; color:var(--text-dim); }
  .nf-meta a { color:var(--accent); text-decoration:none; border-bottom:1px solid rgba(194,65,12,0.3); }
  .nf-meta a:hover { border-color:var(--accent); }
  .nf-empty { padding:28px 18px; font-size:11px; color:var(--text-dim); }
  @media(max-width:640px){ .nf-item{grid-template-columns:1fr;gap:6px;padding:14px;} .nf-title{font-size:17px;} }
`;

const dayKey = (iso: string) => iso.slice(0, 10);
const dayLabel = (key: string, today: string, yesterday: string) =>
  key === today ? "Today" : key === yesterday ? "Yesterday"
  : new Date(key + "T12:00:00Z").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

export default function NewsList({ items, topics, renderedAt }: { items: FeedItem[]; topics: { key: NewsTopic; label: string }[]; renderedAt: number }) {
  const [topic, setTopic] = useState<NewsTopic | "all">("all");

  // A shared link can open a filter: /news?t=bitcoin
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    if (t && topics.some(x => x.key === t)) setTopic(t as NewsTopic);
  }, [topics]);

  const choose = (t: NewsTopic | "all") => {
    setTopic(t);
    const url = t === "all" ? "/news" : `/news?t=${t}`;
    try { window.history.replaceState(null, "", url); } catch {}
  };

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const i of items) c[i.topic] = (c[i.topic] || 0) + 1;
    return c;
  }, [items]);

  const shown = topic === "all" ? items : items.filter(i => i.topic === topic);
  const today = new Date(renderedAt).toISOString().slice(0, 10);
  const yesterday = new Date(renderedAt - 86400000).toISOString().slice(0, 10);
  const days: [string, FeedItem[]][] = [];
  for (const i of shown) {
    const k = dayKey(i.date);
    const last = days[days.length - 1];
    if (last && last[0] === k) last[1].push(i); else days.push([k, [i]]);
  }
  const label = (k: NewsTopic) => topics.find(t => t.key === k)?.label || k;

  return (
    <>
      <style>{NEWS_CSS}</style>
      <div className="nf-chips" role="group" aria-label="Filter news by topic">
        <button type="button" className={`nf-chip${topic === "all" ? " on" : ""}`} onClick={() => choose("all")}>All<b>{items.length}</b></button>
        {topics.filter(t => counts[t.key]).map(t => (
          <button key={t.key} type="button" className={`nf-chip${topic === t.key ? " on" : ""}`} onClick={() => choose(t.key)}>
            {t.label}<b>{counts[t.key] || 0}</b>
          </button>
        ))}
      </div>

      {days.length === 0 ? <div className="nf-list"><div className="nf-empty">No stories in this topic right now. New ones arrive every hour.</div></div> : null}

      {days.map(([k, list]) => (
        <section key={k}>
          <div className="nf-day" suppressHydrationWarning>{dayLabel(k, today, yesterday)}</div>
          <div className="nf-list">
            {list.map(i => (
              <article key={i.url} className="nf-item">
                <div className="nf-topic" style={{ color: TOPIC_COLOR[i.topic] }}><i style={{ background: TOPIC_COLOR[i.topic] }} />{label(i.topic)}</div>
                <div>
                  <a className="nf-title" href={i.url} target="_blank" rel="noopener noreferrer nofollow">{i.title}</a>
                  {i.summary ? <div className="nf-sum">{i.summary}</div> : null}
                  <div className="nf-meta">
                    <span>{i.source}</span>
                    {i.links.map(l => <a key={l.href} href={l.href}>{l.label} →</a>)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
