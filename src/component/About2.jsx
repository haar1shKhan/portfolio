"use client";
import React, { useEffect, useRef } from 'react'
import Doodles from "./Doodles";
import '../styles/about2.css'
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { splitAccent } from '../lib/cms/accent';


// Speed streaks + sparkles that rip across during the pan to Certifications
const WHOOSH = [
  { t: "14%", w: 340, h: 5, c: "#FF4D00" }, { t: "22%", w: 180, h: 3, c: "#1A1A1A" },
  { t: "31%", w: 420, h: 4, c: "#FF4D00" }, { t: "40%", w: 220, h: 6, c: "#FF9A6B" },
  { t: "48%", w: 520, h: 4, c: "#1A1A1A" }, { t: "57%", w: 300, h: 5, c: "#FF4D00" },
  { t: "64%", w: 200, h: 3, c: "#FF9A6B" }, { t: "72%", w: 460, h: 5, c: "#FF4D00" },
  { t: "80%", w: 260, h: 4, c: "#1A1A1A" }, { t: "88%", w: 380, h: 3, c: "#FF9A6B" },
  { t: "26%", w: 140, h: 3, c: "#FF4D00" }, { t: "68%", w: 150, h: 3, c: "#1A1A1A" },
];
const WHOOSH_STARS = [
  { t: "20%", s: 34 }, { t: "36%", s: 22 }, { t: "52%", s: 44 }, { t: "66%", s: 26 }, { t: "78%", s: 36 },
];

gsap.registerPlugin(ScrollTrigger, SplitText);

const About = ({ data: about }) => {
  const CERTS = about.certifications || [];
  const h = splitAccent(about.heading);
  const boxRef = useRef(null);
  const horizontalRef = useRef(null);
  const certsRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {

      let split = SplitText.create(".split", { type: "words" });
      let splitp = SplitText.create(".paragraph", { type: "lines" });

      gsap.from(split.words, {
        y: 100,
        autoAlpha: 0,
        stagger: 0.05,
        ease: "power3.out",
        scrollTrigger: { trigger: ".split", start: "top center" },
      });
      gsap.set(splitp.lines, { autoAlpha: 0, y: 30 });
      gsap.set(".stat", { autoAlpha: 0, y: 20 });

      const panels = gsap.utils.toArray(horizontalRef.current.children).filter((c) => c.classList.contains("h-panel"));
      const IMAGE_PHASE_PX = 1500;   // grow/reveal
      const READ_PAUSE_PX = 500;     // dead zone for reading
      const PAN_STRETCH = 1.5;       // longer scroll for the whoosh pan
      const SPREAD_PX = 700;         // scroll budget for the certificate spread
      const horizontalDistance = () =>
        horizontalRef.current.offsetWidth * (panels.length - 1) * PAN_STRETCH;

      const master = gsap.timeline({
        scrollTrigger: {
          trigger: horizontalRef.current,
          start: "top top",
          end: () =>
            "+=" + (IMAGE_PHASE_PX + READ_PAUSE_PX + horizontalDistance() + SPREAD_PX),
          scrub: 0.9,
          pin: true,
          refreshPriority: 4,
          pinSpacing: true,
          invalidateOnRefresh: true,
          snap: {
            // small screens: always on to the next stop in the direction of the swipe; "labels" pulls a short swipe back
            snapTo: window.innerWidth <= 1024 ? "labelsDirectional" : "labels",
            duration: { min: 0.6, max: 1.3 },
            delay: 0.05,
            ease: "power3.inOut",
          },
        },
      });

      // --- Phase 1: photo slides left, sticker border pops, details reveal ---
      master
        .addLabel("aboutStart")
        .to(boxRef.current, {
          x: () => -Math.min(window.innerWidth, 87.5 * parseFloat(getComputedStyle(document.documentElement).fontSize)) * (window.innerWidth < 800 ? 0 : 0.24),
          y: () => (window.innerWidth < 800 ? -window.innerHeight * 0.13 : 0),
          scale: () => (window.innerWidth < 800 ? 0.98 : 1.06),
          rotation: -2,
          ease: "power2.inOut",
          duration: 1,
        })
        .addLabel("pop")
        .to(boxRef.current, {
          borderWidth: () => (window.innerWidth < 800 ? 3 : 4),
          boxShadow: () => (window.innerWidth < 800 ? "6px 6px 0 #1A1A1A" : "12px 12px 0 #1A1A1A"),
          ease: "back.out(5)",
          duration: 0.6,
        }, "pop")
        .to(boxRef.current, { scale: () => (window.innerWidth < 800 ? 1.07 : 1.17), rotation: 2, ease: "power3.out", duration: 0.22 }, "pop")
        .to(boxRef.current, { scale: () => (window.innerWidth < 800 ? 1 : 1.1), rotation: -2, ease: "elastic.out(1.1,0.35)", duration: 0.6 }, "pop+=0.22")
        .to(splitp.lines, {
          autoAlpha: 1,
          y: 0,
          stagger: 0.06,
          ease: "power2.out",
        }, ">-0.1")
        .to(".stat", {
          autoAlpha: 1,
          y: 0,
          stagger: 0.1,
          ease: "back.out(2)",
        }, "<0.15");

      const timePerPx = master.duration() / IMAGE_PHASE_PX;

      // --- Hold ---
      master.addLabel("aboutEnd");
      master.to({}, { duration: timePerPx * READ_PAUSE_PX });

      // --- Phase 2: horizontal pan ---
      const perPanelDuration = timePerPx * (horizontalDistance() / (panels.length - 1));

      const panStart = master.duration();
      panels.forEach((panel, i) => {
        if (i === 0) return;
        master.to(panels, {
          xPercent: -100 * i,
          ease: "none",
          duration: perPanelDuration,
        });
        const label = panel.id ? `${panel.id}Start` : `panel${i}Start`;
        master.addLabel(label);
      });

      // --- Whoosh: streaks and sparkles fly past as if the scroll were sped up ---
      const lines = gsap.utils.toArray(".wh-line");
      const stars = gsap.utils.toArray(".wh-star");
      const vw = () => window.innerWidth;
      const whoosh = gsap.timeline();
      whoosh
        .fromTo(lines, { x: (i) => vw() * (0.35 + (i % 5) * 0.12), scaleX: 0.3, opacity: 0 },
          { x: (i) => -vw() * (1.15 + (i % 4) * 0.2), scaleX: 1.6, ease: "none", duration: 1 }, 0)
        .fromTo(stars, { x: (i) => vw() * (0.3 + i * 0.1), rotation: 0, opacity: 0 },
          { x: (i) => -vw() * (1.05 + i * 0.12), rotation: -240, ease: "none", duration: 1 }, 0)
        .to([...lines, ...stars], { opacity: 0.75, ease: "power2.out", duration: 0.35 }, 0.1)
        .to([...lines, ...stars], { opacity: 0, ease: "power2.in", duration: 0.3 }, 0.7)
        .to(panels, { skewX: -6, ease: "power2.out", duration: 0.4 }, 0.05)
        .to(panels, { skewX: 0, ease: "power2.inOut", duration: 0.5 }, 0.5);
      whoosh.duration(perPanelDuration);
      master.add(whoosh, panStart);

      // --- Phase 3: certificates spread out of the stack ---
      // Cards are laid out in a row (their final spot). We start each one
      // collapsed onto the middle card, slightly fanned, then animate to x:0.
      const cards = gsap.utils.toArray(".cert-card", certsRef.current);
      const mid = cards[Math.floor(cards.length / 2)];

      const spreadStart = master.duration();
      const spreadDur = timePerPx * SPREAD_PX;
      // Burst out fast, brake hard, overshoot a touch (inertia), then settle
      master.from(cards, {
        // function-based values are re-evaluated on resize (invalidateOnRefresh)
        x: (i, el) => {
          const m = mid.getBoundingClientRect();
          const e = el.getBoundingClientRect();
          const stackOffset = (i - 1) * 28; // small peek so the stack reads as 3 cards
          return (m.left + m.width / 2) - (e.left + e.width / 2) + stackOffset;
        },
        ease: "back.out(2.4)",
        duration: spreadDur,
      }, spreadStart);
      master.from(cards, {
        y: (i) => (i === 1 ? 0 : 14),
        rotation: (i) => (i - 1) * 9,
        scale: 0.92,
        ease: "elastic.out(1, 0.38)",
        duration: spreadDur,
      }, spreadStart);
      master.addLabel("certificationsEnd");

      // Stack order: middle card on top, like your sketch
      gsap.set(cards, { zIndex: (i) => (i === 1 ? 3 : 1) });

    });

    return () => ctx.revert();
  }, []);

  return (
    <section id="about" className="about">
      <Doodles items={[{"n":"planet","t":"9%","r":"5%","s":78,"rot":-10},{"n":"sparkle","b":"12%","l":"4%","s":40},{"n":"smiley","t":"58%","r":"3%","s":46,"rot":10}]} />
      <div className="about-content">
        <h2 className='split'>{h.lead} <span className='accent'>{h.accent}</span> {h.tail}</h2>
      </div>

      <div className="horizontal-scroll-wrapper" ref={horizontalRef}>
        <div className="about-whoosh" aria-hidden="true">
          {WHOOSH.map((l, i) => <span className="wh-line" key={i} style={{ top: l.t, width: l.w / 16 + "rem", height: l.h / 16 + "rem", background: l.c }} />)}
          {WHOOSH_STARS.map((st, i) => <span className="wh-star" key={i} style={{ top: st.t, fontSize: st.s / 16 + "rem" }}>✦</span>)}
        </div>
        <div className="about-image-wrap h-panel">
          <div className="about-image-box" ref={boxRef}>
            <img className="desk" src={about.image} alt={about.imageAlt || ""} />
          </div>

          <div className="about-overlay">
            <p className='paragraph'>{about.paragraph}</p>

            <div className="stats">
              {(about.stats || []).map((st) => (
                <div className="stat" key={st.label}><h3>{st.value}</h3><p>{st.label}</p></div>
              ))}
          </div>
        </div>
        </div>

        <section id="certifications" className="about-certifications h-panel">
          <h2>{about.certificationsHeading}</h2>

          <div className="cert-row" ref={certsRef}>
            {CERTS.map((c) => (
              <div className="cert-card" key={c.src}>
                <a href={c.src} target="_blank" rel="noreferrer" title={c.title}>
                  <img src={c.src} width={c.w} height={c.h} alt={c.title} loading="lazy" draggable="false" />
                </a>
              </div>
            ))}
          </div>
        </section>
      </div>
    </section>
  )
}

export default About