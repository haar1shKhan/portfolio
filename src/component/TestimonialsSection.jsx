"use client";
import { useState } from "react";
import Link from "next/link";

import "../styles/home-sections.css";

// Renders nothing until at least one published testimonial exists.
export default function TestimonialsSection({ data: testimonialsSection, items = [], projects = [] }) {
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i];
  const project = t.projectSlug ? projects.find((p) => p.slug === t.projectSlug) : null;
  const go = (d) => setI((i + d + items.length) % items.length);

  return (
    <section className="testi" id="testimonials" aria-roledescription="carousel" aria-label="Testimonials">
      <p className="eyebrow">{testimonialsSection.eyebrow}</p>
      <span className="testi-mark" aria-hidden="true">“</span>
      <blockquote key={t.id} className="testi-quote">
        <p>{t.quote}</p>
        <footer>
          <strong>{t.name}</strong>
          {(t.role || t.company) && (
            <span>
              {t.role}{t.role && t.company ? ", " : ""}
              {t.company && (t.companyUrl ? <a href={/^[a-z][a-z0-9+.-]*:|^\//i.test(t.companyUrl) ? t.companyUrl : `https://${t.companyUrl}`} target="_blank" rel="noopener noreferrer">{t.company} ↗</a> : t.company)}
            </span>
          )}
          {project && <Link href={`/projects/${project.slug}`}>On {project.title} →</Link>}
        </footer>
      </blockquote>
      {items.length > 1 && (
        <div className="testi-nav">
          <button onClick={() => go(-1)} aria-label="Previous testimonial">←</button>
          <span aria-live="polite">{String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</span>
          <button onClick={() => go(1)} aria-label="Next testimonial">→</button>
        </div>
      )}
    </section>
  );
}
