import { notFound } from "next/navigation";
import PageShell from "../../../../component/PageShell";
import { seoMetadata } from "../../../../component/cms/CmsPage";
import { renderSections, InnerSections } from "../../../../component/cms/Sections";
import { getContent } from "../../../../lib/cms/content";
import "../../../../styles/pages.css";

export async function generateStaticParams() {
  const content = await getContent();
  return content.services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const s = (await getContent()).getService((await params).slug);
  if (!s) return {};
  return seoMetadata({ seo: s.seo, title: s.title, description: s.description });
}

// A service page is built from the sections edited under Services in the admin.
export default async function ServicePage({ params }) {
  const content = await getContent();
  const service = content.getService((await params).slug);
  if (!service) notFound();
  return (
    <PageShell>
      <InnerSections items={renderSections(service.sections, content, { service })} />
    </PageShell>
  );
}
