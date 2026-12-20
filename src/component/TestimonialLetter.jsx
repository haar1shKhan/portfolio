import Link from "next/link";

const companyHref = (u) => (/^[a-z][a-z0-9+.-]*:|^\//i.test(u) ? u : `https://${u}`);

// The inside of one testimonial letter: number and stamp, the quote, and the signature. Used by the envelope on
// the home page and by the testimonials wall, so both look like the same letters.
export default function LetterBody({ t, n, project }) {
  return (
    <>
      <div className="tl-letter-top">
        <span className="tl-no">No. {String(n).padStart(2, "0")}</span>
        <span className="tl-stamp" aria-hidden="true">“</span>
      </div>
      <blockquote className="tl-quote"><p>{t.quote}</p></blockquote>
      <footer className="tl-sign">
        <strong>— {t.name}</strong>
        {(t.role || t.company) && (
          <span>
            {t.role}{t.role && t.company ? ", " : ""}
            {t.company && (t.companyUrl
              ? <a href={companyHref(t.companyUrl)} target="_blank" rel="noopener noreferrer">{t.company} ↗</a>
              : t.company)}
          </span>
        )}
        {project && <Link href={`/projects/${project.slug}`}>On {project.title} →</Link>}
      </footer>
    </>
  );
}
