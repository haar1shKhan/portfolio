import Link from "next/link";
import PageShell from "../component/PageShell";
import CustomCursor from "../component/CustomCursor";
import LoaderGate from "../component/LoaderGate";
import { SiteContentProvider } from "../component/SiteContent";
import { getContent, globalsFor } from "../lib/cms/content";
import "../styles/pages.css";

export default async function NotFound() {
  const content = await getContent();
  return (
    <SiteContentProvider value={globalsFor(content)}>
      <LoaderGate />
      <CustomCursor />
      <PageShell>
        <div className="pg">
          <header className="pg-hero">
            <span className="pg-eyebrow">404</span>
            <h1>Page not <em>found</em>.</h1>
            <p className="pg-lead"><Link href="/">Back to the homepage →</Link></p>
          </header>
        </div>
      </PageShell>
    </SiteContentProvider>
  );
}
