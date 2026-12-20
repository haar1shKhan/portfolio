// MySQL / TiDB storage. Every piece of content is one JSON document in a single table, keyed by kind + id.
// No "server-only" import here so the seed script can use it from plain Node.
import mysql from "mysql2/promise";

// Content the website shows. The other kinds are admin-only: feedback request links and private
// settings (SMTP), which never go into the public content cache.
export const CONTENT_KINDS = ["settings", "page", "project", "service", "caseStudy", "testimonial"];
export const KINDS = [...CONTENT_KINDS, "feedbackLink", "enquiry", "private"];
export const hasDb = () => Boolean(process.env.DATABASE_URL);

function config() {
  const url = new URL(process.env.DATABASE_URL);
  const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  // TiDB Cloud requires TLS. Local MySQL/TiDB (docker) does not. DATABASE_SSL=false|true overrides.
  const sslEnv = process.env.DATABASE_SSL;
  const ssl = sslEnv ? sslEnv === "true" : !local;
  return {
    host: url.hostname,
    port: Number(url.port || 4000),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "") || "test",
    ssl: ssl ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
    connectionLimit: 3,
    connectTimeout: 20000, // TiDB Starter can take a few seconds to wake up after being idle
    enableKeepAlive: true,
    // JSON columns come back already parsed.
    typeCast: true,
  };
}

// One pool per server process, kept across hot reloads in development.
function pool() {
  const g = globalThis;
  if (!g.__hkCmsPool) g.__hkCmsPool = mysql.createPool(config());
  return g.__hkCmsPool;
}

const SCHEMA = `CREATE TABLE IF NOT EXISTS cms_docs (
  kind VARCHAR(32) NOT NULL,
  id VARCHAR(191) NOT NULL,
  data JSON NOT NULL,
  updated_at TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (kind, id)
)`;

let ready;
export function ensureSchema() {
  ready ||= pool().query(SCHEMA).catch((e) => { ready = undefined; throw e; });
  return ready;
}

const parse = (v) => (typeof v === "string" ? JSON.parse(v) : v);

export async function readAllDocs(kinds = CONTENT_KINDS) {
  await ensureSchema();
  const [rows] = await pool().query("SELECT kind, id, data, updated_at FROM cms_docs WHERE kind IN (?)", [kinds]);
  return rows.map((r) => ({ kind: r.kind, id: r.id, data: parse(r.data), updatedAt: new Date(r.updated_at).toISOString() }));
}

export async function readDoc(kind, id) {
  await ensureSchema();
  const [rows] = await pool().query("SELECT data, updated_at FROM cms_docs WHERE kind = ? AND id = ?", [kind, id]);
  return rows[0] ? { kind, id, data: parse(rows[0].data), updatedAt: new Date(rows[0].updated_at).toISOString() } : null;
}

export async function writeDoc(kind, id, data) {
  if (!KINDS.includes(kind)) throw new Error(`Unknown kind ${kind}`);
  await ensureSchema();
  await pool().query(
    "INSERT INTO cms_docs (kind, id, data) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data)",
    [kind, id, JSON.stringify(data)],
  );
}

// Marks a feedback link as used, once: of two submissions at the same moment only one gets `true`.
export async function claimFeedbackLink(token, usedAt) {
  await ensureSchema();
  const [res] = await pool().query(
    "UPDATE cms_docs SET data = JSON_SET(data, '$.usedAt', ?) WHERE kind = 'feedbackLink' AND id = ? AND JSON_EXTRACT(data, '$.usedAt') IS NULL",
    [usedAt, token],
  );
  return res.affectedRows === 1;
}

export async function deleteDoc(kind, id) {
  await ensureSchema();
  await pool().query("DELETE FROM cms_docs WHERE kind = ? AND id = ?", [kind, id]);
}

export async function clearDocs() {
  await ensureSchema();
  await pool().query("DELETE FROM cms_docs WHERE kind IN (?)", [CONTENT_KINDS]); // keeps feedback links and SMTP settings
}

export async function countDocs() {
  await ensureSchema();
  const [rows] = await pool().query("SELECT COUNT(*) AS n FROM cms_docs WHERE kind IN (?)", [CONTENT_KINDS]);
  return Number(rows[0].n);
}

export async function closeDb() {
  if (globalThis.__hkCmsPool) await globalThis.__hkCmsPool.end();
  globalThis.__hkCmsPool = undefined;
  ready = undefined;
}
