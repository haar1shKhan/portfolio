// Cleans everything the admin sends before it is stored. Content is rendered as text by React (never as HTML),
// so the main risks are unsafe link targets and malformed documents.
import { SECTION_TYPES } from "./sections";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
// URLs the site already uses, which a new page must not take.
export const RESERVED_SLUGS = ["", "about", "projects", "services", "case-studies", "testimonials", "feedback", "contact", "admin", "api", "sitemap.xml", "robots.txt", "icon.png", "apple-icon.png", "_next"];

const MAX_STRING = 20000;
const LINK_KEY = /(href|url|src|image|portrait)$/i;

// A same-site path ("/about"), never "//host" or "/\host", which browsers treat as another site.
export const isLocalPath = (p) => typeof p === "string" && /^\/(?![/\\])/.test(p);

export function safeUrl(value) {
  const v = String(value ?? "").trim();
  if (!v) return "";
  const squashed = [...v].filter((ch) => ch.charCodeAt(0) > 32).join("").toLowerCase(); // browsers ignore control chars and spaces in schemes
  if (/^(javascript|data|vbscript|file):/.test(squashed)) return "";
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(v)) return v;
  if (/^[a-z][a-z0-9+.-]*:/i.test(v)) return ""; // any other scheme
  return v; // relative path such as "projects"
}

function clean(value, key = "", depth = 0) {
  if (depth > 12) throw new Error("Content is nested too deeply.");
  if (value == null) return value;
  if (typeof value === "string") {
    const s = value.length > MAX_STRING ? value.slice(0, MAX_STRING) : value;
    return LINK_KEY.test(key) ? safeUrl(s) : s;
  }
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "boolean") return value;
  if (Array.isArray(value)) return value.slice(0, 500).map((v) => clean(v, key, depth + 1));
  if (typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k.startsWith("_") || k === "__proto__" || k === "constructor" || k === "prototype") continue;
      out[k] = clean(v, k, depth + 1);
    }
    return out;
  }
  return undefined;
}

export function cleanSections(sections) {
  if (!Array.isArray(sections)) return [];
  const seen = new Set();
  return sections.map((s) => {
    if (!s || !SECTION_TYPES[s.type]) throw new Error(`Unknown section type “${s?.type}”.`);
    let id = String(s.id || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || Math.random().toString(36).slice(2, 10);
    while (seen.has(id)) id += "x";
    seen.add(id);
    return { id, type: s.type, hidden: Boolean(s.hidden), data: clean(s.data || {}) };
  });
}

export function cleanDoc(data) {
  const out = clean(data || {});
  if (out.sections) out.sections = cleanSections(data.sections);
  if (out.status && !["draft", "published"].includes(out.status)) out.status = "draft";
  if (typeof out.order !== "number") out.order = Number(out.order) || 0;
  return out;
}

export function checkSlug(slug, { reserved = false } = {}) {
  if (!SLUG_RE.test(slug || "")) return "Use lowercase letters, numbers and single hyphens, such as “my-new-page”.";
  if (reserved && RESERVED_SLUGS.includes(slug)) return `“/${slug}” is already used by the site. Pick another URL.`;
  return null;
}
