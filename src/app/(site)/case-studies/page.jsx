import CmsPage, { pageMetadata } from "../../../component/cms/CmsPage";
import "../../../styles/pages.css";

export const generateMetadata = () => pageMetadata("case-studies");

export default function Page() {
  return <CmsPage slug="case-studies" />;
}
