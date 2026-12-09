// HIDDEN FOR NOW (status "draft"): set status to "published" to show these.
// DUMMY CONTENT: placeholder case studies so the layout can be designed. Replace the copy and set real results.
// Shape: { slug, title, intro, client, industry, status, order, coverImage, projectSlug, externalUrl, seo, blocks }
export const caseStudies = [
  {
    slug: "atelier-vayu-brand-site",
    title: "Giving a fashion label a home online",
    intro: "A calm, image-led website that lets the collection do the talking.",
    client: "Atelier Vayu",
    industry: "Fashion",
    status: "draft",
    order: 1,
    coverImage: "/project/atelier-vayu.png",
    projectSlug: "atelier-vayu",
    overview: "Sample copy. A short summary of the brief, the audience and what success looked like.",
    challenge: "Sample copy. The label had beautiful photography but a site that buried it behind clutter and slow pages.",
    design: "Sample copy. Generous space, one accent colour and motion that guides the eye rather than competing with the clothes.",
    results: "Sample copy. Faster load times, longer sessions and more enquiries (add real numbers here).",
    blocks: [
      { type: "stats", items: [{ value: "2x", label: "Faster load" }, { value: "+40%", label: "Time on site" }, { value: "6 wks", label: "Brief to launch" }] },
    ],
    seo: { title: "Atelier Vayu case study", description: "How a fashion label got a calm, image-led website." },
  },
  {
    slug: "velvet-pour-ordering",
    title: "Making a cafe feel as good online as in person",
    intro: "A warm, playful site with ordering that takes seconds.",
    client: "Velvet Pour",
    industry: "Food & drink",
    status: "draft",
    order: 2,
    coverImage: "/project/velvet-pour.png",
    projectSlug: "velvet-pour",
    overview: "Sample copy. A short summary of the brief, the audience and what success looked like.",
    challenge: "Sample copy. Customers could not find the menu or opening hours without scrolling through social posts.",
    development: "Sample copy. A lightweight Next.js build with a menu that updates without touching code.",
    results: "Sample copy. More direct orders and fewer phone calls (add real numbers here).",
    blocks: [],
    seo: { title: "Velvet Pour case study", description: "How a cafe got a warm, fast website with simple ordering." },
  },
];
