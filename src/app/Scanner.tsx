"use client";
import { useState, useEffect } from "react";
import type { NewsItem } from "@/lib/news";
import { formatCount, type ScanStats } from "@/lib/stats-shared";
import { fixSteps } from "@/lib/fix-steps";
import { coreScore } from "@/lib/wallet-score";
import Logo from "@/components/Logo";
import SiteNav from "@/components/SiteNav";
import DeadlineRail from "@/components/DeadlineRail";
import { GUIDES } from "@/lib/guides";
import { EXTRA_CHAINS, extraChain, detectChain, SCAN_CHAIN_COUNT } from "@/lib/scan-chains";
import LiveGauge from "@/components/LiveGauge";
import { stageOf, type StageKey } from "@/lib/stages";



const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  :root {
    --bg:#f3efe6; --surface:#fbf9f3; --surface2:#ece6da;
    --border:#d8d0c0; --border2:#c4baa6;
    --green:#17694a; --green-dim:#1f7a55; --green-muted:#e1ece4;
    --red:#c8201b; --red-muted:#f7e3df;
    --amber:#b26a00; --amber-muted:#f6ecd5;
    --blue:#1f6fa8; --purple:#7d4a9e;
    --text:#2b2925; --text-dim:#6e685c;
    --font-mono:'IBM Plex Mono',ui-monospace,monospace;
    --font-display:'Newsreader',Georgia,serif; --accent:#c2410c; --ink:#141310;
  }
  body { background:var(--bg); color:var(--text); font-family:var(--font-mono); min-height:100vh; overflow-x:hidden; }

  .scanline { display:none; pointer-events:none; position:fixed; inset:0; z-index:999; background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(23,105,74,0.012) 2px,rgba(23,105,74,0.012) 4px); }
  .noise { pointer-events:none; position:fixed; inset:0; opacity:0.025; z-index:998; background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }

  .wrapper { max-width:1140px; margin:0 auto; padding:20px 24px 80px; }

  /* ── WORDMARK NAV ── */
  .topbar {
    display:flex; align-items:center; justify-content:space-between;
    margin-bottom:40px; padding-bottom:20px; border-bottom:1px solid var(--border);
    flex-wrap:wrap; gap:10px;
  }
  .wordmark { font-family:var(--font-display); font-weight:700; font-size:18px; letter-spacing:-0.02em; line-height:1; }
  .wm-post  { color:var(--text-dim); }
  .wm-q     { color:var(--accent); }
  .wm-ize   { color:var(--ink); }
  .topbar-right { display:flex; align-items:center; gap:12px; flex-wrap:wrap; justify-content:flex-end; }
  .topbar-nav { display:flex; gap:2px; flex-wrap:wrap; }
  .topbar-tag { font-size:9px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); }
  .live-dot { display:inline-block; width:5px; height:5px; border-radius:50%; background:var(--green); animation:pulse 2s ease-in-out infinite; margin-right:6px; vertical-align:middle; }
  @keyframes pulse { 0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(23,105,74,0.4)} 50%{opacity:.6;box-shadow:0 0 0 5px rgba(23,105,74,0)} }
  .topbar-nav a { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; padding:5px 10px; border:1px solid transparent; transition:all 0.2s; }
  .topbar-nav a:hover { color:var(--ink); border-color:var(--border); }
  .topbar-nav { gap:6px; }
  .topbar-nav a { position:relative; }
  .topbar-nav a + a::before { content:''; position:absolute; left:-3px; top:50%; width:1px; height:11px; margin-top:-5.5px; background:#cfc7b6; pointer-events:none; }
  @media(max-width:600px) { .topbar-nav { gap:4px; flex-wrap:nowrap; } .topbar-nav a { padding:5px 5px; font-size:9.5px; letter-spacing:0.08em; white-space:nowrap; } .topbar-nav a + a::before { left:-3px; } }


  .site-title { font-family:var(--font-display); font-size:clamp(30px,3.6vw,46px); font-weight:800; color:var(--ink); line-height:1.05; letter-spacing:-0.02em; margin-bottom:14px; }
  .site-title span { color:var(--accent); font-style:italic; }
  .site-sub { font-size:12px; color:var(--text-dim); line-height:1.8; max-width:520px; margin-bottom:32px; }

  /* ── ALERT ── */
  .alert { border:1px solid rgba(178,106,0,0.25); background:rgba(178,106,0,0.04); padding:12px 16px; margin-bottom:28px; font-size:11px; color:var(--amber); display:flex; gap:10px; align-items:flex-start; line-height:1.65; }
  .alert a { color:var(--amber); text-decoration:underline; }

  /* ── INPUT ── */
  .input-label { font-size:10px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); margin-bottom:8px; display:block; }
  .input-row { display:flex; border:1px solid var(--border); background:var(--surface); transition:border-color 0.2s; }
  .input-row:focus-within { border-color:var(--green-dim); }
  .addr-prefix { padding:13px 12px; font-size:12px; color:var(--text-dim); border-right:1px solid var(--border); white-space:nowrap; user-select:none; }
  .addr-input { flex:1; background:transparent; border:none; outline:none; color:var(--green); font-family:var(--font-mono); font-size:12px; padding:13px 12px; caret-color:var(--green); min-width:0; }
  .addr-input::placeholder { color:var(--text-dim); }
  .chain-sel { background:var(--surface); border:none; border-left:1px solid var(--border); color:var(--text); font-family:var(--font-mono); font-size:11px; padding:0 10px; cursor:pointer; outline:none; }
  .chain-sel option { background:var(--surface); }

  .samples { margin-top:8px; display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
  .sample-label { font-size:10px; color:var(--text-dim); }
  .sample-pill { font-size:10px; padding:3px 9px; border:1px solid var(--border); color:var(--text-dim); cursor:pointer; transition:all 0.15s; background:transparent; font-family:var(--font-mono); }
  .sample-pill:hover { border-color:var(--green-dim); color:var(--green); }

  .check-btn { display:block; width:100%; margin-top:10px; padding:14px; background:var(--ink); border:1px solid var(--ink); color:var(--surface); font-family:var(--font-mono); font-size:12px; letter-spacing:0.2em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; position:relative; overflow:hidden; }
  .check-btn:hover:not(:disabled) { background:var(--accent); border-color:var(--accent); }
  .check-btn:disabled { opacity:0.55; cursor:not-allowed; }
  .check-btn.run::after { content:''; position:absolute; top:0; left:-100%; width:100%; height:100%; background:linear-gradient(90deg,transparent,rgba(23,105,74,0.1),transparent); animation:sweep 1s linear infinite; }
  @keyframes sweep { to{left:100%;} }

  /* ── SCAN PANEL ── */
  .scan-panel { border:1px solid var(--border); background:var(--surface); margin-top:18px; animation:fadeUp 0.3s ease; }
  @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  .scan-hdr { display:flex; align-items:center; justify-content:space-between; padding:9px 16px; border-bottom:1px solid var(--border); font-size:10px; letter-spacing:0.15em; text-transform:uppercase; }
  .scan-dot { width:5px; height:5px; border-radius:50%; display:inline-block; margin-right:7px; }
  .dot-run { background:var(--green); animation:pulse 1s ease-in-out infinite; }
  .dot-ok  { background:var(--green); }
  .dot-err { background:var(--red); }
  .scan-steps { padding:12px 16px; }
  .step { display:flex; align-items:flex-start; gap:10px; padding:7px 0; border-bottom:1px solid rgba(216,208,192,0.5); font-size:11px; line-height:1.5; }
  .step:last-child { border-bottom:none; padding-bottom:0; }
  .step-ic { width:14px; flex-shrink:0; text-align:center; margin-top:1px; }
  .ic-pending{color:var(--text-dim);} .ic-active{color:var(--amber);animation:blink 0.7s step-end infinite;} .ic-done{color:var(--green);} .ic-error{color:var(--red);}
  @keyframes blink{50%{opacity:0}}
  .step-body { flex:1; }
  .step-lbl { transition:color 0.2s; }
  .lbl-pending{color:var(--text-dim);} .lbl-active{color:var(--amber);} .lbl-done{color:var(--text);} .lbl-error{color:var(--red);}
  .step-det { font-size:10px; color:var(--text-dim); margin-top:2px; }
  .step-det.warn-det { color:#b45309; }
  .step-src { font-size:9px; color:var(--text-dim); white-space:nowrap; }

  /* ── RESULT ── */
  .result { margin-top:18px; animation:fadeUp 0.4s ease; }
  .status-banner { padding:20px 24px; border:1px solid; display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; }
  .banner-high{border-color:var(--red);background:var(--red-muted);}
  .banner-medium{border-color:var(--amber);background:var(--amber-muted);}
  .banner-low{border-color:var(--green-dim);background:var(--green-muted);}
  .status-tag { font-size:9px; letter-spacing:0.25em; text-transform:uppercase; margin-bottom:5px; }
  .tag-high{color:var(--red);} .tag-medium{color:var(--amber);} .tag-low{color:var(--green);}
  .status-hl { font-family:var(--font-display); font-size:clamp(22px,4vw,36px); font-weight:800; color:var(--ink); line-height:1.1; }
  .status-sub-t { font-size:11px; color:var(--text-dim); margin-top:5px; }
  .score-block { text-align:right; }
  .score-num { font-family:var(--font-display); font-size:52px; font-weight:800; line-height:1; }
  .sn-high{color:var(--red);} .sn-medium{color:var(--amber);} .sn-low{color:var(--green);}
  .score-of { font-size:16px; font-weight:400; }
  .score-lbl { font-size:9px; color:var(--text-dim); letter-spacing:0.1em; text-transform:uppercase; }

  .meter-wrap { padding:14px 24px; border:1px solid var(--border); border-top:none; background:var(--surface); }
  .meter-labels { display:flex; justify-content:space-between; font-size:9px; color:var(--text-dim); letter-spacing:0.1em; text-transform:uppercase; margin-bottom:6px; }
  .meter-track { height:4px; background:var(--border2); overflow:hidden; }
  .meter-fill { height:100%; transition:width 1.2s cubic-bezier(0.25,1,0.5,1); }
  .meter-src { font-size:9px; color:var(--text-dim); margin-top:8px; text-align:right; }

  .data-grid { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); border-top:none; }
  .dc { background:var(--surface); padding:13px 18px; }
  .dk { font-size:9px; color:var(--text-dim); letter-spacing:0.18em; text-transform:uppercase; margin-bottom:5px; }
  .dv { font-size:12px; color:var(--text); word-break:break-all; }
  .dv-exposed{color:var(--red);font-weight:bold;} .dv-safe{color:var(--green);} .dv-warn{color:var(--amber);}

  .net-box { border:1px solid var(--border); border-top:none; background:var(--surface); padding:14px 18px; }
  .net-title { font-size:11px; color:var(--text); margin-bottom:10px; line-height:1.5; }
  .net-title strong { color:var(--green); }
  .net-list { display:flex; flex-wrap:wrap; gap:5px; }
  .net-chip { font-size:9px; letter-spacing:0.08em; padding:3px 7px; border:1px solid var(--border2); color:var(--text-dim); }
  .net-hit { border-color:var(--red); color:var(--red); background:var(--red-muted); }
  .net-note { font-size:9px; color:var(--amber); margin-top:9px; }

  .exp-box { border:1px solid; border-top:none; padding:18px 22px; }
  .exp-exposed{border-color:var(--red);background:var(--red-muted);}
  .exp-safe{border-color:var(--green-dim);background:var(--green-muted);}
  .exp-unknown{border-color:var(--border);background:var(--surface);}
  .exp-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; margin-bottom:12px; }
  .et-exposed{color:var(--red);} .et-safe{color:var(--green);} .et-unknown{color:var(--text-dim);}
  .exp-row { display:flex; gap:9px; margin-bottom:8px; font-size:11px; line-height:1.6; }
  .exp-row:last-child{margin-bottom:0;}
  .exp-ico{flex-shrink:0;width:18px;}
  .exp-txt{color:var(--text);}
  .exp-txt strong{color:var(--ink);} .exp-danger{color:var(--red);} .exp-ok{color:var(--green);} .exp-hl{color:var(--amber);}

  .human-box { border:1px solid var(--border2); border-top:none; background:var(--surface2); padding:18px 22px; }
  .human-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:11px; }
  .human-body { font-size:12px; color:var(--text); line-height:1.85; }
  .human-body strong{color:var(--ink);}
  .human-src { font-size:9px; color:var(--green-dim); display:block; margin-top:10px; }

  .findings-box { border:1px solid var(--border); border-top:none; padding:16px 22px; background:var(--surface); }
  .findings-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:11px; }
  .finding { display:flex; gap:10px; padding:8px 0; border-bottom:1px solid var(--border); font-size:11px; line-height:1.6; }
  .finding:last-child{border-bottom:none;padding-bottom:0;}
  .f-ico{flex-shrink:0;width:18px;text-align:center;}
  .f-txt{color:var(--text);} .f-txt strong{color:var(--ink);}

  .cred-bar { border:1px solid var(--border); border-top:none; padding:9px 18px; background:var(--surface); display:flex; gap:18px; flex-wrap:wrap; font-size:9px; color:var(--text-dim); }
  .cred-item { display:flex; align-items:center; gap:5px; }
  .cred-dot { width:4px; height:4px; border-radius:50%; background:var(--green-dim); flex-shrink:0; }

  .actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; }
  .btn-p { flex:1; min-width:140px; padding:12px 16px; background:rgba(23,105,74,0.07); border:1px solid var(--green-dim); color:var(--green); font-family:var(--font-mono); font-size:10px; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; }
  .btn-p:hover{background:var(--green-muted);}
  .btn-g { flex:1; min-width:140px; padding:12px 16px; background:transparent; border:1px solid var(--border); color:var(--text-dim); font-family:var(--font-mono); font-size:10px; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; }
  .btn-g:hover{border-color:var(--text-dim);color:var(--text);}

  .err-box { border:1px solid rgba(200,32,27,0.3); background:var(--red-muted); padding:14px 18px; font-size:12px; color:var(--red); margin-top:16px; animation:fadeUp 0.3s ease; }

  /* ── COUNTDOWN ── */
  .countdown { border:1px solid var(--border); background:var(--surface); margin-bottom:28px; }
  .countdown-head { padding:10px 20px; border-bottom:1px solid var(--border); background:var(--surface2); display:flex; align-items:center; justify-content:space-between; }
  .countdown-label { font-size:9px; letter-spacing:0.3em; text-transform:uppercase; color:var(--text-dim); }
  .countdown-source { font-size:9px; color:var(--text-dim); opacity:0.6; }
  .countdown-body { padding:16px 20px; display:flex; align-items:center; gap:0; flex-wrap:wrap; }
  .cd-unit { display:flex; flex-direction:column; align-items:center; flex:1; min-width:60px; }
  .cd-num { font-family:var(--font-display); font-size:clamp(22px,4vw,36px); font-weight:800; color:var(--green); line-height:1; margin-bottom:4px; }
  .cd-lbl { font-size:8px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); }
  .cd-sep { font-family:var(--font-display); font-size:28px; font-weight:800; color:var(--border); padding:0 4px; margin-bottom:16px; align-self:flex-start; padding-top:4px; }
  .countdown-foot { padding:8px 20px; border-top:1px solid var(--border); font-size:10px; color:var(--text-dim); display:flex; align-items:center; gap:6px; }
  .countdown-foot a { color:var(--green-dim); text-decoration:none; }
  .countdown-foot a:hover { color:var(--green); }

  /* ── RESOURCES ── */
  .res-section { border-top:1px solid var(--border); margin-top:56px; padding-top:40px; }
  .res-eyebrow { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:16px; display:flex; align-items:center; gap:10px; }
  .res-eyebrow::after { content:''; flex:1; height:1px; background:var(--border); }
  .res-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:16px; }
  .res-card { background:var(--surface); padding:16px 18px; display:flex; flex-direction:column; gap:7px; text-decoration:none; transition:background 0.2s; }
  .res-card:hover { background:var(--surface2); }
  .res-tag { font-size:9px; letter-spacing:0.12em; text-transform:uppercase; padding:2px 7px; border:1px solid; display:inline-block; width:fit-content; }
  .res-tag-r{color:var(--purple);border-color:rgba(125,74,158,0.3);}
  .res-tag-a{color:var(--blue);border-color:rgba(31,111,168,0.3);}
  .res-tag-b{color:var(--amber);border-color:rgba(178,106,0,0.3);}
  .res-title { font-family:var(--font-display); font-size:12px; font-weight:700; color:var(--ink); line-height:1.35; }
  .res-source { font-size:10px; color:var(--text-dim); }
  .res-arrow { font-size:10px; color:var(--green-dim); margin-top:auto; padding-top:6px; }
  .res-viewall { font-family:var(--font-mono); font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; border:1px solid var(--border); padding:8px 14px; display:inline-block; transition:all 0.2s; }
  .res-viewall:hover { border-color:var(--green-dim); color:var(--green); }


  /* ── WHAT TO DO NEXT ── */
  .fix-box { border:1px solid var(--green-dim); border-top:none; background:var(--surface2); padding:18px 22px; }
  .fix-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green); margin-bottom:12px; }
  .fix-row { display:flex; gap:14px; padding:12px 0; border-bottom:1px solid var(--border); }
  .fix-row:last-child { border-bottom:none; padding-bottom:0; }
  .fix-lvl { flex-shrink:0; width:92px; font-size:9px; letter-spacing:0.15em; text-transform:uppercase; padding:3px 6px; border:1px solid; height:fit-content; text-align:center; }
  .fix-lvl-simple { color:var(--green); border-color:var(--green-dim); }
  .fix-lvl-stronger, .fix-lvl-check { color:var(--blue); border-color:rgba(31,111,168,0.35); }
  .fix-lvl-experimental { color:var(--purple); border-color:rgba(125,74,158,0.35); }
  .fix-lvl-watch, .fix-lvl-know-this { color:var(--amber); border-color:rgba(178,106,0,0.35); }
  .fix-body { flex:1; min-width:0; }
  .fix-head { font-family:var(--font-display); font-size:13px; font-weight:700; color:var(--ink); margin-bottom:4px; }
  .fix-txt { font-size:11px; color:var(--text); line-height:1.7; }
  .fix-link { display:inline-block; margin-top:6px; font-size:10px; letter-spacing:0.1em; text-transform:uppercase; color:var(--green-dim); text-decoration:none; }
  .fix-link:hover { color:var(--green); }

  /* ── SHARE MY RESULT ── */
  .share-box { border:1px solid var(--green-dim); border-top:none; background:var(--surface); padding:16px 22px; }
  .share-btns { display:flex; gap:8px; flex-wrap:wrap; }
  .share-btn { font-family:var(--font-mono); font-size:10px; letter-spacing:0.16em; text-transform:uppercase; padding:9px 14px; border:1px solid var(--green-dim); color:var(--green); background:transparent; text-decoration:none; cursor:pointer; }
  .share-btn:hover { background:rgba(23,105,74,0.08); }
  .share-note { font-size:10px; color:var(--text-dim); line-height:1.7; margin-top:10px; }

  /* ── METHODOLOGY ── */
  .method { border:1px solid var(--border); background:var(--surface); margin-top:64px; scroll-margin-top:24px; }
  .method summary { cursor:pointer; padding:12px 18px; font-size:10px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); list-style:none; }
  .method summary::-webkit-details-marker { display:none; }
  .method summary::before { content:'+ '; color:var(--accent); }
  .method[open] summary::before { content:'- '; }
  .method summary:hover { color:var(--green); }
  .method-body { padding:4px 18px 18px; font-size:11px; line-height:1.8; color:var(--text); }
  .method-body p { margin-top:10px; }
  .method-body strong { color:var(--ink); }
  .method-body ul { margin:10px 0 0 16px; }
  .method-body li { margin-bottom:4px; }
  .method-privacy { border-top:1px solid var(--border); padding-top:10px; }

  /* ── TEASERS ── */
  .teasers { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); border:1px solid var(--border); margin-top:40px; }
  .teaser { background:var(--surface); padding:20px 22px; text-decoration:none; color:var(--text); display:flex; flex-direction:column; gap:6px; transition:background 0.2s; }
  .teaser:hover { background:var(--surface2); }
  .teaser-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green-dim); }
  .teaser:first-child .teaser-big { animation:qtiPulse 3.2s ease-in-out infinite; }
  @keyframes qtiPulse { 0%,100%{opacity:1; text-shadow:0 0 0 transparent;} 50%{opacity:0.88; text-shadow:0 0 18px currentColor;} }
  @media (prefers-reduced-motion: reduce){ .teaser:first-child .teaser-big{animation:none;} }
  .teaser-big { font-family:var(--font-display); font-size:44px; font-weight:800; color:var(--ink); line-height:1; margin-top:6px; }
  .teaser-of { font-size:14px; color:var(--text-dim); font-weight:400; }
  .teaser-lbl { font-family:var(--font-display); font-size:16px; font-weight:700; }
  .teaser-counts { display:flex; flex-wrap:wrap; gap:4px 12px; font-size:10px; color:var(--text-dim); }
  .teaser-counts b { color:var(--ink); font-weight:400; }
  .teaser-txt { font-size:11px; line-height:1.7; color:var(--text-dim); margin-top:4px; }
  .teaser-go { font-size:10px; letter-spacing:0.14em; text-transform:uppercase; color:var(--green); margin-top:6px; }

  .chainlinks { margin-top:28px; }
  .chainlinks-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:10px; }
  .chainlinks-row { display:flex; flex-wrap:wrap; gap:6px; }
  .chainlinks-row a { font-size:10px; padding:5px 10px; border:1px solid var(--border); color:var(--text); text-decoration:none; }
  .chainlinks-row a:hover { border-color:var(--green-dim); color:var(--green); }

  .scan-count { font-size:10px; color:var(--text-dim); letter-spacing:0.08em; margin-top:10px; }

  .footer { margin-top:48px; padding-top:18px; border-top:1px solid var(--border); display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; }
  .footer-brand { font-family:var(--font-display); font-weight:800; font-size:13px; color:var(--green); }
  .footer-note { font-size:10px; color:var(--text-dim); }

  @media(max-width:520px) {
    .data-grid{grid-template-columns:1fr;}
    .status-banner{flex-direction:column;}
    .score-block{text-align:left;}
    .res-grid{grid-template-columns:1fr;}
    .fix-row{flex-direction:column;gap:8px;}
    .teasers{grid-template-columns:1fr;}
    .topbar-tag{display:none;}
    .topbar-nav a{padding:5px 6px;}
  }
  /* ── ACQUISITION BAR ── */
  .acq-bar { display:flex; align-items:center; gap:12px; flex-wrap:wrap; padding:9px 14px; margin-bottom:22px; border:1px solid var(--border); background:var(--surface); text-decoration:none; font-size:10.5px; color:var(--text-dim); transition:border-color .2s; }
  .acq-bar:hover { border-color:var(--accent); }
  .acq-k { font-size:9px; letter-spacing:0.25em; text-transform:uppercase; color:var(--accent); }
  .acq-t { flex:1; min-width:200px; }
  .acq-go { color:var(--green); letter-spacing:0.12em; text-transform:uppercase; font-size:9.5px; white-space:nowrap; }

  /* ── HERO ── */
  .hero { display:grid; grid-template-columns:minmax(0,1fr) 360px; gap:44px; align-items:start; }
  .hero-side { position:sticky; top:24px; display:flex; flex-direction:column; gap:1px; background:var(--border); border:1px solid var(--border); }
  .dial-card { display:block; background:var(--surface); padding:20px 20px 16px; text-decoration:none; text-align:center; transition:background .2s; }
  .dial-card:hover { background:var(--surface2); }
  .dial-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--green); text-align:left; margin-bottom:8px; }
  .dial-g svg { width:100%; height:auto; max-width:300px; }
  .dial-band { font-family:var(--font-display); font-weight:800; font-size:20px; margin-top:6px; }
  .dial-txt { font-size:10.5px; color:var(--text-dim); line-height:1.7; margin-top:8px; }
  .facts { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--border); }
  .fact { background:var(--surface); padding:14px 16px; }
  .fact-big { font-family:var(--font-display); font-weight:800; font-size:20px; color:var(--ink); line-height:1.1; }
  .fact-small { font-size:9.5px; color:var(--text-dim); line-height:1.55; margin-top:5px; }
  .cd-strip { background:var(--surface); padding:12px 16px; display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:9.5px; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-dim); }
  .cd-strip b { font-family:var(--font-display); font-size:15px; letter-spacing:0; text-transform:none; color:var(--green); font-weight:800; }
  .dial-go { background:var(--surface); padding:12px 16px; font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--green); text-decoration:none; }
  .dial-go:hover { background:var(--surface2); }

  /* ── PQ GRID ── */
  .pqgrid { margin-top:0; }
  .pqgrid-head { display:flex; justify-content:space-between; align-items:flex-end; gap:16px; flex-wrap:wrap; margin-bottom:18px; }
  .pqgrid-k { font-size:9px; letter-spacing:0.3em; text-transform:uppercase; color:var(--text-dim); margin-bottom:8px; }
  .pqgrid-t { font-family:var(--font-display); font-weight:700; font-size:clamp(22px,3vw,32px); color:var(--ink); letter-spacing:-0.01em; line-height:1.1; }
  .pqgrid-head a { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--accent); text-decoration:none; white-space:nowrap; }
  .pqgrid-tiles { display:grid; grid-template-columns:repeat(6,1fr); gap:6px; }
  .tile { position:relative; display:flex; flex-direction:column; justify-content:space-between; min-height:76px; padding:12px 12px 10px; border:1px solid var(--border); border-top-width:3px; text-decoration:none; transition:transform .15s, border-color .15s; }
  a.tile:hover { transform:translateY(-2px); }
  .tile-n { font-family:var(--font-display); font-weight:800; font-size:14px; color:var(--ink); line-height:1.15; }
  .tile-s { font-size:9px; letter-spacing:0.14em; text-transform:uppercase; margin-top:6px; }
  .tile-bars { display:flex; gap:3px; margin-top:10px; }
  .tile-bars i { flex:1; height:4px; display:block; }
  .pqgrid-legend { display:flex; flex-wrap:wrap; gap:6px 16px; margin-top:14px; font-size:9.5px; color:var(--text-dim); }
  .pqgrid-legend i { display:inline-block; width:9px; height:9px; margin-right:6px; vertical-align:-1px; }
  .pqgrid-note { font-size:9.5px; color:var(--text-dim); margin-top:8px; }
  .hero-main, .hero-side { min-width:0; }
  @media(max-width:960px) { .res-grid{grid-template-columns:1fr 1fr;} .hero{grid-template-columns:minmax(0,1fr); gap:28px;} .hero-side{position:static;} .pqgrid-tiles{grid-template-columns:repeat(4,1fr);} }
  @media(max-width:520px) { .res-grid{grid-template-columns:1fr;} .tile{min-height:64px;} .pqgrid-tiles{grid-template-columns:repeat(3,1fr);} .facts{grid-template-columns:1fr 1fr;} .acq-t{display:none;} }
  /* ── v2 homepage ── */
  .wrapper { padding-top:8px; }
  .topbar-nav a.nav-sale { color:var(--accent); }
  .ck-h { font-family:var(--font-display); font-weight:600; font-size:clamp(24px,3vw,34px); color:var(--ink); letter-spacing:-0.015em; line-height:1.15; }
  .ck-sub { font-size:12px; line-height:1.7; color:var(--text-dim); margin:8px 0 18px; max-width:620px; }
  .ck-row { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:10px; }
  .hp .input-row { background:var(--surface); border-color:var(--border2); }
  .hp .input-row:focus-within { border-color:var(--hot); }
  .hp .addr-input { color:var(--ink); font-size:13px; padding:15px 14px; caret-color:var(--hot); }
  .hp .chain-sel { background:var(--surface); color:var(--text); border-left-color:var(--border2); }
  .hp .chain-sel option { background:#1c1a16; color:#d8d2c4; }
  .hp .check-btn { margin:0; width:auto; padding:0 28px; background:var(--hot); border:1px solid var(--hot); color:var(--ink); font-weight:600; letter-spacing:0.16em; }
  .hp .check-btn:hover:not(:disabled) { background:var(--ink); border-color:var(--ink); }
  .hp .check-btn:disabled { opacity:1; background:var(--surface2); border-color:var(--border2); color:var(--text-dim); }
  .hp .check-btn.run:disabled { background:var(--hot); color:var(--ink); }
  .ck-meta { display:flex; align-items:center; gap:10px 18px; flex-wrap:wrap; margin-top:12px; }
  .ck-meta .samples { margin:0; }
  .ck-meta .scan-count { margin:0; }
  .hp .sample-pill:hover { border-color:var(--hot); color:var(--ink); }
  .ck-how { margin-left:auto; font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; border-bottom:1px solid var(--border2); }
  .ck-how:hover { color:var(--ink); }
  .scan-panel, .err-box, .result { margin-top:-40px; margin-bottom:64px; }
  .sec-k { font-size:10px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); margin-bottom:10px; }
  .stand { margin-bottom:72px; }
  .stand-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:1px; background:var(--border); border:1px solid var(--border); }
  .stand-c { background:var(--surface); padding:24px 24px 20px; text-decoration:none; display:flex; flex-direction:column; gap:10px; transition:background .2s; }
  .stand-c:hover { background:#fff; }
  .stand-g { width:190px; max-width:100%; margin:-6px 0 -4px; }
  .stand-g svg { width:100%; height:auto; display:block; }
  .stand-n { font-family:var(--font-display); font-weight:600; font-size:clamp(40px,4.4vw,56px); line-height:1; color:var(--ink); letter-spacing:-0.03em; }
  .stand-l { font-size:12px; line-height:1.65; color:var(--text); flex:1; }
  .stand-l b { font-family:var(--font-display); font-size:16px; }
  .stand-go { font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:var(--accent); }
  .next { margin-top:72px; }
  .next-row { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:18px; }
  .next-c { border-top:2px solid var(--ink); padding-top:14px; text-decoration:none; display:flex; flex-direction:column; gap:8px; }
  .next-c:hover .next-t { color:var(--accent); }
  .next-d { font-size:10px; letter-spacing:0.12em; text-transform:uppercase; color:var(--text-dim); }
  .next-t { font-family:var(--font-display); font-weight:600; font-size:20px; line-height:1.25; color:var(--ink); transition:color .2s; }
  .next-b { font-size:11.5px; line-height:1.7; color:var(--text); flex:1; }
  .whale-t { display:flex; justify-content:space-between; align-items:center; gap:18px; flex-wrap:wrap; background:var(--panel, #141310); color:#f6f2e8; border-top:3px solid #c2410c; padding:22px 24px; margin-bottom:72px; text-decoration:none; transition:transform .2s; }
  .whale-t:hover { transform:translateY(-2px); }
  .whale-t-k { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:#ff7a45; margin-bottom:8px; }
  .whale-t-h { font-family:var(--font-display); font-size:clamp(20px,3vw,28px); font-weight:600; line-height:1.2; color:#f6f2e8; }
  .whale-t-go { font-size:10.5px; letter-spacing:0.14em; text-transform:uppercase; color:#ff7a45; white-space:nowrap; }
  .latest { margin-bottom:72px; }
  .latest-list { border:1px solid var(--border); background:var(--surface); }
  .latest-i { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:18px; align-items:baseline; padding:14px 18px; border-bottom:1px solid var(--border); text-decoration:none; transition:background .2s; }
  .latest-i:last-child { border-bottom:none; }
  .latest-i:hover { background:#fff; }
  .latest-i:hover .latest-t { color:var(--accent); }
  .latest-t { font-family:var(--font-display); font-weight:600; font-size:17px; line-height:1.3; color:var(--ink); transition:color .2s; }
  .latest-s { font-size:10px; letter-spacing:0.06em; color:var(--text-dim); white-space:nowrap; }
  @media(max-width:600px){ .latest-i{grid-template-columns:minmax(0,1fr);gap:4px;padding:13px 14px;} .latest-t{font-size:16px;} .latest-s{white-space:normal;} }
  .footer-sale { font-size:10px; letter-spacing:0.1em; color:var(--accent); text-decoration:none; }
  @media(max-width:860px) {
    .stand-row, .next-row { grid-template-columns:minmax(0,1fr); }
    .stand-c { padding:20px; }
  }
  @media(max-width:600px) {
    .ck-row { grid-template-columns:minmax(0,1fr); }
    .hp .check-btn { padding:15px; width:100%; }
    .ck-how { margin-left:0; }
    .scan-panel, .err-box, .result { margin-top:-48px; }
    .tile { padding:10px 9px 8px; }
    .tile-n { font-size:13px; }
    .tile-s { font-size:7.5px; letter-spacing:0.08em; }
  }
`;

// ── DATA ──────────────────────────────────────────────────────────────────────
import { EVM_NETWORKS } from "@/lib/scan-networks";
const EVM_COUNT = EVM_NETWORKS.length;

// Does this address fit the chain the user picked? Used to auto-switch to the right chain.
function validFor(chain: string, a: string): boolean {
  if (chain === "BTC") return /^(1|3)[1-9A-HJ-NP-Za-km-z]{25,34}$|^bc1[02-9ac-hj-np-z]{11,87}$/.test(a);
  if (chain === "SOL") return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a) || /\.sol$/i.test(a);
  const xc = extraChain(chain);
  if (xc) return xc.re.test(a);
  return /^0x[0-9a-fA-F]{40}$/.test(a) || /\.eth$/i.test(a);
}

const SAMPLES: Record<string, {label:string; addr:string}[]> = {
  ETH: [
    { label:"vitalik.eth",   addr:"vitalik.eth" },
    { label:"Vitalik 0x...", addr:"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  ],
  BTC: [
    { label:"Genesis block", addr:"1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa" },
    { label:"2009 mining reward", addr:"1JaKriNjceGmggKYQkURmatQv6LXyvUiAB" },
    { label:"Taproot",       addr:"bc1p5d7rjq7g6rdk2yhzks9smlaqtedr4dekq08ge8ztwac72sfr9rusxg3297" },
  ],
  SOL: [
    { label:"Solana sample", addr:"9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM" },
  ],
};

const FALLBACK_RESOURCES = [
  { tag:"breaking", tc:"res-tag-b", title:"Post-Quantum Ethereum: Official Roadmap", src:"pq.ethereum.org · 2026", url:"https://pq.ethereum.org/" },
  { tag:"research",  tc:"res-tag-r", title:"The Post-Quantum Divergence: Risk and Readiness Across Blockchains", src:"Etherealize · Apr 2, 2026", url:"https://x.com/Etherealize_io/status/2039731174738714876" },
  { tag:"breaking", tc:"res-tag-b", title:"Grayscale: Quantum Breakthroughs Come in Sudden Leaps", src:"Grayscale Research · Apr 6, 2026", url:"https://x.com/Grayscale/status/2041204933501108698" },
  { tag:"research", tc:"res-tag-r", title:"New Research: ECDLP-256 May Break With Under 500K Qubits", src:"Google Quantum AI · Mar 31, 2026", url:"https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/" },
  { tag:"breaking", tc:"res-tag-b", title:"Ethereum Foundation: PQAI #2, the plan for Hegotá", src:"Ethereum Foundation · Dec 8, 2026", url:"https://blog.ethereum.org/2026/12/08/pqai-2" },
  { tag:"article",  tc:"res-tag-a", title:"NIST Post-Quantum Standards (FIPS 203/204/205)", src:"NIST · August 2024", url:"https://csrc.nist.gov/projects/post-quantum-cryptography" },
];

// ── RISK MODEL ────────────────────────────────────────────────────────────────
function calcRisk({ chain, addrData, address }: any) {
  const isBTC = chain === "BTC";
  let score = 40;
  let pubKeyExposed: boolean | null = null;
  let firstExposureDate: Date | null = null;
  let addressType = "";
  let findings: any[] = [];
  let humanExplanation = "";

  // Smart contract — no private key, not quantum vulnerable directly
  if (addrData?.isContract) {
    addressType = "Smart Contract (EVM)";
    score = 20;
    humanExplanation = `This is a smart contract, not a personal wallet. Smart contracts use code-based access control rather than ECDSA private keys, so they are not directly vulnerable to quantum key extraction. However, the EOA wallets that own or control this contract may be at risk. Check the owner's wallet address separately.`;
    findings = [
      { icon:"ℹ️", text:"<strong>This is a smart contract.</strong> It does not have a private key that can be extracted by a quantum computer." },
      { icon:"⚠️", text:"<strong>The controlling wallets may be at risk.</strong> EOA addresses that own this contract use ECDSA keys which are quantum-vulnerable." },
      { icon:"✅", text:"<strong>No direct quantum threat to this contract.</strong> Contract logic is secured by the Ethereum protocol, not by public-key cryptography." },
    ];
    return { score, riskLevel: "LOW", pubKeyExposed: false, firstExposureDate: null, addressType, findings, humanExplanation };
  }

  const xc = extraChain(chain);
  if (xc) {
    const core = coreScore(chain, addrData, address);
    const exp = core.pubKeyExposed;
    const rekeyed = addrData?.exposureReason === "rekeyed";
    if (addrData?.firstOutTxTimestamp) firstExposureDate = new Date(addrData.firstOutTxTimestamp * 1000);
    const why = rekeyed ? "" : exp === true ? xc.exposed : exp === false ? (xc.hidden || "") : `We could not confirm whether this ${xc.name} account has signed a transaction, so treat its key as possibly public.`;
    humanExplanation = [why, addrData?.note].filter(Boolean).join(" ");
    findings = rekeyed ? [
      { icon:"ℹ️", text:`<strong>Rekeyed account.</strong> Its own key no longer signs, so exposure depends on the controlling address.` },
    ] : exp === true ? [
      { icon:"🚨", text: xc.kind === "address" ? `<strong>The address is the public key.</strong> Visible on-chain from the day the account was created.` : `<strong>Public key on-chain.</strong> Revealed by this account's first ${xc.utxo ? "spend" : "outgoing transaction"}. Cannot be removed.` },
      { icon:"⚠️", text:`<strong>${xc.sig} is quantum-vulnerable.</strong> Shor's algorithm could derive the private key on a large enough quantum computer.` },
      { icon:"✅", text:"<strong>No immediate threat.</strong> Machines at the required scale don't exist yet." },
    ] : [
      { icon:"✅", text:"<strong>Public key not yet exposed.</strong> No outgoing activity found." },
      { icon:"⚠️", text:`<strong>${xc.sig} is still the underlying scheme.</strong> The weakness exists, it just hasn't been triggered.` },
    ];
    return { score: core.score, riskLevel: core.riskLevel, pubKeyExposed: core.pubKeyExposed, firstExposureDate, addressType: core.addressType, findings, humanExplanation };
  }

  if (!isBTC) {
    addressType = chain === "SOL" ? "Solana (Ed25519)" : "EVM (all chains)";
    if (addrData) {
      // Solana addresses ARE the Ed25519 public key, so they are always exposed.
      pubKeyExposed = chain === "SOL" ? true : addrData.outgoingCount > 0;
      if (addrData.firstOutTxTimestamp) firstExposureDate = new Date(addrData.firstOutTxTimestamp * 1000);
      score = 40 + (pubKeyExposed ? 35 : 0) + ((addrData.contractInteractions || 0) > 5 ? 8 : 0) + ((addrData.txCount || 0) > 50 ? 5 : 0);
    }
    const sig = chain === "SOL" ? "Ed25519" : "ECDSA secp256k1";
    humanExplanation = chain === "SOL"
      ? `On Solana, your wallet address is your Ed25519 public key, so it is public from the moment the wallet exists, whether or not you have sent anything. A quantum computer running Shor's algorithm could derive the private key from it. CRQC research estimates this needs under 500,000 physical qubits for 256-bit curves. The threat isn't immediate, but it applies to every Solana wallet equally.`
      : pubKeyExposed === true
      ? `This wallet has made ${addrData?.outgoingCount || "multiple"} outgoing transactions${addrData?.exposedOn?.length ? ` (on ${addrData.exposedOn.slice(0,4).join(", ")}${addrData.exposedOn.length > 4 ? ` and ${addrData.exposedOn.length - 4} more` : ""})` : ""}. ${chain === "SOL" ? "" : "Because every EVM chain shares the same key, the public key is now visible for this address on all of them. "}Each one permanently broadcasts your ${sig} public key to the blockchain. A quantum computer running Shor's algorithm could derive your private key from it. CRQC research estimates this becomes possible with under 500,000 physical qubits. The threat isn't immediate, but migrating funds to a fresh wallet costs nothing and takes minutes.`
      : `This wallet has never sent a transaction${chain === "SOL" ? "" : ` on any of the ${addrData?.networksChecked?.length || EVM_COUNT} EVM chains we checked`}, so your ${sig} public key has never been broadcast on-chain. You're in the safer group. The moment you send any transaction, your public key is permanently recorded. Treat this address as receive-only until post-quantum cryptography standards are finalized for your chain.`;
    findings = pubKeyExposed === true ? [
      { icon:"🚨", text: chain === "SOL"
          ? `<strong>Public key is the address.</strong> Solana addresses are Ed25519 public keys, visible on-chain by design.`
          : `<strong>Public key permanently on-chain.</strong> Present in every outgoing transaction signature. Cannot be removed.` },
      { icon:"⚠️", text:`<strong>${sig} is quantum-vulnerable.</strong> Shor's algorithm can derive a private key from a public key on a sufficiently large quantum computer.` },
      { icon:"⚡", text:"<strong>CRQC Research (2026):</strong> Under 500,000 physical qubits estimated to break ECDLP-256." },
      { icon:"✅", text:"<strong>No immediate threat.</strong> Operational CRQCs at this scale don't exist yet. You have time, but the window may be shorter than expected." },
      { icon:"🔧", text:"<strong>Action:</strong> Generate a fresh wallet (new seed phrase), transfer all assets, and never transact from this address again." },
    ] : [
      { icon:"✅", text:"<strong>Public key not yet exposed.</strong> No outgoing transactions detected." },
      { icon:"⚠️", text:`<strong>${sig} is still the underlying scheme.</strong> The vulnerability exists. It just hasn't been triggered yet.` },
      { icon:"🔒", text:"<strong>Keep this address receive-only.</strong> A single outgoing transaction exposes the key permanently." },
      { icon:"ℹ️", text:"Monitor your chain's post-quantum roadmap. When PQC signature schemes are standardized, migrate proactively." },
    ];
  } else {
    if (addrData?.exposureReason === "p2pk") addressType = "Bitcoin early P2PK (2009 era)";
    else if (address.startsWith("1")) addressType = "Bitcoin P2PKH (Legacy)";
    else if (address.startsWith("3")) addressType = "Bitcoin P2SH (SegWit Wrapped)";
    else if (address.startsWith("bc1q")) addressType = "Bitcoin P2WPKH (Native SegWit)";
    else if (address.startsWith("bc1p")) addressType = "Bitcoin Taproot (P2TR)";
    else addressType = "Bitcoin";
    // Taproot (P2TR) outputs contain the tweaked public key itself, so the key is
    // on-chain from the moment the address receives funds, even if it never spends.
    const isTaproot = address.startsWith("bc1p");
    const isP2PK = addrData?.exposureReason === "p2pk";
    if (addrData) {
      pubKeyExposed = isTaproot || isP2PK ? true : addrData.pubKeyExposed;
      score = 42 + (pubKeyExposed ? 28 : 0);
    }
    humanExplanation = isP2PK
      ? `This address holds early Bitcoin that was paid straight to its public key ("pay to public key", used for most mining rewards in 2009 to 2011). That means the public key has been visible on-chain since the day those coins were mined, even though nothing was ever spent. These Satoshi-era coins are the ones most quantum research points to first. Whoever controls them can hide the key again by moving them to a fresh SegWit address that has never spent. The long-term fix is a Bitcoin-wide post-quantum upgrade.`
      : isTaproot
      ? `This is a Taproot address. Taproot puts your public key directly in the address, so it is visible on-chain from the first deposit, whether or not you have ever spent. A large enough quantum computer could target it at any time. For long-term storage, prefer a fresh SegWit (bc1q) address that has never spent, and follow BIP-360, which proposes a Taproot-style output without this exposure.`
      : pubKeyExposed === true
      ? `This Bitcoin address has spent funds, revealing your public key in the spending transaction. Recent CRQC research estimates under 500,000 physical qubits could derive your private key. Moving remaining funds to a fresh address that has never spent is your best near-term protection.`
      : `This Bitcoin address has not spent any UTXOs, so your public key remains hidden inside the address hash. Keep this as cold storage and never spend directly from it until post-quantum Bitcoin signature schemes are finalized.`;
    findings = [
      { icon: pubKeyExposed === true ? "🚨" : "✅", text:
          isP2PK ? "<strong>Public key exposed by early pay-to-public-key coins.</strong> Mined in the Satoshi era, these outputs show the key directly, with no spend needed."
        : isTaproot ? "<strong>Public key exposed by the address format.</strong> Taproot outputs commit to the public key directly, so it is visible on-chain without any spend."
        : pubKeyExposed === true ? "<strong>Public key exposed via spending transaction.</strong> Permanently visible on-chain."
        : "<strong>Public key hidden.</strong> UTXO unspent, so the key is not yet revealed." },
      { icon:"⚠️", text:"<strong>ECDSA secp256k1 underlies all Bitcoin addresses.</strong> Taproot uses Schnorr, which is also vulnerable to Shor's algorithm." },
      { icon:"ℹ️", text:"<strong>BIP-360</strong> is exploring post-quantum signatures for Bitcoin. No finalized standard yet." },
      { icon:"✅", text:"No immediate threat. Operational CRQCs at the required scale do not yet exist." },
    ];
  }

  // Numbers come from the shared scorer so the share card always matches.
  const core = coreScore(chain, addrData, address);
  return { score: core.score, riskLevel: core.riskLevel, pubKeyExposed: core.pubKeyExposed, firstExposureDate, addressType: core.addressType, findings, humanExplanation };
}

// ── STEPS ─────────────────────────────────────────────────────────────────────
const makeSteps = (chain: string) => [
  { id:"init",   label:"Initializing scanner",          src:"postquantumize.com" },
  { id:"format", label:"Detecting address format",      src:"Local parser" },
  { id:"fetch",  label:"Fetching transaction history",  src: chain==="BTC" ? "mempool.space" : chain==="SOL" ? "Helius API" : extraChain(chain) ? extraChain(chain)!.source : `${EVM_COUNT} EVM chains` },
  { id:"pubkey", label:"Checking public key exposure",  src:"On-chain analysis" },
  { id:"risk",   label:"Running quantum risk model",    src:"ECDSA / Ed25519 model" },
  { id:"score",  label:"Generating vulnerability report", src:"CRQC 2026 estimates" },
];

function timeAgo(ts: number) {
  const days = Math.floor((Date.now()/1000 - ts) / 86400);
  const years = Math.floor(days/365);
  if (years > 0) return `${years}yr ago`;
  if (days > 0)  return `${days}d ago`;
  return "today";
}

const delay = (ms: number) => new Promise(r => setTimeout(r, ms));

// ── COMPONENT ─────────────────────────────────────────────────────────────────
export default function Scanner({ initialNews, initialUpdated, renderedAt, stats, qti, mapCounts, mapTotal, facts, grid }: {
  initialNews: NewsItem[]; initialUpdated: string; renderedAt: number; stats: ScanStats | null;
  qti: { score: number; label: string; color: string };
  mapCounts: { label: string; n: number }[]; mapTotal: number;
  facts: { big: string; small: string }[];
  grid: { name: string; slug: string | null; a: StageKey; c: StageKey; r: StageKey }[];
}) {
  const [address, setAddress] = useState("");
  const [chain,   setChain]   = useState("ETH");
  const [phase,   setPhase]   = useState("idle");
  const [stepSt,  setStepSt]  = useState<Record<string,string>>({});
  const [stepDet, setStepDet] = useState<Record<string,string>>({});
  const [result,  setResult]  = useState<any>(null);
  const [meter,   setMeter]   = useState(0);
  const [apiErr,  setApiErr]  = useState("");
  const hasInitial = initialNews && initialNews.length > 0;
  const [copied, setCopied] = useState(false);
  const [news,    setNews]    = useState<any[]>(hasInitial ? initialNews : FALLBACK_RESOURCES);
  const [newsUpdated, setNewsUpdated] = useState<string>(hasInitial ? initialUpdated : "");

  // Links like /?chain=BTC (from the chain pages) preselect the network.
  // Tell the floating Check button a scan has happened, so it can step aside.
  useEffect(() => { if (result) window.dispatchEvent(new Event("pq:scanned")); }, [result]);

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("chain")?.toUpperCase();
    if (c && (c === "BTC" || c === "SOL" || c === "ETH" || extraChain(c))) setChain(c);
  }, []);

  useEffect(() => {
    if (hasInitial) return; // server already rendered fresh news
    fetch("/api/news")
      .then(r => r.json())
      .then(d => {
        if (d.articles && d.articles.length > 0) {
          setNews(d.articles);
          setNewsUpdated(d.updated);
        }
      })
      .catch(() => {}); // silently fall back to static
  }, []);

  const setStep = (id: string, st: string, det = "") => {
    setStepSt(s => ({...s,[id]:st}));
    if (det) setStepDet(d => ({...d,[id]:det}));
  };

  async function scan() {
    if (!address.trim()) return;
    let addr = address.trim();
    // If the address clearly belongs to another chain than the one selected, switch to it.
    let chain = chainSel;
    const guess = detectChain(addr);
    if (guess && !validFor(chainSel, addr)) { chain = guess; setChain(guess); }
    const steps = makeSteps(chain);
    setPhase("scanning"); setResult(null); setApiErr("");
    setStepSt(Object.fromEntries(steps.map(s => [s.id,"pending"])));
    setStepDet({}); setMeter(0);

    try {
      setStep("init","active"); await delay(350);
      setStep("init","done","Scanner ready");

      setStep("format","active");

      // ENS / SNS name resolution
      if (addr.toLowerCase().endsWith('.eth')) {
        setStep("format","active","Resolving ENS name...");
        await delay(200);
        try {
          const ensRes  = await fetch(`https://api.ensideas.com/ens/resolve/${addr}`);
          const ensData = await ensRes.json();
          if (ensData.address && ensData.address !== "0x0000000000000000000000000000000000000000") {
            const resolved = ensData.address;
            setStep("format","done",`${addr} → ${resolved.slice(0,6)}...${resolved.slice(-4)}`);
            addr = resolved;
          } else {
            throw new Error("ENS name not found or not registered");
          }
        } catch (e: any) {
          setApiErr(e.message || "Could not resolve ENS name. Check spelling and try again.");
          setPhase("error");
          return;
        }
      } else if (addr.toLowerCase().endsWith('.sol')) {
        setStep("format","active","Resolving .sol name...");
        await delay(200);
        try {
          const domain  = addr.toLowerCase().replace('.sol','');
          const snsRes  = await fetch(`https://sns-sdk-proxy.bonfida.workers.dev/resolve/${domain}`);
          const snsData = await snsRes.json();
          if (snsData.result) {
            const resolved = snsData.result;
            setStep("format","done",`${addr} → ${resolved.slice(0,6)}...${resolved.slice(-4)}`);
            addr = resolved;
          } else {
            throw new Error(".sol name not found or not registered");
          }
        } catch (e: any) {
          setApiErr(e.message || "Could not resolve .sol name. Check spelling and try again.");
          setPhase("error");
          return;
        }
      } else {
        await delay(400);
        setStep("format","done",
          chain==="BTC" ? "Bitcoin address detected" :
          chain==="SOL" ? "Solana address detected" :
          extraChain(chain) ? `${extraChain(chain)!.name} address detected` :
          "EVM address detected"
        );
      }

      setStep("fetch","active",chain==="BTC" ? "Querying mempool.space API..." : chain==="SOL" ? "Querying Helius API..." : extraChain(chain) ? `Querying ${extraChain(chain)!.source}...` : `Checking ${EVM_COUNT} EVM chains...`);
      const res  = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ address:addr, chain }),
      });
      const raw: any = await res.json();
      if (!raw.success) throw new Error(raw.error || "API returned failure");
      // Taproot addresses carry the public key in the address itself: exposed from the first deposit.
      if (chain === "BTC" && addr.startsWith("bc1p")) raw.pubKeyExposed = true;

      setStep("fetch","done",`${raw.txCount ?? "?"}${raw.txCountCapped ? "+" : ""} txs · ${raw.balance ?? "?"} ${raw.balanceTicker} · ${raw.dataSource}`);

      setStep("pubkey","active"); await delay(400);
      setStep("pubkey","done",
        raw.pubKeyExposed === true  ? "⚠ Public key EXPOSED, found in outgoing transactions" :
        raw.pubKeyExposed === false ? "✓ Public key not yet exposed" :
        "⚠ Exposure unknown, heuristic mode"
      );

      setStep("risk","active"); await delay(450);
      setStep("risk","done","Quantum risk window calculated");

      setStep("score","active"); await delay(350);
      const risk = calcRisk({ chain, addrData:raw, address:addr });
      setStep("score","done",`Index: ${risk.score}/100 · Risk: ${risk.riskLevel}`);

      await delay(200);
      setResult({ ...risk, raw });
      setPhase("result");
      setTimeout(() => setMeter(risk.score), 100);

    } catch (err:any) {
      setApiErr(err.message || "Scan failed");
      setPhase("error");
    }
  }

  const chainSel = chain;

  function reset() {
    setPhase("idle"); setResult(null); setStepSt({}); setStepDet({});
    setAddress(""); setApiErr(""); setMeter(0);
  }

  const steps     = makeSteps(chain);
  const isRunning = phase === "scanning";
  const showPanel = phase !== "idle";
  const rl        = result?.riskLevel?.toLowerCase() || "medium";
  const mc        = rl==="high"?"var(--red)":rl==="medium"?"var(--amber)":"var(--green)";
  const stepIcon  = (st:string) => st==="pending"?"·":st==="active"?"▶":st==="done"?"✓":"✕";
  const raw       = result?.raw;

  return (
    <>
      <style>{STYLE}</style>
      <div className="scanline"/><div className="noise"/>
      <div className="wrapper">

        {/* ── TOPBAR ── */}
        <div className="topbar">
          <Logo size={22} />
          <div className="topbar-right">
            <SiteNav active="home" />
          </div>
        </div>

        {/* ── HERO: COUNTDOWN + CHECKER ── */}
        <DeadlineRail renderedAt={renderedAt}>
          <h1 className="ck-h">Is your crypto wallet quantum safe?</h1>
          <p className="ck-sub">Paste a wallet address from any of {SCAN_CHAIN_COUNT} chains: Ethereum and other EVM chains, Bitcoin, Solana, XRP, Dogecoin, Cardano and more. We check whether its public key is already visible on-chain. Free, nothing stored.</p>
          <div className="ck-row">
            <div className="input-row">
            <input
              id="wallet"
              className="addr-input"
              value={address}
              placeholder={
                chain === "BTC" ? "bc1... or 1... or 3..." :
                chain === "SOL" ? "SOL address or .sol" :
                extraChain(chain) ? extraChain(chain)!.placeholder :
                "0x... or ENS"
              }
              spellCheck={false}
              disabled={isRunning}
              onChange={e => setAddress(e.target.value)}
              onKeyDown={e => e.key==="Enter" && !isRunning && scan()}
            />
            <select className="chain-sel" value={chain} disabled={isRunning} onChange={e => setChain(e.target.value)}>
              <optgroup label="Popular">
                <option value="ETH">EVM (all chains)</option>
                <option value="BTC">BTC</option>
                <option value="SOL">SOL</option>
              </optgroup>
              <optgroup label="More chains">
                {EXTRA_CHAINS.map(c => <option key={c.key} value={c.key}>{c.ticker === c.key ? c.key : c.ticker}{" · "}{c.name}</option>)}
              </optgroup>
            </select>
            </div>
            <button className={`check-btn ${isRunning?"run":""}`} onClick={scan} disabled={isRunning || !address.trim()}>
              {isRunning ? "Scanning..." : "Check wallet"}
            </button>
          </div>
          <div className="ck-meta">
          <div className="samples">
            <span className="sample-label">Try:</span>
            {(SAMPLES[chain] || (extraChain(chain) ? (extraChain(chain)!.sample ? [extraChain(chain)!.sample!] : []) : SAMPLES["ETH"])).map(s => (
              <button key={s.label} className="sample-pill" disabled={isRunning}
                onClick={() => { reset(); setTimeout(() => setAddress(s.addr), 10); }}>
                {s.label}
              </button>
            ))}
          </div>
            {stats && (
              <span className="scan-count"><span className="live-dot"/>{formatCount(stats.total)} wallets checked</span>
            )}
            <a className="ck-how" href="#how" onClick={() => { const d = document.getElementById("how") as HTMLDetailsElement | null; if (d) d.open = true; }}>How scoring works</a>
          </div>
        </DeadlineRail>

        {/* ── SCAN PANEL ── */}
        {showPanel && (
          <div className="scan-panel">
            <div className="scan-hdr">
              <span>
                <span className={`scan-dot ${isRunning?"dot-run":phase==="error"?"dot-err":"dot-ok"}`}/>
                <span style={{color:isRunning?"var(--amber)":phase==="error"?"var(--red)":"var(--green)"}}>
                  {isRunning?"scanning":phase==="error"?"error":"complete"}
                </span>
              </span>
              <span style={{color:"var(--text-dim)",fontSize:"9px"}}>
                {chain==="BTC"?"mempool.space":chain==="SOL"?"Helius":extraChain(chain)?extraChain(chain)!.source:"Etherscan"} · Keys server-side only
              </span>
            </div>
            <div className="scan-steps">
              {steps.map(s => {
                const st  = stepSt[s.id] || "pending";
                const det = stepDet[s.id];
                return (
                  <div key={s.id} className="step">
                    <span className={`step-ic ic-${st}`}>{stepIcon(st)}</span>
                    <div className="step-body">
                      <div className={`step-lbl lbl-${st}`}>{s.label}</div>
                      {det && <div className={`step-det ${det.includes("EXPOSED")?"warn-det":""}`}>{det}</div>}
                    </div>
                    <div className="step-src">{s.src}</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {apiErr && <div className="err-box">⚠ {apiErr}</div>}

        {/* ── RESULT ── */}
        {result && raw && (
          <div className="result" id="result-card">

            <div className={`status-banner banner-${rl}`}>
              <div>
                <div className={`status-tag tag-${rl}`}>// Quantum Risk Assessment · Live Data · {raw.dataSource}</div>
                <div className="status-hl">
                  {raw.pubKeyExposed===true?"EXPOSED":raw.pubKeyExposed===false?"NOT YET EXPOSED":"UNKNOWN"}
                </div>
                <div className="status-sub-t">{result.addressType} · {raw.pubKeyExposed?"Public key on-chain":"Public key hidden"}</div>
              </div>
              <div className="score-block">
                <div className={`score-num sn-${rl}`}>{result.score}<span className="score-of">/100</span></div>
                <div className="score-lbl">Vulnerability Index</div>
              </div>
            </div>

            <div className="meter-wrap">
              <div className="meter-labels"><span>Low Risk</span><span>Critical</span></div>
              <div className="meter-track"><div className="meter-fill" style={{width:`${meter}%`,background:mc}}/></div>
              <div className="meter-src">Based on ECDSA/Ed25519 exposure model · CRQC research (March 2026)</div>
            </div>

            <div className="data-grid">
              <div className="dc"><div className="dk">Public Key Status</div>
                <div className={`dv ${raw.pubKeyExposed===true?"dv-exposed":raw.pubKeyExposed===false?"dv-safe":"dv-warn"}`}>
                  {raw.pubKeyExposed===true?"REVEALED":raw.pubKeyExposed===false?"HIDDEN":"UNKNOWN"}
                </div>
              </div>
              <div className="dc"><div className="dk">Total Transactions</div><div className="dv">{raw.txCount ? `${raw.txCount}${raw.txCountCapped ? '+' : ''}` : 'N/A'}</div></div>
              <div className="dc"><div className="dk">Outgoing / Signing Txs</div>
                <div className={`dv ${(raw.outgoingCount||0)>0?"dv-warn":"dv-safe"}`}>{raw.outgoingCount??'N/A'}</div>
              </div>
              <div className="dc"><div className="dk">Balance</div><div className="dv">{raw.balance??'N/A'} {raw.balanceTicker}</div></div>
              <div className="dc"><div className="dk">Contract / Program Calls</div><div className="dv">{raw.contractInteractions??'N/A'}</div></div>
              <div className="dc"><div className="dk">PQC Implemented</div><div className={`dv ${raw.pqKey ? "" : "dv-exposed"}`}>{raw.pqKey ? "YES, OPT-IN KEY" : "NO"}</div></div>
            </div>

            {Array.isArray(raw.networksChecked) && (
              <div className="net-box">
                <div className="net-title">
                  {raw.exposedOn?.length
                    ? <>Key revealed on <strong>{raw.exposedOn.length}</strong> of {raw.networksChecked.length} EVM chains checked. One key covers all of them, so it is exposed everywhere.</>
                    : <>No outgoing transactions on any of the <strong>{raw.networksChecked.length}</strong> EVM chains checked.</>}
                </div>
                <div className="net-list">
                  {[...raw.networksChecked].sort((a:any,b:any) => (b.outgoing>0?1:0)-(a.outgoing>0?1:0)).map((n:any) => (
                    <span key={n.name} className={`net-chip ${n.outgoing>0?"net-hit":""}`}>{n.name}{n.outgoing>0?` · ${n.outgoing} sent`:""}</span>
                  ))}
                </div>
                {raw.networksFailed?.length > 0 && (
                  <div className="net-note">Couldn&apos;t reach: {raw.networksFailed.join(", ")}. If you&apos;ve used those, treat the key as exposed.</div>
                )}
              </div>
            )}

            <div className={`exp-box ${raw.pubKeyExposed===true?"exp-exposed":raw.pubKeyExposed===false?"exp-safe":"exp-unknown"}`}>
              <div className={`exp-title ${raw.pubKeyExposed===true?"et-exposed":raw.pubKeyExposed===false?"et-safe":"et-unknown"}`}>
                First Transaction Exposure Detector
              </div>
              {raw.pubKeyExposed === true ? (
                <>
                  {raw.firstOutTxTimestamp && (
                    <div className="exp-row">
                      <span className="exp-ico">📅</span>
                      <span className="exp-txt">{raw.exposureReason === "p2pk" ? "Key public since: " : "First signing tx: "}<strong>{new Date(raw.firstOutTxTimestamp*1000).toLocaleDateString()}</strong> <span className="exp-hl">({timeAgo(raw.firstOutTxTimestamp)})</span></span>
                    </div>
                  )}
                  {raw.firstOutTxHash && (
                    <div className="exp-row">
                      <span className="exp-ico">🔗</span>
                      <span className="exp-txt" style={{fontSize:"10px",wordBreak:"break-all",color:"var(--text-dim)"}}>{raw.firstOutTxHash}</span>
                    </div>
                  )}
                  <div className="exp-row">
                    <span className="exp-ico">🔓</span>
                    <span className="exp-txt">Your public key is <span className="exp-danger">permanently visible on-chain</span>. Any future CRQC could use it to derive your private key.</span>
                  </div>
                  <div className="exp-row">
                    <span className="exp-ico">💡</span>
                    <span className="exp-txt"><strong>What to do:</strong> {(() => { const f = fixSteps(raw.chain, raw, raw.address || address)[0]; return f ? `${f.title}. ${f.body}` : "Move funds to a fresh wallet that has never sent a transaction."; })()}</span>
                  </div>
                </>
              ) : raw.pubKeyExposed === false ? (
                <>
                  <div className="exp-row">
                    <span className="exp-ico">✅</span>
                    <span className="exp-txt">{raw.exposureReason === "rekeyed"
                      ? <><strong>This account is rekeyed.</strong> Its own key no longer signs, so it <span className="exp-ok">can&apos;t be used against you</span>. Check the controlling address.</>
                      : raw.pqKey
                      ? <><strong>Post-quantum keys only.</strong> This account <span className="exp-ok">has no classical keys left</span>.</>
                      : <><strong>No outgoing transactions detected.</strong> Your public key has <span className="exp-ok">never been broadcast</span> to the blockchain.</>}</span>
                  </div>
                  <div className="exp-row">
                    <span className="exp-ico">🔒</span>
                    <span className="exp-txt">Your wallet becomes exposed the moment you send your first transaction. <strong>Treat this as receive-only</strong> until PQC standards are finalized.</span>
                  </div>
                </>
              ) : (
                <div className="exp-row">
                  <span className="exp-ico">ℹ️</span>
                  <span className="exp-txt">Exposure could not be fully determined. Check your chain's explorer, or ensure the relevant API key is configured for full live analysis.</span>
                </div>
              )}
            </div>

            <div className="human-box">
              <div className="human-title">// What this means in plain language</div>
              <div className="human-body">
                {result.humanExplanation}
                <span className="human-src">Data: {raw.dataSource} · CRQC research (March 2026)</span>
              </div>
            </div>

            <div className="findings-box">
              <div className="findings-title">// Technical Findings</div>
              {result.findings.map((f:any,i:number) => (
                <div key={i} className="finding">
                  <span className="f-ico">{f.icon}</span>
                  <span className="f-txt" dangerouslySetInnerHTML={{__html:f.text}}/>
                </div>
              ))}
            </div>

            <div className="fix-box">
              <div className="fix-title">// What to do next</div>
              {fixSteps(raw.chain, raw, raw.address || address).map((f, i) => (
                <div key={i} className="fix-row">
                  <span className={`fix-lvl fix-lvl-${f.level.toLowerCase().replace(/\s+/g,"-")}`}>{f.level}</span>
                  <div className="fix-body">
                    <div className="fix-head">{f.title}</div>
                    <div className="fix-txt">{f.body}</div>
                    {f.link && (
                      <a className="fix-link" href={f.link.href} {...(f.link.href.startsWith("http") ? { target:"_blank", rel:"noreferrer" } : {})}>
                        {f.link.label} →
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {raw?.address && (() => {
              const link = `${typeof window !== "undefined" ? window.location.origin : "https://postquantumize.com"}/r?c=${encodeURIComponent(raw.chain)}&a=${encodeURIComponent(raw.address)}`;
              const img = `/api/share/wallet?c=${encodeURIComponent(raw.chain)}&a=${encodeURIComponent(raw.address)}`;
              const lvl = result.riskLevel === "HIGH" ? "high" : result.riskLevel === "MEDIUM" ? "medium" : "low";
              const text = `My wallet scored ${result.score}/100 (${lvl} quantum exposure) on postquantumize. Check yours:`;
              return (
                <div className="share-box">
                  <div className="fix-title">// Share my result</div>
                  <div className="share-btns">
                    <a className="share-btn" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">Share on X</a>
                    <button type="button" className="share-btn" onClick={() => { navigator.clipboard?.writeText(link).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }).catch(() => {}); }}>{copied ? "Link copied" : "Copy link"}</button>
                    <a className="share-btn" href={img} download="postquantumize-wallet-check.png">Download image</a>
                  </div>
                  <div className="share-note">The image shows only a shortened address and never your balance. The share link contains your full address so the result can be checked live. We don&apos;t store it.</div>
                </div>
              );
            })()}

            <div className="cred-bar">
              <div className="cred-item"><div className="cred-dot"/>Live data: {raw.dataSource}</div>
              <div className="cred-item"><div className="cred-dot"/>ECDSA / Ed25519 exposure model</div>
              <div className="cred-item"><div className="cred-dot"/>CRQC research 2026 estimates</div>
              <div className="cred-item"><div className="cred-dot"/>API keys server-side only</div>
            </div>

            <div className="actions">
              <button className="btn-g" onClick={reset}>Check Another</button>
            </div>
          </div>
        )}

        {/* ── WHERE THINGS STAND ── */}
        <section className="stand">
          <div className="sec-k">Where things stand · updated daily</div>
          <div className="stand-row">
            <a className="stand-c" href="/threat-index">
              <div className="stand-g"><LiveGauge initialScore={qti.score}/></div>
              <div className="stand-l"><b style={{color:qti.color}}>{qti.label}</b> on the Quantum Threat Index, our daily score of how exposed crypto is.</div>
              <span className="stand-go">How the index works →</span>
            </a>
            {[facts[0], facts[1]].filter(Boolean).map((f, i) => (
              <a className="stand-c" key={f.small} href={i === 0 ? "/guides/satoshi-coins-quantum" : "/threat-index"}>
                <div className="stand-n">{f.big}</div>
                <div className="stand-l">{f.small}</div>
                <span className="stand-go">{i === 0 ? "Why Bitcoin is exposed →" : "Track the hardware →"}</span>
              </a>
            ))}
          </div>
        </section>

        {/* ── WHALE WATCH TEASER ── */}
        <a className="whale-t" href="/whale-watch">
          <div>
            <div className="whale-t-k">New · Whale watch</div>
            <div className="whale-t-h">Binance, Robinhood, the US Government, Satoshi, Vitalik: whose keys are already exposed?</div>
          </div>
          <span className="whale-t-go">See the board →</span>
        </a>

        {/* ── LATEST IN PQ ── */}
        {news !== FALLBACK_RESOURCES && news.length > 0 && (
          <section className="latest">
            <div className="pqgrid-head">
              <div>
                <div className="sec-k">News · updated hourly</div>
                <h2 className="pqgrid-t">Latest in post-quantum</h2>
              </div>
              <a href="/news">See all news →</a>
            </div>
            <div className="latest-list">
              {news.slice(0, 3).map((r: any) => (
                <a key={r.url} className="latest-i" href={r.url} target="_blank" rel="noopener noreferrer nofollow">
                  <span className="latest-t">{r.title}</span>
                  <span className="latest-s">{r.src}</span>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* ── PQ MAP GRID ── */}
        <section className="pqgrid">
          <div className="pqgrid-head">
            <div>
              <div className="sec-k">The PQ Map · {grid.length} chains</div>
              <h2 className="pqgrid-t">{grid.filter(g => g.a === "optin" || g.a === "default").length} of {grid.length} chains let you use post-quantum keys today</h2>
            </div>
            <a href="/tracker#stages">Open the PQ Map →</a>
          </div>
          <div className="pqgrid-tiles">
            {grid.map(g => {
              const s = stageOf(g.a);
              const body = (
                <>
                  <div>
                    <div className="tile-n">{g.name}</div>
                    <div className="tile-s" style={{color: s.key === "none" ? "var(--text-dim)" : s.color}}>{s.label}</div>
                  </div>
                </>
              );
              const style = { borderTopColor: s.color, background: `${s.color}14` };
              return g.slug
                ? <a key={g.name} className="tile" href={`/quantum-safe/${g.slug}`} style={style}>{body}</a>
                : <div key={g.name} className="tile" style={style}>{body}</div>;
            })}
          </div>
        </section>

        {/* ── READ NEXT ── */}
        <section className="next">
          <div className="pqgrid-head">
            <div>
              <div className="sec-k">Guides</div>
              <h2 className="pqgrid-t">Read next</h2>
            </div>
            <a href="/guides">All guides →</a>
          </div>
          <div className="next-row">
            {GUIDES.slice(0, 3).map(g => (
              <a key={g.href} className="next-c" href={g.href}>
                <div className="next-d">{g.date}</div>
                <div className="next-t">{g.title}</div>
                <div className="next-b">{g.blurb}</div>
                <span className="stand-go">Read →</span>
              </a>
            ))}
          </div>
        </section>

        {/* ── METHODOLOGY ── */}
        <details className="method" id="how">
          <summary>How the score works · Privacy</summary>
          <div className="method-body">
            <p><strong>The core question is simple:</strong> can anyone see your public key on-chain? A quantum computer running Shor&apos;s algorithm needs the public key to work out the private key. If the key has never been published, there is nothing to attack yet.</p>
            <ul>
              <li><strong>Ethereum and other EVM chains:</strong> your key is published the first time you send a transaction on any of them, and it is the same key on every EVM chain. We read your outgoing transaction count (nonce) on {EVM_COUNT} EVM chains at once, including Base, Arbitrum, BNB Chain, HyperEVM and Robinhood Chain.</li>
              <li><strong>Bitcoin:</strong> legacy and SegWit addresses publish the key when they spend. Taproot (bc1p) addresses contain the key in the address itself, so they are exposed from the first deposit. Early coins (mostly 2009 to 2011 mining rewards) were paid straight to a public key, so those are exposed without ever spending too.</li>
              <li><strong>Solana:</strong> the address is the public key, so every Solana wallet is exposed by design.</li>
              <li><strong>Smart contracts:</strong> have no private key. The wallets that control them do.</li>
            </ul>
            <p><strong>Vulnerability Index (0 to 100):</strong> EVM and Solana wallets start at 40, plus 35 if the key is exposed, plus 8 for heavy contract use (more than 5 calls) and 5 for long history (more than 50 transactions). Bitcoin, Dogecoin, Litecoin and Cardano start at 42, plus 28 if exposed. XRP, TRON, Stellar, Algorand, Polkadot and NEAR start at 40, plus 35 if exposed, plus 5 for long history. On Stellar, Algorand, Polkadot and NEAR the address itself is the public key, so standard accounts are always exposed. Rekeyed Algorand accounts score 25, NEAR accounts with only post-quantum keys score 15, and smart contracts score 20. <strong>70 and up is High, 45 to 69 is Medium, below 45 is Low.</strong></p>
            <p>The score measures exposure, not a countdown. No computer today can break these keys. It tells you which wallets would be first in line if one could.</p>
            <p className="method-privacy"><strong>Privacy:</strong> we don&apos;t store the addresses you check. We keep only anonymous counts (chain and risk level) to see how many scans run. Lookups go to public explorers (Etherscan, mempool.space, Helius) and, for names, to ENS or SNS resolvers.</p>
          </div>
        </details>

        <footer className="footer">
          <span className="footer-note">
            Built by{" "}
            <a href="https://twitter.com/james_base_eth" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@james_base_eth</a>
            {" · "}
            <a href="https://twitter.com/postquantumize" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@postquantumize</a>
            {" · "}Educational only. Not financial advice.
          </span>
          <a href="/acquire" className="footer-sale">postquantumize.com is for sale · Enquire →</a>
        </footer>
      </div>
    </>
  );
}