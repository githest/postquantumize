"use client";
import { useState, useEffect } from "react";
import { TRACKER, TRACKER_VERIFIED } from "@/lib/tracker";
import type { NewsItem } from "@/lib/news";
import { formatCount, type ScanStats } from "@/lib/stats-shared";

function countdownFrom(now: number) {
  const diff = Math.max(0, new Date("2029-01-01T00:00:00Z").getTime() - now);
  return {
    days:  Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    mins:  Math.floor((diff % 3600000) / 60000),
    secs:  Math.floor((diff % 60000) / 1000),
  };
}

const STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Syne:wght@400;700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  :root {
    --bg:#020a06; --surface:#050f08; --surface2:#071209;
    --border:#0d2b16; --border2:#133520;
    --green:#00ff6a; --green-dim:#00c44f; --green-muted:#0a4020;
    --red:#ff3b3b; --red-muted:#200808;
    --amber:#ffb800; --amber-muted:#1a1200;
    --blue:#4fc3f7; --purple:#ce93d8;
    --text:#b8d4be; --text-dim:#4a6b52;
    --font-mono:'Share Tech Mono',monospace;
    --font-display:'Syne',sans-serif;
  }
  body { background:var(--bg); color:var(--text); font-family:var(--font-mono); min-height:100vh; overflow-x:hidden; }

  .scanline { pointer-events:none; position:fixed; inset:0; z-index:999; background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,255,106,0.012) 2px,rgba(0,255,106,0.012) 4px); }
  .noise { pointer-events:none; position:fixed; inset:0; opacity:0.025; z-index:998; background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"); }

  .wrapper { max-width:720px; margin:0 auto; padding:48px 24px 80px; }

  /* ── WORDMARK NAV ── */
  .topbar {
    display:flex; align-items:center; justify-content:space-between;
    margin-bottom:40px; padding-bottom:20px; border-bottom:1px solid var(--border);
    flex-wrap:wrap; gap:10px;
  }
  .wordmark { font-family:var(--font-display); font-weight:700; font-size:18px; letter-spacing:-0.02em; line-height:1; }
  .wm-post  { color:var(--text-dim); }
  .wm-q     { color:var(--green); }
  .wm-ize   { color:#fff; }
  .topbar-right { display:flex; align-items:center; gap:12px; }
  .topbar-tag { font-size:9px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); }
  .live-dot { display:inline-block; width:5px; height:5px; border-radius:50%; background:var(--green); animation:pulse 2s ease-in-out infinite; margin-right:6px; vertical-align:middle; }
  @keyframes pulse { 0%,100%{opacity:1;box-shadow:0 0 0 0 rgba(0,255,106,0.4)} 50%{opacity:.6;box-shadow:0 0 0 5px rgba(0,255,106,0)} }
  .topbar-nav a { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; padding:5px 10px; border:1px solid transparent; transition:all 0.2s; }
  .topbar-nav a:hover { color:var(--green); border-color:var(--border); }

  .site-title { font-family:var(--font-display); font-size:clamp(28px,5.5vw,50px); font-weight:800; color:#fff; line-height:1.05; letter-spacing:-0.02em; margin-bottom:14px; }
  .site-title span { color:var(--green); }
  .site-sub { font-size:12px; color:var(--text-dim); line-height:1.8; max-width:520px; margin-bottom:32px; }

  /* ── ALERT ── */
  .alert { border:1px solid rgba(255,184,0,0.25); background:rgba(255,184,0,0.04); padding:12px 16px; margin-bottom:28px; font-size:11px; color:var(--amber); display:flex; gap:10px; align-items:flex-start; line-height:1.65; }
  .alert a { color:var(--amber); text-decoration:underline; }

  /* ── INPUT ── */
  .input-label { font-size:10px; letter-spacing:0.2em; text-transform:uppercase; color:var(--text-dim); margin-bottom:8px; display:block; }
  .input-row { display:flex; border:1px solid var(--border); background:var(--surface); transition:border-color 0.2s; }
  .input-row:focus-within { border-color:var(--green-dim); }
  .addr-prefix { padding:13px 12px; font-size:12px; color:var(--text-dim); border-right:1px solid var(--border); white-space:nowrap; user-select:none; }
  .addr-input { flex:1; background:transparent; border:none; outline:none; color:var(--green); font-family:var(--font-mono); font-size:12px; padding:13px 12px; caret-color:var(--green); min-width:0; }
  .addr-input::placeholder { color:var(--text-dim); }
  .chain-sel { background:var(--surface); border:none; border-left:1px solid var(--border); color:var(--text); font-family:var(--font-mono); font-size:11px; padding:0 10px; cursor:pointer; outline:none; }
  .chain-sel option { background:#050f08; }

  .samples { margin-top:8px; display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
  .sample-label { font-size:10px; color:var(--text-dim); }
  .sample-pill { font-size:10px; padding:3px 9px; border:1px solid var(--border); color:var(--text-dim); cursor:pointer; transition:all 0.15s; background:transparent; font-family:var(--font-mono); }
  .sample-pill:hover { border-color:var(--green-dim); color:var(--green); }

  .check-btn { display:block; width:100%; margin-top:10px; padding:13px; background:transparent; border:1px solid var(--green-dim); color:var(--green); font-family:var(--font-mono); font-size:12px; letter-spacing:0.2em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; position:relative; overflow:hidden; }
  .check-btn:hover:not(:disabled) { background:var(--green-muted); box-shadow:0 0 20px rgba(0,255,106,0.08); }
  .check-btn:disabled { opacity:0.35; cursor:not-allowed; }
  .check-btn.run::after { content:''; position:absolute; top:0; left:-100%; width:100%; height:100%; background:linear-gradient(90deg,transparent,rgba(0,255,106,0.1),transparent); animation:sweep 1s linear infinite; }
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
  .step { display:flex; align-items:flex-start; gap:10px; padding:7px 0; border-bottom:1px solid rgba(13,43,22,0.5); font-size:11px; line-height:1.5; }
  .step:last-child { border-bottom:none; padding-bottom:0; }
  .step-ic { width:14px; flex-shrink:0; text-align:center; margin-top:1px; }
  .ic-pending{color:var(--text-dim);} .ic-active{color:var(--amber);animation:blink 0.7s step-end infinite;} .ic-done{color:var(--green);} .ic-error{color:var(--red);}
  @keyframes blink{50%{opacity:0}}
  .step-body { flex:1; }
  .step-lbl { transition:color 0.2s; }
  .lbl-pending{color:var(--text-dim);} .lbl-active{color:var(--amber);} .lbl-done{color:var(--text);} .lbl-error{color:var(--red);}
  .step-det { font-size:10px; color:var(--text-dim); margin-top:2px; }
  .step-det.warn-det { color:#e07700; }
  .step-src { font-size:9px; color:var(--text-dim); white-space:nowrap; }

  /* ── RESULT ── */
  .result { margin-top:18px; animation:fadeUp 0.4s ease; }
  .status-banner { padding:20px 24px; border:1px solid; display:flex; align-items:flex-start; justify-content:space-between; gap:16px; flex-wrap:wrap; }
  .banner-high{border-color:var(--red);background:var(--red-muted);}
  .banner-medium{border-color:var(--amber);background:var(--amber-muted);}
  .banner-low{border-color:var(--green-dim);background:var(--green-muted);}
  .status-tag { font-size:9px; letter-spacing:0.25em; text-transform:uppercase; margin-bottom:5px; }
  .tag-high{color:var(--red);} .tag-medium{color:var(--amber);} .tag-low{color:var(--green);}
  .status-hl { font-family:var(--font-display); font-size:clamp(22px,4vw,36px); font-weight:800; color:#fff; line-height:1.1; }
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
  .exp-txt strong{color:#fff;} .exp-danger{color:var(--red);} .exp-ok{color:var(--green);} .exp-hl{color:var(--amber);}

  .human-box { border:1px solid var(--border2); border-top:none; background:var(--surface2); padding:18px 22px; }
  .human-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:11px; }
  .human-body { font-size:12px; color:var(--text); line-height:1.85; }
  .human-body strong{color:#fff;}
  .human-src { font-size:9px; color:var(--green-dim); display:block; margin-top:10px; }

  .findings-box { border:1px solid var(--border); border-top:none; padding:16px 22px; background:var(--surface); }
  .findings-title { font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:11px; }
  .finding { display:flex; gap:10px; padding:8px 0; border-bottom:1px solid var(--border); font-size:11px; line-height:1.6; }
  .finding:last-child{border-bottom:none;padding-bottom:0;}
  .f-ico{flex-shrink:0;width:18px;text-align:center;}
  .f-txt{color:var(--text);} .f-txt strong{color:#fff;}

  .cred-bar { border:1px solid var(--border); border-top:none; padding:9px 18px; background:var(--surface); display:flex; gap:18px; flex-wrap:wrap; font-size:9px; color:var(--text-dim); }
  .cred-item { display:flex; align-items:center; gap:5px; }
  .cred-dot { width:4px; height:4px; border-radius:50%; background:var(--green-dim); flex-shrink:0; }

  .actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:14px; }
  .btn-p { flex:1; min-width:140px; padding:12px 16px; background:rgba(0,255,106,0.07); border:1px solid var(--green-dim); color:var(--green); font-family:var(--font-mono); font-size:10px; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; }
  .btn-p:hover{background:var(--green-muted);}
  .btn-g { flex:1; min-width:140px; padding:12px 16px; background:transparent; border:1px solid var(--border); color:var(--text-dim); font-family:var(--font-mono); font-size:10px; letter-spacing:0.18em; text-transform:uppercase; cursor:pointer; transition:all 0.2s; }
  .btn-g:hover{border-color:var(--text-dim);color:var(--text);}

  .err-box { border:1px solid rgba(255,59,59,0.3); background:var(--red-muted); padding:14px 18px; font-size:12px; color:var(--red); margin-top:16px; animation:fadeUp 0.3s ease; }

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
  .res-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(220px,1fr)); gap:1px; background:var(--border); border:1px solid var(--border); margin-bottom:16px; }
  .res-card { background:var(--surface); padding:16px 18px; display:flex; flex-direction:column; gap:7px; text-decoration:none; transition:background 0.2s; }
  .res-card:hover { background:var(--surface2); }
  .res-tag { font-size:9px; letter-spacing:0.12em; text-transform:uppercase; padding:2px 7px; border:1px solid; display:inline-block; width:fit-content; }
  .res-tag-r{color:var(--purple);border-color:rgba(206,147,216,0.3);}
  .res-tag-a{color:var(--blue);border-color:rgba(79,195,247,0.3);}
  .res-tag-b{color:var(--amber);border-color:rgba(255,184,0,0.3);}
  .res-title { font-family:var(--font-display); font-size:12px; font-weight:700; color:#fff; line-height:1.35; }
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
  .fix-lvl-stronger, .fix-lvl-check { color:var(--blue); border-color:rgba(79,195,247,0.35); }
  .fix-lvl-experimental { color:var(--purple); border-color:rgba(206,147,216,0.35); }
  .fix-lvl-watch, .fix-lvl-know-this { color:var(--amber); border-color:rgba(255,184,0,0.35); }
  .fix-body { flex:1; min-width:0; }
  .fix-head { font-family:var(--font-display); font-size:13px; font-weight:700; color:#fff; margin-bottom:4px; }
  .fix-txt { font-size:11px; color:var(--text); line-height:1.7; }
  .fix-link { display:inline-block; margin-top:6px; font-size:10px; letter-spacing:0.1em; text-transform:uppercase; color:var(--green-dim); text-decoration:none; }
  .fix-link:hover { color:var(--green); }

  /* ── METHODOLOGY ── */
  .method { border:1px solid var(--border); background:var(--surface); margin-top:28px; }
  .method summary { cursor:pointer; padding:12px 18px; font-size:10px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); list-style:none; }
  .method summary::-webkit-details-marker { display:none; }
  .method summary::before { content:'+ '; color:var(--green-dim); }
  .method[open] summary::before { content:'- '; }
  .method summary:hover { color:var(--green); }
  .method-body { padding:4px 18px 18px; font-size:11px; line-height:1.8; color:var(--text); }
  .method-body p { margin-top:10px; }
  .method-body strong { color:#fff; }
  .method-body ul { margin:10px 0 0 16px; }
  .method-body li { margin-bottom:4px; }
  .method-privacy { border-top:1px solid var(--border); padding-top:10px; }

  /* ── PQ TRACKER ── */
  .trk-section { margin-top:40px; }
  .trk-sub { font-size:11px; color:var(--text-dim); margin:-6px 0 14px; line-height:1.7; }
  .trk-table { border:1px solid var(--border); background:var(--border); display:flex; flex-direction:column; gap:1px; }
  .trk-row { display:grid; grid-template-columns:2.2fr 1fr 1.4fr 0.8fr; gap:12px; padding:12px 16px; background:var(--surface); text-decoration:none; color:var(--text); font-size:11px; align-items:start; transition:background 0.2s; }
  a.trk-row:hover { background:var(--surface2); }
  .trk-head { font-size:9px; letter-spacing:0.18em; text-transform:uppercase; color:var(--text-dim); background:var(--surface2); }
  .trk-name { font-family:var(--font-display); font-weight:700; font-size:12px; color:#fff; display:flex; flex-direction:column; gap:4px; }
  .trk-note { font-family:var(--font-mono); font-weight:400; font-size:10px; color:var(--text-dim); line-height:1.6; }
  .trk-status { font-size:9px; letter-spacing:0.12em; text-transform:uppercase; padding:2px 7px; border:1px solid; width:fit-content; }
  .trk-mainnet { color:var(--green); border-color:var(--green-dim); }
  .trk-testnet { color:var(--blue); border-color:rgba(79,195,247,0.35); }
  .trk-preview { color:var(--purple); border-color:rgba(206,147,216,0.35); }
  .trk-proposal, .trk-research { color:var(--amber); border-color:rgba(255,184,0,0.35); }
  .trk-foot { font-size:10px; color:var(--text-dim); margin-top:10px; }
  .trk-foot a { color:var(--green-dim); }

  .scan-count { font-size:10px; color:var(--text-dim); letter-spacing:0.08em; margin-top:10px; }

  .footer { margin-top:48px; padding-top:18px; border-top:1px solid var(--border); display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px; }
  .footer-brand { font-family:var(--font-display); font-weight:800; font-size:13px; color:var(--green); }
  .footer-note { font-size:10px; color:var(--text-dim); }

  @media(max-width:520px) {
    .data-grid{grid-template-columns:1fr;}
    .status-banner{flex-direction:column;}
    .score-block{text-align:left;}
    .res-grid{grid-template-columns:1fr;}
    .topbar-nav{display:none;}
    .fix-row{flex-direction:column;gap:8px;}
    .trk-row{grid-template-columns:1fr;gap:6px;}
    .trk-head{display:none;}
    .trk-cell::before{content:attr(data-k) ": ";color:var(--text-dim);}
  }
`;

// ── DATA ──────────────────────────────────────────────────────────────────────
const L2_OPTIONS = [
  { value:"BASE", label:"Base" },
  { value:"ARBITRUM", label:"Arbitrum" },
  { value:"OPTIMISM", label:"Optimism" },
  { value:"POLYGON", label:"Polygon" },
];

const SAMPLES: Record<string, {label:string; addr:string}[]> = {
  ETH: [
    { label:"vitalik.eth",   addr:"vitalik.eth" },
    { label:"Vitalik 0x...", addr:"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  ],
  BTC: [
    { label:"Genesis block", addr:"1A1zP1eP5QGefi2DMPTfTL5SLmv7Divfna" },
    { label:"Taproot",       addr:"bc1p5d7rjq7g6rdk2yhzks9smlaqtedr4dekq08ge8ztwac72sfr9rusxg3297" },
  ],
  SOL: [
    { label:"Solana sample", addr:"9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM" },
  ],
  L2: [
    { label:"0x sample",     addr:"0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045" },
  ],
};

const FALLBACK_RESOURCES = [
  { tag:"breaking", tc:"res-tag-b", title:"Post-Quantum Ethereum: Official Roadmap", src:"pq.ethereum.org · 2026", url:"https://pq.ethereum.org/" },
  { tag:"research",  tc:"res-tag-r", title:"The Post-Quantum Divergence: Risk and Readiness Across Blockchains", src:"Etherealize · Apr 2, 2026", url:"https://x.com/Etherealize_io/status/2039731174738714876" },
  { tag:"breaking", tc:"res-tag-b", title:"Grayscale: Quantum Breakthroughs Come in Sudden Leaps", src:"Grayscale Research · Apr 6, 2026", url:"https://x.com/Grayscale/status/2041204933501108698" },
  { tag:"research", tc:"res-tag-r", title:"New Research: ECDLP-256 May Break With Under 500K Qubits", src:"Google Quantum AI · Mar 31, 2026", url:"https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/" },
  { tag:"breaking", tc:"res-tag-b", title:"Ethereum Foundation Makes PQ Security Top Priority", src:"The Quantum Insider · Jan 2026", url:"https://thequantuminsider.com/2026/01/26/ethereum-foundation-elevates-post-quantum-security-to-top-strategic-priority/" },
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

  if (!isBTC) {
    addressType = chain === "L2" ? "EVM / L2" : chain === "SOL" ? "Solana (Ed25519)" : "EVM / Ethereum";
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
      ? `This wallet has made ${addrData?.outgoingCount || "multiple"} outgoing transactions. Each one permanently broadcasts your ${sig} public key to the blockchain. A quantum computer running Shor's algorithm could derive your private key from it. CRQC research estimates this becomes possible with under 500,000 physical qubits. The threat isn't immediate, but migrating funds to a fresh wallet costs nothing and takes minutes.`
      : `This wallet has never sent a transaction, so your ${sig} public key has never been broadcast on-chain. You're in the safer group. The moment you send any transaction, your public key is permanently recorded. Treat this address as receive-only until post-quantum cryptography standards are finalized for your chain.`;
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
    if (address.startsWith("1")) addressType = "Bitcoin P2PKH (Legacy)";
    else if (address.startsWith("3")) addressType = "Bitcoin P2SH (SegWit Wrapped)";
    else if (address.startsWith("bc1q")) addressType = "Bitcoin P2WPKH (Native SegWit)";
    else if (address.startsWith("bc1p")) addressType = "Bitcoin Taproot (P2TR)";
    else addressType = "Bitcoin";
    // Taproot (P2TR) outputs contain the tweaked public key itself, so the key is
    // on-chain from the moment the address receives funds, even if it never spends.
    const isTaproot = address.startsWith("bc1p");
    if (addrData) {
      pubKeyExposed = isTaproot ? true : addrData.pubKeyExposed;
      score = 42 + (pubKeyExposed ? 28 : 0);
    }
    humanExplanation = isTaproot
      ? `This is a Taproot address. Taproot puts your public key directly in the address, so it is visible on-chain from the first deposit, whether or not you have ever spent. A large enough quantum computer could target it at any time. For long-term storage, prefer a fresh SegWit (bc1q) address that has never spent, and follow BIP-360, which proposes a Taproot-style output without this exposure.`
      : pubKeyExposed === true
      ? `This Bitcoin address has spent funds, revealing your public key in the spending transaction. Recent CRQC research estimates under 500,000 physical qubits could derive your private key. Moving remaining funds to a fresh address that has never spent is your best near-term protection.`
      : `This Bitcoin address has not spent any UTXOs, so your public key remains hidden inside the address hash. Keep this as cold storage and never spend directly from it until post-quantum Bitcoin signature schemes are finalized.`;
    findings = [
      { icon: pubKeyExposed === true ? "🚨" : "✅", text:
          isTaproot ? "<strong>Public key exposed by the address format.</strong> Taproot outputs commit to the public key directly, so it is visible on-chain without any spend."
        : pubKeyExposed === true ? "<strong>Public key exposed via spending transaction.</strong> Permanently visible on-chain."
        : "<strong>Public key hidden.</strong> UTXO unspent, so the key is not yet revealed." },
      { icon:"⚠️", text:"<strong>ECDSA secp256k1 underlies all Bitcoin addresses.</strong> Taproot uses Schnorr, which is also vulnerable to Shor's algorithm." },
      { icon:"ℹ️", text:"<strong>BIP-360</strong> is exploring post-quantum signatures for Bitcoin. No finalized standard yet." },
      { icon:"✅", text:"No immediate threat. Operational CRQCs at the required scale do not yet exist." },
    ];
  }

  score = Math.min(Math.max(score, 10), 95);
  const riskLevel = score >= 70 ? "HIGH" : score >= 45 ? "MEDIUM" : "LOW";
  return { score, riskLevel, pubKeyExposed, firstExposureDate, addressType, findings, humanExplanation };
}

// ── WHAT TO DO NEXT ───────────────────────────────────────────────────────────
interface FixStep { level: string; title: string; body: string; link?: { href: string; label: string } }

function fixSteps(chain: string, raw: any, address: string): FixStep[] {
  if (raw.isContract) {
    return [
      { level:"Check", title:"Scan the wallets that control this contract",
        body:"The contract itself has no private key. Its admin or owner wallets do. Find them on the explorer (owner, admin or multisig signers) and scan each one here." },
      { level:"Stronger", title:"Put admin rights behind a timelocked multisig",
        body:"If one owner key is ever compromised, a timelock gives the other owners a window to see and cancel a malicious upgrade before it runs.",
        link:{ href:"https://multisig.wei.limo/", label:"multisig.software" } },
    ];
  }

  const exposed = raw.pubKeyExposed === true;
  const isTaproot = chain === "BTC" && address.startsWith("bc1p");
  const steps: FixStep[] = [];

  if (chain === "BTC") {
    steps.push(exposed
      ? { level:"Simple", title: isTaproot ? "Move long-term savings to a fresh SegWit address" : "Move funds to a fresh address that has never spent",
          body: isTaproot
            ? "Taproot shows your public key from the first deposit. A new bc1q address keeps the key hidden behind a hash until you spend. Use it as receive-only cold storage."
            : "Your old address has revealed its key. A brand new address keeps the key hidden behind a hash until you spend from it. Spend from it once and it is exposed too, so treat it as cold storage." }
      : { level:"Simple", title:"Keep this address receive-only",
          body:"Your public key is still hidden. Spending from this address reveals it, so keep it for storage and spend from a separate wallet." });
    steps.push({ level:"Watch", title:"Follow BIP-360",
      body:"BIP-360 proposes a new Bitcoin output type (P2MR) that removes Taproot's key path. It is a draft and not activated yet. When Bitcoin ships a post-quantum output, migrating to it is the long-term fix.",
      link:{ href:"https://github.com/bitcoin/bips/blob/master/bip-0360.mediawiki", label:"Read BIP-360" } });
    return steps;
  }

  if (chain === "SOL") {
    steps.push({ level:"Know this", title:"A fresh Solana wallet does not hide your key",
      body:"Solana addresses are the public key itself, so moving to a new wallet does not reduce quantum exposure the way it does on Bitcoin or Ethereum. Real protection will come from post-quantum signatures at the protocol or program level." });
    steps.push({ level:"Experimental", title:"Try a hash-based vault",
      body:"The Solana Winternitz Vault is an opt-in program that uses hash-based one-time signatures and rotates keys on every transfer. Advanced users only.",
      link:{ href:"https://thequantuminsider.com/2025/01/04/solana-takes-a-step-toward-pqc-era-with-quantum-resistant-vault/", label:"About the vault" } });
    return steps;
  }

  // Ethereum and EVM L2s
  steps.push(exposed
    ? { level:"Simple", title:"Move funds to a fresh wallet",
        body:"Create a new wallet with a new seed phrase, move your assets, and use it as receive-only storage. Its public key stays hidden until its first outgoing transaction." }
    : { level:"Simple", title:"Keep this wallet receive-only",
        body:"Your public key is still hidden. One outgoing transaction reveals it for good, so do your day-to-day activity from a separate wallet." });
  steps.push({ level:"Stronger", title:"Use a timelocked multisig for larger balances",
    body:"With 2-of-3 owners and a delay on every transfer, one stolen key cannot drain the wallet. The other owners get time to see and cancel a bad transaction.",
    link:{ href:"https://multisig.wei.limo/", label:"multisig.software" } });
  steps.push({ level:"Experimental", title:"Try a quantum-safe vault on testnet",
    body:"SRC Co's quantum-safe vault needs a post-quantum (SLH-DSA) signature plus your wallet signature for every action, then waits out a timelock. Sepolia testnet only for now.",
    link:{ href:"/guides/quantum-safe-vault", label:"Step-by-step guide" } });
  return steps;
}

// ── STEPS ─────────────────────────────────────────────────────────────────────
const makeSteps = (chain: string) => [
  { id:"init",   label:"Initializing scanner",          src:"postquantumize.com" },
  { id:"format", label:"Detecting address format",      src:"Local parser" },
  { id:"fetch",  label:"Fetching transaction history",  src: chain==="BTC" ? "mempool.space" : chain==="SOL" ? "Helius API" : "Etherscan API" },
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
export default function Scanner({ initialNews, initialUpdated, renderedAt, stats }: {
  initialNews: NewsItem[]; initialUpdated: string; renderedAt: number; stats: ScanStats | null;
}) {
  const [address, setAddress] = useState("");
  const [chain,   setChain]   = useState("ETH");
  const [l2Chain, setL2Chain] = useState("BASE");
  const [phase,   setPhase]   = useState("idle");
  const [stepSt,  setStepSt]  = useState<Record<string,string>>({});
  const [stepDet, setStepDet] = useState<Record<string,string>>({});
  const [result,  setResult]  = useState<any>(null);
  const [meter,   setMeter]   = useState(0);
  const [apiErr,  setApiErr]  = useState("");
  const hasInitial = initialNews && initialNews.length > 0;
  const [news,    setNews]    = useState<any[]>(hasInitial ? initialNews : FALLBACK_RESOURCES);
  const [newsUpdated, setNewsUpdated] = useState<string>(hasInitial ? initialUpdated : "");
  // Start from the server's render time so the first paint shows real numbers, not zeros.
  const [countdown, setCountdown] = useState(() => countdownFrom(renderedAt));

  useEffect(() => {
    const tick = () => setCountdown(countdownFrom(Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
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
          chain==="L2"  ? `EVM / ${l2Chain} address detected` :
          "Ethereum address detected"
        );
      }

      setStep("fetch","active",`Querying ${chain==="BTC"?"mempool.space":chain==="SOL"?"Helius":"Etherscan"} API...`);
      const res  = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type":"application/json" },
        body: JSON.stringify({ address:addr, chain, l2Chain: chain==="L2" ? l2Chain : undefined }),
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
          <div className="wordmark">
            <span className="wm-post">post</span>
            <span className="wm-q">quantum</span>
            <span className="wm-ize">ize</span>
          </div>
          <div className="topbar-right">
            <span className="topbar-tag">
              <span className="live-dot"/>live · v1.1
            </span>
          </div>
        </div>

        {/* ── ACQUISITION BANNER ── */}
        <div style={{border:"1px solid rgba(0,255,106,0.2)",background:"rgba(0,255,106,0.04)",padding:"14px 20px",marginBottom:"28px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"12px"}}>
          <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
            <span style={{fontSize:"9px",letterSpacing:"0.25em",textTransform:"uppercase",color:"var(--green)",fontFamily:"var(--font-mono)"}}>For Acquisition</span>
            <span style={{width:"1px",height:"12px",background:"var(--border)",display:"inline-block"}}/>
            <span style={{fontSize:"11px",color:"var(--text-dim)",fontFamily:"var(--font-mono)"}}>postquantumize.com is available for acquisition: domain, codebase, analytics and brand included.</span>
          </div>
          <a href="/acquire" style={{fontFamily:"var(--font-mono)",fontSize:"10px",letterSpacing:"0.15em",textTransform:"uppercase",color:"var(--green)",textDecoration:"none",border:"1px solid var(--green-dim)",padding:"6px 14px",whiteSpace:"nowrap",transition:"all 0.2s",background:"var(--green-muted)"}}>
            Enquire →
          </a>
        </div>

        {/* ── COUNTDOWN ── */}
        <div className="countdown">
          <div className="countdown-head">
            <span className="countdown-label">// Google PQC Deadline</span>
            <span className="countdown-source">google.com · 2029 target</span>
          </div>
          <div className="countdown-body">
            <div className="cd-unit">
              <div className="cd-num">{String(countdown.days).padStart(3,"0")}</div>
              <div className="cd-lbl">Days</div>
            </div>
            <div className="cd-sep">:</div>
            <div className="cd-unit">
              <div className="cd-num">{String(countdown.hours).padStart(2,"0")}</div>
              <div className="cd-lbl">Hours</div>
            </div>
            <div className="cd-sep">:</div>
            <div className="cd-unit">
              <div className="cd-num">{String(countdown.mins).padStart(2,"0")}</div>
              <div className="cd-lbl">Mins</div>
            </div>
            <div className="cd-sep">:</div>
            <div className="cd-unit">
              <div className="cd-num">{String(countdown.secs).padStart(2,"0")}</div>
              <div className="cd-lbl">Secs</div>
            </div>
          </div>
          <div className="countdown-foot">
            <span>Google set a 2029 deadline to migrate its own infrastructure to Post-Quantum cryptography.</span>
            <a href="https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/" target="_blank" rel="noreferrer">Read →</a>
          </div>
        </div>

        {/* ── HEADER ── */}
        <header style={{marginBottom:"28px"}}>
          <h1 className="site-title">Quantum<br/><span>Vulnerability</span><br/>Checker</h1>
          <p className="site-sub">
            Paste any Ethereum, Bitcoin or Solana wallet. We pull live on-chain data server-side to determine if your public key is exposed and calculate a real quantum risk score.
          </p>
        </header>

        {/* ── ALERT ── */}
        <div className="alert">
          <span style={{flexShrink:0}}>⚡</span>
          <span>
            <strong>March 31, 2026:</strong> New research shows ECDLP-256 may break with under 500,000 physical qubits, a 20x reduction from prior estimates. Most crypto wallets use this exact curve.{" "}
            <a href="https://research.google/blog/safeguarding-cryptocurrency-by-disclosing-quantum-vulnerabilities-responsibly/" target="_blank" rel="noreferrer">Read the paper →</a>
          </span>
        </div>

        {/* ── INPUT ── */}
        <div>
          <label className="input-label">Wallet Address</label>
          <div className="input-row">
            <span className="addr-prefix">ADDR://</span>
            <input
              className="addr-input"
              value={address}
              placeholder={
                chain === "BTC" ? "bc1... or 1... or 3..." :
                chain === "SOL" ? "SOL address or .sol" :
                "0x... or ENS"
              }
              spellCheck={false}
              disabled={isRunning}
              onChange={e => setAddress(e.target.value)}
              onKeyDown={e => e.key==="Enter" && !isRunning && scan()}
            />
            <select className="chain-sel" value={chain} disabled={isRunning} onChange={e => setChain(e.target.value)}>
              <option value="ETH">ETH</option>
              <option value="BTC">BTC</option>
              <option value="SOL">SOL</option>
              <option value="L2">EVM / L2</option>
            </select>
            {chain === "L2" && (
              <select className="chain-sel" value={l2Chain} disabled={isRunning} onChange={e => setL2Chain(e.target.value)}>
                {L2_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            )}
          </div>
          <div className="samples">
            <span className="sample-label">Try:</span>
            {(SAMPLES[chain] || SAMPLES["ETH"]).map(s => (
              <button key={s.label} className="sample-pill" disabled={isRunning}
                onClick={() => { reset(); setTimeout(() => setAddress(s.addr), 10); }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {stats && (
          <div className="scan-count">
            <span className="live-dot"/>{formatCount(stats.total)} wallets checked
            {stats.exposedPct !== null && <> · {stats.exposedPct}% had an exposed public key</>}
          </div>
        )}

        <button className={`check-btn ${isRunning?"run":""}`} onClick={scan} disabled={isRunning || !address.trim()}>
          {isRunning ? "Scanning Blockchain..." : "Run Quantum Risk Analysis"}
        </button>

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
                {chain==="BTC"?"mempool.space":chain==="SOL"?"Helius":"Etherscan"} · Keys server-side only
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
              <div className="dc"><div className="dk">PQC Implemented</div><div className="dv dv-exposed">NO</div></div>
            </div>

            <div className={`exp-box ${raw.pubKeyExposed===true?"exp-exposed":raw.pubKeyExposed===false?"exp-safe":"exp-unknown"}`}>
              <div className={`exp-title ${raw.pubKeyExposed===true?"et-exposed":raw.pubKeyExposed===false?"et-safe":"et-unknown"}`}>
                First Transaction Exposure Detector
              </div>
              {raw.pubKeyExposed === true ? (
                <>
                  {raw.firstOutTxTimestamp && (
                    <div className="exp-row">
                      <span className="exp-ico">📅</span>
                      <span className="exp-txt">First signing tx: <strong>{new Date(raw.firstOutTxTimestamp*1000).toLocaleDateString()}</strong> <span className="exp-hl">({timeAgo(raw.firstOutTxTimestamp)})</span></span>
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
                    <span className="exp-txt"><strong>What to do:</strong> Generate a fresh wallet (new seed phrase), transfer all assets, and never transact from this address again.</span>
                  </div>
                </>
              ) : raw.pubKeyExposed === false ? (
                <>
                  <div className="exp-row">
                    <span className="exp-ico">✅</span>
                    <span className="exp-txt"><strong>No outgoing transactions detected.</strong> Your public key has <span className="exp-ok">never been broadcast</span> to the blockchain.</span>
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
                <span className="human-src">Source: pq.ethereum.org · CRQC research (March 2026)</span>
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

            <div className="cred-bar">
              <div className="cred-item"><div className="cred-dot"/>Live data: {raw.dataSource}</div>
              <div className="cred-item"><div className="cred-dot"/>ECDSA / Ed25519 exposure model</div>
              <div className="cred-item"><div className="cred-dot"/>CRQC research 2026 estimates</div>
              <div className="cred-item"><div className="cred-dot"/>API keys server-side only</div>
            </div>

            <div className="actions">
              <button className="btn-p" onClick={() => {
                const exposedLine = raw.pubKeyExposed === true ? `\nPublic Key: EXPOSED` : '';
                const tweet = `Just checked my wallet for quantum risk and this is what I found.\n\nQuantum Risk Score: ${result.score}/100, ${result.riskLevel}${exposedLine}\n\nhttps://postquantumize.com/?ref=share\n@postquantumize`;
                const encoded = encodeURIComponent(tweet);
                window.open(`https://twitter.com/intent/tweet?text=${encoded}`, '_blank');
              }}>Share on X</button>
              <button className="btn-g" onClick={() => {
                const canvas = document.createElement('canvas');
                canvas.width = 1200; canvas.height = 630;
                const ctx = canvas.getContext('2d');
                if (!ctx) return;

                // background
                ctx.fillStyle = '#020a06';
                ctx.fillRect(0, 0, 1200, 630);

                // grid lines
                ctx.strokeStyle = '#0d2b16';
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(0, 315); ctx.lineTo(1200, 315); ctx.stroke();
                ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(600, 630); ctx.stroke();

                // top accent
                ctx.fillStyle = '#00ff6a';
                ctx.fillRect(0, 0, 1200, 3);

                // risk level color
                const mc = rl === 'high' ? '#ff3b3b' : rl === 'medium' ? '#ffb800' : '#00ff6a';

                // status box
                ctx.strokeStyle = mc;
                ctx.lineWidth = 1;
                ctx.strokeRect(60, 60, 1080, 180);
                ctx.fillStyle = rl === 'high' ? '#200808' : rl === 'medium' ? '#1a1200' : '#0a4020';
                ctx.fillRect(61, 61, 1078, 178);

                // status label
                ctx.fillStyle = mc;
                ctx.font = '500 13px monospace';
                ctx.fillText('// QUANTUM RISK ASSESSMENT · LIVE DATA · ' + (raw.dataSource || '').toUpperCase(), 80, 95);

                // status headline
                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 72px Arial';
                ctx.fillText(raw.pubKeyExposed === true ? 'EXPOSED' : raw.pubKeyExposed === false ? 'NOT YET EXPOSED' : 'UNKNOWN', 80, 185);

                // score
                ctx.fillStyle = mc;
                ctx.font = 'bold 96px Arial';
                ctx.textAlign = 'right';
                ctx.fillText(String(result.score), 1100, 185);
                ctx.fillStyle = '#4a6b52';
                ctx.font = '500 22px monospace';
                ctx.fillText('/100', 1140, 185);
                ctx.fillText('VULNERABILITY INDEX', 1140, 210);
                ctx.textAlign = 'left';

                // meter bar bg
                ctx.fillStyle = '#133520';
                ctx.fillRect(60, 270, 1080, 6);
                ctx.fillStyle = mc;
                ctx.fillRect(60, 270, Math.round(1080 * result.score / 100), 6);

                // meter labels
                ctx.fillStyle = '#4a6b52';
                ctx.font = '12px monospace';
                ctx.fillText('LOW RISK', 60, 295);
                ctx.textAlign = 'right';
                ctx.fillText('CRITICAL', 1140, 295);
                ctx.textAlign = 'left';

                // data grid
                const gridItems = [
                  ['PUBLIC KEY STATUS', raw.pubKeyExposed === true ? 'REVEALED' : raw.pubKeyExposed === false ? 'HIDDEN' : 'UNKNOWN'],
                  ['TOTAL TRANSACTIONS', String(raw.txCount ?? 'N/A')],
                  ['OUTGOING TXS', String(raw.outgoingCount ?? 'N/A')],
                  ['BALANCE', `${raw.balance ?? 'N/A'} ${raw.balanceTicker}`],
                  ['ADDRESS TYPE', result.addressType],
                  ['PQC IMPLEMENTED', 'NO'],
                ];
                gridItems.forEach((item, i) => {
                  const col = i % 3;
                  const row = Math.floor(i / 3);
                  const x = 60 + col * 360;
                  const y = 320 + row * 80;
                  ctx.strokeStyle = '#0d2b16';
                  ctx.lineWidth = 1;
                  ctx.strokeRect(x, y, 358, 78);
                  ctx.fillStyle = '#050f08';
                  ctx.fillRect(x + 1, y + 1, 356, 76);
                  ctx.fillStyle = '#4a6b52';
                  ctx.font = '11px monospace';
                  ctx.fillText(item[0], x + 14, y + 24);
                  ctx.fillStyle = item[0] === 'PUBLIC KEY STATUS' && raw.pubKeyExposed === true ? '#ff3b3b' :
                                  item[0] === 'PUBLIC KEY STATUS' && raw.pubKeyExposed === false ? '#00ff6a' :
                                  item[0] === 'PQC IMPLEMENTED' ? '#ff3b3b' : '#b8d4be';
                  ctx.font = 'bold 16px monospace';
                  ctx.fillText(item[1], x + 14, y + 56);
                });

                // footer
                ctx.fillStyle = '#2a4a2e';
                ctx.font = '12px monospace';
                ctx.fillText('postquantumize.com · @postquantumize', 60, 595);
                ctx.textAlign = 'right';
                ctx.fillStyle = '#4a6b52';
                ctx.fillText('ECDSA/Ed25519 exposure model · CRQC research 2026', 1140, 595);
                ctx.textAlign = 'left';

                // bottom accent
                ctx.fillStyle = '#00ff6a';
                ctx.globalAlpha = 0.3;
                ctx.fillRect(0, 627, 1200, 3);
                ctx.globalAlpha = 1;

                // corner dots
                ctx.fillStyle = '#00ff6a';
                ctx.fillRect(0, 0, 5, 5);
                ctx.fillRect(1195, 0, 5, 5);

                const a = document.createElement('a');
                a.href = canvas.toDataURL('image/png');
                a.download = `quantum-risk-${raw.pubKeyExposed === true ? 'exposed' : 'safe'}-postquantumize.png`;
                a.click();
              }}>Save as Image</button>
              <button className="btn-g" onClick={reset}>Check Another</button>
            </div>
          </div>
        )}

        {/* ── METHODOLOGY ── */}
        <details className="method">
          <summary>How the score works · Privacy</summary>
          <div className="method-body">
            <p><strong>The core question is simple:</strong> can anyone see your public key on-chain? A quantum computer running Shor&apos;s algorithm needs the public key to work out the private key. If the key has never been published, there is nothing to attack yet.</p>
            <ul>
              <li><strong>Ethereum and L2s:</strong> your key is published the first time you send a transaction. We read your outgoing transaction count (nonce).</li>
              <li><strong>Bitcoin:</strong> legacy and SegWit addresses publish the key when they spend. Taproot (bc1p) addresses contain the key in the address itself, so they are exposed from the first deposit.</li>
              <li><strong>Solana:</strong> the address is the public key, so every Solana wallet is exposed by design.</li>
              <li><strong>Smart contracts:</strong> have no private key. The wallets that control them do.</li>
            </ul>
            <p><strong>Vulnerability Index (0 to 100):</strong> EVM and Solana wallets start at 40, plus 35 if the key is exposed, plus 8 for heavy contract use (more than 5 calls) and 5 for long history (more than 50 transactions). Bitcoin starts at 42, plus 28 if exposed. Smart contracts score 20. <strong>70 and up is High, 45 to 69 is Medium, below 45 is Low.</strong></p>
            <p>The score measures exposure, not a countdown. No computer today can break these keys. It tells you which wallets would be first in line if one could.</p>
            <p className="method-privacy"><strong>Privacy:</strong> we don&apos;t store the addresses you check. We keep only anonymous counts (chain and risk level) to see how many scans run. Lookups go to public explorers (Etherscan, mempool.space, Helius) and, for names, to ENS or SNS resolvers.</p>
          </div>
        </details>

        {/* ── RESOURCES ── */}
        <div className="res-section">
          <div className="res-eyebrow" style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:"8px"}}>
            <span>// Post-Quantum Intelligence Hub</span>
            {newsUpdated && (
              <span suppressHydrationWarning style={{fontSize:"9px",color:"var(--text-dim)",letterSpacing:"0.1em"}}>
                Updated {new Date(newsUpdated).toLocaleTimeString("en-US", {hour:"2-digit",minute:"2-digit"})}
              </span>
            )}
          </div>
          <div className="res-grid">
            {news.map((r,i) => (
              <a key={i} href={r.url} target="_blank" rel="noreferrer" className="res-card">
                <span className={`res-tag ${r.tc}`}>{r.tag}</span>
                <div className="res-title">{r.title}</div>
                <div className="res-source">{r.src}</div>
                <div className="res-arrow">Read →</div>
              </a>
            ))}
          </div>
        </div>

        {/* ── PQ TRACKER ── */}
        <div className="trk-section" id="tracker">
          <div className="res-eyebrow">
            <span>// PQ Tracker · What actually exists</span>
          </div>
          <p className="trk-sub">Post-quantum builds in crypto you can read about or use today. Status as of {TRACKER_VERIFIED}.</p>
          <div className="trk-table">
            <div className="trk-row trk-head">
              <span>Project</span><span>Chain</span><span>Signature scheme</span><span>Status</span>
            </div>
            {TRACKER.map(t => (
              <a key={t.name} href={t.url} target="_blank" rel="noreferrer" className="trk-row">
                <span className="trk-name">{t.name}<span className="trk-note">{t.note}</span></span>
                <span className="trk-cell" data-k="Chain">{t.chain}</span>
                <span className="trk-cell" data-k="Scheme">{t.scheme}</span>
                <span className={`trk-status trk-${t.status.toLowerCase()}`}>{t.status}</span>
              </a>
            ))}
          </div>
          <p className="trk-foot">Building something post-quantum? Tag <a href="https://twitter.com/postquantumize" target="_blank" rel="noreferrer">@postquantumize</a> to get listed.</p>
        </div>

        {/* ── FOOTER ── */}
        <footer className="footer">
          <span className="footer-note">
            Built by{" "}
            <a href="https://twitter.com/james_base_eth" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@james_base_eth</a>
            {" · "}
            <a href="https://twitter.com/postquantumize" target="_blank" rel="noreferrer" style={{color:"var(--green-dim)"}}>@postquantumize</a>
            {" · "}Educational only. Not financial advice.
          </span>
          <a href="/acquire" style={{fontSize:"10px",color:"var(--text-dim)",textDecoration:"none",letterSpacing:"0.1em",fontFamily:"var(--font-mono)",transition:"color 0.2s"}}>
            Acquisition Enquiries →
          </a>
        </footer>
      </div>
    </>
  );
}