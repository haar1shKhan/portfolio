"use client";
import gsap from "gsap";
import Doodles from "./Doodles";
import "../styles/hero2.css";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { hero } from "../data";

const Hero = () => {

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
    if (slow || weak || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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

    gsap.to(".hero", {
        scale: 0.5,
        rotation: -30,
        duration: 1,
        borderRadius: "20px",
        ease: "sine",
        scrollTrigger: {
          trigger: ".hero",
          start: "top top", // when stats enter viewport
          end: "60% top",
          pin:true,
          scrub: true,
          toggleActions: "play none none reverse",
        },
      });
    });

    return () => ctx.revert();
  }, []);


  return (
    <section  className="hero" ref={sectionRef}>
      <Doodles items={[{"n":"sparkle","t":"14%","l":"50%","s":44,"rot":8},{"n":"squiggle","b":"9%","l":"38%","s":92,"rot":-6},{"n":"heart","t":"40%","r":"3%","s":38,"rot":12},{"n":"planet","t":"13%","r":"15%","s":58,"rot":-12}]} />
 

      <div className="hero-content">
      

        <div className="hero-left">
          <h1><span>{hero.titleLead}</span> {hero.titleRest}</h1>

          <h2>{hero.subtitle}</h2>

          <p>{hero.description}</p>

          <div className="buttons">
            <Link href={hero.primaryCta.href} className="view-projects">{hero.primaryCta.label}</Link>
            <Link href={hero.secondaryCta.href} className="btn">{hero.secondaryCta.label}</Link>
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
 
  );
};

export default Hero;