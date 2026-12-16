// postquantumize logo: a ket mark |pq⟩ (how physicists write a quantum state) plus the wordmark.
// The mark is SVG so it stays sharp at any size; letters use the site serif.

export function KetMark({ size = 30, ink = "var(--ink, #141310)", accent = "var(--accent, #c2410c)" }: { size?: number; ink?: string; accent?: string }) {
  // Built from HTML parts (bar, letters, bracket) with the same gap on both sides,
  // so the spacing stays even whatever font width the letters render at.
  const gap = Math.round(size * 0.14);
  const stroke = Math.max(2, size * 0.085);
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", alignItems: "center", height: size, flex: "none" }}>
      <span style={{ width: stroke, height: size * 0.9, background: accent, borderRadius: stroke }} />
      <span style={{ fontFamily: "var(--font-display, Newsreader), Georgia, serif", fontStyle: "italic", fontWeight: 600, fontSize: size * 0.68, lineHeight: 1, color: ink, margin: `0 ${gap - 1}px 0 ${gap + 1}px`, letterSpacing: "-0.01em" }}>pq</span>
      <svg width={size * 0.26} height={size * 0.9} viewBox="0 0 10 34" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
        <polyline points="1.5,1.5 8.5,17 1.5,32.5" fill="none" stroke={accent} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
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
