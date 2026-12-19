import ListPage from "../list";

export default function Testimonials() {
  return (
    <ListPage kind="testimonial" title={<>Kind <em>words</em></>} eyebrow="Content" label="testimonial" base="/admin/testimonials" withSlug={false}
      intro="The testimonials section on the home page appears once at least one is published."
      columns={[{ key: "quote", label: "Quote" }]}
      row={(d) => ({ title: [d.name, d.company].filter(Boolean).join(", ") || "Untitled", quote: (d.quote || "").slice(0, 70) + ((d.quote || "").length > 70 ? "…" : "") })} />
  );
}
