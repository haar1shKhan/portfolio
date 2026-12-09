import Link from "next/link";
import PageShell from "../../component/PageShell";
import Contact from "../../component/Contact2";
import { getServices } from "../../data";
import "../../styles/pages.css";

export const metadata = { title: "Services", description: "Web design, development, SEO and Shopify services." };

export default function ServicesPage() {
  const services = getServices();
  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">Services</span>
          <h1>What I <em>do</em>.</h1>
        </header>
        <ul className="pg-index">
          {services.map((s, i) => (
            <li key={s.slug}>
              <Link href={`/services/${s.slug}`}>
                <span className="pg-meta">{String(i + 1).padStart(2, "0")}</span>
                <span className="pg-index-title">{s.title}</span>
                <span className="pg-meta">Explore →</span>
                <p>{s.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Contact />
    </PageShell>
  );
}
