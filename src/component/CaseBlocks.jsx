import { Prose } from "./PageBits";

// Only https YouTube/Vimeo embeds are allowed.
function embedUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return null;
    if (/(^|\.)youtube\.com$/.test(u.hostname) && u.searchParams.get("v")) return `https://www.youtube-nocookie.com/embed/${u.searchParams.get("v")}`;
    if (u.hostname === "youtu.be") return `https://www.youtube-nocookie.com/embed${u.pathname}`;
    if (u.hostname === "vimeo.com" && /^\/\d+$/.test(u.pathname)) return `https://player.vimeo.com/video${u.pathname}`;
  } catch {
    return null; // malformed URL: skip the embed
  }
  return null;
}

export default function CaseBlocks({ blocks = [] }) {
  return blocks.map((b, i) => {
    switch (b.type) {
      case "richText":
        return (
          <section key={i} className="cb cb-text">
            {b.heading && <h2 className="pg-h2">{b.heading}</h2>}
            <Prose text={b.text} />
          </section>
        );
      case "fullImage":
        return b.src ? (
          <figure key={i} className="cb cb-full">
            <img src={b.src} alt={b.alt || ""} loading="lazy" />
            {b.caption && <figcaption>{b.caption}</figcaption>}
          </figure>
        ) : null;
      case "split":
        return (
          <section key={i} className={`cb cb-split ${b.reverse ? "is-reverse" : ""}`}>
            {b.src && <img src={b.src} alt={b.alt || ""} loading="lazy" />}
            <div>
              {b.heading && <h3 className="pg-h3">{b.heading}</h3>}
              <Prose text={b.text} />
            </div>
          </section>
        );
      case "gallery":
        return b.images?.length ? (
          <section key={i} className={`cb cb-gallery cols-${Math.min(b.images.length, 3)}`}>
            {b.images.map((im, j) => <img key={j} src={im.src} alt={im.alt || ""} loading="lazy" />)}
          </section>
        ) : null;
      case "compare":
        return b.before && b.after ? (
          <section key={i} className="cb cb-compare">
            <figure><img src={b.before.src} alt={b.before.alt || ""} loading="lazy" /><figcaption>{b.before.label || "Before"}</figcaption></figure>
            <figure><img src={b.after.src} alt={b.after.alt || ""} loading="lazy" /><figcaption>{b.after.label || "After"}</figcaption></figure>
          </section>
        ) : null;
      case "video": {
        const src = embedUrl(b.url);
        return src ? (
          <div key={i} className="cb cb-video">
            <iframe src={src} title={b.title || "Video"} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          </div>
        ) : null;
      }
      case "stats":
        return b.items?.length ? (
          <section key={i} className="cb cb-stats">
            {b.items.map((s, j) => <div key={j}><strong>{s.value}</strong><span>{s.label}</span></div>)}
          </section>
        ) : null;
      default:
        return null;
    }
  });
}
