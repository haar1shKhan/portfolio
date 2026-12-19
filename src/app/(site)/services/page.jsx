import CmsPage, { pageMetadata } from "../../../component/cms/CmsPage";
import "../../../styles/pages.css";

export const generateMetadata = () => pageMetadata("services");

export default function Page() {
  return <CmsPage slug="services" />;
}
