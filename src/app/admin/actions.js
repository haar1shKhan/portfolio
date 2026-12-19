"use server";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { checkPassword, startSession, endSession, requireAdmin, authConfigured } from "../../lib/cms/auth";
import { hasDb, readAllDocs, readDoc, writeDoc, deleteDoc, countDocs, CONTENT_KINDS } from "../../lib/cms/db";
import { seedDocs } from "../../lib/cms/seed";
import { cleanDoc, checkSlug, isLocalPath } from "../../lib/cms/validate";
import { newSectionId } from "../../lib/cms/sections";
import { CMS_TAG } from "../../lib/cms/content";
import { QUOTE_MAX } from "../../lib/cms/limits";

// ---------- sign in ----------

const failures = new Map(); // ip -> { n, until }: slows down password guessing on a warm server

export async function login(_prev, formData) {
  if (!authConfigured()) return { error: "Login isn't set up yet. Add ADMIN_PASSWORD_HASH and AUTH_SECRET (see ADMIN.md)." };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const f = failures.get(ip);
  if (f && f.until > Date.now()) return { error: "Too many attempts. Wait a minute and try again." };
  if (!checkPassword(String(formData.get("password") || ""))) {
    const n = (f?.n || 0) + 1;
    failures.set(ip, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    await new Promise((r) => setTimeout(r, 700));
    return { error: "That password isn't right." };
  }
  failures.delete(ip);
  await startSession();
  const next = String(formData.get("next") || "");
  redirect(isLocalPath(next) && next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ---------- helpers ----------

function refreshSite() {
  revalidateTag(CMS_TAG, { expire: 0 });
  revalidatePath("/", "layout");
}

function needDb() {
  if (!hasDb()) throw new Error("No database is connected, so changes can't be saved. Add DATABASE_URL (see ADMIN.md).");
}

// `kind` is the content type an action works on; these actions never touch feedback links or private settings.
async function guard(fn, kind) {
  try {
    await requireAdmin();
    needDb();
    if (kind !== undefined && !CONTENT_KINDS.includes(kind)) return { error: "Unknown type." };
    return await fn();
  } catch (e) {
    if (e?.digest?.startsWith?.("NEXT_REDIRECT")) throw e;
    console.error(e);
    return { error: e.message || "Something went wrong." };
  }
}

const KIND_LIST = { page: "pages", project: "projects", service: "services", caseStudy: "case-studies", testimonial: "testimonials" };
const slugged = ["page", "project", "service", "caseStudy"];

async function slugTaken(kind, slug, exceptId) {
  const docs = (await readAllDocs()).filter((d) => d.kind === kind && d.id !== exceptId);
  return docs.some((d) => d.data.slug === slug);
}

// ---------- save ----------

// Saves one document. `baseUpdatedAt` is the version the editor loaded; if the stored one is newer
// (edited in another tab) the save is refused instead of silently overwriting it.
export async function saveDoc(kind, id, data, baseUpdatedAt) {
  return guard(async () => {
    const current = await readDoc(kind, id);
    if (current && baseUpdatedAt && current.updatedAt !== baseUpdatedAt) {
      return { error: "This was changed somewhere else since you opened it. Reload the page to get the latest version, then redo your change." };
    }
    const next = cleanDoc(data);

    if (slugged.includes(kind)) {
      const system = kind === "page" && current?.data?.system;
      if (system) next.slug = current.data.slug; // built-in pages keep their URL
      else {
        const bad = checkSlug(next.slug, { reserved: kind === "page" });
        if (bad) return { error: bad };
        if (await slugTaken(kind, next.slug, id)) return { error: `Another item already uses the URL “${next.slug}”.` };
      }
    }
    if (kind === "page" && current?.data) {
      // System flags can't be changed from the editor.
      for (const k of ["system", "mode", "layout"]) next[k] = current.data[k];
      if (current.data.mode === "fixed") {
        const before = (current.data.sections || []).map((s) => s.id).sort().join();
        const after = next.sections.map((s) => s.id).sort().join();
        if (before !== after) return { error: "Sections can't be added or removed on this page, only edited, reordered or hidden." };
      }
    }
    if (kind === "testimonial" && (next.quote || "").length > QUOTE_MAX) {
      return { error: `The quote is ${next.quote.length} characters. Keep it to ${QUOTE_MAX} so it fits on the home page.` };
    }
    if (kind === "settings") {
      const nav = next.site?.nav || [];
      if (!nav.length) return { error: "Keep at least one menu link." };
    }
    await writeDoc(kind, id, next);
    refreshSite();
    const saved = await readDoc(kind, id);
    return { ok: true, updatedAt: saved.updatedAt };
  }, kind);
}

// ---------- create / duplicate / delete ----------

const blank = {
  page: (title, slug) => ({
    slug, title, status: "draft", system: false, mode: "full", layout: "inner",
    seo: { title: "", description: "", image: "" },
    sections: [
      { id: newSectionId(), type: "pageHeader", hidden: false, data: { eyebrow: "", heading: title, lead: "", image: "", imageAlt: "", layout: "stack" } },
      { id: newSectionId(), type: "contact", hidden: false, data: {} },
    ],
  }),
  project: (title, slug) => ({ slug, title, status: "draft", featured: false, order: 99, category: "", year: String(new Date().getFullYear()), image: "", imageWidth: 0, imageHeight: 0, summary: "", description: "", gallery: [], url: "", services: [], seo: { title: "", description: "", image: "" } }),
  service: (title, slug) => ({
    slug, title, status: "draft", order: 99, description: "", image: "", seo: { title: "", description: "", image: "" },
    sections: [
      { id: newSectionId(), type: "pageHeader", hidden: false, data: { eyebrow: "Service", heading: title, lead: "", image: "", layout: "stack" } },
      { id: newSectionId(), type: "text", hidden: false, data: { heading: "Overview", text: "", style: "prose" } },
      { id: newSectionId(), type: "projectCards", hidden: false, data: { heading: "Related projects", source: "service", picks: [], limit: 0 } },
      { id: newSectionId(), type: "faq", hidden: false, data: { heading: "Questions", items: [] } },
      { id: newSectionId(), type: "contact", hidden: false, data: {} },
    ],
  }),
  caseStudy: (title, slug) => ({ slug, title, status: "draft", order: 99, intro: "", client: "", industry: "", coverImage: "", projectSlug: "", externalUrl: "", serviceSlugs: [], blocks: [], relatedProjects: [], seo: { title: "", description: "", image: "" } }),
  testimonial: () => ({ quote: "", name: "", role: "", company: "", companyUrl: "", projectSlug: "", status: "draft", order: 99 }),
};

const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export async function createDoc(kind, formData) {
  const res = await guard(async () => {
    if (!blank[kind]) return { error: "Unknown type." };
    const title = String(formData.get("title") || "").trim();
    if (!title && kind !== "testimonial") return { error: "Give it a title." };
    let slug = "";
    if (slugged.includes(kind)) {
      slug = slugify(formData.get("slug") || title);
      const bad = checkSlug(slug, { reserved: kind === "page" });
      if (bad) return { error: bad };
      if (await slugTaken(kind, slug)) return { error: `Something already uses the URL “${slug}”.` };
    }
    const id = kind === "page" ? `p-${newSectionId()}` : slug || `t-${newSectionId()}`;
    await writeDoc(kind, id, cleanDoc(blank[kind](title, slug)));
    refreshSite();
    return { id };
  });
  if (res.error) return res;
  redirect(`/admin/${KIND_LIST[kind]}/${encodeURIComponent(res.id)}`);
}

export async function duplicateDoc(kind, id) {
  const res = await guard(async () => {
    const src = await readDoc(kind, id);
    if (!src) return { error: "Not found." };
    const all = (await readAllDocs()).filter((d) => d.kind === kind);
    const data = structuredClone(src.data);
    data.title = `${data.title || "Untitled"} (copy)`;
    data.status = "draft";
    data.system = false;
    if (kind === "page") { data.mode = "full"; data.layout = data.layout === "home" ? "home" : "inner"; }
    if (data.sections) data.sections = data.sections.map((s) => ({ ...s, id: newSectionId() }));
    if (slugged.includes(kind)) {
      let n = 2, base = `${data.slug || "page"}-copy`, slug = base;
      while (all.some((d) => d.data.slug === slug) || (kind === "page" && checkSlug(slug, { reserved: true }))) slug = `${base}-${n++}`;
      data.slug = slug;
    }
    const newId = kind === "page" ? `p-${newSectionId()}` : data.slug || `t-${newSectionId()}`;
    await writeDoc(kind, newId, cleanDoc(data));
    refreshSite();
    return { id: newId };
  }, kind);
  if (res.error) return res;
  redirect(`/admin/${KIND_LIST[kind]}/${encodeURIComponent(res.id)}`);
}

export async function removeDoc(kind, id) {
  const res = await guard(async () => {
    const doc = await readDoc(kind, id);
    if (!doc) return { ok: true };
    if (kind === "page" && doc.data.system) return { error: "Built-in pages can't be deleted. You can hide their sections instead." };
    if (kind === "settings") return { error: "Settings can't be deleted." };
    await deleteDoc(kind, id);
    refreshSite();
    return { ok: true };
  }, kind);
  if (res.error) return res;
  redirect(`/admin/${KIND_LIST[kind]}`);
}

// Quick toggles from the list screens.
export async function setStatus(kind, id, status) {
  return guard(async () => {
    const doc = await readDoc(kind, id);
    if (!doc) return { error: "Not found." };
    await writeDoc(kind, id, { ...doc.data, status: status === "published" ? "published" : "draft" });
    refreshSite();
    return { ok: true };
  }, kind);
}

// Sets `order` from the order of ids shown in a list.
export async function reorderDocs(kind, ids) {
  return guard(async () => {
    const docs = (await readAllDocs()).filter((d) => d.kind === kind);
    for (const [i, id] of ids.entries()) {
      const d = docs.find((x) => x.id === id);
      if (d && d.data.order !== i + 1) await writeDoc(kind, id, { ...d.data, order: i + 1 });
    }
    refreshSite();
    return { ok: true };
  }, kind);
}

// "Refresh live site": drops the cached content so the next visit reads the database again
// (useful after changing the database outside the admin, e.g. with the seed script).
export async function refreshLiveSite() {
  try {
    await requireAdmin();
    refreshSite();
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}

// Fills an empty database with the content from src/data (the dashboard shows this when it is empty).
export async function seedDatabase() {
  return guard(async () => {
    if ((await countDocs()) > 0) return { error: "The database already has content, so nothing was copied." };
    for (const d of seedDocs()) await writeDoc(d.kind, d.id, d.data);
    refreshSite();
    return { ok: true };
  });
}
