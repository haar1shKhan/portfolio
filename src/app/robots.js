import { getContent } from "../lib/cms/content";

export default async function robots() {
  const { settings } = await getContent();
  const base = settings.site.url.replace(/\/$/, "");
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: `${base}/sitemap.xml`,
  };
}
