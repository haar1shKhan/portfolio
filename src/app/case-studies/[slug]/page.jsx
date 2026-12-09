import { notFound } from "next/navigation";
import PageShell from "../../../component/PageShell";
import Contact from "../../../component/Contact2";
import CaseBlocks from "../../../component/CaseBlocks";
import { Prose, RelatedProjects } from "../../../component/PageBits";
import { getCaseStudies, getCaseStudy, getProject } from "../../../data";
import "../../../styles/pages.css";

export const dynamicParams = false;
export const generateStaticParams = () => getCaseStudies().map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }) {
  const c = getCaseStudy((await params).slug);
  if (!c) return {};
  return {
    title: c.seo?.title || c.title,
    description: c.seo?.description || c.intro,
    openGraph: { images: c.coverImage ? [c.coverImage] : [] },
  };
}

// Named narrative sections; each renders only if it has content.
const SECTIONS = [
  ["overview", "Overview"], ["challenge", "The challenge"], ["objectives", "Objectives"],
  ["research", "Research & planning"], ["design", "Design decisions"], ["development", "Development"],
  ["technical", "Technical implementation"], ["results", "Results & outcomes"],
];

export default async function CaseStudyPage({ params }) {
  const c = getCaseStudy((await params).slug);
  if (!c) notFound();
  const project = c.projectSlug ? getProject(c.projectSlug) : null;
  const related = (c.relatedProjects || []).map(getProject).filter(Boolean);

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
