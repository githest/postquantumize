"use client";
import { useEffect, useRef, useState } from "react";

// Analog-style gauge. The needle sweeps up from 0 on load, then "breathes" with a slow,
// slightly irregular sway of about +/-1 point around the real score, like a physical
// meter. The printed number always shows the exact score; only the needle moves.
// When the score changes (checked every 15 minutes), the needle glides to it.
// Users with "reduce motion" turned on get a still needle.

const BANDS = [[0, 20, "#17694a"], [20, 40, "#1f6fa8"], [40, 60, "#b26a00"], [60, 80, "#d4580f"], [80, 100, "#c8201b"]] as const;
const bandOf = (v: number) => {
  if (v <= 20) return { label: "Low", color: "#17694a" };
  if (v <= 40) return { label: "Guarded", color: "#1f6fa8" };
  if (v <= 60) return { label: "Elevated", color: "#b26a00" };
  if (v <= 80) return { label: "High", color: "#d4580f" };
  return { label: "Severe", color: "#c8201b" };
};

const cx = 150, cy = 150, r = 120;
const pt = (v: number, rad = r) => { const a = Math.PI * (1 - v / 100); return [cx + rad * Math.cos(a), cy - rad * Math.sin(a)]; };
const arc = (a: number, b: number) => { const [x1, y1] = pt(a); const [x2, y2] = pt(b); return `M ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2}`; };

export default function LiveGauge({ initialScore }: { initialScore: number }) {
  const [score, setScore] = useState(initialScore);
  const needle = useRef<SVGLineElement>(null);
  const target = useRef(initialScore);
  const shown = useRef(0);

  // Poll for a new score every 15 minutes while the page is open.
  useEffect(() => {
    const id = setInterval(async () => {
      try {
        const res = await fetch("/api/qti", { cache: "no-store" });
        const d = await res.json();
        if (typeof d.score === "number") { setScore(d.score); target.current = d.score; }
      } catch { /* keep the current reading */ }
    }, 15 * 60 * 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = needle.current;
    if (!el) return;
    const place = (v: number) => {
      const [x, y] = pt(Math.max(0, Math.min(100, v)), r - 18);
      el.setAttribute("x2", x.toFixed(2)); el.setAttribute("y2", y.toFixed(2));
    };
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      shown.current = target.current; place(target.current); return;
    }
    let raf = 0; const t0 = performance.now();
    // Two slow, unrelated sine waves make the sway feel organic rather than mechanical.
    const phase = Math.random() * 10;
    const tick = (t: number) => {
      const s = (t - t0) / 1000;
      // Ease toward the target: a sweep on load, a glide on later updates.
      shown.current += (target.current - shown.current) * Math.min(1, 0.045 * (s < 1.6 ? 1.4 : 1));
      const sway = 0.7 * Math.sin(s * 0.9 + phase) + 0.4 * Math.sin(s * 2.3 + phase * 1.7);
      const settle = Math.min(1, s / 1.6);
      place(shown.current + sway * settle);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const b = bandOf(score);
  // Server/no-JS render shows the needle at the real score; the animation takes over on load.
  const [ix, iy] = pt(initialScore, r - 18);
  return (
    <svg viewBox="0 0 300 190" width="300" height="190" role="img" aria-label={`Quantum Threat Index ${score} of 100, ${b.label}`}>
      {BANDS.map(([a, z, c]) => <path key={a} d={arc(a + 0.8, z - 0.8)} stroke={c} strokeWidth="18" fill="none" opacity="0.85" />)}
      <line ref={needle} x1={cx} y1={cy} x2={ix} y2={iy} style={{ stroke: "var(--ink)" }} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" style={{ fill: "var(--ink)" }} />
      <text x={cx} y={cy + 36} textAnchor="middle" fontFamily="Newsreader, Georgia, serif" fontWeight="800" fontSize="40" fill={b.color}>{score}</text>
    </svg>
  );
}
