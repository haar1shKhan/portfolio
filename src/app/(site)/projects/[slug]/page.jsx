import Link from "next/link";
import { notFound } from "next/navigation";
import PageShell from "../../../../component/PageShell";
import Contact from "../../../../component/Contact2";
import Icon from "../../../../component/Icons";
import { Prose, RelatedProjects } from "../../../../component/PageBits";
import { getContent } from "../../../../lib/cms/content";
import { seoMetadata } from "../../../../component/cms/CmsPage";
import "../../../../styles/pages.css";

export async function generateStaticParams() {
  return (await getContent()).projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const p = (await getContent()).getProject((await params).slug);
  if (!p) return {};
  // The share picture comes from opengraph-image.jsx (it uses the SEO image when one is set), so none is given here.
  return seoMetadata({ seo: { ...p.seo, image: "" }, title: p.title, description: p.summary });
}

export default async function ProjectPage({ params }) {
  const content = await getContent();
  const project = content.getProject((await params).slug);
  if (!project) notFound();
  const all = content.projects;
  const next = all[(all.findIndex((p) => p.slug === project.slug) + 1) % all.length];
  const services = content.services.filter((s) => project.services?.includes(s.slug));
  const study = content.caseStudies.find((c) => c.projectSlug === project.slug);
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
