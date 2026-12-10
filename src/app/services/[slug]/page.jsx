import { notFound } from "next/navigation";
import PageShell from "../../../component/PageShell";
import Contact from "../../../component/Contact2";
import { Prose, RelatedProjects } from "../../../component/PageBits";
import { getServices, getService, getProjects, getCaseStudies } from "../../../data";
import Link from "next/link";
import "../../../styles/pages.css";

export const dynamicParams = false;
export const generateStaticParams = () => getServices().map((s) => ({ slug: s.slug }));

export async function generateMetadata({ params }) {
  const s = getService((await params).slug);
  if (!s) return {};
  return {
    title: s.seo?.title || s.title,
    description: s.seo?.description || s.description,
    openGraph: { images: s.heroImage ? [s.heroImage] : [] },
  };
}

export default async function ServicePage({ params }) {
  const service = getService((await params).slug);
  if (!service) notFound();
  // A project shows here if the service lists it or the project is tagged with the service.
  const projects = getProjects().filter(
    (p) => service.projects?.includes(p.slug) || p.services?.includes(service.slug)
  );
  const studies = getCaseStudies().filter((c) => c.serviceSlugs?.includes(service.slug));

  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">Service</span>
          <h1>{service.title}</h1>
          <p className="pg-lead">{service.intro || service.description}</p>
        </header>

        {service.heroImage && <img className="pg-image" src={service.heroImage} alt="" />}

        {service.overview && <section className="pg-block"><h2 className="pg-h2">Overview</h2><Prose text={service.overview} /></section>}

        {service.offer?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">What we offer</h2>
            <ul className="pg-list">{service.offer.map((o) => <li key={o}>{o}</li>)}</ul></section>
        )}
        {service.capabilities?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">Capabilities &amp; deliverables</h2>
            <ul className="pg-list">{service.capabilities.map((o) => <li key={o}>{o}</li>)}</ul></section>
        )}
        {service.approach && <section className="pg-block"><h2 className="pg-h2">Our approach</h2><Prose text={service.approach} /></section>}
        {service.process?.length > 0 && (
          <section className="pg-block"><h2 className="pg-h2">Process</h2>
            <ol className="pg-steps">{service.process.map((st) => {
              // A step is a plain string ("Research & Discovery") or { title, text }.
              const { title, text } = typeof st === "string" ? { title: st } : st;
              return <li key={title}><div><strong>{title}</strong>{text && <p>{text}</p>}</div></li>;
            })}</ol></section>
        )}

        <RelatedProjects projects={projects} />

        {studies.length > 0 && (
          <section className="pg-related"><h2 className="pg-h2">Case studies</h2>
            <ul className="pg-index">{studies.map((c, i) => (
              <li key={c.slug}><Link href={`/case-studies/${c.slug}`}>
                <span className="pg-meta">{String(i + 1).padStart(2, "0")}</span>
                <span className="pg-index-title">{c.title}</span>
                <span className="pg-meta">Read →</span></Link></li>
            ))}</ul></section>
        )}

        {service.faqs?.length > 0 && (
          <section className="pg-block pg-faq"><h2 className="pg-h2">Questions</h2>
            <div>{service.faqs.map((f) => (
              <details key={f.question}><summary>{f.question}</summary><p>{f.answer}</p></details>
            ))}</div></section>
        )}
      </div>
      <Contact />
    </PageShell>
  );
}
