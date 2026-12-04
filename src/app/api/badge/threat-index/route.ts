import { getLiveQTI } from "@/lib/qti-live";

// Image badge for places that can't run an iframe: newsletters, READMEs, forums.
// <img src="https://postquantumize.com/api/badge/threat-index">
export const revalidate = 3600;

const esc = (s: string) => s.replace(/[<>&"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]!));

export async function GET() {
  const { qti } = await getLiveQTI();
  const { label, color } = qti.band;
  const left = "QUANTUM THREAT INDEX", right = `${qti.score}/100 ${label.toUpperCase()}`;
  const lw = 196, rw = 18 + right.length * 8.4, w = lw + rw, h = 34;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="Quantum Threat Index: ${qti.score} of 100, ${esc(label)}">
<title>Quantum Threat Index: ${qti.score}/100, ${esc(label)} (postquantumize.com)</title>
<rect width="${w}" height="${h}" rx="3" fill="#020a06"/>
<rect x="${lw}" width="${rw}" height="${h}" rx="3" fill="${color}"/>
<rect x="${lw}" width="6" height="${h}" fill="${color}"/>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="3" fill="none" stroke="#0d2b16"/>
<g font-family="'Share Tech Mono',ui-monospace,Menlo,monospace" font-size="12" letter-spacing="1">
<text x="12" y="16" fill="#00ff6a">${left}</text>
<text x="12" y="28" fill="#4a6b52" font-size="9" letter-spacing="0.5">postquantumize.com</text>
<text x="${lw + rw / 2}" y="22" fill="#020a06" text-anchor="middle" font-weight="bold">${esc(right)}</text>
</g></svg>`;
  return new Response(svg, {
    headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=900, s-maxage=3600, stale-while-revalidate=86400", "Access-Control-Allow-Origin": "*" },
  });
}
