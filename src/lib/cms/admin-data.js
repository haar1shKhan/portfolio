import "server-only";
import { hasDb, readAllDocs } from "./db";
import { seedDocs, seedSettings } from "./seed";

// Everything the admin screens read, straight from the database (never cached).
// Without a usable database the admin still opens, read-only, showing the content from src/data.
export async function loadAdmin() {
  const seed = () => seedDocs().map((d) => ({ ...d, updatedAt: null }));
  if (!hasDb()) return { state: "nodb", readOnly: true, docs: seed() };
  try {
    const docs = await readAllDocs();
    if (!docs.length) return { state: "empty", readOnly: true, docs: seed() };
    return { state: "ok", readOnly: false, docs };
  } catch (e) {
    console.error(e);
    return { state: "error", error: e.message, readOnly: true, docs: seed() };
  }
}

export const ofKind = (docs, kind) =>
  docs.filter((d) => d.kind === kind).sort((a, b) => (a.data.order ?? 0) - (b.data.order ?? 0));

export function settingsOf(docs) {
  const saved = docs.find((d) => d.kind === "settings");
  const base = seedSettings();
  const s = saved?.data || {};
  return {
    data: { site: { ...base.site, ...s.site }, footer: { ...base.footer, ...s.footer }, contact: { ...base.contact, ...s.contact }, seo: { ...base.seo, ...s.seo } },
    updatedAt: saved?.updatedAt || null,
  };
}

// Lists the forms need (project and service pickers, SEO preview).
export function formContext(docs) {
  const { data } = settingsOf(docs);
  return {
    projects: ofKind(docs, "project").map((d) => ({ slug: d.data.slug, title: d.data.title })),
    services: ofKind(docs, "service").map((d) => ({ slug: d.data.slug, title: d.data.title })),
    seoDefaults: data.seo,
    siteUrl: data.site.url || "",
  };
}
