import Link from "next/link";
import PageShell from "../../component/PageShell";
import Contact from "../../component/Contact2";
import { getCaseStudies } from "../../data";
import "../../styles/pages.css";

export const metadata = { title: "Case studies", description: "In-depth looks at how selected projects were designed and built." };

export default function CaseStudiesPage() {
  const items = getCaseStudies();
  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">Case studies</span>
          <h1>How the work gets <em>made</em>.</h1>
        </header>
        {items.length === 0 ? (
          <p className="pg-empty">Case studies are on their way.</p>
        ) : (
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
        )}
      </div>
      <Contact />
    </PageShell>
  );
}
