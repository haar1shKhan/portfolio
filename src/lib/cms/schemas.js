// Admin form definitions for everything that isn't a section: collections, page details and settings.
// Field types are the same ones sections use (see sections.js); "options" naming a list ("@services")
// is filled in by the editor with the current items.

import { QUOTE_MAX } from "./limits";

const status = { key: "status", label: "Status", type: "select", options: [{ value: "published", label: "Published" }, { value: "draft", label: "Draft (hidden)" }] };

export const DOC_SCHEMAS = {
  page: {
    label: "Page", plural: "Pages", list: "pages", hasSections: true,
    fields: [
      { key: "title", label: "Page name", type: "text", help: "Used in the admin and as the browser title unless SEO title is set." },
      { key: "slug", label: "URL", type: "slug", prefix: "/" },
      status,
    ],
  },
  project: {
    label: "Project", plural: "Projects", list: "projects",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "URL", type: "slug", prefix: "/projects/" },
      status,
      { key: "featured", label: "Feature on the home page", type: "toggle" },
      { key: "category", label: "Category", type: "text", placeholder: "Business Website" },
      { key: "year", label: "Year", type: "text" },
      { key: "image", label: "Cover image", type: "image", dims: ["imageWidth", "imageHeight"], help: "Shown on the projects canvas and cards. Its size is filled in when you upload." },
      { key: "summary", label: "Summary", type: "textarea", rows: 2 },
      { key: "description", label: "Description", type: "textarea", rows: 10, help: "Leave a blank line between paragraphs." },
      { key: "url", label: "Live site link", type: "text", placeholder: "https://" },
      { key: "services", label: "Services", type: "checkboxes", options: "@services" },
      { key: "gallery", label: "Gallery", type: "repeater", itemLabel: "alt", fields: [
        { key: "src", label: "Image", type: "image" }, { key: "alt", label: "Alt text", type: "text" }, { key: "caption", label: "Caption", type: "text" },
      ] },
    ],
  },
  service: {
    label: "Service", plural: "Services", list: "services", hasSections: true,
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "URL", type: "slug", prefix: "/services/", help: "Projects are tagged with this, so changing it removes those tags." },
      status,
      { key: "description", label: "Short description", type: "textarea", rows: 3, help: "Used on the home page card and the services list." },
      { key: "image", label: "Card image", type: "image", help: "Shown on the home page services grid." },
    ],
  },
  caseStudy: {
    label: "Case study", plural: "Case studies", list: "case-studies",
    fields: [
      { key: "title", label: "Title", type: "text" },
      { key: "slug", label: "URL", type: "slug", prefix: "/case-studies/" },
      status,
      { key: "intro", label: "Intro", type: "textarea", rows: 2 },
      { key: "client", label: "Client", type: "text" },
      { key: "industry", label: "Industry", type: "text" },
      { key: "coverImage", label: "Cover image", type: "image" },
      { key: "projectSlug", label: "Project", type: "select", options: "@projectsOptional" },
      { key: "externalUrl", label: "Live site link", type: "text", placeholder: "https://" },
      { key: "serviceSlugs", label: "Show on these service pages", type: "checkboxes", options: "@services" },
      ...[["overview", "Overview"], ["challenge", "The challenge"], ["objectives", "Objectives"], ["research", "Research & planning"],
        ["design", "Design decisions"], ["development", "Development"], ["technical", "Technical implementation"], ["results", "Results & outcomes"]]
        .map(([key, label]) => ({ key, label, type: "textarea", rows: 5 })),
      { key: "relatedProjects", label: "Related projects", type: "projects" },
    ],
  },
  testimonial: {
    label: "Testimonial", plural: "Testimonials", list: "testimonials",
    fields: [
      { key: "quote", label: "Quote", type: "textarea", rows: 4, counter: QUOTE_MAX, max: QUOTE_MAX, help: `Up to ${QUOTE_MAX} characters (about ${Math.round(QUOTE_MAX / 6)} words). It's shown in very large type on the home page.` },
      { key: "name", label: "Name", type: "text" },
      { key: "role", label: "Role", type: "text" },
      { key: "company", label: "Company", type: "text" },
      { key: "companyUrl", label: "Company link", type: "text", placeholder: "https://", help: "The company name on the site links here. Leave empty for no link." },
      { key: "projectSlug", label: "Project", type: "select", options: "@projectsOptional" },
      status,
    ],
  },
};

export const SETTINGS_SCHEMAS = {
  site: {
    title: "Website", fields: [
      { key: "name", label: "Site name", type: "text" },
      { key: "url", label: "Live address", type: "text", help: "Used for the sitemap and share links, such as https://haarishkhan.vercel.app" },
      { key: "tagline", label: "Tagline", type: "text", help: "Shown in the footer." },
      { key: "whatsapp", label: "WhatsApp number", type: "text", help: "International format without + or spaces, such as 971569021105." },
      { key: "email", label: "Public email", type: "text", help: "Shown in the contact section and on the contact page. Left empty, haarishkhanwork@gmail.com is shown." },
      { key: "location", label: "Location", type: "text", help: "Left empty, “Dubai, UAE” is shown." },
      { key: "whatsappMessage", label: "WhatsApp starter message", type: "textarea", rows: 2 },
      { key: "hireLabel", label: "Header button label", type: "text" },
      { key: "nav", label: "Menu links", type: "repeater", itemLabel: "label", fields: [
        { key: "label", label: "Label", type: "text" }, { key: "href", label: "Link", type: "text" },
        { key: "requires", label: "Show only when", type: "select", options: [{ value: "", label: "Always" }, { value: "caseStudies", label: "There are case studies (menu only, not footer)" }] },
      ] },
      { key: "socials", label: "Social links", type: "repeater", itemLabel: "label", fields: [
        { key: "label", label: "Network", type: "select", options: ["Instagram", "LinkedIn", "Facebook"] }, { key: "href", label: "Link", type: "text" },
      ] },
    ],
  },
  footer: {
    title: "Footer", fields: [
      { key: "nameLine1", label: "Big name, line 1", type: "text" },
      { key: "nameLine2", label: "Big name, line 2 (orange)", type: "text" },
      { key: "badge", label: "Availability badge", type: "text" },
      { key: "tagline", label: "Tagline", type: "text" },
      { key: "credit", label: "Credit line", type: "text" },
    ],
  },
  contact: {
    title: "Contact CTA", fields: [
      { key: "eyebrow", label: "Eyebrow", type: "text" },
      { key: "label", label: "Label", type: "text" },
      { key: "heading", label: "Heading", type: "heading" },
      { key: "subline", label: "Text", type: "textarea", rows: 2 },
      { key: "ctaLabel", label: "WhatsApp button label", type: "text" },
      { key: "ghostLabel", label: "Second link label", type: "text", help: "Leave empty to hide the second link." },
      { key: "ghostHref", label: "Second link", type: "text" },
      { key: "perks", label: "Bullet points", type: "strings" },
    ],
  },
  seo: {
    title: "SEO defaults", fields: [
      { key: "defaultTitle", label: "Home page title", type: "text", counter: 60 },
      { key: "titleTemplate", label: "Title pattern for other pages", type: "text", help: "%s is replaced by the page's title, such as “About — Haarish”." },
      { key: "description", label: "Default description", type: "textarea", rows: 3, counter: 160 },
      { key: "image", label: "Default share image", type: "image", help: "Shown when a link is shared and the page has no image of its own. 1200 × 630 works best." },
    ],
  },
};
