// Runs in <head> before the page paints, so night mode never flashes the light page first.
// A saved choice wins; otherwise follow the device setting.
export const THEME_SCRIPT = `(function(){try{var t=null;try{t=localStorage.getItem('pq-theme');}catch(e){}if(t!=='dark'&&t!=='light'){var m=document.cookie.match(/(?:^|; )pq-theme=(dark|light)/);t=m?m[1]:null;}if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export const THEME_CSS = `
html { background:#f3efe6; }
body { background:var(--bg,#f3efe6); }
html[data-theme="dark"] {
  color-scheme:dark; background:#0f0e0c;
  --bg:#0f0e0c; --surface:#181612; --surface2:#211e19; --border:#2e2a24; --border2:#45403a;
  --text:#d8d2c4; --text-dim:#968f80; --ink:#f3eee3; --accent:#ff7a45; --panel:#1a1814;
  --green:#5cc08d; --green-dim:#4aa679; --green-muted:#1b2a21;
  --red:#f0614f; --red-muted:#2c1a17; --amber:#e3a63f; --amber-muted:#2a2216;
  --orange:#ff8a3d; --blue:#6aaee0; --purple:#b48ad6;
}
html[data-theme="dark"] .hp { --bg:#181612; box-shadow:0 0 0 1px #2e2a24; }
html[data-theme="dark"] .wl-chip.on b, html[data-theme="dark"] .nf-chip.on b { color:#c2410c; }
html.tt-anim, html.tt-anim * { transition:background-color .3s ease, color .3s ease, border-color .3s ease !important; }

.tt { position:relative; width:26px; height:14px; padding:0; border:1px solid var(--border2,#c4baa6); border-radius:8px; background:var(--surface2,#ece6da); cursor:pointer; flex:none; }
.tt:focus-visible { outline:2px solid var(--accent,#c2410c); outline-offset:2px; }
.tt-knob { position:absolute; top:1px; left:1px; width:10px; height:10px; border-radius:50%; background:var(--accent,#c2410c); color:#fbf9f3; display:flex; align-items:center; justify-content:center; transition:left .25s ease, box-shadow .25s ease; }
.tt-moon { display:none; }
html[data-theme="dark"] .tt-knob { left:13px; color:#141310; box-shadow:0 0 6px rgba(255,122,69,.6); }
html[data-theme="dark"] .tt-sun { display:none; }
html[data-theme="dark"] .tt-moon { display:block; }
`;
