import Link from "next/link";
import { getCaseStudies, caseStudiesSection } from "../data";
import "../styles/home-sections.css";

// Renders nothing until at least one published case study exists.
export default function CaseStudiesSection() {
  const items = getCaseStudies().slice(0, 3);
  if (!items.length) return null;
  return (
    <section className="cs-home" id="case-studies">
      <p className="eyebrow">{caseStudiesSection.eyebrow}</p>
      <h2>{caseStudiesSection.heading}</h2>
      <ul className="cs-list">
        {items.map((c, i) => (
          <li key={c.slug}>
            <Link href={`/case-studies/${c.slug}`} className="cs-row">
              <span className="cs-idx">{String(i + 1).padStart(2, "0")}</span>
              <span className="cs-title">{c.title}</span>
              <span className="cs-meta">{[c.client, c.industry].filter(Boolean).join(" · ")}</span>
              {c.coverImage && <img src={c.coverImage} alt="" className="cs-thumb" loading="lazy" />}
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/case-studies" className="text-link">{caseStudiesSection.linkLabel} →</Link>
    </section>
  );
}
