import { getContent } from "../lib/cms/content";

export default async function robots() {
  const { settings } = await getContent();
  const base = settings.site.url.replace(/\/$/, "");
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/feedback/"] },
      // Chat apps may fetch a feedback link to draw its preview; the page itself stays noindex.
      { userAgent: ["facebookexternalhit", "WhatsApp", "Twitterbot", "LinkedInBot", "Slackbot"], allow: "/", disallow: ["/admin", "/api/"] },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
