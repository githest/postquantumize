"use client";
import { useState } from "react";
import { formatCount, type ScanStats } from "@/lib/stats-shared";

export default function AcquireClient({ stats }: { stats: ScanStats | null }) {
  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
        :root {
          --green:#17694a; --green-dim:rgba(23,105,74,0.35); --green-muted:rgba(23,105,74,0.08);
          --bg:#fbf9f3; --surface:#e7e0d2; --surface2:#e7e0d2; --border:rgba(23,105,74,0.12);
          --text:#2b2925; --text-dim:#6e685c;
          --font-mono:'IBM Plex Mono',ui-monospace,monospace; --font-display:'Newsreader',Georgia,serif; --accent:#c2410c; --ink:#141310;
        }
        html,body { background:var(--bg); color:var(--text); font-family:var(--font-mono); min-height:100vh; }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
        .wrap { max-width:720px; margin:0 auto; padding:40px 24px 80px; }
        .topbar { display:flex; justify-content:space-between; align-items:center; padding-bottom:24px; border-bottom:1px solid var(--border); margin-bottom:48px; }
        .wordmark { font-family:var(--font-display); font-weight:800; font-size:15px; letter-spacing:-0.01em; text-decoration:none; }
        .wm-post { color:var(--text-dim); }
        .wm-q { color:var(--accent); }
        .wm-ize { color:#141310; }
        .back-link { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; transition:color 0.2s; }
        .back-link:hover { color:var(--accent); }
        .hero { margin-bottom:40px; }
        .hero-tag { font-size:9px; letter-spacing:0.3em; text-transform:uppercase; color:var(--accent); margin-bottom:12px; display:flex; align-items:center; gap:8px; }
        .hero-tag::before { content:''; width:20px; height:1px; background:var(--accent); display:block; }
        .hero-title { font-family:var(--font-display); font-size:clamp(26px,5vw,42px); font-weight:800; color:#141310; line-height:1.1; margin-bottom:16px; }
        .hero-title span { color:var(--accent); }
        .hero-sub { font-size:12px; color:var(--text-dim); line-height:1.8; max-width:560px; }
        .stat-row { display:flex; gap:1px; background:var(--border); margin-bottom:20px; }
        .stat-cell { background:var(--surface); padding:16px 20px; flex:1; }
        .stat-val { font-family:var(--font-display); font-size:20px; font-weight:800; color:var(--accent); margin-bottom:4px; }
        .stat-lbl { font-size:9px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); }
        .section { border:1px solid var(--border); background:var(--surface); margin-bottom:20px; }
        .section-head { padding:14px 20px; border-bottom:1px solid var(--border); background:var(--surface2); }
        .section-head-label { font-size:9px; letter-spacing:0.25em; text-transform:uppercase; color:var(--text-dim); }
        .section-body { padding:20px; }
        .asset-grid { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); }
        @media (max-width:560px) { .stat-row { flex-wrap:wrap; } .stat-cell { flex:1 1 45%; padding:14px 16px; } .asset-grid { grid-template-columns:1fr; } }
        .asset-cell { background:var(--surface); padding:14px 16px; }
        .asset-cell-icon { font-size:16px; margin-bottom:6px; }
        .asset-cell-name { font-size:11px; color:#141310; margin-bottom:3px; }
        .asset-cell-desc { font-size:10px; color:var(--text-dim); line-height:1.6; }
        .form-wrap { display:flex; flex-direction:column; gap:14px; }
        .form-row { display:flex; flex-direction:column; gap:6px; }
        .form-label { font-size:9px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); }
        .form-input { background:var(--surface2); border:1px solid var(--border); color:var(--text); font-family:var(--font-mono); font-size:11px; padding:10px 12px; outline:none; transition:border-color 0.2s; width:100%; }
        .form-input:focus { border-color:var(--green-dim); }
        .form-input::placeholder { color:var(--text-dim); }
        textarea.form-input { resize:vertical; min-height:100px; }
        .form-submit { background:var(--ink); border:1px solid var(--ink); color:#fbf9f3; font-family:var(--font-mono); font-size:11px; letter-spacing:0.2em; text-transform:uppercase; padding:14px 24px; cursor:pointer; transition:all 0.2s; margin-top:4px; }
        .form-submit:hover { background:rgba(23,105,74,0.15); }
        .form-note { font-size:10px; color:var(--text-dim); line-height:1.7; }
        .success-box { border:1px solid var(--green-dim); background:var(--green-muted); padding:20px; text-align:center; }
        .success-box p { font-size:12px; color:var(--green); line-height:1.8; }
        .footer { margin-top:48px; padding-top:18px; border-top:1px solid var(--border); font-size:10px; color:var(--text-dim); }
      `}</style>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;500;600;700;800&display=swap" rel="stylesheet" />
      <div className="wrap">
        <div className="topbar">
          <a href="/" className="wordmark" style={{textDecoration:"none"}}>
            <span className="wm-post">post</span>
            <span className="wm-q">quantum</span>
            <span className="wm-ize">ize</span>
          </a>
          <a href="/" className="back-link">← Back to site</a>
        </div>
        <div className="hero">
          <div className="hero-tag">Acquisition Enquiry</div>
          <h1 className="hero-title">postquantumize<span>.com</span><br/>is available for acquisition.</h1>
          <p className="hero-sub">A working post-quantum vulnerability checker for crypto wallets, on a domain that names the category. Relevance is growing as the quantum threat to crypto moves from theory to roadmaps. Launched March 31, 2026, the same day as the Google Quantum AI paper that compressed the timeline for Q-day. Actively developed: December 2026 added a daily Quantum Threat Index with weekly reports, a PQ Map tracking 24 chains stage by stage, 30 chain pages and guides that rank on Google, and a scanner covering 28 chains.</p>
        </div>
        <div className="stat-row">
          <div className="stat-cell">
            <div className="stat-val">Mar 31</div>
            <div className="stat-lbl">Launch date</div>
          </div>
          <div className="stat-cell">
            <div className="stat-val">28</div>
            <div className="stat-lbl">Chains scanned</div>
          </div>
          <div className="stat-cell">
            <div className="stat-val">24</div>
            <div className="stat-lbl">Chains on the PQ Map</div>
          </div>
          {stats ? (
            <div className="stat-cell">
              <div className="stat-val">{formatCount(stats.total)}</div>
              <div className="stat-lbl">Wallets checked</div>
            </div>
          ) : (
            <div className="stat-cell">
              <div className="stat-val">2029</div>
              <div className="stat-lbl">Google PQC deadline</div>
            </div>
          )}
        </div>
        <div className="section">
          <div className="section-head"><div className="section-head-label">// What is included in the acquisition</div></div>
          <div className="asset-grid">
            <div className="asset-cell">
              <div className="asset-cell-name">Domain</div>
              <div className="asset-cell-desc">postquantumize.com, a premium domain with direct keyword relevance to post-quantum cryptography.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Live Product</div>
              <div className="asset-cell-desc">Fully operational Next.js app on Vercel. BTC, Solana and 26 EVM chains in one scan (Ethereum, Base, Arbitrum, BNB, HyperEVM, Robinhood Chain and more). ENS and .sol name resolution.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Full Codebase</div>
              <div className="asset-cell-desc">Complete GitHub repository. Next.js 16, Vercel, Supabase, Etherscan V2, Helius, mempool.space, public RPCs for 26 EVM chains.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Analytics Pipeline</div>
              <div className="asset-cell-desc">Privacy-first scan analytics in Supabase (chain, risk level, exposure; no wallet addresses stored), plus Vercel Web Analytics.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Setup and Handover</div>
              <div className="asset-cell-desc">Documented environment setup. Plug in your own Etherscan V2, Helius and Supabase keys and deploy on Vercel in minutes. Handover support from @james_base_eth.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Remediation Engine</div>
              <div className="asset-cell-desc">Every scan ends with tailored next steps for ETH, L2s, BTC, SOL and smart contracts, from fresh wallets to timelocked and quantum-safe vaults.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Quantum Threat Index</div>
              <div className="asset-cell-desc">A daily 0 to 100 score from five signals (key exposure, hardware progress, policy deadlines, news, chain readiness), with daily history in Supabase, weekly reports, an embeddable widget and an SVG badge.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">PQ Map</div>
              <div className="asset-cell-desc">24 chains graded stage by stage on accounts, consensus and retiring old keys, every cell linked to its source, plus a curated table of live post-quantum builds.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Search Content</div>
              <div className="asset-cell-desc">30 &quot;Is X quantum safe?&quot; chain pages and in-depth guides (Satoshi&apos;s coins, quantum-safe Bitcoin today, the BN254 warning, a quantum-safe vault walkthrough), with structured data, a sitemap and Google Search Console set up.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Post-Quantum News Hub</div>
              <div className="asset-cell-desc">Server-rendered, hourly-updated feed filtered to post-quantum stories only. Indexable by search engines.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">X Account</div>
              <div className="asset-cell-desc">@postquantumize on X, the brand's social channel for scans, Threat Index updates and the PQ Map.</div>
            </div>
            <div className="asset-cell">
              <div className="asset-cell-name">Brand Assets</div>
              <div className="asset-cell-desc">Logo, OG image, X banner, all visual assets. Full brand identity for postquantumize.com.</div>
            </div>
          </div>
        </div>
        <div className="section">
          <div className="section-head"><div className="section-head-label">// Why acquire this now</div></div>
          <div className="section-body">
            <p className="form-note" style={{marginBottom:"12px"}}>The quantum threat to crypto has moved onto real roadmaps. Google set a 2029 deadline to migrate its own systems to post-quantum cryptography. The Ethereum Foundation made post-quantum security a top priority and publishes an official roadmap. In December 2026 the Foundation declared &quot;cryptographic war mode&quot; and is targeting post-quantum security for early 2027, Bitcoin developers published their first soft-fork design, and Zcash scheduled post-quantum signatures on mainnet. About a third of all BTC, roughly 7 million, already sits in addresses whose public keys are visible on-chain (<a href="https://cryptobriefing.com/glassnode-bitcoin-public-key-exposure-quantum/" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>Glassnode, Nov 2026</a>).</p>
            <p className="form-note" style={{marginBottom:"12px"}}>postquantumize.com checks any EVM (26 chains at once), Bitcoin or Solana address for quantum exposure in real time, explains the result in plain language, and tells the owner what to do next. It pairs that with a daily Quantum Threat Index, a 24-chain PQ Map, 30 chain pages, guides and a filtered news hub: an early, search-indexed position in a category that will grow in urgency.</p>
            <p className="form-note">The product is built and the domain is owned. It needs an owner with distribution: a wallet, exchange, security firm or post-quantum project that can put it in front of users.</p>
          </div>
        </div>
        <div className="section">
          <div className="section-head"><div className="section-head-label">// Submit acquisition enquiry</div></div>
          <div className="section-body">
            <AcquireForm />
          </div>
        </div>
        <div className="footer">
          postquantumize.com · Built by <a href="https://twitter.com/james_base_eth" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@james_base_eth</a> · <a href="https://twitter.com/postquantumize" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@postquantumize</a> · Educational only. Not financial advice.
        </div>
      </div>
    </>
  );
}

function AcquireForm() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name:"", company:"", email:"", budget:"", message:"" });

  const handleSubmit = async () => {
    if (!form.name || !form.email) return;
    setLoading(true);
    try {
      await fetch("https://formspree.io/f/xjgjalvv", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: form.name,
          company: form.company,
          email: form.email,
          budget: form.budget,
          message: form.message,
          _subject: "postquantumize.com Acquisition Enquiry",
        }),
      });
    } catch {}
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) return (
    <div className="success-box">
      <p>Enquiry received. We will be in touch at {form.email} within 48 hours.<br/>Thank you for your interest in postquantumize.com.</p>
    </div>
  );

  return (
    <div className="form-wrap">
      <div className="form-row">
        <label className="form-label">Full Name *</label>
        <input className="form-input" placeholder="Your name" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
      </div>
      <div className="form-row">
        <label className="form-label">Company / Organisation</label>
        <input className="form-input" placeholder="Company name (optional)" value={form.company} onChange={e => setForm({...form, company: e.target.value})} />
      </div>
      <div className="form-row">
        <label className="form-label">Email Address *</label>
        <input className="form-input" type="email" placeholder="your@email.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
      </div>
      <div className="form-row">
        <label className="form-label">Indicative Budget</label>
        <input className="form-input" placeholder="e.g. $10,000 or open to discussion" value={form.budget} onChange={e => setForm({...form, budget: e.target.value})} />
      </div>
      <div className="form-row">
        <label className="form-label">Message</label>
        <textarea className="form-input" placeholder="Tell us about your intended use case and any questions about the acquisition." value={form.message} onChange={e => setForm({...form, message: e.target.value})} />
      </div>
      <p className="form-note">All enquiries handled directly by @james_base_eth. Responses within 48 hours.</p>
      <button className="form-submit" onClick={handleSubmit} disabled={loading}>
        {loading ? "Sending..." : "Submit Enquiry →"}
      </button>
    </div>
  );
}