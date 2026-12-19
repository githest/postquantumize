"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Floating "Check your wallet" button. Bottom bar on phones, small pill on desktop.
// Shows only when the wallet checker is not on screen, hides while typing and after a scan.
// On chain pages it carries the chain along (taken from the page's own "check a wallet" link).
const HIDE_ON = ["/embed", "/acquire"];

export default function QuickCheck() {
  const path = usePathname() || "/";
  const home = path === "/";
  const [show, setShow] = useState(false);
  const [typing, setTyping] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [href, setHref] = useState("/#wallet");

  useEffect(() => {
    if (home) return;
    const a = document.querySelector<HTMLAnchorElement>('a[href*="?chain="]');
    const c = a ? new URL(a.href).searchParams.get("chain") : null;
    setHref(c ? `/?chain=${c}#wallet` : "/#wallet");
  }, [home, path]);

  useEffect(() => {
    const onScanned = () => setScanned(true);
    const onFocus = (e: FocusEvent) => { const t = e.target as HTMLElement; if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) setTyping(true); };
    const onBlur = () => setTyping(false);
    window.addEventListener("pq:scanned", onScanned);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("focusout", onBlur);

    let io: IntersectionObserver | null = null;
    const onScroll = () => setShow(window.scrollY > 320);
    if (home) {
      const el = document.getElementById("wallet");
      if (el) {
        // Show once the checker has scrolled out of view above, or is still below the fold.
        io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && (e.boundingClientRect.top < 0 || window.scrollY > 0)), { threshold: 0 });
        io.observe(el);
      }
    } else {
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }
    return () => {
      window.removeEventListener("pq:scanned", onScanned);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("focusout", onBlur);
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, [home, path]);

  if (HIDE_ON.some(p => path.startsWith(p))) return null;
  const visible = show && !typing && !(home && scanned);

  const go = (e: React.MouseEvent) => {
    if (!home) return;
    e.preventDefault();
    const el = document.getElementById("wallet") as HTMLInputElement | null;
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => el?.focus({ preventScroll: true }), 500);
  };

  return (
    <>
      <style>{`
        .qc { position:fixed; z-index:50; left:24px; bottom:24px; display:flex; align-items:center; gap:14px; padding:13px 18px 13px 16px;
              background:var(--panel, #141310); color:#f6f2e8; text-decoration:none; font-family:'IBM Plex Mono',ui-monospace,monospace; font-size:11px; letter-spacing:0.14em; text-transform:uppercase;
              border-top:2px solid #c2410c; box-shadow:0 10px 30px rgba(20,19,16,0.22); transition:transform .28s ease, opacity .28s ease; }
        .qc.off { transform:translateY(140%); opacity:0; pointer-events:none; }
        .qc i { width:7px; height:7px; border-radius:50%; background:#ff7a45; box-shadow:0 0 0 4px rgba(255,122,69,0.2); }
        .qc b { color:#ff7a45; font-weight:600; }
        .qc:hover b { color:#f6f2e8; }
        @media(max-width:600px) {
          body { padding-bottom:76px; }
          .qc { left:12px; right:12px; bottom:calc(12px + env(safe-area-inset-bottom)); justify-content:space-between; padding:15px 16px; font-size:10.5px; letter-spacing:0.1em; }
        }
        @media (prefers-reduced-motion: reduce) { .qc { transition:none; } }
      `}</style>
      <a className={`qc ${visible ? "" : "off"}`} href={href} onClick={go} aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}><i />Is your wallet exposed?</span>
        <b>Check now →</b>
      </a>
    </>
  );
}
