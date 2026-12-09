// Global site settings. Later managed from the CMS "Website settings" module.
export const site = {
  name: "Haarish Khan",
  shortName: "HK",
  url: "https://haarish-portfolio.vercel.app",
  tagline: "Creative Developer based in UAE.",
  description: "Web design & development for brands that want to be remembered.",
  whatsapp: "971569021105",
  whatsappMessage: "Hey Haarish, I saw your portfolio and I'd love to discuss a project.",
  socials: [
    { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100004967836172" },
    { label: "Instagram", href: "https://www.instagram.com/_haarish_khan_/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/haarish-khan/" },
  ],
  nav: [
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Case studies", href: "/case-studies", requires: "caseStudies" },
    { label: "Contact", href: "/#contact" },
  ],
};

export const whatsappLink = (message = site.whatsappMessage) =>
  message ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}` : `https://wa.me/${site.whatsapp}`;
