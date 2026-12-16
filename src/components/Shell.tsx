import Logo from "@/components/Logo";
import type { ReactNode } from "react";

// Shared frame for the inner pages (PQ Map, Threat Index): fonts, colors, header, footer.
export const SHELL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:opsz,wght@6..72,400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing:border-box; margin:0; padding:0; }
  :root {
    --bg:#f3efe6; --surface:#fbf9f3; --surface2:#ece6da; --border:#d8d0c0; --border2:#c4baa6;
    --green:#17694a; --green-dim:#1f7a55; --amber:#b26a00; --orange:#d4580f; --red:#c8201b;
    --blue:#1f6fa8; --purple:#7d4a9e; --text:#2b2925; --text-dim:#6e685c;
    --font-mono:'IBM Plex Mono',ui-monospace,monospace; --font-display:'Newsreader',Georgia,serif; --accent:#c2410c; --ink:#141310;
  }
  body { background:var(--bg); color:var(--text); font-family:var(--font-mono); }
  a { color:var(--accent); }
  .wrap { max-width:960px; margin:0 auto; padding:36px 24px 80px; }
  .top { display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; padding-bottom:18px; border-bottom:1px solid var(--border); margin-bottom:36px; }
  .wm { font-family:var(--font-display); font-weight:700; font-size:18px; text-decoration:none; letter-spacing:-0.02em; }
  .wm-post{color:var(--text-dim);} .wm-q{color:var(--accent);} .wm-ize{color:#141310;}
  .nav { display:flex; gap:6px; flex-wrap:wrap; }
  .nav a { position:relative; }
  .nav a + a::before { content:''; position:absolute; left:-3px; top:50%; width:1px; height:11px; margin-top:-5.5px; background:#cfc7b6; pointer-events:none; }

  .nav a { font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; padding:5px 10px; border:1px solid transparent; }
  .nav a:hover, .nav a.on { color:var(--ink); border-color:var(--border); }
  .nav a.sale { color:var(--accent); }
  .eyebrow { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); margin-bottom:12px; }
  h1 { font-family:var(--font-display); font-size:clamp(28px,5vw,46px); font-weight:600; color:#141310; line-height:1.05; letter-spacing:-0.02em; margin-bottom:14px; }
  h2 { font-family:var(--font-display); font-size:22px; font-weight:600; color:#141310; margin:44px 0 14px; }
  .lead { font-size:12px; line-height:1.85; color:var(--text-dim); max-width:640px; margin-bottom:22px; }
  .box { border:1px solid var(--border); background:var(--surface); }
  .box-h { padding:10px 16px; border-bottom:1px solid var(--border); background:var(--surface2); font-size:9px; letter-spacing:0.22em; text-transform:uppercase; color:var(--text-dim); display:flex; justify-content:space-between; gap:12px; }
  .btn { display:inline-block; font-family:var(--font-mono); font-size:10px; letter-spacing:0.18em; text-transform:uppercase; padding:10px 16px; border:1px solid var(--ink); color:var(--ink); text-decoration:none; background:transparent; cursor:pointer; }
  .btn:hover { background:var(--ink); color:#fbf9f3; }
  .btn-row { display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin:18px 0; }
  .muted { font-size:10px; color:var(--text-dim); line-height:1.7; }
  .foot { margin-top:56px; padding-top:18px; border-top:1px solid var(--border); font-size:10px; color:var(--text-dim); line-height:1.8; }
  @media(max-width:640px){ .wrap{padding:24px 16px 60px;} }
  @media(max-width:600px) { .nav { gap:4px; flex-wrap:nowrap; } .nav a { padding:5px 5px; font-size:9.5px; letter-spacing:0.08em; white-space:nowrap; } .nav a + a::before { left:-3px; } }
`;

export default function Shell({ active, children }: { active?: "map" | "index" | "guide" | "chains"; children: ReactNode }) {
  return (
    <>
      <style>{SHELL_CSS}</style>
      <div className="wrap">
        <div className="top">
          <Logo size={20} />
          <nav className="nav">
            <a href="/tracker" className={active === "map" ? "on" : ""}>PQ Map</a>
            <a href="/threat-index" className={active === "index" ? "on" : ""}>Threat Index</a>
            <a href="/quantum-safe" className={active === "chains" ? "on" : ""}>Chains</a>
            <a href="/guides" className={active === "guide" ? "on" : ""}>Guides</a>
            <a href="/acquire" className="sale">For sale</a>
          </nav>
        </div>
        {children}
        <div className="foot">
          postquantumize.com · Built by <a href="https://twitter.com/james_base_eth" target="_blank" rel="noreferrer">@james_base_eth</a> · <a href="https://twitter.com/postquantumize" target="_blank" rel="noreferrer">@postquantumize</a> · Educational only. Not financial advice. · <a href="/acquire">This project is for sale</a>
        </div>
      </div>
    </>
  );
}
