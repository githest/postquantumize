import type { Metadata } from "next";
import Shell from "@/components/Shell";
import { KetMark, Wordmark } from "@/components/Logo";

// Private review page for logo concepts. Not linked anywhere, not in the sitemap, not indexed.
export const metadata: Metadata = {
  title: "Logo lab | postquantumize",
  robots: { index: false, follow: false },
};

const INK = "#141310", ACC = "#c2410c", DIM = "#6e685c", PAPER = "#f3efe6";

function QubitQ({ size = 40 }: { size?: number }) {
  // Lowercase q drawn as a qubit: bowl = Bloch sphere, stem = measurement axis, dot = state.
  return (
    <svg width={size * 0.62} height={size} viewBox="0 0 26 42" aria-hidden="true" style={{ display: "inline-block", verticalAlign: "-0.32em" }}>
      <circle cx="11" cy="15" r="9" fill="none" stroke={INK} strokeWidth="2.6" />
      <ellipse cx="11" cy="15" rx="9" ry="3" fill="none" stroke={ACC} strokeWidth="1.2" />
      <line x1="20" y1="8" x2="20" y2="40" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="15.5" cy="9.5" r="2.4" fill={ACC} />
    </svg>
  );
}

function Seal({ size = 150 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 160 160" aria-hidden="true">
      <defs><path id="ring" d="M80,80 m-58,0 a58,58 0 1,1 116,0 a58,58 0 1,1 -116,0" /></defs>
      <circle cx="80" cy="80" r="76" fill="none" stroke={INK} strokeWidth="2" />
      <circle cx="80" cy="80" r="44" fill="none" stroke={INK} strokeWidth="1" />
      <text fontFamily="IBM Plex Mono, monospace" fontSize="10.5" letterSpacing="3.2" fill={INK}>
        <textPath href="#ring">POSTQUANTUMIZE · QUANTUM RISK LAB · EST 2026 ·</textPath>
      </text>
      <g transform="translate(51,64)"><KetMark size={32} ink={INK} accent={ACC} /></g>
    </svg>
  );
}

function Super({ size = 40 }: { size?: number }) {
  return (
    <span style={{ fontFamily: "var(--font-display)", fontSize: size, fontWeight: 600, letterSpacing: "-0.025em", color: INK, whiteSpace: "nowrap" }}>
      post
      <span style={{ position: "relative", display: "inline-block" }}>
        <span aria-hidden="true" style={{ position: "absolute", left: "0.09em", top: "-0.07em", color: ACC, opacity: 0.32, fontStyle: "italic" }}>quantum</span>
        <span style={{ position: "relative", color: ACC, fontStyle: "italic" }}>quantum</span>
      </span>
      ize
    </span>
  );
}

const CSS = `
.ll-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:18px; margin-top:24px; }
.ll-card { border:1px solid var(--border); background:var(--surface); padding:22px; display:flex; flex-direction:column; gap:18px; }
.ll-n { font-size:10px; letter-spacing:0.24em; text-transform:uppercase; color:var(--text-dim); }
.ll-n b { color:var(--accent); font-weight:500; }
.ll-big { min-height:140px; display:flex; align-items:center; justify-content:center; background:${PAPER}; border:1px solid var(--border); padding:18px; }
.ll-row { display:flex; align-items:center; gap:18px; flex-wrap:wrap; }
.ll-head { flex:1; min-width:220px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--border); padding:10px 0; gap:14px; white-space:nowrap; }
.ll-head > span:last-child { font-size:10px; letter-spacing:0.16em; text-transform:uppercase; color:var(--text-dim); white-space:normal; text-align:right; }
.ll-fav { display:flex; gap:10px; align-items:flex-end; }
.ll-fav div { background:#fff; border:1px solid var(--border); display:flex; align-items:center; justify-content:center; }
.ll-dark { background:${INK}; padding:14px 16px; display:flex; align-items:center; }
.ll-note { font-size:11.5px; line-height:1.75; color:var(--text); }
@media(max-width:760px){ .ll-grid{grid-template-columns:minmax(0,1fr);} }
`;

function Card({ n, name, pick, big, header, fav, dark, note }: { n: number; name: string; pick?: boolean; big: React.ReactNode; header: React.ReactNode; fav: React.ReactNode; dark: React.ReactNode; note: string }) {
  return (
    <div className="ll-card">
      <div className="ll-n">Option {n} · {name}{pick && <b> · current pick, live in the header</b>}</div>
      <div className="ll-big">{big}</div>
      <div className="ll-row">
        <div className="ll-head">{header}<span>PQ Map · Threat Index · Guides</span></div>
      </div>
      <div className="ll-row">
        <div className="ll-fav">{fav}</div>
        <div className="ll-dark">{dark}</div>
      </div>
      <p className="ll-note">{note}</p>
    </div>
  );
}

const fav = (node: (s: number) => React.ReactNode) => [16, 32, 64].map(s => <div key={s} style={{ width: s + 8, height: s + 8 }}>{node(s)}</div>);

export default function LogoLab() {
  return (
    <Shell>
      <style>{CSS}</style>
      <div style={{ fontSize: 10, letterSpacing: "0.24em", textTransform: "uppercase", color: "var(--text-dim)" }}>// Private review page · not indexed</div>
      <h1>Logo lab</h1>
      <p style={{ maxWidth: 640, lineHeight: 1.8, fontSize: 12.5 }}>Four directions for the postquantumize logo, each shown large, in the header, at favicon sizes and on a dark background (X banner, share images). Option 1 (the mark alone) is in the site header on this preview.</p>
      <div className="ll-grid">
        <Card n={1} name="Ket mark |pq⟩" pick
          big={<div style={{ display: "flex", alignItems: "center", gap: 18 }}><KetMark size={54} /><Wordmark size={38} /></div>}
          header={<span style={{ display: "flex", alignItems: "center", gap: 9 }}><KetMark size={28} /><Wordmark size={21} /></span>}
          fav={fav(s => <KetMark size={s * 0.66} />)}
          dark={<span style={{ display: "flex", alignItems: "center", gap: 9 }}><KetMark size={26} ink="#f3efe6" accent="#ff6a2b" /><span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "#f3efe6" }}>post<em style={{ color: "#ff6a2b" }}>quantum</em>ize</span></span>}
          note="|ψ⟩ is how physicists write a quantum state. |pq⟩ reads as 'the post-quantum state'. The mark works alone as the favicon and X avatar, and no crypto brand uses it." />
        <Card n={2} name="Qubit q"
          big={<span style={{ fontFamily: "var(--font-display)", fontSize: 46, fontWeight: 600, letterSpacing: "-0.025em", color: INK }}>post<QubitQ size={50} />uantumize</span>}
          header={<span style={{ fontFamily: "var(--font-display)", fontSize: 21, fontWeight: 600, letterSpacing: "-0.02em", color: INK }}>post<QubitQ size={24} />uantumize</span>}
          fav={fav(s => <QubitQ size={s * 0.9} />)}
          dark={<span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "#f3efe6" }}>postquantumize</span>}
          note="The q in quantum becomes a qubit: the bowl is a Bloch sphere, the dot is the state. Clever up close, but at small sizes it can read as a plain q or a typo." />
        <Card n={3} name="Inspection seal"
          big={<Seal size={150} />}
          header={<span style={{ display: "flex", alignItems: "center", gap: 9 }}><Seal size={34} /><Wordmark size={21} /></span>}
          fav={fav(s => <Seal size={s} />)}
          dark={<span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "#f3efe6" }}>post<em style={{ color: "#ff6a2b" }}>quantum</em>ize</span>}
          note="A lab stamp, great as a badge for embeds and reports. The ring text disappears below about 48px, so it needs option 1's mark for small uses." />
        <Card n={4} name="Superposition wordmark"
          big={<Super size={44} />}
          header={<Super size={21} />}
          fav={fav(s => <span style={{ fontFamily: "var(--font-display)", fontStyle: "italic", fontWeight: 700, fontSize: s * 0.7, color: ACC }}>q</span>)}
          dark={<span style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 600, color: "#f3efe6" }}>post<em style={{ color: "#ff6a2b" }}>quantum</em>ize</span>}
          note="'quantum' sits in two places at once, like a particle in superposition. Memorable, but the ghost copy can look like a printing error, and it has no small mark." />
      </div>
      <p style={{ marginTop: 28, fontSize: 11, color: DIM }}>Pick one and it becomes the header logo, favicon and X avatar.</p>
    </Shell>
  );
}
