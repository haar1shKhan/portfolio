"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AIcon from "./icons";
import { logout } from "../../app/admin/actions";

const NAV = [
  [null, [["/admin", "Dashboard", "home"], ["/admin/enquiries", "Enquiries", "mail"]]],
  ["Content", [["/admin/pages", "Pages", "pages"], ["/admin/projects", "Projects", "projects"], ["/admin/services", "Services", "services"], ["/admin/case-studies", "Case studies", "cases"], ["/admin/testimonials", "Testimonials", "quote"]]],
  ["Site", [["/admin/contact", "Contact CTA", "contact"], ["/admin/settings", "Header & footer", "settings"], ["/admin/seo", "SEO", "seo"], ["/admin/email", "Email", "mail"]]],
];

export default function Sidebar() {
  const path = usePathname();
  const active = (href) => (href === "/admin" ? path === "/admin" : path.startsWith(href));
  return (
    <aside className="adm-side">
      <Link href="/admin" className="adm-brand">
        <img src="/logo/hk-sticker-dark.png" alt="" width="760" height="620" />
        <div><b>Studio</b><small>Haarish Khan</small></div>
      </Link>
      <nav className="adm-nav" aria-label="Admin">
        {NAV.map(([group, items]) => (
          <div key={group || "top"} style={{ display: "contents" }}>
            {group && <span className="adm-nav-label">{group}</span>}
            {items.map(([href, label, icon]) => (
              <Link key={href} href={href} className={active(href) ? "is-active" : ""} aria-current={active(href) ? "page" : undefined}><AIcon name={icon} />{label}</Link>
            ))}
          </div>
        ))}
      </nav>
      <div className="adm-side-foot">
        <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
        <form action={logout}><button type="submit">Sign out</button></form>
      </div>
    </aside>
  );
}
