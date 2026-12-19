"use client";
import { useEffect } from "react";

// Night mode switch. The knob position and icon come from html[data-theme] in CSS,
// so the server render never disagrees with what the visitor's browser picked.

function saved(): string | null {
  try { const t = localStorage.getItem("pq-theme"); if (t === "dark" || t === "light") return t; } catch {}
  const m = document.cookie.match(/(?:^|; )pq-theme=(dark|light)/);
  return m ? m[1] : null;
}

function wanted(): string {
  return saved() ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

export default function ThemeToggle() {
  // If the page is rebuilt in the browser after loading (it can happen on pages with
  // live numbers), the theme set in <head> can be lost. Put it back, and keep it there.
  useEffect(() => {
    const html = document.documentElement;
    const fix = () => { const t = wanted(); if (html.dataset.theme !== t) html.dataset.theme = t; };
    fix();
    const obs = new MutationObserver(fix);
    obs.observe(html, { attributes: true, attributeFilter: ["data-theme"] });
    return () => obs.disconnect();
  }, []);

  function flip() {
    const html = document.documentElement;
    const next = html.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem("pq-theme", next); } catch {}
    document.cookie = `pq-theme=${next}; path=/; max-age=31536000; SameSite=Lax`;
    html.classList.add("tt-anim");
    html.dataset.theme = next;
    window.setTimeout(() => html.classList.remove("tt-anim"), 350);
  }
  return (
    <button type="button" className="tt" onClick={flip} aria-label="Toggle night mode" title="Night mode">
      <span className="tt-knob">
        <svg className="tt-sun" width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="5" /><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" /></svg>
        <svg className="tt-moon" width="7" height="7" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 14.5A9 9 0 0 1 9.5 3a9 9 0 1 0 11.5 11.5z" /></svg>
      </span>
    </button>
  );
}
