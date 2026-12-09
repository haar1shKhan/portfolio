import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "../../../component/PageShell";
import Contact from "../../../component/Contact2";
import Icon from "../../../component/Icons";
import { Prose, RelatedProjects } from "../../../component/PageBits";
import { getProjects, getProject, getServices, getCaseStudies } from "../../../data";
import "../../../styles/pages.css";

export const dynamicParams = false;
export const generateStaticParams = () => getProjects().map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }) {
  const p = getProject((await params).slug);
  if (!p) return {};
  return {
    title: p.seo?.title || p.title,
    description: p.seo?.description || p.summary,
    openGraph: { images: p.image ? [p.image] : [] },
  };
}

export default async function ProjectPage({ params }) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const all = getProjects();
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length];
  const services = getServices().filter((s) => project.services?.includes(s.slug));
  const study = getCaseStudies().find((c) => c.projectSlug === project.slug);
  const host = project.url ? new URL(project.url).hostname.replace(/^www\./, "") : project.title;
  const related = all.filter((p) => p.slug !== project.slug && p.services?.some((s) => project.services?.includes(s))).slice(0, 3);

  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">{project.category}</span>
          <h1>{project.title}</h1>
          {project.summary && <p className="pg-lead">{project.summary}</p>}
        </header>

        <div className="pg-facts">
          {project.year && <div><span className="pg-meta">Year</span><strong>{project.year}</strong></div>}
          {services.length > 0 && (
            <div><span className="pg-meta">Services</span>
              <div className="pg-tags">
                {services.map((sv) => (
                  <Link key={sv.slug} href={`/services/${sv.slug}`} className="pg-tag"><Icon label={sv.title} size={20} />{sv.title}</Link>
                ))}
              </div>
            </div>
          )}
          {project.url && <div><span className="pg-meta">Live site</span><strong><a href={project.url} target="_blank" rel="noopener noreferrer">Visit ↗</a></strong></div>}
          {study && <div><span className="pg-meta">Case study</span><strong><Link href={`/case-studies/${study.slug}`}>Read →</Link></strong></div>}
        </div>

        {project.image && <img className="pg-image" src={project.image} alt={project.title} />}

        {project.description && <section className="pg-block"><h2 className="pg-h2">Overview</h2><Prose text={project.description} /></section>}

        {project.gallery?.length > 0 && (
          <section className="pg-gallery">
            <div className="pg-gallery-head">
              <h2 className="pg-h2">Gallery</h2>
              <span className="pg-meta">{String(project.gallery.length).padStart(2, "0")} highlights</span>
            </div>
            <div className="pg-shots">
              {project.gallery.map((g, i) => (
                <figure key={i} className="pg-shot">
                  <div className="pg-shot-bar" aria-hidden="true"><i /><i /><i /><span>{host}</span></div>
                  <div className="pg-shot-img"><img src={g.src} alt={g.alt || ""} loading="lazy" /></div>
                  {g.caption && <figcaption>{g.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </section>
        )}

        <RelatedProjects projects={related} heading="More like this" />
        <Link href={`/projects/${next.slug}`} className="pg-next"><span className="pg-meta">Next project</span><br /><span>{next.title} →</span></Link>
      </div>
      <Contact />
    </PageShell>
  );
}
