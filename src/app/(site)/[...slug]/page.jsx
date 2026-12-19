import { notFound } from "next/navigation";
import CmsPage, { pageMetadata } from "../../../component/cms/CmsPage";
import { getContent } from "../../../lib/cms/content";
import "../../../styles/pages.css";

// Pages created in the admin, served at /<slug>. Pages added after a deploy render on first visit, then stay cached.
export async function generateStaticParams() {
  const content = await getContent();
  return content.pages.filter((p) => !p.system && p.status === "published").map((p) => ({ slug: [p.slug] }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return slug.length === 1 ? pageMetadata(slug[0]) : {};
}

export default async function Page({ params }) {
  const { slug } = await params;
  if (slug.length !== 1) notFound();
  return <CmsPage slug={slug[0]} />;
}
