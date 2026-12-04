import type { MetadataRoute } from "next";

// Crawlers that build link previews (X, Telegram, Discord, Slack) obey robots.txt, so
// the share images, the badge and the shared-result pages (/r) must stay reachable.
// /r is kept out of search results with a noindex tag on the page instead.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: ["/", "/api/share/", "/api/badge/"], disallow: ["/api/"] }],
    sitemap: "https://postquantumize.com/sitemap.xml",
    host: "https://postquantumize.com",
  };
}
