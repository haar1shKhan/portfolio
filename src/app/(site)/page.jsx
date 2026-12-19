import CmsPage, { pageMetadata } from "../../component/cms/CmsPage";

export const generateMetadata = () => pageMetadata("");

export default function Page() {
  return <CmsPage slug="" />;
}
