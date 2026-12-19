import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import { hasDb, readAllDocs } from "./db";
import { seedDocs, seedSettings } from "./seed";

export const CMS_TAG = "cms";

// Without a database (or before it is seeded) the site renders from the original src/data files.
async function loadDocs() {
  if (!hasDb()) return seedDocs();
  const docs = await readAllDocs();
  return docs.length ? docs : seedDocs();
}

// Public pages read through this cache; every admin save invalidates the "cms" tag.
// Next.js keeps this cache across builds and deployments, so the key names the content source:
// connecting another database, or editing src/data while there is none, starts from a fresh entry.
// The hourly revalidate picks up changes made outside the admin (such as the seed script).
const seedFingerprint = (() => {
  const s = JSON.stringify(seedDocs());
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return `seed-${(h >>> 0).toString(36)}`;
})();

function sourceKey() {
  if (!hasDb()) return seedFingerprint;
  try {
    const u = new URL(process.env.DATABASE_URL);
    return `db-${u.hostname}${u.pathname}`;
  } catch {
    return "db";
  }
}

const cachedDocs = () => unstable_cache(loadDocs, ["cms-docs-v2", sourceKey()], { tags: [CMS_TAG], revalidate: 3600 })();

async function isPreview() {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false; // outside a request (generateStaticParams, sitemap)
  }
}

const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0);

function buildView(docs, preview) {
  const of = (kind) => docs.filter((d) => d.kind === kind).map((d) => ({ ...d.data, _id: d.id, _updatedAt: d.updatedAt }));
  const visible = (x) => preview || x.status === "published";
  const list = (kind) => of(kind).filter(visible).sort(byOrder);

  const saved = docs.find((d) => d.kind === "settings")?.data;
  const base = seedSettings();
  const settings = saved
    ? { site: { ...base.site, ...saved.site }, footer: { ...base.footer, ...saved.footer }, contact: { ...base.contact, ...saved.contact }, seo: { ...base.seo, ...saved.seo } }
    : base;

  const pages = of("page");
  const projects = list("project");
  const services = list("service");
  const caseStudies = list("caseStudy");
  const testimonials = list("testimonial");

  return {
    preview,
    settings,
    pages,
    projects,
    services,
    caseStudies,
    testimonials,
    getPage: (slug) => pages.find((p) => p.slug === slug && visible(p)),
    getProject: (slug) => projects.find((p) => p.slug === slug),
    getService: (slug) => services.find((s) => s.slug === slug),
    getCaseStudy: (slug) => caseStudies.find((c) => c.slug === slug),
  };
}

export const getContent = cache(async () => {
  const preview = await isPreview();
  const docs = preview ? await loadDocs() : await cachedDocs();
  return buildView(docs, preview);
});

// Values the client components (navbar, footer, contact card, social icons) need on every page.
export function globalsFor(content) {
  const { site, footer, contact } = content.settings;
  return { site, footer, contact, hasCaseStudies: content.caseStudies.length > 0 };
}
