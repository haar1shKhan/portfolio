// Turns the original content files in src/data into CMS documents.
// Used twice: by `npm run cms:seed` to fill the database the first time, and as the
// fallback content when no database is configured, so the site always renders the same way.
import { site } from "../../data/site.js";
import { projects } from "../../data/projects.js";
import { services } from "../../data/services.js";
import { testimonials } from "../../data/testimonials.js";
import { caseStudies } from "../../data/caseStudies.js";
import { aboutPage } from "../../data/aboutPage.js";
import { processSection, processSteps } from "../../data/process.js";
import {
  hero, about, servicesSection, projectsSection, contact, footer, caseStudiesSection, testimonialsSection,
} from "../../data/homepage.js";

const S = (id, type, data, extra = {}) => ({ id, type, hidden: false, data, ...extra });
const contactSection = (page) => S(`${page}-contact`, "contact", {});

export function seedSettings() {
  return {
    site: {
      name: site.name,
      shortName: site.shortName,
      url: site.url,
      tagline: site.tagline,
      whatsapp: site.whatsapp,
      whatsappMessage: site.whatsappMessage,
      hireLabel: "Hire Me",
      socials: site.socials,
      nav: site.nav.map((n) => ({ label: n.label, href: n.href, requires: n.requires || "" })),
    },
    footer: { ...footer },
    contact: {
      eyebrow: contact.eyebrow,
      label: contact.label,
      heading: `${contact.headingLead} *${contact.headingAccent}*`,
      subline: contact.subline,
      ctaLabel: contact.ctaLabel,
      ghostLabel: "See my work",
      ghostHref: "/projects",
      perks: contact.perks,
    },
    seo: {
      defaultTitle: "Haarish — Creative Developer",
      titleTemplate: "%s — Haarish",
      description: "Web design & development for brands that want to be remembered.",
      image: "",
    },
  };
}

function homePage() {
  return {
    id: "home", slug: "", title: "Home", status: "published", system: true, mode: "fixed", layout: "home",
    seo: { title: "", description: "", image: "" },
    sections: [
      S("home-hero", "hero", {
        heading: `*${hero.titleLead}* ${hero.titleRest}`,
        subtitle: hero.subtitle,
        description: hero.description,
        image: hero.image,
        interactiveImage: hero.interactiveImage,
        imageAlt: hero.imageAlt,
        primaryCta: hero.primaryCta,
        secondaryCta: hero.secondaryCta,
        showSocials: true,
      }),
      S("home-about", "aboutIntro", {
        heading: `${about.heading} *${about.headingAccent}* ${about.headingTail}`,
        image: about.image,
        imageAlt: "Haarish Khan",
        paragraph: about.paragraph,
        stats: about.stats,
        certificationsHeading: about.certificationsHeading,
        certifications: about.certifications,
      }),
      S("home-services", "servicesShowcase", {
        eyebrow: servicesSection.eyebrow,
        heading: `${servicesSection.headingLead} *${servicesSection.headingAccent}* ${servicesSection.headingTail}`,
        linkLabel: servicesSection.linkLabel,
      }),
      S("home-projects", "projectsShowcase", { ...projectsSection }),
      S("home-process", "process", { ...processSection, steps: processSteps }),
      S("home-case-studies", "caseStudiesShowcase", { ...caseStudiesSection }),
      S("home-testimonials", "testimonials", { ...testimonialsSection }),
      contactSection("home"),
    ],
  };
}

function aboutPageDoc() {
  const a = aboutPage;
  return {
    id: "about", slug: "about", title: "About", status: "published", system: true, mode: "full", layout: "inner",
    seo: { title: a.seo.title, description: a.seo.description, image: "" },
    sections: [
      S("about-header", "pageHeader", { eyebrow: a.eyebrow, heading: a.heading, lead: a.intro, image: a.portrait, imageAlt: a.portraitAlt, layout: "side" }),
      S("about-philosophy", "text", { heading: a.philosophy.heading, text: a.philosophy.text, style: "quote" }),
      S("about-what", "list", { heading: "What I do", items: a.whatWeDo, style: "list", icons: true }),
      S("about-approach", "text", { heading: a.approach.heading, text: a.approach.text, style: "prose" }, { hidden: !a.approach.text }),
      S("about-toolkit", "list", { heading: "Toolkit", items: a.capabilities, style: "chips", icons: true }),
      S("about-milestones", "timeline", { heading: "Milestones", items: a.milestones }),
      contactSection("about"),
    ],
  };
}

function projectsPageDoc() {
  return {
    id: "projects", slug: "projects", title: "Projects", status: "published", system: true, mode: "full", layout: "inner", solidNav: false,
    seo: { title: "Projects", description: "Selected websites and digital products designed and built by Haarish Khan.", image: "" },
    sections: [S("projects-explorer", "projectsExplorer", { emptyText: "Projects are coming soon." })],
  };
}

function servicesPageDoc() {
  return {
    id: "services", slug: "services", title: "Services", status: "published", system: true, mode: "fixed", layout: "inner",
    seo: { title: "Services", description: "Web design, development, SEO and Shopify services.", image: "" },
    sections: [
      S("services-header", "pageHeader", { eyebrow: "Services", heading: "What I *do*.", lead: "", image: "", layout: "stack" }),
      S("services-index", "serviceIndex", { linkLabel: "Explore →" }),
      contactSection("services"),
    ],
  };
}

function caseStudiesPageDoc() {
  return {
    id: "case-studies", slug: "case-studies", title: "Case studies", status: "published", system: true, mode: "fixed", layout: "inner",
    seo: { title: "Case studies", description: "In-depth looks at how selected projects were designed and built.", image: "" },
    sections: [
      S("cs-header", "pageHeader", { eyebrow: "Case studies", heading: "How the work gets *made*.", lead: "", image: "", layout: "stack" }),
      S("cs-list", "caseStudyList", { heading: "", source: "all", style: "index", emptyText: "Case studies are on their way." }),
      contactSection("cs"),
    ],
  };
}

function testimonialsPageDoc() {
  return {
    id: "testimonials", slug: "testimonials", title: "Testimonials", status: "published", system: true, mode: "fixed", layout: "inner",
    seo: { title: "Testimonials", description: "What clients say about working together.", image: "" },
    sections: [
      S("tm-header", "pageHeader", { eyebrow: "Testimonials", heading: "Kind words from *clients*.", lead: "", image: "", layout: "stack" }),
      S("tm-wall", "testimonialWall", { emptyText: "Testimonials are on their way." }),
      contactSection("tm"),
    ],
  };
}

// A service detail page is built from sections too; the original fields become those sections.
export function serviceToDoc(s) {
  const k = s.slug;
  const steps = (s.process || []).map((st) => (typeof st === "string" ? { title: st, text: "" } : { title: st.title, text: st.text || "" }));
  return {
    slug: s.slug, title: s.title, status: s.status, order: s.order,
    description: s.description, image: s.image || "",
    seo: { title: s.seo?.title || "", description: s.seo?.description || "", image: s.heroImage || "" },
    sections: [
      S(`${k}-header`, "pageHeader", { eyebrow: "Service", heading: s.title, lead: s.intro || s.description, image: "", layout: "stack" }),
      S(`${k}-image`, "image", { src: s.heroImage || "", alt: "" }),
      S(`${k}-overview`, "text", { heading: "Overview", text: s.overview || "", style: "prose" }),
      S(`${k}-offer`, "list", { heading: "What we offer", items: s.offer || [], style: "list", icons: false }),
      S(`${k}-capabilities`, "list", { heading: "Capabilities & deliverables", items: s.capabilities || [], style: "list", icons: false }),
      S(`${k}-approach`, "text", { heading: "Our approach", text: s.approach || "", style: "prose" }),
      S(`${k}-process`, "steps", { heading: "Process", items: steps }),
      S(`${k}-projects`, "projectCards", { heading: "Related projects", source: "service", picks: s.projects || [], limit: 0 }),
      S(`${k}-case-studies`, "caseStudyList", { heading: "Case studies", source: "service", style: "related", emptyText: "" }),
      S(`${k}-faq`, "faq", { heading: "Questions", items: s.faqs || [] }),
      S(`${k}-contact`, "contact", {}),
    ],
  };
}

export function seedDocs() {
  const docs = [{ kind: "settings", id: "main", data: seedSettings() }];
  for (const p of [homePage(), aboutPageDoc(), projectsPageDoc(), servicesPageDoc(), caseStudiesPageDoc(), testimonialsPageDoc()]) docs.push({ kind: "page", id: p.id, data: p });
  for (const p of projects) docs.push({ kind: "project", id: p.slug, data: { ...p, seo: p.seo || { title: "", description: "", image: "" } } });
  for (const s of services) docs.push({ kind: "service", id: s.slug, data: serviceToDoc(s) });
  for (const c of caseStudies) docs.push({ kind: "caseStudy", id: c.slug, data: c });
  for (const t of testimonials) docs.push({ kind: "testimonial", id: t.id, data: t });
  return docs;
}
