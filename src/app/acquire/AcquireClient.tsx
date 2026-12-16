"use client";
import Logo from "@/components/Logo";
import LiveGauge from "@/components/LiveGauge";
import { useEffect, useState } from "react";
import { formatCount, type ScanStats } from "@/lib/stats-shared";
import { MILESTONES } from "@/lib/milestones";

type Props = {
  stats: ScanStats | null;
  atRisk: number | null;
  btcPrice: number | null;
  qti: { score: number; label: string; ink: string } | null;
  counts: { chainPages: number; mapChains: number; ready: number; guides: number };
  renderedAt: number;
};

const GOOGLE = Date.parse("2029-12-31");
const money = (n: number) => n >= 1e12 ? `$${(n / 1e12).toFixed(2)}T` : `$${Math.round(n / 1e9)}B`;

const ASSETS: [string, string, string][] = [
  ["Domain", "postquantumize.com", "The verb of the category. Short, exact-match, and it reads as an action: post-quantumize your wallet."],
  ["Live scanner", "28 chains, one check", "Any EVM address (26 chains at once), Bitcoin or Solana, checked live for an exposed public key, with plain-language results and next steps."],
  ["Quantum Threat Index", "Daily 0 to 100 score", "Five public signals, daily history, weekly reports, an embeddable widget and an image badge other sites can carry."],
  ["PQ Map", "Every chain, stage by stage", "Accounts, consensus and retiring old keys for each chain, every cell linked to its source, updated as news lands."],
  ["Search content", "Chain pages and guides", "\"Is X quantum safe?\" pages for every tracked chain plus in-depth guides, with structured data, sitemap and Search Console set up."],
  ["Codebase", "Next.js on Vercel", "The complete repository. Plug in your own explorer keys and deploy in minutes. No exotic infrastructure."],
  ["Data", "Privacy-first analytics", "Anonymous scan counts by chain and risk level, Threat Index history and Vercel Web Analytics. No wallet addresses stored."],
  ["Brand", "Mark, look and @postquantumize", "The |pq⟩ mark, the Lab Report design, share images and the @postquantumize account on X."],
  ["Handover", "From the builder", "Setup notes and a guided handover from @james_base_eth so nothing is lost in the transfer."],
];

const NEXT: [string, string][] = [
  ["Wallet readiness directory", "\"Is MetaMask / Ledger / Phantom quantum safe?\" pages. High search demand, and it connects straight to the scanner."],
  ["Alerts and updates", "A dated updates feed with Telegram or email alerts when a chain or deadline changes. Turns one-time visitors into an audience."],
  ["API for wallets and exchanges", "The scan and the Threat Index as an API, so a wallet or exchange can flag exposed users inside its own app."],
  ["Audits and sponsorship", "Post-quantum readiness reviews for protocols, and sponsored placements from teams shipping post-quantum products."],
];

const CSS = `
*, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
:root { --bg:#f3efe6; --surface:#fbf9f3; --surface2:#ece6da; --border:#d8d0c0; --border2:#c4baa6; --text:#2b2925; --text-dim:#6e685c;
  --ink:#141310; --accent:#c2410c; --hot:#ff7a45; --green:#17694a;
  --font-mono:'IBM Plex Mono',ui-monospace,monospace; --font-display:'Newsreader',Georgia,serif; }
body { background:var(--bg); color:var(--text); font-family:var(--font-mono); }
a { color:inherit; }
.aq { max-width:1140px; margin:0 auto; padding:8px 24px 80px; }
.aq-top { display:flex; justify-content:space-between; align-items:center; padding:18px 0 22px; border-bottom:1px solid var(--border); margin-bottom:32px; }
.aq-top nav { display:flex; gap:22px; }
.aq-top nav a { position:relative; }
.aq-top nav a + a::before { content:''; position:absolute; left:-11px; top:50%; width:1px; height:11px; margin-top:-5.5px; background:#cfc7b6; }
.aq-top nav a { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; }
.aq-top nav a:hover { color:var(--ink); }
.k { font-size:10px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); margin-bottom:10px; }
.h2 { font-family:var(--font-display); font-weight:600; font-size:clamp(26px,3.2vw,38px); color:var(--ink); letter-spacing:-0.015em; line-height:1.1; margin-bottom:22px; }
.sec { margin-top:80px; }

.hero { background:#141310; color:#d8d2c4; border-top:3px solid var(--accent); padding:clamp(26px,4.5vw,56px) clamp(20px,4.5vw,56px); display:grid; grid-template-columns:minmax(0,1.25fr) minmax(0,1fr); gap:clamp(24px,4vw,56px); align-items:end; }
.hero .k { color:#9a9384; }
.hero h1 { font-family:var(--font-display); font-weight:600; font-size:clamp(34px,5vw,64px); line-height:1.02; letter-spacing:-0.025em; color:#f6f2e8; }
.hero h1 em { color:var(--hot); font-weight:500; }
.hero-sub { font-size:12.5px; line-height:1.8; color:#b8b1a2; margin-top:18px; max-width:540px; }
.hero-cta { display:flex; gap:10px; flex-wrap:wrap; margin-top:26px; }
.btn { display:inline-block; padding:14px 22px; font-family:var(--font-mono); font-size:11px; letter-spacing:0.16em; text-transform:uppercase; text-decoration:none; border:1px solid var(--hot); }
.btn-hot { background:var(--hot); color:#141310; font-weight:600; }
.btn-hot:hover { background:#f6f2e8; border-color:#f6f2e8; }
.btn-ghost { color:#f6f2e8; border-color:#4d473d; }
.btn-ghost:hover { border-color:#f6f2e8; }
.risk { border-left:1px solid #34302a; padding-left:clamp(18px,3vw,36px); }
.risk-n { font-family:var(--font-display); font-weight:600; font-size:clamp(56px,8vw,104px); line-height:0.95; color:var(--hot); letter-spacing:-0.03em; }
.risk-l { font-family:var(--font-display); font-size:clamp(16px,1.6vw,19px); line-height:1.45; color:#f6f2e8; margin-top:12px; }
.risk-s { font-size:10.5px; color:#9a9384; margin-top:10px; line-height:1.6; }

.stats { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1px; background:var(--border); border:1px solid var(--border); margin-top:32px; }
.st { background:var(--surface); padding:24px 24px 22px; }
.st-n { font-family:var(--font-display); font-weight:600; font-size:clamp(40px,5vw,60px); line-height:1; color:var(--ink); letter-spacing:-0.03em; font-variant-numeric:tabular-nums lining-nums; }
.st-n.hot { color:var(--accent); }
.st-l { font-size:11.5px; line-height:1.6; color:var(--text); margin-top:10px; }

.live { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; }
.lv { border-top:2px solid var(--ink); padding-top:16px; text-decoration:none; display:flex; flex-direction:column; gap:10px; }
.lv-t { font-family:var(--font-display); font-weight:600; font-size:21px; color:var(--ink); }
.lv-b { font-size:11.5px; line-height:1.7; color:var(--text); flex:1; }
.lv-go { font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:var(--accent); }
.lv-g { width:200px; max-width:100%; }
.lv-g svg { width:100%; height:auto; display:block; }
.lv-big { font-family:var(--font-display); font-weight:600; font-size:56px; line-height:1; color:var(--ink); letter-spacing:-0.03em; }
.lv:hover .lv-t { color:var(--accent); }

.assets { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1px; background:var(--border); border:1px solid var(--border); }
.as { background:var(--surface); padding:22px 22px 24px; }
.as-k { font-size:9.5px; letter-spacing:0.2em; text-transform:uppercase; color:var(--accent); }
.as-t { font-family:var(--font-display); font-weight:600; font-size:20px; color:var(--ink); margin:8px 0 8px; line-height:1.2; }
.as-b { font-size:11.5px; line-height:1.7; color:var(--text); }

.why { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:clamp(24px,4vw,56px); }
.why p { font-family:var(--font-display); font-size:18px; line-height:1.6; color:var(--ink); margin-bottom:14px; }
.why p small { font-family:var(--font-mono); font-size:10.5px; color:var(--text-dim); }
.tl { border-left:1px solid var(--border2); padding-left:22px; display:flex; flex-direction:column; gap:20px; }
.tl-i { position:relative; }
.tl-i::before { content:''; position:absolute; left:-28px; top:5px; width:11px; height:11px; border-radius:50%; background:var(--bg); border:2px solid var(--accent); }
.tl-d { font-size:10px; letter-spacing:0.18em; text-transform:uppercase; color:var(--accent); }
.tl-t { font-family:var(--font-display); font-weight:600; font-size:18px; color:var(--ink); margin:4px 0; }
.tl-b { font-size:11.5px; line-height:1.65; color:var(--text); }

.nx { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; }
.nx-c { border:1px solid var(--border); background:var(--surface); padding:20px 22px; }
.nx-n { font-family:var(--font-display); font-size:30px; color:var(--accent); line-height:1; }
.nx-t { font-family:var(--font-display); font-weight:600; font-size:19px; color:var(--ink); margin:10px 0 6px; }
.nx-b { font-size:11.5px; line-height:1.7; color:var(--text); }

.enq { display:grid; grid-template-columns:minmax(0,0.9fr) minmax(0,1.1fr); gap:clamp(24px,4vw,56px); background:#141310; color:#d8d2c4; border-top:3px solid var(--accent); padding:clamp(24px,4vw,48px); scroll-margin-top:20px; }
.enq h2 { font-family:var(--font-display); font-weight:600; font-size:clamp(28px,3.4vw,40px); line-height:1.1; color:#f6f2e8; letter-spacing:-0.015em; }
.enq p { font-size:12px; line-height:1.8; color:#b8b1a2; margin-top:14px; }
.form-row { margin-bottom:12px; }
.form-label { display:block; font-size:9.5px; letter-spacing:0.18em; text-transform:uppercase; color:#9a9384; margin-bottom:6px; }
.form-input { width:100%; background:#1c1a16; border:1px solid #4d473d; color:#f6f2e8; font-family:var(--font-mono); font-size:12.5px; padding:12px 13px; outline:none; }
.form-input:focus { border-color:var(--hot); }
textarea.form-input { min-height:96px; resize:vertical; }
.form-note { font-size:10.5px; color:#9a9384; margin:6px 0 14px; }
.form-submit { width:100%; padding:15px; background:var(--hot); border:none; color:#141310; font-family:var(--font-mono); font-size:11px; letter-spacing:0.18em; text-transform:uppercase; font-weight:600; cursor:pointer; }
.form-submit:hover:not(:disabled) { background:#f6f2e8; }
.success-box p { font-family:var(--font-display); font-size:19px; line-height:1.55; color:#f6f2e8; }

.foot { margin-top:48px; padding-top:18px; border-top:1px solid var(--border); font-size:10px; color:var(--text-dim); display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.foot a { color:var(--text-dim); }

@media(max-width:860px) {
  .hero, .why, .enq { grid-template-columns:minmax(0,1fr); }
  .risk { border-left:none; border-top:1px solid #34302a; padding:22px 0 0; }
  .stats, .assets, .live { grid-template-columns:minmax(0,1fr) minmax(0,1fr); }
  .nx { grid-template-columns:minmax(0,1fr); }
}
@media(max-width:560px) {
  .stats { grid-template-columns:minmax(0,1fr) minmax(0,1fr); }
  .st { padding:18px 16px; }
  .assets, .live { grid-template-columns:minmax(0,1fr); }
  .aq-top nav a:not(:last-child) { display:none; }
}
`;

export default function AcquireClient({ stats, atRisk, btcPrice, qti, counts, renderedAt }: Props) {
  const [now, setNow] = useState(renderedAt);
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60000); return () => clearInterval(id); }, []);
  const days = Math.max(0, Math.floor((GOOGLE - now) / 864e5));

  const statCells: [string, string, boolean?][] = [
    ["28", "chains checked in a single wallet scan: 26 EVM networks, Bitcoin and Solana"],
    [String(counts.chainPages), "\"Is it quantum safe?\" chain pages, built for search"],
    [String(counts.mapChains), `chains on the PQ Map, graded stage by stage. ${counts.ready} let holders use post-quantum keys today`],
    [qti ? String(qti.score) : "Daily", qti ? `on the Quantum Threat Index today (${qti.label}), recalculated every day` : "Quantum Threat Index, recalculated every day"],
    [stats ? formatCount(stats.total) : String(counts.guides), stats ? "wallets checked so far" : "in-depth guides on the stories people search for"],
    [String(days), "days left until Google's 2029 post-quantum deadline", true],
  ];

  return (
    <>
      <style>{CSS}</style>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,500&display=swap" rel="stylesheet" />
      <div className="aq">
        <div className="aq-top">
          <Logo size={20} />
          <nav>
            <a href="/tracker">PQ Map</a>
            <a href="/threat-index">Threat Index</a>
            <a href="/">Back to site</a>
          </nav>
        </div>

        {/* ── HERO ── */}
        <section className="hero">
          <div>
            <div className="k">For acquisition · postquantumize.com</div>
            <h1>The post-quantum domain, <em>with the product already built.</em></h1>
            <p className="hero-sub">A live wallet scanner, a daily Quantum Threat Index, a chain-by-chain PQ Map and a growing library of search pages, on the domain that names the category. Launched March 31, 2026 and built every week since.</p>
            <div className="hero-cta">
              <a className="btn btn-hot" href="#enquire">Make an enquiry</a>
              <a className="btn btn-ghost" href="/">See it live →</a>
            </div>
          </div>
          <div className="risk">
            <div className="k">The problem it covers</div>
            <div className="risk-n">{atRisk ? money(atRisk) : "~7M BTC"}</div>
            <div className="risk-l">in Bitcoin sits behind public keys that are already visible on-chain, first in line if a quantum computer can break them.</div>
            <div className="risk-s">About 7 million BTC (Glassnode, Nov 2026){btcPrice ? ` at today's price of $${Math.round(btcPrice).toLocaleString("en-US")}` : ""}.</div>
          </div>
        </section>

        {/* ── STATS ── */}
        <div className="stats">
          {statCells.map(([n, l, hot]) => (
            <div className="st" key={l}><div className={`st-n ${hot ? "hot" : ""}`}>{n}</div><div className="st-l">{l}</div></div>
          ))}
        </div>

        {/* ── LIVE PRODUCT ── */}
        <section className="sec">
          <div className="k">Running right now</div>
          <h2 className="h2">Not a parked domain. A working product.</h2>
          <div className="live">
            <a className="lv" href="/threat-index">
              <div className="lv-g"><LiveGauge initialScore={qti?.score ?? 60} /></div>
              <div className="lv-t">Quantum Threat Index</div>
              <div className="lv-b">One daily score for how exposed crypto is to quantum computers, with history, weekly reports and an embeddable widget.</div>
              <span className="lv-go">Open the index →</span>
            </a>
            <a className="lv" href="/#wallet">
              <div className="lv-big">28</div>
              <div className="lv-t">Wallet scanner</div>
              <div className="lv-b">Paste any address and see in seconds whether its public key is exposed, what that means and what to do next. Shareable result cards.</div>
              <span className="lv-go">Run a scan →</span>
            </a>
            <a className="lv" href="/tracker">
              <div className="lv-big">{counts.ready}<span style={{ color: "var(--text-dim)", fontSize: 32 }}> / {counts.mapChains}</span></div>
              <div className="lv-t">PQ Map</div>
              <div className="lv-b">Where every major chain stands on post-quantum accounts, consensus and retiring old keys, each cell linked to its source.</div>
              <span className="lv-go">Open the map →</span>
            </a>
          </div>
        </section>

        {/* ── ASSETS ── */}
        <section className="sec">
          <div className="k">What you get</div>
          <h2 className="h2">Everything, ready to run.</h2>
          <div className="assets">
            {ASSETS.map(([k, t, b]) => (
              <div className="as" key={k}><div className="as-k">{k}</div><div className="as-t">{t}</div><div className="as-b">{b}</div></div>
            ))}
          </div>
        </section>

        {/* ── WHY NOW ── */}
        <section className="sec">
          <div className="k">Why now</div>
          <h2 className="h2">The category now has a calendar.</h2>
          <div className="why">
            <div>
              <p>Post-quantum moved from theory to deadlines in 2026. Google set 2029 for its own migration, the Ethereum Foundation made post-quantum security a top priority, Bitcoin developers published their first soft-fork design, and Zcash scheduled post-quantum signatures on mainnet.</p>
              <p>Every deadline sends a new wave of people searching for one question: <em>is my crypto safe?</em> This site already answers it.</p>
              <p><small>Best fit: a wallet, exchange, security firm or post-quantum project with distribution.</small></p>
            </div>
            <div className="tl">
              {MILESTONES.map(m => (
                <div className="tl-i" key={m.key}>
                  <div className="tl-d">{m.when}</div>
                  <div className="tl-t">{m.title.charAt(0).toUpperCase() + m.title.slice(1)}</div>
                  <div className="tl-b">{m.line}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── UPSIDE ── */}
        <section className="sec">
          <div className="k">For the next owner</div>
          <h2 className="h2">Room to grow, already mapped out.</h2>
          <div className="nx">
            {NEXT.map(([t, b], i) => (
              <div className="nx-c" key={t}><div className="nx-n">0{i + 1}</div><div className="nx-t">{t}</div><div className="nx-b">{b}</div></div>
            ))}
          </div>
        </section>

        {/* ── ENQUIRY ── */}
        <section className="sec enq" id="enquire">
          <div>
            <div className="k" style={{ color: "#9a9384" }}>Enquiry</div>
            <h2>Interested? Let&apos;s talk.</h2>
            <p>Traffic, Search Console data, scan analytics and running costs are shared privately with serious buyers. All enquiries are handled directly by @james_base_eth, usually within 48 hours.</p>
          </div>
          <AcquireForm />
        </section>

        <div className="foot">
          <span>postquantumize.com · Built by <a href="https://x.com/james_base_eth" target="_blank" rel="noreferrer">@james_base_eth</a> · <a href="https://x.com/postquantumize" target="_blank" rel="noreferrer">@postquantumize</a></span>
          <span>Educational only. Not financial advice.</span>
        </div>
      </div>
    </>
  );
}

function AcquireForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", company: "", email: "", budget: "", message: "" });

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    setLoading(true);
    try {
      await fetch("https://formspree.io/f/xjgjalvv", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({ ...form, _subject: "postquantumize.com Acquisition Enquiry" }),
      });
    } catch {}
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) return (
    <div className="success-box">
      <p>Enquiry received. We will be in touch at {form.email} within 48 hours. Thank you for your interest in postquantumize.com.</p>
    </div>
  );

  return (
    <div>
      <div className="form-row"><label className="form-label">Name *</label><input className="form-input" placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
      <div className="form-row"><label className="form-label">Company</label><input className="form-input" placeholder="Optional" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></div>
      <div className="form-row"><label className="form-label">Email *</label><input className="form-input" type="email" placeholder="you@company.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
      <div className="form-row"><label className="form-label">Indicative budget</label><input className="form-input" placeholder="e.g. $10,000 or open to discussion" value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} /></div>
      <div className="form-row"><label className="form-label">Message</label><textarea className="form-input" placeholder="How would you use it?" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></div>
      <p className="form-note">Name and email are required.</p>
      <button className="form-submit" onClick={handleSubmit} disabled={loading}>{loading ? "Sending..." : "Send enquiry →"}</button>
    </div>
  );
}
