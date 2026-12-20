// Draws a page's sections with the site's existing components and CSS classes.
// Each type below reproduces the markup the hand-written pages had, so pages look exactly as before.
import { Fragment } from "react";
import Link from "next/link";
import Icon from "../Icons";
import { Prose, RelatedProjects } from "../PageBits";
import Hero from "../Hero2";
import About from "../About2";
import Service from "../Service2";
import ProjectsSection from "../ProjectsSection";
import ProcessSection from "../ProcessSection";
import CaseStudiesSection from "../CaseStudiesSection";
import TestimonialsSection from "../TestimonialsSection";
import TestimonialWall from "../TestimonialWall";
import { HOME_TESTIMONIALS, VIEW_ALL_AFTER } from "../../lib/cms/limits";
import Contact from "../Contact2";
import AiCrew from "../AiCrew";
import ProjectsExplorer from "../ProjectsExplorer";
import { Accent } from "../../lib/cms/accent";
import { SECTION_TYPES } from "../../lib/cms/sections";

const card = (p) => ({ slug: p.slug, title: p.title, category: p.category, year: p.year, image: p.image, imageWidth: p.imageWidth, imageHeight: p.imageHeight });
const nonEmpty = (a) => (Array.isArray(a) ? a.filter((x) => (typeof x === "string" ? x.trim() : x)) : []);

function PageHeader({ d }) {
  const head = (
    <>
      {d.eyebrow && <span className="pg-eyebrow">{d.eyebrow}</span>}
      <h1><Accent text={d.heading} /></h1>
      {d.lead && <p className="pg-lead">{d.lead}</p>}
    </>
  );
  if (d.layout === "side") {
    return (
      <header className="pg-hero ab-grid">
        <div>{head}</div>
        {d.image && <img src={d.image} alt={d.imageAlt || ""} />}
      </header>
    );
  }
  return (
    <>
      <header className="pg-hero">{head}</header>
      {d.image && <img className="pg-image" src={d.image} alt={d.imageAlt || ""} />}
    </>
  );
}

function TextBlock({ d }) {
  if (!d.text?.trim()) return null;
  return (
    <section className="pg-block">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      {d.style === "quote" ? <p className="ab-quote">{d.text}</p> : <Prose text={d.text} />}
    </section>
  );
}

function List({ d }) {
  const items = nonEmpty(d.items);
  if (!items.length) return null;
  const chips = d.style === "chips";
  return (
    <section className="pg-block">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      <ul className={chips ? "ab-tags" : "pg-list"}>
        {items.map((w, i) => <li key={w + i}>{d.icons && <Icon label={w} {...(chips ? { size: 18 } : {})} />}{w}</li>)}
      </ul>
    </section>
  );
}

function Steps({ d }) {
  const items = nonEmpty(d.items).filter((s) => s.title);
  if (!items.length) return null;
  return (
    <section className="pg-block">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      <ol className="pg-steps">
        {items.map((st, i) => <li key={st.title + i}><div><strong>{st.title}</strong>{st.text && <p>{st.text}</p>}</div></li>)}
      </ol>
    </section>
  );
}

function Timeline({ d }) {
  const items = nonEmpty(d.items).filter((m) => m.year || m.text);
  if (!items.length) return null;
  return (
    <section className="pg-block">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      <ul className="ab-time">{items.map((m, i) => <li key={m.year + m.text + i}><strong>{m.year}</strong><span>{m.text}</span></li>)}</ul>
    </section>
  );
}

function Faq({ d }) {
  const items = nonEmpty(d.items).filter((f) => f.question);
  if (!items.length) return null;
  return (
    <section className="pg-block pg-faq">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      <div>{items.map((f, i) => <details key={f.question + i}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</div>
    </section>
  );
}

function ServiceIndex({ d, services }) {
  return (
    <ul className="pg-index">
      {services.map((s, i) => (
        <li key={s.slug}>
          <Link href={`/services/${s.slug}`}>
            <span className="pg-meta">{String(i + 1).padStart(2, "0")}</span>
            <span className="pg-index-title">{s.title}</span>
            <span className="pg-meta">{d.linkLabel || "Explore →"}</span>
            <p>{s.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function CaseStudyList({ d, items }) {
  if (d.style === "index") {
    if (!items.length) return d.emptyText ? <p className="pg-empty">{d.emptyText}</p> : null;
    return (
      <>
        {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
        <ul className="pg-index">
          {items.map((c, i) => (
            <li key={c.slug}>
              <Link href={`/case-studies/${c.slug}`}>
                <span className="pg-meta">{String(i + 1).padStart(2, "0")}</span>
                <span className="pg-index-title">{c.title}</span>
                <span className="pg-meta">{[c.client, c.industry].filter(Boolean).join(" · ")}</span>
                {c.intro && <p>{c.intro}</p>}
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }
  if (!items.length) return d.emptyText ? <p className="pg-empty">{d.emptyText}</p> : null;
  return (
    <section className="pg-related">
      {d.heading && <h2 className="pg-h2">{d.heading}</h2>}
      <ul className="pg-index">{items.map((c, i) => (
        <li key={c.slug}><Link href={`/case-studies/${c.slug}`}>
          <span className="pg-meta">{String(i + 1).padStart(2, "0")}</span>
          <span className="pg-index-title">{c.title}</span>
          <span className="pg-meta">Read →</span></Link></li>
      ))}</ul>
    </section>
  );
}

function pickProjects(d, content, ctx) {
  const all = content.projects;
  let list;
  if (d.source === "featured") list = all.filter((p) => p.featured);
  else if (d.source === "picked") list = (d.picks || []).map((s) => all.find((p) => p.slug === s)).filter(Boolean);
  else if (d.source === "service" && ctx.service) list = all.filter((p) => d.picks?.includes(p.slug) || p.services?.includes(ctx.service.slug));
  else if (d.source === "service") list = (d.picks || []).map((s) => all.find((p) => p.slug === s)).filter(Boolean);
  else list = all;
  if (ctx.project) list = list.filter((p) => p.slug !== ctx.project.slug);
  return d.limit > 0 ? list.slice(0, d.limit) : list;
}

// Returns the element for one section, or null when it has nothing to show.
export function renderSection(section, content, ctx = {}) {
  const d = section.data || {};
  const key = section.id;
  switch (section.type) {
    case "hero":
      return <div key={key} id="home" style={{ backgroundColor: "#E8E0D0" }}><Hero data={d} /></div>;
    case "aboutIntro":
      return <About key={key} data={d} />;
    case "servicesShowcase":
      return <Service key={key} data={d} services={content.services.map(({ slug, title, description, image }) => ({ slug, title, description, image }))} />;
    case "projectsShowcase": {
      const featured = content.projects.filter((p) => p.featured);
      return <ProjectsSection key={key} data={d} projects={featured.map(card)} moreCount={content.projects.length - featured.length} />;
    }
    case "process":
      return nonEmpty(d.steps).length ? <ProcessSection key={key} data={d} /> : null;
    case "caseStudiesShowcase": {
      const items = content.caseStudies.slice(0, 3).map(({ slug, title, client, industry, coverImage }) => ({ slug, title, client, industry, coverImage }));
      return items.length ? <CaseStudiesSection key={key} data={d} items={items} /> : null;
    }
    case "testimonials":
      return content.testimonials.length ? (
        <TestimonialsSection key={key} data={d} items={content.testimonials.slice(0, HOME_TESTIMONIALS)}
          moreHref={content.testimonials.length > VIEW_ALL_AFTER && content.getPage("testimonials") ? "/testimonials" : null}
          projects={content.projects.map(({ slug, title }) => ({ slug, title }))} />
      ) : null;
    case "testimonialWall":
      return <TestimonialWall key={key} items={content.testimonials} emptyText={d.emptyText}
        projects={content.projects.map(({ slug, title }) => ({ slug, title }))} />;
    case "contact":
      return <Contact key={key} />;
    case "projectsExplorer":
      return content.projects.length ? <ProjectsExplorer key={key} projects={content.projects.map(card)} /> : <p key={key} className="pg pg-empty">{d.emptyText}</p>;

    case "pageHeader": return <PageHeader key={key} d={d} />;
    case "text": return <TextBlock key={key} d={d} />;
    case "list": return <List key={key} d={d} />;
    case "steps": return <Steps key={key} d={d} />;
    case "timeline": return <Timeline key={key} d={d} />;
    case "faq": return <Faq key={key} d={d} />;
    case "aiCrew": return <AiCrew key={key} d={d} />;
    case "image": return d.src ? <img key={key} className="pg-image" src={d.src} alt={d.alt || ""} /> : null;
    case "serviceIndex": return <ServiceIndex key={key} d={d} services={content.services} />;
    case "projectCards": return <RelatedProjects key={key} projects={pickProjects(d, content, ctx)} heading={d.heading} />;
    case "caseStudyList": {
      const items = d.source === "service"
        ? content.caseStudies.filter((c) => ctx.service && c.serviceSlugs?.includes(ctx.service.slug))
        : content.caseStudies;
      return <CaseStudyList key={key} d={d} items={items} />;
    }
    default:
      return null;
  }
}

// Visible sections with something to show, as [{ key, type, node }].
export function renderSections(sections = [], content, ctx) {
  return sections
    .filter((s) => !s.hidden && SECTION_TYPES[s.type])
    .map((s) => ({ key: s.id, type: s.type, node: renderSection(s, content, ctx) }))
    .filter((x) => x.node);
}

// Inner pages: consecutive "flow" sections share one centred .pg column; full-width ones sit between columns.
export function InnerSections({ items }) {
  const groups = [];
  for (const it of items) {
    const flow = SECTION_TYPES[it.type]?.flow;
    const last = groups.at(-1);
    if (flow && last?.flow) last.items.push(it);
    else groups.push({ flow, items: [it] });
  }
  return groups.map((g) =>
    g.flow
      ? <div className="pg" key={g.items[0].key}>{g.items.map((it) => <Fragment key={it.key}>{it.node}</Fragment>)}</div>
      : <Fragment key={g.items[0].key}>{g.items[0].node}</Fragment>
  );
}
