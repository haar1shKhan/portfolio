// Makes a WebP copy of every large PNG / JPG in public/ (same pixel size, so nothing looks different) and writes
// src/lib/image-map.json, which the site uses to serve the copy instead of the original.
// The originals and the addresses saved in the CMS stay as they are. Run again after adding images:
//   npm run images:optimize
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const PUBLIC = path.resolve("public");
const OUT = path.join(PUBLIC, "opt");
const MAP = path.resolve("src/lib/image-map.json");
const MIN_BYTES = 40 * 1024; // smaller files aren't worth it
// files shown much smaller than they are: cap their width
const MAX_WIDTH = [[/^\/logo\/hk-sticker-/, 400]];
// files that must stay exactly as they are
const SKIP = [/^\/opt\//, /^\/icons?\//, /^\/share\.jpg$/]; // link previews keep the JPG

const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(png|jpe?g)$/i.test(e.name) && !e.name.startsWith(".")) files.push(p);
  }
})(PUBLIC);

const map = {};
let before = 0, after = 0;
for (const file of files) {
  const url = "/" + path.relative(PUBLIC, file).split(path.sep).join("/");
  const size = fs.statSync(file).size;
  if (size < MIN_BYTES || SKIP.some((r) => r.test(url))) continue;
  const out = path.join(OUT, path.relative(PUBLIC, file)).replace(/\.(png|jpe?g)$/i, ".webp");
  const cap = MAX_WIDTH.find(([r]) => r.test(url))?.[1];
  let img = sharp(file);
  const meta = await img.metadata();
  if (cap && meta.width > cap) img = img.resize({ width: cap });
  const buf = await img.webp({ quality: 82, alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer();
  if (buf.length > size * 0.8) continue; // not worth swapping
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, buf);
  map[url] = "/" + path.relative(PUBLIC, out).split(path.sep).join("/");
  before += size; after += buf.length;
  console.log(`${String(Math.round(size / 1024)).padStart(6)}k → ${String(Math.round(buf.length / 1024)).padStart(5)}k  ${url}`);
}
fs.writeFileSync(MAP, JSON.stringify(map, null, 2) + "\n");
console.log(`\n${Object.keys(map).length} images: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB. Map: ${path.relative(process.cwd(), MAP)}`);
