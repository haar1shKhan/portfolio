import Link from "next/link";
import PageShell from "../component/PageShell";
import "../styles/pages.css";

export default function NotFound() {
  return (
    <PageShell>
      <div className="pg">
        <header className="pg-hero">
          <span className="pg-eyebrow">404</span>
          <h1>Page not <em>found</em>.</h1>
          <p className="pg-lead"><Link href="/">Back to the homepage →</Link></p>
        </header>
      </div>
    </PageShell>
  );
}
