import ListPage from "../list";

export default function CaseStudies() {
  return (
    <ListPage kind="caseStudy" title={<>Case <em>studies</em></>} eyebrow="Content" label="case study" prefix="/case-studies/" base="/admin/case-studies"
      intro="The Case studies menu link and home section appear once at least one is published."
      columns={[{ key: "client", label: "Client" }]}
      row={(d) => ({ title: d.title, image: d.coverImage || "", client: d.client })} />
  );
}
