"use client";
import { Fragment, useEffect, useRef, Children, cloneElement, isValidElement } from "react";
import "../styles/doodles.css";

// pathLength=1 on every shape so CSS can draw the strokes in
const withLen = (n) => {
  if (!isValidElement(n)) return n;
  const kids = Children.map(n.props.children, withLen);
  // Fragments accept only key/ref/children, so no pathLength on them
  return n.type === Fragment ? cloneElement(n, undefined, kids) : cloneElement(n, { pathLength: 1 }, kids);
};

// Small, hand-drawn style background doodles. Decorative only: pointer-events none, hidden from assistive tech,
// static under reduced motion. Each section passes its own few items (kept sparse on purpose).
const D = {
  sparkle: <path d="M50 8c3 24 10 31 42 42-32 11-39 18-42 42-3-24-10-31-42-42 32-11 39-18 42-42z" />,
  squiggle: <path d="M6 54c10-22 20-22 30 0s20 22 30 0 20-22 28 0" />,
  heart: <path d="M50 86C14 60 8 38 22 24c12-11 24-4 28 6 4-10 16-17 28-6 14 14 8 36-28 62z" />,
  smiley: <><circle cx="50" cy="50" r="40" /><path d="M32 40v6M68 40v6" /><path d="M32 62c8 12 28 12 36 0" /><path d="M22 56h8M70 56h8" /></>,
  planet: <><circle cx="50" cy="50" r="22" /><ellipse cx="50" cy="50" rx="44" ry="12" transform="rotate(-22 50 50)" /><circle cx="82" cy="18" r="2.5" /></>,
  cup: <><path d="M20 44h48v22c0 12-9 20-24 20s-24-8-24-20V44z" /><path d="M68 50h8c8 0 8 16 0 16h-8" /><path d="M34 34c-5-6 5-10 0-16M50 34c-5-6 5-10 0-16" /></>,
  cursor: <><path d="M26 14l8 66 16-18 22 24 10-8-22-24 24-6L26 14z" /></>,
  cloud: <path d="M28 70c-14 0-20-14-12-24 5-7 14-7 20-2 2-14 16-22 30-14 8 5 10 14 8 22 12-2 20 8 14 18-3 5-9 7-14 6H28z" />,
  flower: <><circle cx="50" cy="50" r="9" /><path d="M50 41c-12-18 12-30 0-34-12 4 12 16 0 34zM59 50c18-12 30 12 34 0-4-12-16 12-34 0zM50 59c12 18-12 30 0 34 12-4-12-16 0-34zM41 50c-18 12-30-12-34 0 4 12 16-12 34 0z" /></>,
  spiral: <path d="M50 52c0-4 5-4 5 0s-8 6-10 0-2-12 6-14 16 2 16 12-4 20-18 22-26-6-26-22 12-30 30-30 36 14 36 34" />,
  bolt: <path d="M58 6L22 56h24l-6 38 38-54H54l4-34z" />,
};

export default function Doodles({ items = [], stage = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-in", e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`doodles${stage ? " doodles--stage" : ""}`} aria-hidden="true">
      {items.map((d, i) => (
        <svg key={i} className="doodle" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="3.2"
          strokeLinecap="round" strokeLinejoin="round" focusable="false"
          style={{ top: d.t, bottom: d.b, left: d.l, right: d.r, width: `${(d.s || 56) / 16}rem`, height: `${(d.s || 56) / 16}rem`, color: d.c, "--rot": `${d.rot || 0}deg`, "--dur": `${d.dur || 7 + (i % 3) * 2}s`, "--delay": `${-i * 1.3}s` }}>
          <g className={`dg dg-${d.n}`} style={{ "--i": i }}>{Children.map(D[d.n], withLen)}</g>
        </svg>
      ))}
    </div>
  );
}
