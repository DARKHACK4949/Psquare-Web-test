import type { Routes } from "@/lib/site";
import type { HomeContent, Logo, WorkItem } from "./types";

/** Copy both editions share; each region file composes its homepage from these. */

export const reel = {
  webm: "/media/hero-reel.webm",
  mp4: "/media/hero-reel.mp4",
  poster: "/media/hero-reel-poster.jpg",
  // Phones get their own 4:3 cut of the reel.
  phone: {
    webm: "/media/hero-reel-m.webm",
    mp4: "/media/hero-reel-m.mp4",
    poster: "/media/hero-reel-m-poster.jpg",
  },
};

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
  eyebrow: "The next step",
  title: ["Let’s make work", "work better."],
  lead: "Tell us what’s slowing you down.",
  leadShort: "Tell us how your business runs. The first consultation is free.",
  cta: { label: cta, href: r.contact },
});

const workIntro = {
  title: "Built for real work.",
  lead: "A closer look at the products behind the possibilities.",
};

type Project = Omit<WorkItem, "href"> & { anchor: string };

const project = (r: Routes, { anchor, ...p }: Project): WorkItem => ({
  ...p,
  href: `${r.work}/${anchor}`,
});

const projects = {
  tathasthu: {
    key: "tathasthu",
    anchor: "tathasthu",
    name: "Tathasthu",
    sector: "Interior design, AI",
    title: ["Describe a room.", "See it designed.", "Then refine it."],
    copy: "Describe a room in plain words. Get three design takes, then refine the one you like.",
    bg: "oklch(0.95 0.018 75)",
    ratio: "16/9",
    video: {
      webm: "/media/work-tathasthu-v3.webm",
      mp4: "/media/work-tathasthu-v3.mp4",
      poster: "/media/work-tathasthu-v3-poster.jpg",
      phone: { webm: "/media/work-tathasthu-v3-m.webm", mp4: "/media/work-tathasthu-v3-m.mp4" },
    },
  },
  sline: {
    key: "sline",
    anchor: "sline",
    name: "Sline Sales",
    sector: "Elevator sales",
    title: ["Every lead.", "Every deal.", "Straight to site."],
    copy: "A sales desk for elevator companies, from first lead to signed order to installation.",
    bg: "oklch(0.93 0.02 255)",
    ratio: "16/9",
    video: {
      webm: "/media/work-sline-sales-v3.webm",
      mp4: "/media/work-sline-sales-v3.mp4",
      poster: "/media/work-sline-sales-v3-poster.jpg",
      phone: { webm: "/media/work-sline-sales-v3-m.webm", mp4: "/media/work-sline-sales-v3-m.mp4" },
    },
  },
  arcgrow: {
    key: "arcgrow",
    anchor: "arcgrow",
    name: "ArcGrow",
    sector: "Design studios",
    title: ["Every project.", "Every deadline.", "One studio."],
    copy: "Project management for design studios: every project, team and deadline in one place.",
    bg: "oklch(0.935 0.006 285)",
    ratio: "16/10",
    video: {
      webm: "/media/work-arcgrow-v3.webm",
      mp4: "/media/work-arcgrow-v3.mp4",
      poster: "/media/work-arcgrow-v3-poster.jpg",
      phone: { webm: "/media/work-arcgrow-v3-m.webm", mp4: "/media/work-arcgrow-v3-m.mp4" },
    },
  },
  suryacon: {
    key: "suryacon",
    anchor: "suryacon",
    name: "Suryacon",
    sector: "Construction",
    title: ["Sites. Stock.", "Spend.", "One system."],
    copy: "Tasks tracked on site, requests approved at head office, stock and spend in one view.",
    bg: "oklch(0.935 0.022 195)",
    ratio: "16/9",
    video: {
      webm: "/media/work-suryacon-v3.webm",
      mp4: "/media/work-suryacon-v3.mp4",
      poster: "/media/work-suryacon-v3-poster.jpg",
      phone: { webm: "/media/work-suryacon-v3-m.webm", mp4: "/media/work-suryacon-v3-m.mp4" },
    },
  },
  slineServices: {
    key: "sline-services",
    anchor: "sline-services",
    name: "Sline Services",
    sector: "Elevator service",
    title: ["A lift stops.", "Help is", "on the way."],
    copy: "Breakdowns reported from a phone, the right technician dispatched, every visit on record.",
    bg: "oklch(0.935 0.02 280)",
    ratio: "16/9",
    video: {
      webm: "/media/work-sline-services-v3.webm",
      mp4: "/media/work-sline-services-v3.mp4",
      poster: "/media/work-sline-services-v3-poster.jpg",
      phone: { webm: "/media/work-sline-services-v3-m.webm", mp4: "/media/work-sline-services-v3-m.mp4" },
    },
  },
  fitx: {
    key: "fitx",
    anchor: "fitx",
    name: "FitX",
    sector: "Gym and fitness",
    title: ["Train.", "Track.", "Connect."],
    copy: "One membership for gyms across cities, trainers to book and a feed to train with.",
    bg: "oklch(0.95 0.03 125)",
    ratio: "16/9",
    video: {
      webm: "/media/work-fitx-v2.webm",
      mp4: "/media/work-fitx-v2.mp4",
      poster: "/media/work-fitx-v2-poster.jpg",
      phone: { webm: "/media/work-fitx-v2-m.webm", mp4: "/media/work-fitx-v2-m.mp4" },
    },
  },
  homie: {
    key: "homie",
    anchor: "homie",
    name: "Homie",
    sector: "Housing societies",
    title: ["Everything", "your society needs.", "One app."],
    copy: "Visitors approved from the phone, notices, services and a marketplace of neighbours.",
    bg: "oklch(0.95 0.025 85)",
    ratio: "16/9",
    video: {
      webm: "/media/work-homie-v2.webm",
      mp4: "/media/work-homie-v2.mp4",
      poster: "/media/work-homie-v2-poster.jpg",
      phone: { webm: "/media/work-homie-v2-m.webm", mp4: "/media/work-homie-v2-m.mp4" },
    },
  },
  ceppl: {
    key: "ceppl",
    anchor: "ceppl",
    name: "CEPPL",
    sector: "Automotive manufacturing",
    title: ["Every day.", "Every assembly.", "Every plant."],
    copy: "Daily targets, part shortages and planned against actual output for every assembly.",
    bg: "oklch(0.95 0.025 50)",
    ratio: "16/9",
    video: {
      webm: "/media/work-ceppl-v2.webm",
      mp4: "/media/work-ceppl-v2.mp4",
      poster: "/media/work-ceppl-v2-poster.jpg",
      phone: { webm: "/media/work-ceppl-v2-m.webm", mp4: "/media/work-ceppl-v2-m.mp4" },
    },
  },
} satisfies Record<string, Project>;

/** One project as a work item (its film and case-study link), by key. */
export const projectFor = (r: Routes, key: keyof typeof projects): WorkItem =>
  project(r, projects[key]);

export const work = (r: Routes, keys: (keyof typeof projects)[]): HomeContent["work"] => ({
  ...workIntro,
  items: keys.map((k) => project(r, projects[k])),
  all: { label: "See our work", href: r.work },
});

export const industriesIntro = {
  eyebrow: "Industries",
  title: "Every business has its own moving parts.",
  footer: "Working in another sector? We start by mapping how it runs.",
};

export const trustedIntro = {
  title: "Trusted by 50+ businesses across 20+ industries.",
  // Phones: shorter heading; the industry count moves to the eyebrow.
  titleShort: "Trusted by 50+ businesses.",
  eyebrowShort: "Across 20+ industries",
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
