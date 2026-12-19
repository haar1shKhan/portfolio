import ListPage from "../list";

export default function Services() {
  return (
    <ListPage kind="service" title={<>Your <em>services</em></>} eyebrow="Content" label="service" prefix="/services/" base="/admin/services"
      intro="Drag to change the order on the home page and /services. Each service page is built from sections."
      columns={[{ key: "path", label: "URL", mono: true }]}
      row={(d) => ({ title: d.title, image: d.image || "", path: `/services/${d.slug}` })} />
  );
}
