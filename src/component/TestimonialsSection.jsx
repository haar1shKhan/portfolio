"use client";
import { useState } from "react";
import Link from "next/link";
import { getTestimonials, getProject, testimonialsSection } from "../data";
import "../styles/home-sections.css";

// Renders nothing until at least one published testimonial exists.
export default function TestimonialsSection() {
  const items = getTestimonials();
  const [i, setI] = useState(0);
  if (!items.length) return null;
  const t = items[i];
  const project = t.projectSlug ? getProject(t.projectSlug) : null;
  const go = (d) => setI((i + d + items.length) % items.length);

  return (
    <section className="testi" id="testimonials" aria-roledescription="carousel" aria-label="Testimonials">
      <p className="eyebrow">{testimonialsSection.eyebrow}</p>
      <span className="testi-mark" aria-hidden="true">“</span>
      <blockquote key={t.id} className="testi-quote">
        <p>{t.quote}</p>
        <footer>
          <strong>{t.name}</strong>
          {(t.role || t.company) && <span>{[t.role, t.company].filter(Boolean).join(", ")}</span>}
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
