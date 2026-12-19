import { notFound } from "next/navigation";
import PageShell from "../../../../component/PageShell";
import Contact from "../../../../component/Contact2";
import CaseBlocks from "../../../../component/CaseBlocks";
import { Prose, RelatedProjects } from "../../../../component/PageBits";
import { getContent } from "../../../../lib/cms/content";
import { seoMetadata } from "../../../../component/cms/CmsPage";
import "../../../../styles/pages.css";

export async function generateStaticParams() {
  return (await getContent()).caseStudies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const c = (await getContent()).getCaseStudy((await params).slug);
  if (!c) return {};
  return seoMetadata({ seo: c.seo, title: c.title, description: c.intro, image: c.coverImage });
}

// Named narrative sections; each renders only if it has content.
const SECTIONS = [
  ["overview", "Overview"], ["challenge", "The challenge"], ["objectives", "Objectives"],
  ["research", "Research & planning"], ["design", "Design decisions"], ["development", "Development"],
  ["technical", "Technical implementation"], ["results", "Results & outcomes"],
];

export default async function CaseStudyPage({ params }) {
  const content = await getContent();
  const c = content.getCaseStudy((await params).slug);
  if (!c) notFound();
  const project = c.projectSlug ? content.getProject(c.projectSlug) : null;
  const related = (c.relatedProjects || []).map(content.getProject).filter(Boolean);

  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">Case study</span>
          <h1>{c.title}</h1>
          {c.intro && <p className="pg-lead">{c.intro}</p>}
        </header>

        <div className="pg-facts">
          {c.client && <div><span className="pg-meta">Client</span><strong>{c.client}</strong></div>}
          {c.industry && <div><span className="pg-meta">Industry</span><strong>{c.industry}</strong></div>}
          {project && <div><span className="pg-meta">Project</span><strong>{project.title}</strong></div>}
          {c.externalUrl && <div><span className="pg-meta">Live site</span><strong><a href={c.externalUrl} target="_blank" rel="noopener noreferrer">Visit ↗</a></strong></div>}
        </div>

        {c.coverImage && <img className="pg-image" src={c.coverImage} alt={c.title} />}

        {SECTIONS.map(([key, label]) => c[key] ? (
          <section className="pg-block" key={key}><h2 className="pg-h2">{label}</h2><Prose text={c[key]} /></section>
        ) : null)}

        <CaseBlocks blocks={c.blocks} />
        <RelatedProjects projects={related} />
      </div>
      <Contact />
    </PageShell>
  );
}
