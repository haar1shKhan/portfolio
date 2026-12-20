// Serves the WebP copies made by `npm run images:optimize` in place of the large PNG / JPG originals.
// Addresses saved in the CMS are never changed: the swap happens when the site reads its content.
import MAP from "./image-map.json";

const BACK = Object.fromEntries(Object.entries(MAP).map(([from, to]) => [to, from]));

// The lighter copy of an image, or the address unchanged when there isn't one.
export const img = (src) => (typeof src === "string" && MAP[src]) || src;

// The original file, for places that need the widest support (link previews on social apps).
export const original = (src) => (typeof src === "string" && BACK[src]) || src;

// Swaps every image address inside the content, in place. Running it twice changes nothing.
export function swapImages(value, seen = new WeakSet()) {
  if (!value || typeof value !== "object" || seen.has(value)) return value;
  seen.add(value);
  for (const key of Object.keys(value)) {
    const v = value[key];
    if (typeof v === "string") { if (MAP[v]) value[key] = MAP[v]; }
    else if (v && typeof v === "object") swapImages(v, seen);
  }
  return value;
}
