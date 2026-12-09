import { projects } from "./projects";
import { services } from "./services";
import { testimonials } from "./testimonials";
import { caseStudies } from "./caseStudies";
import { sections } from "./homepage";

// Single access layer. When the CMS arrives, only this file changes.
const published = (list) =>
  list.filter((i) => i.status === "published").sort((a, b) => a.order - b.order);

export const getProjects = () => published(projects);
export const getFeaturedProjects = () => getProjects().filter((p) => p.featured);
export const getProject = (slug) => getProjects().find((p) => p.slug === slug);

export const getServices = () => published(services);
export const getService = (slug) => getServices().find((s) => s.slug === slug);

export const getTestimonials = () => published(testimonials);
export const getCaseStudies = () => published(caseStudies);
export const getCaseStudy = (slug) => getCaseStudies().find((c) => c.slug === slug);

export const getHomeSections = () =>
  sections.filter((s) => {
    if (!s.visible) return false;
    if (s.id === "caseStudies") return getCaseStudies().length > 0;
    if (s.id === "testimonials") return getTestimonials().length > 0;
    return true;
  });

export * from "./site";
export * from "./homepage";
export * from "./process";
export * from "./aboutPage";
