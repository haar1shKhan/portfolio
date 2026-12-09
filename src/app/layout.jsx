import { site } from "../data";
import { Bricolage_Grotesque, Manrope } from "next/font/google";
import "./globals.css";
import LoaderGate from "../component/LoaderGate";
import CustomCursor from "../component/CustomCursor";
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

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Haarish — Creative Developer", template: "%s — Haarish" },
  description:
    "Web design & development for brands that want to be remembered.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`} suppressHydrationWarning>
      <head>
        <noscript><style>{".hk-loader{display:none!important}"}</style></noscript>
      </head>
      <body>
        <LoaderGate />
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}
