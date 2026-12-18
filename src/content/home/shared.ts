import type { Routes } from "@/lib/site";
import type { HomeContent, Logo, WorkItem } from "./types";
import { projectItems, type ProjectItem } from "../projects";

/** Copy both editions share; each region file composes its homepage from these. */

export const faq: HomeContent["faq"] = {
  title: "Questions, answered.",
  items: [
    {
      q: "What kind of consultancy do you offer?",
      a: "IT and ERP consultancy. We map how your business runs today, then design and build the software that fits it, from ERP and field service tools to fully custom systems.",
    },
    {
      q: "How can you help my business?",
      a: "We replace scattered spreadsheets, chats and manual follow-ups with one system your team actually uses. You get clearer status, fewer repeated tasks and decisions based on real data.",
    },
    {
      q: "Do you work with startups?",
      a: "Yes, we work with startups and help them build scalable systems right from the beginning.",
    },
    {
      q: "Is the first consultation free?",
      a: "The first consultation is free. It helps us understand your needs and propose the best solution.",
    },
  ],
};

export const nextStep = (r: Routes, cta: string): HomeContent["nextStep"] => ({
  title: ["Let’s make work", "work better."],
  lead: "Tell us what’s slowing you down.",
  cta: { label: cta, href: r.contact },
});

const workIntro = {
  title: "Built for real work.",
  lead: "A closer look at the products behind the possibilities.",
};

/** A project's chapter (from its CMS file) with its case-study link. */
const project = (r: Routes, p: ProjectItem): WorkItem => ({ ...p, href: `${r.work}/${p.key}` });

/** One project as a work item (its film and case-study link), by slug; undefined once it's deleted. */
export const projectFor = (r: Routes, key: string): WorkItem | undefined =>
  key in projectItems ? project(r, projectItems[key]) : undefined;

export const work = (r: Routes, keys: string[]): HomeContent["work"] => ({
  ...workIntro,
  items: keys.filter((k) => k in projectItems).map((k) => project(r, projectItems[k])),
  all: { label: "See our work", href: r.work },
});

export const industriesIntro = { title: "Every business has its own moving parts." };

export const trustedIntro = {
  title: "Trusted by 50+ businesses across 20+ industries.",
};

// h: display height clamp(min, vw, max) from the design; w/h: intrinsic size of the 2x asset.
export const logos = {
  impact: {
    src: "/images/logos/logo-impact.webp",
    color: "/images/logos/logo-impact.webp",
    alt: "Impact Realty",
    w: 260,
    h: 78,
    size: "clamp(28px,2.74vw,39px)",
  },
  homeland: {
    src: "/images/logos/logo-homeland-regalia.webp",
    color: "/images/logos/color/logo-homeland-regalia.webp",
    alt: "Homeland Regalia",
    w: 372,
    h: 68,
    size: "clamp(25px,2.28vw,34px)",
  },
  coastal: {
    src: "/images/logos/logo-coastal-lifts.webp",
    color: "/images/logos/color/logo-coastal-lifts.webp",
    alt: "Coastal Lifts",
    w: 320,
    h: 62,
    size: "clamp(22px,2.17vw,31px)",
  },
  comfort: {
    src: "/images/logos/logo-comfort-elevators.webp",
    color: "/images/logos/color/logo-comfort-elevators.webp",
    alt: "Comfort Elevators & Escalators",
    w: 148,
    h: 120,
    size: "clamp(43px,4.2vw,60px)",
  },
  liftlineMark: {
    src: "/images/logos/logo-liftline-v2.webp",
    alt: "Liftline",
    w: 102,
    h: 136,
    size: "clamp(50px,4.6vw,68px)",
  },
  liftline: {
    src: "/images/logos/logo-liftline.webp",
    alt: "Liftline",
    w: 302,
    h: 68,
    size: "clamp(24px,2.38vw,34px)",
  },
  eee: {
    src: "/images/logos/logo-eee.webp",
    alt: "EEE Elevator Engineering & Equipment",
    w: 184,
    h: 92,
    size: "clamp(34px,3.2vw,46px)",
  },
  massaed: {
    src: "/images/logos/logo-massaed.webp",
    color: "/images/logos/color/logo-massaed.webp",
    alt: "MASSAED",
    w: 450,
    h: 44,
    size: "clamp(16px,1.54vw,22px)",
  },
  suryacon: {
    src: "/images/logos/logo-suryacon.webp",
    color: "/images/logos/color/logo-suryacon.webp",
    alt: "Suryacon",
    w: 200,
    h: 100,
    size: "clamp(36px,3.5vw,50px)",
  },
  sethiFerro: {
    src: "/images/logos/logo-sethi-ferro.webp",
    color: "/images/logos/color/logo-sethi-ferro.webp",
    alt: "Sethi Ferro Fabrik",
    w: 207,
    h: 140,
    size: "clamp(50px,4.8vw,68px)",
  },
  starCement: {
    src: "/images/logos/logo-star-cement.webp",
    color: "/images/logos/color/logo-star-cement.webp",
    alt: "Star Cement",
    w: 254,
    h: 140,
    size: "clamp(38px,3.6vw,52px)",
  },
  duraplast: {
    src: "/images/logos/logo-duraplast.webp",
    color: "/images/logos/color/logo-duraplast.webp",
    alt: "Duraplast",
    w: 148,
    h: 140,
    size: "clamp(46px,4.4vw,62px)",
  },
  ieeLifts: {
    src: "/images/logos/logo-iee-lifts.webp",
    color: "/images/logos/color/logo-iee-lifts.webp",
    alt: "IEE Lifts",
    w: 230,
    h: 140,
    size: "clamp(40px,3.8vw,54px)",
  },
  newClient: {
    src: "/images/logos/logo-new-client.webp",
    alt: "Client logo",
    w: 208,
    h: 60,
    size: "clamp(22px,2.1vw,30px)",
  },
} satisfies Record<string, Logo>;
