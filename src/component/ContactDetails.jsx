"use client";
// My contact details as tap-to-use stickers. Email and location can be changed under Header & footer in the admin.
import { LuMail, LuPhone, LuMapPin } from "react-icons/lu";
import { useSiteContent } from "./SiteContent";
import SocialIcons from "./SocialIcons";
import "../styles/contact-details.css";

const ICON = { size: 18, strokeWidth: 2.4, "aria-hidden": true };

export default function ContactDetails({ tone = "light" }) {
  const { site } = useSiteContent();
  const email = site.email || "haarishkhanwork@gmail.com";
  const digits = String(site.whatsapp || "").replace(/\D/g, "");
  // 971569021105 → +971 56 902 1105
  const phone = `+${digits.replace(/^(971)(\d{2})(\d{3})(\d{4})$/, "$1 $2 $3 $4")}`;
  const items = [
    ["Email", email, `mailto:${email}`, <LuMail key="i" {...ICON} />],
    digits && ["Phone", phone, `tel:+${digits}`, <LuPhone key="i" {...ICON} />],
    ["Based in", site.location || "Dubai, UAE", null, <LuMapPin key="i" {...ICON} />],
  ].filter(Boolean);
  return (
    <div className={`cd cd--${tone}`}>
      <ul>
        {items.map(([label, value, href, icon]) => {
          const inner = <>{icon}<span><small>{label}</small><b>{value}</b></span></>;
          return <li key={label}>{href ? <a href={href}>{inner}</a> : <div>{inner}</div>}</li>;
        })}
      </ul>
      <SocialIcons tone={tone === "dark" ? "dark" : "light"} />
    </div>
  );
}
