import CmsPage, { pageMetadata } from "../../../component/cms/CmsPage";
import "../../../styles/pages.css";

export const generateMetadata = () => pageMetadata("projects");

export default function Page() {
  return <CmsPage slug="projects" />;
}
