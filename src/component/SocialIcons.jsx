"use client";
import { LuFacebook, LuInstagram, LuLinkedin } from "react-icons/lu";
import { FaWhatsapp } from "react-icons/fa";
import { useSiteContent } from "./SiteContent";
import { whatsappLink } from "../lib/cms/links";
import "../styles/social.css";


// Sticker-style social buttons that match the site's buttons. `tone` picks the colours for the surface they sit on.
export default function SocialIcons({ tone = "light", className = "" }) {
  const { site } = useSiteContent();
  const href = (label) => site.socials.find((s) => s.label === label)?.href;
  const items = [
    { label: "Instagram", href: href("Instagram"), icon: (p) => <LuInstagram {...p} /> },
    { label: "LinkedIn", href: href("LinkedIn"), icon: (p) => <LuLinkedin {...p} /> },
    { label: "Facebook", href: href("Facebook"), icon: (p) => <LuFacebook {...p} /> },
    { label: "WhatsApp", href: whatsappLink(site, ""), icon: (p) => <FaWhatsapp {...p} /> },
  ].filter((i) => i.href);
  return (
    <div className={`social-row social-row--${tone} ${className}`}>
      {items.map(({ label, href: h, icon }, i) => (
        <a key={label} href={h} target="_blank" rel="noopener noreferrer" aria-label={label} title={label} className="social-btn" style={{ "--tilt": (i % 2 ? 3 : -3) + "deg" }}>
          {icon({ size: 20, strokeWidth: 2.4 })}
        </a>
      ))}
    </div>
  );
}
