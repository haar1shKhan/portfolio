"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Accent } from "../lib/cms/accent";

import "../styles/home-sections.css";
import "../styles/testimonials.css";

const DEFAULT_HEADING = "Letters from *happy clients*.";
const companyHref = (u) => (/^[a-z][a-z0-9+.-]*:|^\//i.test(u) ? u : `https://${u}`);
// Time on each letter before it's shuffled to the back: long enough to read it.
const readTime = (q = "") => Math.min(13000, Math.max(5500, 2600 + q.length * 48));

// Where each letter sits in the fanned stack once they're out of the envelope; 3 and beyond hide behind 2.
const POSES = [
  { x: "0rem", y: "0rem", r: "-5deg" },
  { x: "1.2rem", y: "-0.8rem", r: "3.5deg" },
  { x: "-1.1rem", y: "-1.4rem", r: "-9deg" },
];
const pose = (p) => POSES[Math.min(p, POSES.length - 1)];
const poseTransform = (p) => { const q = pose(p); return `translate(${q.x}, ${q.y}) rotate(${q.r})`; };

// Renders nothing until at least one published testimonial exists.
// The letters wait inside an envelope; when the section scrolls into view the flap opens and they slide out
// into a little stack. Then the front letter is read and shuffled to the back, and the next one is on top.
export default function TestimonialsSection({ data = {}, items = [], projects = [] }) {
  const n = items.length;
  const [order, setOrder] = useState(() => items.map((_, i) => i)); // order[0] is the letter in front
  const [phase, setPhase] = useState("closed"); // closed → open (flap) → rising → out
  const [measured, setMeasured] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [hold, setHold] = useState(false); // hovered or focused: the timer waits
  const [visible, setVisible] = useState(false);
  const [said, setSaid] = useState(""); // what the screen reader hears after a manual change
  const stageRef = useRef(null);
  const stackRef = useRef(null);
  const envRef = useRef(null);
  const letterRefs = useRef([]);
  const busy = useRef(false);
  const reduced = useReducedMotion();

  // Measure, so the letters can sit inside the envelope and rise out of its mouth at any screen size.
  useLayoutEffect(() => {
    const stage = stageRef.current, stack = stackRef.current, env = envRef.current;
    if (!stage || !stack || !env) return;
    const set = () => {
      const H = stack.offsetHeight, eh = env.offsetHeight;
      if (!H || !eh) return;
      const envTop = stage.clientHeight - eh;
      const sIn = Math.min(0.9, (0.84 * eh) / H);
      const sRise = (sIn + 1) / 2;
      stage.style.setProperty("--in-y", `${envTop + eh * 0.94 - sIn * H}px`);
      stage.style.setProperty("--in-s", sIn.toFixed(3));
      stage.style.setProperty("--rise-y", `${envTop - eh * 0.05 - sRise * H}px`);
      stage.style.setProperty("--rise-s", sRise.toFixed(3));
      setMeasured(true);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(stage); ro.observe(stack);
    return () => ro.disconnect();
  }, []);

  // Open the envelope the first time it's properly on screen; keep track of visibility for the timer.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting);
      if (e.intersectionRatio >= 0.4) setPhase((p) => (p === "closed" ? (reduced ? "out" : "open") : p));
    }, { threshold: [0, 0.4] });
    io.observe(stage);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (phase === "open") { const t = setTimeout(() => setPhase("rising"), 620); return () => clearTimeout(t); }
    if (phase === "rising") { const t = setTimeout(() => setPhase("out"), 780); return () => clearTimeout(t); }
  }, [phase]);

  // Front to back (step 1), or the back letter to the front (step -1). The moving letter is pulled out to the
  // side, crosses behind (or in front of) the others at the far point, and slides into its new place.
  const shuffle = useCallback((step, manual) => {
    if (n < 2 || busy.current || phase !== "out") return;
    const movingIdx = step > 0 ? order[0] : order[n - 1];
    const next = step > 0 ? [...order.slice(1), order[0]] : [order[n - 1], ...order.slice(0, -1)];
    const el = letterRefs.current[movingIdx];
    if (manual) setSaid(`Letter ${next[0] + 1} of ${n}, from ${items[next[0]].name}`);
    setOrder(next);
    if (!el || reduced || !el.animate) return;
    busy.current = true;
    // Out to the left, a little smaller, far enough to be clear of the whole fanned stack, so the moment it
    // swaps from in front to behind (or back) is never seen. The far point is a natural pendulum turn.
    const out = "translate(calc(-112% - 1.5rem), -5%) rotate(-10deg) scale(0.86)";
    const [from, to, zFrom, zTo] = step > 0
      ? [poseTransform(0), poseTransform(n - 1), 50, 0]
      : [poseTransform(n - 1), poseTransform(0), 0, 50];
    const D = 1100, ease = "cubic-bezier(.45,0,.3,1)";
    const stage = stageRef.current;
    el.classList.add("is-moving");
    stage?.classList.add("is-shuffling"); // the others step along once it's out of the way
    // Movement only (transform), so the browser can run it on the GPU without the page's other work
    // getting in the way. The layer swap is a separate animation: z-index can't run on the GPU, and keeping it in
    // the same animation would drag the movement onto the main thread too.
    const move = el.animate([
      { transform: from, easing: ease },
      { transform: out, offset: 0.5, easing: ease },
      { transform: to },
    ], { duration: D });
    const layer = el.animate([{ zIndex: zFrom }, { zIndex: zFrom, offset: 0.5 }, { zIndex: zTo, offset: 0.5 }, { zIndex: zTo }], { duration: D });
    move.onfinish = move.oncancel = () => {
      layer.cancel();
      el.classList.remove("is-moving");
      stage?.classList.remove("is-shuffling");
      busy.current = false;
    };
  }, [n, order, phase, items, reduced]);

  const docHidden = useDocHidden();
  const ticking = n > 1 && phase === "out" && playing && !reduced;
  const paused = hold || !visible || docHidden;
  const front = order[0];

  if (!n) return null;

  return (
    <section className="testi tl" id="testimonials" aria-roledescription="carousel" aria-label="Testimonials">
      <div className="tl-head">
        <p className="eyebrow">{data.eyebrow}</p>
        {(data.heading ?? DEFAULT_HEADING) && <h2 className="tl-heading"><Accent text={data.heading ?? DEFAULT_HEADING} /></h2>}
      </div>

      {/* the timer waits while you point at the letters or tab through the front one */}
      <div className="tl-box" onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
        onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHold(false); }}>
      <div ref={stageRef} className="tl-stage" data-phase={phase} data-ready={measured ? "" : undefined}>
        <div ref={envRef} className="tl-env-back" aria-hidden="true" />
        <div className="tl-flap" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0 L50 100 L100 0 Z" vectorEffect="non-scaling-stroke" /></svg>
          <span className="tl-seal">HK</span>
        </div>
        <div ref={stackRef} className="tl-stack">
          {items.map((t, i) => {
            const p = order.indexOf(i);
            const q = pose(p);
            const project = t.projectSlug ? projects.find((x) => x.slug === t.projectSlug) : null;
            const isFront = p === 0;
            return (
              <article key={t.id || i} ref={(el) => (letterRefs.current[i] = el)} className="tl-letter"
                role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}
                aria-hidden={isFront ? undefined : true} inert={!isFront}
                style={{ "--x": q.x, "--y": q.y, "--r": q.r, "--p": p, zIndex: n - p }}>
                <div className="tl-letter-top">
                  <span className="tl-no">No. {String(i + 1).padStart(2, "0")}</span>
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
              </article>
            );
          })}
        </div>
        <div className="tl-pocket" aria-hidden="true">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <path className="tl-pocket-body" d="M0 0 L50 52 L100 0 L100 100 L0 100 Z" vectorEffect="non-scaling-stroke" />
            <path className="tl-pocket-fold" d="M0 100 L42 58 M100 100 L58 58" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>
      </div>
      </div>

      {n > 1 && (
        <div className="tl-nav" data-paused={paused || !ticking ? "" : undefined}>
          <button type="button" className="tl-btn" onClick={() => shuffle(-1, true)} aria-label="Previous letter">←</button>
          <span className="tl-count">{String(front + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <button type="button" className="tl-btn" onClick={() => shuffle(1, true)} aria-label="Next letter">→</button>
          {!reduced && (
            <button type="button" className="tl-btn tl-play" onClick={() => setPlaying((v) => !v)}
              aria-label={playing ? "Pause the letters" : "Play the letters"} aria-pressed={!playing}>
              {playing ? "❚❚" : "▶"}
            </button>
          )}
          <span className="tl-timer" aria-hidden="true">
            {ticking && (
              <span key={order.join()} className="tl-timer-fill"
                style={{ animationDuration: `${readTime(items[front].quote)}ms` }}
                onAnimationEnd={() => shuffle(1, false)} />
            )}
          </span>
        </div>
      )}
      <p className="tl-sr" aria-live="polite">{said}</p>
      <noscript><style>{".tl-stack{visibility:visible!important;transform:none!important;z-index:7!important}.tl-flap{transform:rotateX(180deg)!important;z-index:2!important}"}</style></noscript>
    </section>
  );
}

const MOTION = "(prefers-reduced-motion: reduce)";
const onMotionChange = (cb) => { const m = window.matchMedia(MOTION); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };
function useReducedMotion() {
  return useSyncExternalStore(onMotionChange, () => window.matchMedia(MOTION).matches, () => false);
}

function useDocHidden() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  return hidden;
}
