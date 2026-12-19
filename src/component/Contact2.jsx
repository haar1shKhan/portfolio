"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Doodles from "./Doodles";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChillGnome, CHILL } from "./Gnomes";
import "../styles/contact2.css";
import { useSiteContent } from "./SiteContent";
import { whatsappLink } from "../lib/cms/links";
import { splitAccent } from "../lib/cms/accent";

gsap.registerPlugin(ScrollTrigger);

function ContactArt() {
  // A friendly chat bubble with a smiley, sparkles and a heart that float beside the headline.
  return (
    <svg className="contact-art" viewBox="0 0 320 280" fill="none" aria-hidden="true" focusable="false">
      <g className="ca-bubble">
        <path d="M60 40h180c22 0 40 18 40 40v76c0 22-18 40-40 40h-92l-44 40v-40H60c-22 0-40-18-40-40V80c0-22 18-40 40-40z" fill="#FE6523" />
        <circle cx="116" cy="108" r="9" fill="#1F1409" />
        <circle cx="184" cy="108" r="9" fill="#1F1409" />
        <path d="M112 138c14 22 62 22 76 0" stroke="#1F1409" strokeWidth="9" strokeLinecap="round" />
        <circle cx="92" cy="134" r="9" fill="#fff" fillOpacity="0.28" />
        <circle cx="208" cy="134" r="9" fill="#fff" fillOpacity="0.28" />
      </g>
      <path className="ca-star ca-s1" d="M286 30c2 16 6 20 22 22-16 2-20 6-22 22-2-16-6-20-22-22 16-2 20-6 22-22z" fill="#F5F0E8" />
      <path className="ca-star ca-s2" d="M18 14c1.5 10 4 12 14 14-10 1.5-12.5 4-14 14-1.500-10-4-12.500-14-14 10-2 12.500-4 14-14z" fill="#FE6523" />
      <path className="ca-heart" d="M262 214c-22-16-26-30-17-39 8-7 15-2 17 4 2-6 9-11 17-4 9 9 5 23-17 39z" fill="#F5F0E8" />
    </svg>
  );
}

const Contact = () => {
  const { site, contact } = useSiteContent();
  const h = splitAccent(contact.heading);
  const sectionRef = useRef(null);
  const eyebrowRef = useRef(null);
  const wrapperRef = useRef(null);
  const labelRef = useRef(null);
  const headingRef = useRef(null);
  const sublineRef = useRef(null);
  const btnRef = useRef(null);
  const gnomeRef = useRef(null);
  const gnomePose = useRef(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1025px)");
    const on = () => setIsDesktop(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Desktop: after all that work the fire-hose gnome sits on the card's top edge, legs dangling, with an ice cream.
  // He sits outside the card (it clips its content) and is placed by its untransformed layout box.
  useEffect(() => {
    if (!isDesktop) return;
    const g = gnomeRef.current, card = wrapperRef.current;
    if (!g || !card) return;
    const S = 0.9;
    const place = () => {
      g.style.left = `${card.offsetLeft + card.offsetWidth - CHILL.w * S - 72}px`;
      g.style.top = `${card.offsetTop - CHILL.edge * S}px`;
    };
    place();
    window.addEventListener("resize", place);
    const ctx = gsap.context(() => {
      // he hops on once the card has landed
      gsap.fromTo(g, { autoAlpha: 0, y: -40 }, {
        autoAlpha: 1, y: 0, ease: "power2.out",
        scrollTrigger: { trigger: card, start: "top 70%", end: "top 55%", scrub: 0.6 },
      });
      // phew, then ice cream
      ScrollTrigger.create({
        trigger: card, start: "top 55%", end: "top 35%",
        onUpdate: (st) => { gnomePose.current = st.progress; },
      });
    }, sectionRef);
    return () => { window.removeEventListener("resize", place); ctx.revert(); };
  }, [isDesktop]);

  useEffect(() => {
    const ctx = gsap.context(() => {

      // Step 1 — eyebrow fades in first, sets the scene
      gsap.from(eyebrowRef.current, {
        opacity: 0,
        y: 30,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
        },
      });

      // Step 2 — wrapper card tilts in from bottom as you scroll
      gsap.fromTo(
        wrapperRef.current,
        {
          rotation: -6,
          scale: 0.88,
          opacity: 0,
          y: 100,
        },
        {
          rotation: 0,
          scale: 1,
          opacity: 1,
          y: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: wrapperRef.current,
            start: "top 90%",
            end: "top 30%",
            scrub: 1.5,
          },
        }
      );

      // Step 3 — once wrapper is in place, stagger inner content
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top 45%",
        },
      });

      tl.from(labelRef.current, {
        opacity: 0,
        x: -20,
        duration: 0.6,
        ease: "power2.out",
      })
      .from(headingRef.current, {
        opacity: 0,
        y: 40,
        duration: 0.9,
        ease: "power3.out",
      }, "-=0.3")
      .from(sublineRef.current, {
        opacity: 0,
        y: 24,
        duration: 0.7,
        ease: "power2.out",
      }, "-=0.5")
      .from(btnRef.current, {
        opacity: 0,
        y: 20,
        scale: 0.95,
        duration: 0.6,
        ease: "back.out(1.5)",
      }, "-=0.3");

    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="contact-section" id="contact">
      <Doodles items={[{"n":"heart","t":"2%","r":"16%","s":44,"rot":-10},{"n":"planet","b":"3%","l":"7%","s":72,"rot":12},{"n":"squiggle","b":"5%","r":"9%","s":90,"rot":4}]} />

      {/* Eyebrow — appears first, teases what's coming */}
      <h2 ref={eyebrowRef} className="contact-eyebrow">
        {contact.eyebrow}
      </h2>

      {isDesktop && (
        <div ref={gnomeRef} className="contact-gnome">
          <ChillGnome poseRef={gnomePose} />
        </div>
      )}

      {/* Card tilts in on scroll */}
      <div ref={wrapperRef} className="contact-wrapper">

        <ContactArt />

        {/* Ambient glow */}
        {/* <div className="contact-glow" /> */}

        {/* Label */}
        <p ref={labelRef} className="contact-label">
          <span className="contact-label-line" />
          {contact.label}
        </p>

        {/* Headline */}
        <h3 ref={headingRef} className="contact-heading">
          {h.lead} <em>{h.accent}</em>
        </h3>

        {/* Subline */}
        <p ref={sublineRef} className="contact-subline">
          {contact.subline}
        </p>

        {/* CTA */}
        <div ref={btnRef} className="contact-actions">
          <a
            href={whatsappLink(site)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn primary"
          >
            <svg className="btn-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            {contact.ctaLabel}
          </a>
          {contact.ghostLabel && <Link href={contact.ghostHref || "/projects"} className="contact-ghost">{contact.ghostLabel} <span aria-hidden="true">→</span></Link>}
        </div>

        <ul className="contact-perks">
          {contact.perks?.map((p) => <li key={p}>{p}</li>)}
        </ul>
      </div>
    </section>
  );
};

export default Contact;