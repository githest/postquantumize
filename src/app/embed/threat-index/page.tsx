import type { Metadata } from "next";
import LiveGauge from "@/components/LiveGauge";
import { getLiveQTI } from "@/lib/qti-live";

// Embeddable widget for other sites: <iframe src="https://postquantumize.com/embed/threat-index">.
// Options (read in the browser so the page stays cached): ?size=compact, ?theme=light.
export const revalidate = 900;
export const metadata: Metadata = {
  title: "Quantum Threat Index widget | postquantumize",
  robots: { index: false, follow: true },
  alternates: { canonical: "/threat-index" },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Syne:wght@700;800&display=swap');
  html, body { margin:0 !important; background:transparent !important; }
  .w { --bg:#020a06; --bd:#0d2b16; --tx:#b8d4be; --dim:#4a6b52; --hi:#fff;
       box-sizing:border-box; font-family:'Share Tech Mono',monospace; background:var(--bg); border:1px solid var(--bd);
       color:var(--tx); width:100%; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px 14px; gap:4px; overflow:hidden; }
  .light .w { --bg:#ffffff; --bd:#d9e4dc; --tx:#2c4033; --dim:#6b8573; --hi:#0b1a10; }
  .k { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:var(--dim); }
  .g svg { width:100%; max-width:230px; height:auto; display:block; }
  .lbl { font-family:Syne,sans-serif; font-weight:800; font-size:18px; }
  .ft { font-size:10px; color:var(--dim); }
  .ft a { color:var(--dim); text-decoration:none; } .ft a:hover { color:#00c44f; }
  .ft b { font-family:Syne,sans-serif; font-weight:700; color:var(--hi); }
  .compact .w { flex-direction:row; justify-content:flex-start; gap:14px; }
  .compact .g svg { max-width:120px; }
  .compact .txt { display:flex; flex-direction:column; gap:3px; }
  .light .g line { stroke:#0b1a10; } .light .g circle { fill:#0b1a10; }
  .compact .g svg text { display:none; }
  .full { display:none; } .compact .full { display:flex; }
  .card-only { display:block; } .compact .card-only { display:none; }
`;

export default async function EmbedThreatIndex() {
  const { qti } = await getLiveQTI();
  const b = qti.band;
  const link = "https://postquantumize.com/threat-index?ref=embed";
  return (
    <>
      <style>{CSS}</style>
      {/* Apply ?size and ?theme before paint, without making the page dynamic. */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){var q=new URLSearchParams(location.search),c=document.documentElement.classList;if(q.get('size')==='compact')c.add('compact');if(q.get('theme')==='light')c.add('light');})();` }} />
      <a href={link} target="_blank" rel="noopener" style={{ textDecoration: "none", color: "inherit" }}>
        <div className="w">
          <div className="k card-only">Quantum Threat Index</div>
          <div className="g"><LiveGauge initialScore={qti.score} /></div>
          <div className="lbl card-only" style={{ color: b.color }}>{b.label}</div>
          <div className="txt full">
            <div className="k">Quantum Threat Index</div>
            <div className="lbl" style={{ color: b.color }}>{qti.score}/100 · {b.label}</div>
            <div className="ft">Crypto&apos;s quantum exposure today · <b>postquantumize</b></div>
          </div>
          <div className="ft card-only">How exposed crypto is today · <b>postquantumize</b></div>
        </div>
      </a>
    </>
  );
}
