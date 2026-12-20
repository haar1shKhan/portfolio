import LoaderGate from "../../component/LoaderGate";
import PageTransition from "../../component/PageTransition";
import CustomCursor from "../../component/CustomCursor";
import PreviewBar from "../../component/cms/PreviewBar";
import { SiteContentProvider } from "../../component/SiteContent";
import { getContent, globalsFor } from "../../lib/cms/content";

// The public website: preloader, custom cursor and the site-wide content every page needs.
export default async function SiteLayout({ children }) {
  const content = await getContent();
  return (
    <SiteContentProvider value={globalsFor(content)}>
      <LoaderGate />
      <PageTransition />
      <CustomCursor />
      {children}
      {content.preview && <PreviewBar />}
    </SiteContentProvider>
  );
}
