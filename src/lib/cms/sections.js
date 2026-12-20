// Section types: what each one is called in the admin, the form fields it has, and its empty content.
// The front end draws each type with the site's existing component (src/component/cms/Sections.jsx);
// the admin only ever edits content, never styles.

const heading = (key = "heading", label = "Heading") => ({ key, label, type: "heading" });
const text = (key, label, extra) => ({ key, label, type: "text", ...extra });
const area = (key, label, extra) => ({ key, label, type: "textarea", ...extra });
const image = (key, label, extra) => ({ key, label, type: "image", ...extra });
const select = (key, label, options, extra) => ({ key, label, type: "select", options, ...extra });
const toggle = (key, label, extra) => ({ key, label, type: "toggle", ...extra });
const link = (key, label) => ({ key, label, type: "link" });
const strings = (key, label, extra) => ({ key, label, type: "strings", ...extra });
const repeater = (key, label, fields, extra) => ({ key, label, type: "repeater", fields, ...extra });

export const PROCESS_THEMES = ["ink", "cream", "sand", "orange"];
export const PROCESS_ART = ["", "discover", "define", "design", "develop", "refine", "deliver"];

// `flow: true` sections sit inside the inner-page column (.pg); the others span the full width.
export const SECTION_TYPES = {
  hero: {
    label: "Hero", group: "Home", description: "Big intro with the spinning portrait, two buttons and social icons.",
    fields: [
      heading("heading", "Heading"),
      text("subtitle", "Subheading"),
      area("description", "Text"),
      link("primaryCta", "Main button"),
      link("secondaryCta", "Second button"),
      toggle("showSocials", "Show social icons"),
      image("image", "Portrait"),
      text("imageAlt", "Portrait alt text"),
      image("interactiveImage", "Interactive portrait (optional)", { help: "The animated version shown on fast devices. Leave empty to always show the portrait." }),
    ],
    defaults: { heading: "*New* heading", subtitle: "", description: "", primaryCta: { label: "View Projects", href: "/projects" }, secondaryCta: { label: "Contact Me", href: "/#contact" }, showSocials: true, image: "", imageAlt: "", interactiveImage: "" },
  },
  aboutIntro: {
    label: "Intro with photo and stats", group: "Home", description: "Large statement heading, then a photo with a paragraph, stats and certificates.",
    fields: [
      heading("heading", "Statement heading"),
      image("image", "Photo"),
      text("imageAlt", "Photo alt text"),
      area("paragraph", "Paragraph"),
      repeater("stats", "Stats", [text("value", "Number"), text("label", "Label")], { max: 3, itemLabel: "value" }),
      text("certificationsHeading", "Certificates heading"),
      repeater("certifications", "Certificates", [image("src", "Image", { dims: ["w", "h"] }), text("title", "Title")], { itemLabel: "title" }),
    ],
    defaults: { heading: "A statement with one *highlighted* word.", image: "", imageAlt: "", paragraph: "", stats: [], certificationsHeading: "Certifications", certifications: [] },
  },
  servicesShowcase: {
    label: "Services grid", group: "Home", description: "The animated service cards. Cards come from the Services list.",
    fields: [text("eyebrow", "Eyebrow"), heading(), text("linkLabel", "Card link label")],
    defaults: { eyebrow: "What I do", heading: "Capabilities that *move* things.", linkLabel: "Explore service" },
  },
  projectsShowcase: {
    label: "Featured projects", group: "Home", description: "The paint-stroke project reel. Shows projects marked “featured”.",
    fields: [text("eyebrow", "Eyebrow"), text("heading", "Heading"), text("linkLabel", "Link label")],
    defaults: { eyebrow: "Selected work", heading: "Selected projects", linkLabel: "All projects" },
  },
  process: {
    label: "Process (animated)", group: "Home", description: "The pinned, colour-wiping process stages.",
    fields: [
      text("eyebrow", "Eyebrow"), text("heading", "Heading"), area("intro", "Intro"),
      repeater("steps", "Stages", [
        text("n", "Number", { placeholder: "01" }), text("title", "Title"), area("text", "Text"),
        select("theme", "Colour", PROCESS_THEMES), select("art", "Illustration", PROCESS_ART),
        image("image", "Image (used when no illustration)"),
      ], { itemLabel: "title" }),
    ],
    defaults: { eyebrow: "Our process", heading: "A method, not a mystery.", intro: "", steps: [] },
  },
  caseStudiesShowcase: {
    label: "Case studies teaser", group: "Home", description: "Up to three published case studies. Hidden while there are none.",
    fields: [text("eyebrow", "Eyebrow"), text("heading", "Heading"), text("linkLabel", "Link label")],
    defaults: { eyebrow: "Case studies", heading: "How the work gets made", linkLabel: "Explore all case studies" },
  },
  testimonials: {
    label: "Testimonials", group: "Home", description: "Letters in an envelope: it opens as you scroll to it, then they shuffle one by one. Hidden while there are no published testimonials.",
    fields: [text("eyebrow", "Eyebrow"), heading("heading", "Heading"), text("linkLabel", "“All testimonials” link (shown once there are more than 10)")],
    defaults: { eyebrow: "Kind words", heading: "Letters from *happy clients*.", linkLabel: "Read all testimonials" },
  },

  pageHeader: {
    label: "Page header", group: "Content", flow: true, description: "Eyebrow, big heading, intro and an optional photo.",
    fields: [
      text("eyebrow", "Eyebrow"), heading("heading", "Heading"), area("lead", "Intro text"),
      image("image", "Image (optional)"), text("imageAlt", "Image alt text"),
      select("layout", "Image position", [{ value: "stack", label: "Below the text" }, { value: "side", label: "Beside the text" }]),
    ],
    defaults: { eyebrow: "", heading: "New *page*.", lead: "", image: "", imageAlt: "", layout: "stack" },
  },
  text: {
    label: "Text block", group: "Content", flow: true, description: "A heading with paragraphs, or a single large quote.",
    fields: [text("heading", "Heading"), area("text", "Text", { rows: 8, help: "Leave a blank line between paragraphs." }),
      select("style", "Style", [{ value: "prose", label: "Paragraphs" }, { value: "quote", label: "Large quote" }])],
    defaults: { heading: "Heading", text: "", style: "prose" },
  },
  list: {
    label: "List", group: "Content", flow: true, description: "A heading with a list, shown as rows or as chips.",
    fields: [text("heading", "Heading"), strings("items", "Items"),
      select("style", "Style", [{ value: "list", label: "Rows" }, { value: "chips", label: "Chips" }]), toggle("icons", "Show icons")],
    defaults: { heading: "Heading", items: [], style: "list", icons: false },
  },
  steps: {
    label: "Numbered steps", group: "Content", flow: true, description: "A numbered list of steps with optional text.",
    fields: [text("heading", "Heading"), repeater("items", "Steps", [text("title", "Title"), area("text", "Text")], { itemLabel: "title" })],
    defaults: { heading: "Process", items: [] },
  },
  timeline: {
    label: "Timeline", group: "Content", flow: true, description: "Year and text entries.",
    fields: [text("heading", "Heading"), repeater("items", "Entries", [text("year", "Year"), text("text", "Text")], { itemLabel: "year" })],
    defaults: { heading: "Milestones", items: [] },
  },
  faq: {
    label: "FAQ", group: "Content", flow: true, description: "Questions that open to show the answer.",
    fields: [text("heading", "Heading"), repeater("items", "Questions", [text("question", "Question"), area("answer", "Answer")], { itemLabel: "question" })],
    defaults: { heading: "Questions", items: [] },
  },
  image: {
    label: "Image", group: "Content", flow: true, description: "One wide image.",
    fields: [image("src", "Image"), text("alt", "Alt text")],
    defaults: { src: "", alt: "" },
  },

  serviceIndex: {
    label: "Numbered services list", group: "Lists", flow: true, description: "Every published service as a numbered row.",
    fields: [text("linkLabel", "Row link label")],
    defaults: { linkLabel: "Explore →" },
  },
  projectCards: {
    label: "Project cards", group: "Lists", flow: true, description: "A grid of project cards from the Projects list.",
    fields: [
      text("heading", "Heading"),
      select("source", "Which projects", [
        { value: "all", label: "All projects" }, { value: "featured", label: "Featured projects" },
        { value: "picked", label: "Only the ones I pick" }, { value: "service", label: "Tagged with this service (service pages)" },
      ]),
      { key: "picks", label: "Picked projects", type: "projects" },
      { key: "limit", label: "Show at most (0 = no limit)", type: "number" },
    ],
    defaults: { heading: "Projects", source: "all", picks: [], limit: 0 },
  },
  caseStudyList: {
    label: "Case studies list", group: "Lists", flow: true, description: "Published case studies as numbered rows.",
    fields: [
      text("heading", "Heading"),
      select("source", "Which case studies", [{ value: "all", label: "All" }, { value: "service", label: "Linked to this service (service pages)" }]),
      select("style", "Style", [{ value: "index", label: "Full rows with intro" }, { value: "related", label: "Compact rows" }]),
      text("emptyText", "Text when there are none (leave empty to hide)"),
    ],
    defaults: { heading: "Case studies", source: "all", style: "related", emptyText: "" },
  },
  testimonialWall: {
    label: "Testimonials wall", group: "Lists", description: "Every published testimonial as letters drifting sideways in up to three rows.",
    fields: [text("emptyText", "Text when there are none")],
    defaults: { emptyText: "Testimonials are on their way." },
  },
  projectsExplorer: {
    label: "Projects canvas", group: "Lists", description: "The draggable canvas of every published project.",
    fields: [text("emptyText", "Text when there are no projects")],
    defaults: { emptyText: "Projects are coming soon." },
  },
  aiCrew: {
    label: "AI crew (gnomes)", group: "Content", flow: true, description: "Claude, ChatGPT and Gemini as gnomes, each with a job and a line to say.",
    fields: [heading(), area("lead", "Intro"), repeater("members", "Helpers", [
      select("helper", "Which gnome", [{ value: "claude", label: "Claude" }, { value: "chatgpt", label: "ChatGPT" }, { value: "gemini", label: "Gemini" }]),
      text("role", "Job title"), text("says", "Speech bubble"), area("text", "About them"),
    ])],
    defaults: {"heading":"Meet my *AI crew*","lead":"I don't work alone. Three helpers, each with their own thing they're good at.","members":[{"helper":"claude","role":"The nerd","says":"“Actually, I read the docs. Twice.”","text":"My technical partner. Gets excited about a tidy stack trace, reviews my code line by line and explains a bit more than I asked."},{"helper":"chatgpt","role":"The quiet copywriter","says":"“Um… I wrote it down for you.”","text":"Shy, thoughtful and good with words. Happier behind a notepad than on stage, and turns my rough notes into clear prompts and copy."},{"helper":"gemini","role":"The clumsy creative","says":"“Ooh, what if it bounced?! …oops.”","text":"My artist. Brilliant ideas, messy desk, two left boots. Knocks over the paint while sketching visuals and moods before I design them properly."}]},
  },
  contact: {
    label: "Contact CTA", group: "Shared", shared: true, description: "“Got a project in mind?” Edited once in Contact CTA; every page updates.",
    fields: [],
    defaults: {},
  },
};

export const SECTION_GROUPS = ["Content", "Lists", "Home", "Shared"];

export const newSectionId = () => Math.random().toString(36).slice(2, 10);

export function newSection(type) {
  const def = SECTION_TYPES[type];
  return { id: newSectionId(), type, hidden: false, data: structuredClone(def.defaults) };
}
