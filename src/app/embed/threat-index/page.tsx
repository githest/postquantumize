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
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600&family=Newsreader:ital,opsz,wght@0,6..72,600;1,6..72,500&display=swap');
  html, body { margin:0 !important; background:transparent !important; }
  .w { --bg:#141310; --bd:#34302a; --tx:#d8d2c4; --dim:#9a9384; --hi:#f6f2e8;
       box-sizing:border-box; font-family:'IBM Plex Mono',ui-monospace,monospace; background:var(--bg); border:1px solid var(--bd); border-top:3px solid #c2410c;
       color:var(--tx); width:100%; height:100vh; display:flex; flex-direction:column; align-items:center; justify-content:center; padding:12px 14px; gap:4px; overflow:hidden; }
  .light .w { --bg:#fbf9f3; --bd:#d8d0c0; --tx:#2b2925; --dim:#6e685c; --hi:#141310; }
  .k { font-size:10px; letter-spacing:0.22em; text-transform:uppercase; color:var(--dim); }
  .g svg { width:100%; max-width:230px; height:auto; display:block; }
  .lbl { font-family:'Newsreader',Georgia,serif; font-style:italic; font-weight:500; font-size:20px; color:var(--bcd); }
  .light .lbl { color:var(--bcl); }
  .ft { font-size:10px; color:var(--dim); }
  .ft a { color:var(--dim); text-decoration:none; } .ft a:hover { color:#c2410c; }
  .ft b { font-family:'Newsreader',Georgia,serif; font-weight:600; color:var(--hi); }
  .g line { stroke:#f6f2e8; } .g circle { fill:#f6f2e8; }
  .compact .w { flex-direction:row; justify-content:flex-start; gap:14px; }
  .compact .g svg { max-width:120px; }
  .compact .txt { display:flex; flex-direction:column; gap:3px; }
  .light .g line { stroke:#141310; } .light .g circle { fill:#141310; }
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
        <div className="w" style={{ ["--bcd" as string]: b.color, ["--bcl" as string]: b.ink } as React.CSSProperties}>
          <div className="k card-only">Quantum Threat Index</div>
          <div className="g"><LiveGauge initialScore={qti.score} /></div>
          <div className="lbl card-only">{b.label}</div>
          <div className="txt full">
            <div className="k">Quantum Threat Index</div>
            <div className="lbl">{qti.score}/100 · {b.label}</div>
            <div className="ft">Crypto&apos;s quantum exposure today · <b>postquantumize</b></div>
          </div>
          <div className="ft card-only">How exposed crypto is today · <b>postquantumize</b></div>
        </div>
      </a>
    </>
  );
}
