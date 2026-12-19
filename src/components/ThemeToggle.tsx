"use client";

// Night mode switch. The knob position and icon come from html[data-theme] in CSS,
// so the server render never disagrees with what the visitor's browser picked.
export default function ThemeToggle() {
  function flip() {
    const html = document.documentElement;
    const next = html.dataset.theme === "dark" ? "light" : "dark";
    html.classList.add("tt-anim");
    html.dataset.theme = next;
    try { localStorage.setItem("pq-theme", next); } catch {}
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
