"use client";
import gsap from "gsap";
import Doodles from "./Doodles";
import SocialIcons from "./SocialIcons";
import "../styles/hero2.css";
import "../styles/whoosh.css";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { splitAccent } from "../lib/cms/accent";

// Swirl: curved arcs orbit the hero counter-clockwise while it spins away (r in viewBox units; dash = arc length in degrees)
const ARCS = [
  { r: 26, d: 90, w: 0.45, c: "#FF4D00", a: 20 },
  { r: 34, d: 110, w: 0.3, c: "#1A1A1A", a: 160 },
  { r: 42, d: 80, w: 0.4, c: "#FF9A6B", a: 280 },
];
const STARS = [{ r: 30, a: 60, s: 22 }, { r: 40, a: 230, s: 26 }];

const Hero = ({ data: hero }) => {
  const title = splitAccent(hero.heading);

  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const [live, setLive] = useState(false);

  // Intro: wait for the loader's curtain (html.hk-loaded) so the hero plays right after the reveal, not behind it.
  // Opacity only on the headline/copy (scroll parallax owns their transforms); the buttons also rise a little.
  useEffect(() => {
    const root = document.documentElement;
    const sel = ".hero .hero-left h1, .hero .hero-left h2, .hero .hero-left p, .hero .buttons, .hero .hero-art";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    let tween, mo;
    const play = () => { tween = gsap.to(sel, { opacity: 1, duration: 0.9, stagger: 0.12, ease: "power2.out", overwrite: "auto" }); gsap.fromTo(".hero .buttons", { y: 24 }, { y: 0, duration: 0.9, delay: 0.3, ease: "power3.out", clearProps: "transform" }); };
    if (root.classList.contains("hk-loaded")) { gsap.fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.9, stagger: 0.12, ease: "power2.out" }); }
    else {
      gsap.set(sel, { opacity: 0 });
      mo = new MutationObserver(() => { if (root.classList.contains("hk-loaded")) { mo.disconnect(); play(); } });
      mo.observe(root, { attributes: true, attributeFilter: ["class"] });
    }
    return () => { mo?.disconnect(); tween?.kill(); const els = document.querySelectorAll(sel); if (els.length) gsap.set(els, { clearProps: "opacity" }); };
  }, []);

  // Interactive WebGL hero: the static PNG stays as the placeholder and is the final fallback.
  // Skipped on reduced-motion, data-saver / slow connections and low-end devices.
  useEffect(() => {
    const nav = navigator;
    const slow = nav.connection && (nav.connection.saveData || /(^|-)2g$/.test(nav.connection.effectiveType || ""));
    const weak = (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
    if (!hero.interactiveImage || slow || weak || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let instance, cancelled = false;
    const start = async () => {
      const { HeroCharacter } = await import("../lib/hero-character.js");
      if (cancelled || !canvasRef.current) return;
      instance = new HeroCharacter(canvasRef.current, {
        src: hero.interactiveImage,
        interactTarget: sectionRef.current,
        onReady: () => !cancelled && setLive(true),
        onFail: () => setLive(false),
      });
    };
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 400));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    const id = idle(start);
    return () => { cancelled = true; cancelIdle(id); instance?.destroy(); };
  }, []);


   // Animate service cards
  useEffect(() => {
    const ctx = gsap.context(() => {

    // Whoosh: arcs and sparkles swirl counter-clockwise around the hero as it spins away (same scrub range as the pin below)
    const arcs = gsap.utils.toArray(".hero-whoosh .hw-arc");
    const orbits = gsap.utils.toArray(".hero-whoosh .hw-orbit");
    gsap.timeline({ scrollTrigger: { trigger: ".hero-stage", start: "top top", end: "60% top", scrub: 0.6, invalidateOnRefresh: true } })
      .fromTo(arcs, { rotation: 0, scale: 0.8, opacity: 0, svgOrigin: "0 0" },
        { rotation: (i) => -((innerWidth <= 800 ? 90 : 200) + i * 40), scale: 1.12, ease: "none", duration: 1, svgOrigin: "0 0" }, 0)
      .fromTo(orbits, { rotation: 0, opacity: 0 }, { rotation: (i) => -(220 + i * 45), ease: "none", duration: 1 }, 0)
      .to([...arcs, ...orbits], { opacity: 0.55, ease: "power2.out", duration: 0.3 }, 0.1)
      .to([...arcs, ...orbits], { opacity: 0, ease: "power2.in", duration: 0.3 }, 0.7);

    gsap.to(".hero", {
        scale: () => (innerWidth <= 800 ? 0.62 : 0.5),
        rotation: () => (innerWidth <= 800 ? -10 : -30),
        duration: 1,
        borderRadius: "20px",
        ease: "sine",
        scrollTrigger: {
          trigger: ".hero-stage",
          start: "top top", // when stats enter viewport
          end: "60% top",
          pin: ".hero-stage",
          refreshPriority: 5,
          invalidateOnRefresh: true,
          scrub: true,
          toggleActions: "play none none reverse",
        },
      });
    });

    return () => ctx.revert();
  }, []);


  return (
    <div className="hero-stage">
    <div className="hero-whoosh" aria-hidden="true">
      <svg className="hw-svg" viewBox="-50 -50 100 100" preserveAspectRatio="xMidYMid slice">
        {ARCS.map((a, i) => {
          const circ = 2 * Math.PI * a.r;
          const len = (a.d / 360) * circ;
          return (
            <g className="hw-arc" key={i} style={{ opacity: 0 }}>
              <circle r={a.r} fill="none" stroke={a.c} strokeWidth={a.w} strokeLinecap="round" strokeDasharray={len + " " + (circ - len)} transform={"rotate(" + a.a + ")"} />
            </g>
          );
        })}
      </svg>
      {STARS.map((st, i) => (
        <div className="hw-orbit" key={i} style={{ opacity: 0 }}>
          <span className="hw-star" style={{ top: (50 - st.r) + "%", fontSize: st.s / 16 + "rem", transform: "rotate(" + st.a + "deg)" }}>✦</span>
        </div>
      ))}
    </div>
    <section  className="hero" ref={sectionRef}>
      <Doodles items={[{"n":"sparkle","t":"14%","l":"50%","s":44,"rot":8},{"n":"squiggle","b":"9%","l":"38%","s":92,"rot":-6},{"n":"heart","t":"40%","r":"3%","s":38,"rot":12},{"n":"planet","t":"13%","r":"15%","s":58,"rot":-12}]} />
 

      <div className="hero-content">
      

        <div className="hero-left">
          <h1>{title.lead && `${title.lead} `}<span>{title.accent}</span> {title.tail}</h1>

          <h2>{hero.subtitle}</h2>

          <p>{hero.description}</p>

          <div className="buttons">
            {hero.primaryCta?.label && <Link href={hero.primaryCta.href} className="view-projects">{hero.primaryCta.label}</Link>}
            {hero.secondaryCta?.label && <Link href={hero.secondaryCta.href} className="btn">{hero.secondaryCta.label}</Link>}
          </div>

          <div className="hero-socials">
            <span className="label">Find me</span>
            <span className="rule" />
            <SocialIcons tone="light" />
          </div>
        </div>
        <div className="hero-right">
          <div className="semi-circle-stroke">
           
          </div>

           <div className="semi-circle">
              <div className={`hero-art${live ? " is-live" : ""}`}>
                <img src={hero.image} alt={hero.imageAlt} />
                <canvas ref={canvasRef} aria-hidden="true" />
              </div>
            </div>
        </div>
      

      </div>
    </section>
    </div>

 
  );
};

export default Hero;