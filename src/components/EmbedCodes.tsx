"use client";
import { useState } from "react";

const SITE = "https://postquantumize.com";
const LINK = `<a href="${SITE}/threat-index">Quantum Threat Index</a> by postquantumize`;

export default function EmbedCodes() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [copied, setCopied] = useState<string | null>(null);
  const t = theme === "light" ? "&theme=light" : "";
  const tq = theme === "light" ? "?theme=light" : "";

  const items: { key: string; title: string; note: string; code: string; preview?: { src: string; h: number } }[] = [
    { key: "card", title: "Live widget", note: "Moving gauge, refreshes itself. For websites and blogs.",
      code: `<iframe src="${SITE}/embed/threat-index${tq}" width="300" height="260" style="border:0;max-width:100%" title="Quantum Threat Index" loading="lazy"></iframe>\n<p style="font-size:12px">${LINK}</p>`,
      preview: { src: `/embed/threat-index${tq}`, h: 260 } },
    { key: "compact", title: "Compact widget", note: "One line, for sidebars and dashboards.",
      code: `<iframe src="${SITE}/embed/threat-index?size=compact${t}" width="340" height="96" style="border:0;max-width:100%" title="Quantum Threat Index" loading="lazy"></iframe>\n<p style="font-size:12px">${LINK}</p>`,
      preview: { src: `/embed/threat-index?size=compact${t}`, h: 96 } },
    { key: "badge", title: "Image badge", note: "For newsletters, READMEs and forums that block iframes. Updates hourly.",
      code: `<a href="${SITE}/threat-index"><img src="${SITE}/api/badge/threat-index" alt="Quantum Threat Index" height="34"></a>` },
    { key: "md", title: "Markdown badge", note: "For GitHub, Notion and docs.",
      code: `[![Quantum Threat Index](${SITE}/api/badge/threat-index)](${SITE}/threat-index)` },
    { key: "api", title: "JSON API", note: "Free, no key, CORS enabled. Score, band and the five signals.",
      code: `curl ${SITE}/api/qti` },
  ];

  const copy = async (k: string, c: string) => {
    try { await navigator.clipboard.writeText(c); setCopied(k); setTimeout(() => setCopied(null), 1800); } catch { /* ignore */ }
  };

  return (
    <div className="emb">
      <div className="emb-theme">
        Widget style:
        {(["dark", "light"] as const).map(x => (
          <button key={x} className={`emb-tg ${theme === x ? "on" : ""}`} onClick={() => setTheme(x)}>{x}</button>
        ))}
      </div>
      {items.map(it => (
        <div key={it.key} className="emb-item">
          <div className="emb-h"><span className="emb-t">{it.title}</span><span className="muted">{it.note}</span></div>
          {it.preview ? <iframe src={it.preview.src} width={it.key === "compact" ? 340 : 300} height={it.preview.h} style={{ border: 0, maxWidth: "100%", marginBottom: 10 }} title={`${it.title} preview`} loading="lazy" /> : null}
          {it.key === "badge" || it.key === "md" ? <img src="/api/badge/threat-index" alt="Quantum Threat Index badge" height={34} style={{ display: "block", marginBottom: 10, maxWidth: "100%", height: "auto" }} /> : null}
          <pre className="emb-code">{it.code}</pre>
          <button className="btn" onClick={() => copy(it.key, it.code)}>{copied === it.key ? "Copied" : "Copy code"}</button>
        </div>
      ))}
    </div>
  );
}
