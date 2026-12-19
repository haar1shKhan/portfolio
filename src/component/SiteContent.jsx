"use client";
import { createContext, useContext } from "react";

// Site-wide content (settings, footer, shared contact card) loaded on the server once per page
// and handed to the client components that need it: navbar, footer, social icons, contact card.
const SiteContentContext = createContext(null);

export function SiteContentProvider({ value, children }) {
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent() {
  const v = useContext(SiteContentContext);
  if (!v) throw new Error("useSiteContent must be used inside SiteContentProvider");
  return v;
}
