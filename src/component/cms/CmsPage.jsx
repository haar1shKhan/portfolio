import { notFound } from "next/navigation";
import HomePage from "../HomePage";
import PageShell from "../PageShell";
import { renderSections, InnerSections } from "./Sections";
import { getContent } from "../../lib/cms/content";
import { plainText } from "../../lib/cms/accent";
import { original } from "../../lib/img";

// Builds <head> metadata for a page from its SEO fields, falling back to the site defaults.
export function seoMetadata({ seo = {}, title, description, image }) {
  const t = seo.title || plainText(title || "");
  const d = seo.description || description || undefined;
  const img = original(seo.image || image); // link previews: the original, which every app can show
  return {
    ...(t ? { title: t } : {}),
    ...(d ? { description: d } : {}),
    ...(img ? { openGraph: { images: [img] } } : {}),
    ...(seo.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export async function pageMetadata(slug) {
  const content = await getContent();
  const page = content.getPage(slug);
  if (!page) return {};
  // The home page uses the site's default title, so its own title is only used when set in SEO.
  return seoMetadata({ seo: page.seo, title: slug === "" ? "" : page.title });
}

// Renders a CMS page (home, about, projects, services, case studies or a page made in the admin).
export default async function CmsPage({ slug }) {
  const content = await getContent();
  const page = content.getPage(slug);
  if (!page) notFound();
  const items = renderSections(page.sections, content);
  if (page.layout === "home") return <HomePage items={items} />;
  return (
    <PageShell>
      <InnerSections items={items} />
    </PageShell>
  );
}
