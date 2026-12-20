import { getContent } from "../lib/cms/content";

// /sitemap.xml: every published page, project, service and case study (pages marked "hide from search" are left out).
export default async function sitemap() {
  const c = await getContent();
  const base = c.settings.site.url.replace(/\/$/, "");
  const at = (path, item) => ({ url: `${base}${path}`, lastModified: item?._updatedAt ? new Date(item._updatedAt) : undefined });
  return [
    at("/contact"),
    ...c.pages.filter((p) => p.status === "published" && !p.seo?.noindex).map((p) => at(p.slug ? `/${p.slug}` : "/", p)),
    ...c.projects.filter((p) => !p.seo?.noindex).map((p) => at(`/projects/${p.slug}`, p)),
    ...c.services.filter((s) => !s.seo?.noindex).map((s) => at(`/services/${s.slug}`, s)),
    ...c.caseStudies.filter((s) => !s.seo?.noindex).map((s) => at(`/case-studies/${s.slug}`, s)),
  ];
}
