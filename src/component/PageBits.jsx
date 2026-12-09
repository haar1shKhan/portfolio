import Link from "next/link";

export function RelatedProjects({ projects, heading = "Related projects" }) {
  if (!projects.length) return null;
  return (
    <section className="pg-related">
      <h2 className="pg-h2">{heading}</h2>
      <div className="pg-related-grid">
        {projects.map((p) => (
          <Link key={p.slug} href={`/projects/${p.slug}`} className="pg-related-item">
            <img src={p.image} alt="" loading="lazy" />
            <span className="pg-meta">{p.category}</span>
            <span className="pg-related-title">{p.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// Plain-text paragraphs (blank-line separated). Swapped for sanitized rich text when the CMS lands.
export function Prose({ text }) {
  if (!text) return null;
  return (
    <div className="pg-prose">
      {String(text).split(/\n\s*\n/).map((para, i) => <p key={i}>{para}</p>)}
    </div>
  );
}
