import LetterBody from "./TestimonialLetter";
import "../styles/testimonials.css";

// Every published testimonial as letters drifting sideways in up to three rows: the first and third move left to
// right, the middle one right to left. Pure CSS: each row's letters are drawn twice and the track slides by half
// its width, so the loop never shows a seam. Hovering or tabbing into a row pauses it; with reduced motion the
// rows stand still and scroll by hand.
export default function TestimonialWall({ items = [], projects = [], emptyText }) {
  if (!items.length) return emptyText ? <p className="pg pg-empty">{emptyText}</p> : null;

  // Few letters: fewer rows, so the same letter isn't seen three times at once.
  const rowCount = Math.min(3, Math.max(1, Math.ceil(items.length / 2)));
  const rows = Array.from({ length: rowCount }, () => []);
  items.forEach((t, i) => rows[i % rowCount].push({ t, n: i + 1 }));

  return (
    <section className="tw" aria-label="Testimonials">
      {rows.map((row, r) => {
        // Each half of the track must be wider than the screen: repeat short rows.
        const half = [];
        while (half.length < 6) half.push(...row);
        const seconds = half.length * 7; // the same speed whatever the length
        return (
          <div key={r} className={`tw-row ${r % 2 ? "tw-rtl" : "tw-ltr"}`}>
            <div className="tw-track" style={{ "--tw-dur": `${seconds}s` }}>
              {[0, 1].map((copy) =>
                half.map(({ t, n }, i) => {
                  const project = t.projectSlug ? projects.find((p) => p.slug === t.projectSlug) : null;
                  // Only the first appearance of each letter is read out and reachable by keyboard.
                  const repeat = copy === 1 || i >= row.length;
                  return (
                    <article key={`${copy}-${i}`} className="tw-letter" style={{ "--tilt": `${(i + r) % 2 ? 1.6 : -1.6}deg` }}
                      aria-hidden={repeat || undefined} inert={repeat || undefined}>
                      <LetterBody t={t} n={n} project={project} />
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
