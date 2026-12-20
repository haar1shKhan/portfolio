// Homepage content. `sections` controls order and visibility (CMS-ready).
export const sections = [
  { id: "hero", visible: true },
  { id: "about", visible: true },
  { id: "services", visible: true },
  { id: "projects", visible: true },
  { id: "process", visible: true },
  { id: "caseStudies", visible: true }, // auto-hidden while there are no published case studies
  { id: "testimonials", visible: true }, // auto-hidden while there are no published testimonials
  { id: "contact", visible: true },
];

export const hero = {
  titleLead: "Creative",
  titleRest: "Developer",
  subtitle: "Building modern digital experiences",
  description:
    "I build websites that feel like something. Web design & development for brands that want to be remembered.",
  image: "/hero-section.png",
  interactiveImage: "/hero-interactive.webp",
  imageAlt: "Haarish Khan",
  primaryCta: { label: "View Projects", href: "/projects" },
  secondaryCta: { label: "Contact Me", href: "/#contact" },
};

export const about = {
  heading: "Anyone can launch a website in an afternoon. Not everyone can make it",
  headingAccent: "stay",
  headingTail: "in someone's head.",
  image: "/haarish.jpg",
  paragraph:
    "I'm Haarish, a creative developer who blends thoughtful design with clean code. I build websites that don't just work—they leave an impression. Currently open to freelance projects.",
  stats: [
    { value: "2+", label: "Years Experience" },
    { value: "20+", label: "Projects Completed" },
    { value: "100%", label: "Client Satisfaction" },
  ],
  certificationsHeading: "Certifications",
  certifications: [
    { src: "/certs/cert-cpd.jpg", w: 1075, h: 1520, title: "CPD Certified – Complete Digital Marketing" },
    { src: "/certs/cert-khda.jpg", w: 1521, h: 1075, title: "KHDA Attested Training Certificate" },
    { src: "/certs/cert-learnerspoint.jpg", w: 1075, h: 1520, title: "Learners Point – Course Certificate" },
  ],
};

export const servicesSection = {
  eyebrow: "What I do",
  headingLead: "Capabilities that",
  headingAccent: "move",
  headingTail: "things.",
  linkLabel: "Explore service",
};

export const projectsSection = {
  eyebrow: "Selected work",
  heading: "Selected projects",
  linkLabel: "All projects",
};

export const contact = {
  eyebrow: "Got a project in mind?",
  label: "Let's talk",
  headingLead: "Let's make it",
  headingAccent: "unforgettable.",
  subline: "I'm currently open to freelance projects. Drop me a message — I reply fast.",
  ctaLabel: "Message me on WhatsApp",
  perks: ["Quick replies", "Free intro chat", "Based in the UAE"],
};

export const footer = {
  badge: "Available for projects",
  tagline: "Building websites that feel like something.",
  credit: "Designed & built by Haarish — no templates were harmed.",
  nameLine1: "Haarish",
  nameLine2: "Khan.",
};

export const caseStudiesSection = {
  eyebrow: "Case studies",
  heading: "How the work gets made",
  linkLabel: "Explore all case studies",
};

export const testimonialsSection = {
  eyebrow: "Kind words",
  heading: "Letters from *happy clients*.",
  linkLabel: "Read all testimonials",
};
