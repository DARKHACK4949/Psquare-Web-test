import type { Region } from "@/lib/region";
import { routesFor } from "@/lib/site";

/** The Work page: the full index of projects, each as its own full-screen chapter. */
export const workMeta = {
  title: "Work | PSQUARE COMPANY",
  description:
    "Products PSQUARE COMPANY designed and built for elevator, construction, architecture, interior design and sales teams.",
};

export const workHero = {
  title: "Work",
  lead: "Products we designed and built around how our clients' businesses actually run.",
  /** Behind the title: our products together in the studio, real screens on every device. */
  shelf: {
    src: "/media/work/shelf-v2.webp",
    small: "/media/work/shelf-v2-m.webp",
    alt: "Our products in the studio: the Sline Sales dashboard on a studio display, Tathasthu on a MacBook, Suryacon on an iPad and Sline Services on an iPhone",
  },
};

export const workIntroLine = "Every project starts with how the business really works.";

/** After the last project: the invitation, so the page ends on a next step, not on the footer. */
export function workClose(region: Region) {
  return {
    title: ["Your business could", "be the next one."],
    lead: "Tell us how your team works today. We’ll map it with you, then design and build the product around it.",
    cta: "Start a project",
    href: routesFor(region).contact,
  };
}
