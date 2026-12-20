import { Bricolage_Grotesque, Manrope } from "next/font/google";
import { getContent } from "../lib/cms/content";
import { original } from "../lib/img";
import "./globals.css";
import "../styles/buttons.css";
import "../styles/gutter.css";

// Friendly, slightly quirky display face; the width axis lets headings stay compact.
const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-display",
  display: "swap",
});
const body = Manrope({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Default title, description and share image come from the admin (Settings → SEO).
export async function generateMetadata() {
  const { settings } = await getContent();
  const { seo, site } = settings;
  let metadataBase;
  try { metadataBase = new URL(site.url); } catch { metadataBase = undefined; }
  return {
    metadataBase,
    title: { default: seo.defaultTitle, template: seo.titleTemplate || "%s" },
    description: seo.description,
    // link previews: the picture set in the admin, else the site's own. Pages with their own picture override it.
    openGraph: { images: [original(seo.image) || "/share.jpg"] },
    twitter: { card: "summary_large_image" },
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <noscript><style>{".hk-loader{display:none!important}"}</style></noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
