"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuFacebook, LuInstagram, LuLinkedin } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import "../styles/footer2.css";
import Link from "next/link";
import { site, footer, whatsappLink } from "../data";

gsap.registerPlugin(ScrollTrigger);

const footerNav = site.nav.filter((n) => !n.requires);
const social = (label) => site.socials.find((s) => s.label === label)?.href;

const Footer = () => {
  const footerRef = useRef(null);
  const bigNameRef = useRef(null);
  const logoRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Big name reveals on scroll
      gsap.from(bigNameRef.current, {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: footerRef.current,
          start: "top 85%",
        },
      });

      // As the page reaches its end, glide the footer logo onto the fixed navbar logo so the two "HK" marks merge.
      const nav = document.querySelector(".navbar .logo");
      const logo = logoRef.current;
      if (nav && logo) {
        const offset = (axis) => () => {
          gsap.set(logo, { x: 0, y: 0 });
          const a = logo.getBoundingClientRect();
          const b = nav.getBoundingClientRect();
          if (axis === "x") return b.left - a.left;
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const restingTopAtEnd = a.top + window.scrollY - maxScroll;
          return b.top - restingTopAtEnd;
        };
        gsap.fromTo(
          logo,
          { x: 0, y: 0 },
          {
            x: offset("x"),
            y: offset("y"),
            ease: "none",
            scrollTrigger: {
              trigger: footerRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
              invalidateOnRefresh: true,
            },
          }
        );
      }
    }, footerRef);
    return () => ctx.revert();
  }, []);

  return (
    <footer ref={footerRef} className="footer-section" >

      {/* Top row — logo + nav */}
      <div className="footer-top">
        <div className="footer-logo" ref={logoRef}><img src="/logo/hk-sticker-light.png" alt={site.name} width="760" height="620" /></div>
        <nav className="footer-nav">
          {footerNav.map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
      </div>

      {/* Divider */}
      <div className="footer-divider" />

      {/* Middle — big name + availability */}
      <div className="footer-middle">
        <h2 ref={bigNameRef} className="footer-big-name">
          {footer.nameLine1}<br />
          <em>{footer.nameLine2}</em>
        </h2>

        <div className="footer-right-col">
          <div className="footer-badge">
            <span className="footer-badge-dot" />
            {footer.badge}
          </div>

          <p className="footer-tagline">
            {site.tagline}<br />
            {footer.tagline}
          </p>

          <div className="footer-socials">
            <a href={social("Facebook")} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <LuFacebook size={18} />
            </a>
            <a href={social("Instagram")} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <LuInstagram size={18} />
            </a>
            <a href={social("LinkedIn")} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
              <LuLinkedin size={18} />
            </a>
            <a href={whatsappLink("")} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
              <FaWhatsapp size={18} />
            </a>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="footer-divider" />

      {/* Bottom row — copyright + credit */}
      <div className="footer-bottom">
        <p className="footer-copy">
          &copy; {new Date().getFullYear()} {site.name}. All rights reserved.
        </p>
        <button type="button" className="footer-top-btn" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top ↑</button>
        <p className="footer-credit">
          {footer.credit}
        </p>
      </div>

    </footer>
  );
};

export default Footer;