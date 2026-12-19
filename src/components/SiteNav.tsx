import ThemeToggle from "./ThemeToggle";
// One menu for every page. The page you're on is shown in ink with a short accent underline.
export type NavKey = "home" | "news" | "whales" | "map" | "index" | "chains" | "guide" | "sale";

const LINKS: [NavKey, string, string][] = [
  ["home", "/", "Home"],
  ["news", "/news", "News"],
  ["whales", "/whale-watch", "Whale watch"],
  ["map", "/tracker", "PQ Map"],
  ["index", "/threat-index", "Threat Index"],
  ["chains", "/quantum-safe", "Chains"],
  ["guide", "/guides", "Guides"],
  ["sale", "/acquire", "For sale"],
];

const CSS = `
.sn-wrap { display:flex; flex-direction:column; align-items:flex-end; gap:8px; max-width:100%; }
.sn { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
.sn a { position:relative; font-family:'IBM Plex Mono',ui-monospace,monospace; font-size:10px; letter-spacing:0.15em; text-transform:uppercase; color:var(--text-dim); text-decoration:none; padding:6px 10px; transition:color .15s; }
.sn a:hover { color:var(--ink); }
.sn a + a::before { content:''; position:absolute; left:-3px; top:50%; width:1px; height:11px; margin-top:-5.5px; background:#cfc7b6; pointer-events:none; }
.sn a.sale { color:#c2410c; }
.sn a.on { color:var(--ink); font-weight:600; }
.sn a.on::after { content:''; position:absolute; left:10px; right:10px; bottom:-2px; height:2px; background:#c2410c; }
.sn a.sale.on { color:#c2410c; }
@media(max-width:600px) {
  :has(> .sn-wrap) { flex:1 1 100%; min-width:0; }
  .sn-wrap { width:100%; align-items:stretch; contain:inline-size; min-width:0; }
  .sn-wrap .tt { align-self:flex-end; }
  .sn { gap:2px; flex-wrap:nowrap; overflow-x:auto; max-width:100%; scrollbar-width:none; -webkit-overflow-scrolling:touch; padding-bottom:4px; }
  .sn::-webkit-scrollbar { display:none; }
  .sn a { padding:6px 4px; font-size:9px; letter-spacing:0.04em; white-space:nowrap; flex:none; }
  .sn a + a::before { left:-2px; }
  .sn a.on::after { left:4px; right:4px; }
}
`;

export default function SiteNav({ active }: { active?: NavKey }) {
  return (
    <>
      <style>{CSS}</style>
      <div className="sn-wrap">
      <nav className="sn" aria-label="Main">
        {LINKS.map(([k, href, label]) => (
          <a key={k} href={href} className={[k === "sale" ? "sale" : "", k === active ? "on" : ""].join(" ").trim() || undefined} aria-current={k === active ? "page" : undefined}>{label}</a>
        ))}
      </nav>
      <ThemeToggle />
      </div>
    </>
  );
}
