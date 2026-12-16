// postquantumize logo: a ket mark |pq⟩ (how physicists write a quantum state) plus the wordmark.
// The mark is SVG so it stays sharp at any size; letters use the site serif.

export function KetMark({ size = 30, ink = "var(--ink, #141310)", accent = "var(--accent, #c2410c)" }: { size?: number; ink?: string; accent?: string }) {
  return (
    <svg width={size * 1.5} height={size} viewBox="0 0 48 32" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      <line x1="3" y1="3" x2="3" y2="29" stroke={accent} strokeWidth="2.6" strokeLinecap="round" />
      <text x="9" y="22" fontFamily="Newsreader, Georgia, serif" fontStyle="italic" fontWeight="600" fontSize="21" fill={ink}>pq</text>
      <polyline points="37.5,3 45,16 37.5,29" fill="none" stroke={accent} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ size = 21 }: { size?: number }) {
  return (
    <span style={{ fontFamily: "var(--font-display)", fontSize: size, fontWeight: 600, letterSpacing: "-0.025em", color: "var(--ink, #141310)", lineHeight: 1, whiteSpace: "nowrap" }}>
      post<em style={{ color: "var(--accent, #c2410c)", fontStyle: "italic", fontWeight: 500, paddingRight: "0.04em" }}>quantum</em>ize
    </span>
  );
}

export default function Logo({ size = 21, href = "/" }: { size?: number; href?: string }) {
  // The ket mark is the logo. The name sits underneath as a quiet caption, not part of the mark.
  return (
    <a href={href} aria-label="postquantumize home" style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: Math.round(size * 0.22), textDecoration: "none" }}>
      <KetMark size={Math.round(size * 1.6)} />
      <span style={{ fontFamily: "var(--font-mono, 'IBM Plex Mono', monospace)", fontSize: Math.max(8.5, size * 0.44), letterSpacing: "0.16em", color: "var(--text-dim, #6e685c)", lineHeight: 1, paddingLeft: 1 }}>postquantumize</span>
    </a>
  );
}
