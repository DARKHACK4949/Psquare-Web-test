import rolesJson from "./careers-roles.json";
import { CONTACT_EMAIL } from "@/lib/site";
import { team } from "./about";

export type Role = { t: string; team: string; type: string; href?: string; posted?: string };

/** Open roles are edited in careers-roles.json, no code changes needed. */
export const roles: Role[] = rolesJson.roles as Role[];

const mail = (subject: string) => `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}`;
export const roleHref = (r: Role) => r.href || mail(`Application: ${r.t}`);

export const careersMeta = {
  path: "/careers",
  title: "Careers — PSQUARE COMPANY",
  description:
    "Join the designers, engineers and strategists building software for real-world businesses.",
};

export const careersHero = {
  eyebrow: "Careers",
  title: ["Make complex things simple,", "with us."],
  lead: "Designers, engineers and strategists building software for businesses that run on real-world work. Hired for skill, kept for character.",
  linkRoles: "See open roles",
  linkIntro: "Introduce yourself",
};

/** The badge in the hero: an ID card on a lanyard, waiting for a name. */
export const badge = {
  teamsLabel: "Pick the team you’d join",
  hint: "Grab the card. Swing it, throw it, it always comes back.",
  nameLine: ["Your name", "here"],
  place: "Mohali, India",
  cta: "Write to us",
};

/** Held mid-screen after the hero, resolving word by word as the page scrolls. */
export const careersStatement =
  "We hire for craft and keep for character: small teams, real products, and the people who use them close enough to visit.";

export const life = {
  title: ["Real ownership,", "from your first week"],
  lead: "You’ll work on products people use every day, alongside the people who use them.",
  link: "Inside PSQUARE",
  videoLabel: "The PSQUARE team at work",
  why: [
    {
      t: "Flexible hours",
      d: "Do your best work when you do it best. We care about outcomes.",
      image: {
        src: "/images/about/day-1.webp",
        alt: "The team at work in the studio",
        w: 1288,
        h: 946,
      },
    },
    {
      t: "Honest feedback",
      d: "Clear, kind and frequent, in both directions.",
      image: {
        src: "/images/about/habits-1.webp",
        alt: "A Monday Motivation session",
        w: 1080,
        h: 794,
      },
    },
    {
      t: "Work you can see",
      d: "Ship to real users and visit the people who rely on it.",
      image: {
        src: "/images/about/golive-smile.webp",
        alt: "The team at the Tathasthu go-live",
        w: 1620,
        h: 1191,
      },
    },
    {
      t: "Grow across disciplines",
      d: "Engineers in workshops, designers on site, everyone learning.",
      image: {
        src: "/images/about/habits-2.webp",
        alt: "A team learning session",
        w: 1080,
        h: 522,
      },
    },
  ],
};

/** Who hires, in her own words: the Company page's note on culture. */
export const voice = team.culture;

export const openRoles = {
  title: "Open roles",
  all: "All",
  teams: ["Engineering", "Design", "Strategy", "Growth"],
  /** The teams as an index under the empty state: what each does, and a line to it. */
  teamIndex: [
    { name: "Engineering", d: "Web and mobile products, and the systems behind them." },
    {
      name: "Design",
      d: "Product, interface and brand, from the first sketch to the shipped screen.",
    },
    { name: "Strategy", d: "Mapping how a business really works, before anything is built." },
    {
      name: "Growth",
      d: "Telling the story of the work, and finding the next people to do it for.",
    },
  ],
  writeTo: "Write to us",
  teamHref: (team: string) => mail(`Introduction — ${team} — Careers at PSQUARE`),
  empty: {
    status: "No open roles right now",
    title: "We’re not hiring for a specific role, but we’re always glad to meet good people.",
    teamsLabel: "Teams we hire for",
    lead: "Send your CV and a line about what you’d like to work on. We keep every introduction on file and reach out first when a role opens.",
    cta: "Introduce yourself",
    href: mail("Introduction — Careers at PSQUARE"),
  },
};

export const hiring = {
  title: ["How we", "hire"],
  lead: "Four steps, usually within two weeks. You’ll hear back at every stage.",
  steps: [
    { t: "Apply", when: "Day 1", d: "Send your CV or portfolio. We reply within a few days." },
    {
      t: "Intro call",
      when: "Within days",
      d: "A short conversation about you, the role and the team.",
    },
    { t: "Craft round", when: "Week 1", d: "A practical task or review, close to the real work." },
    {
      t: "Meet the team",
      when: "Week 2",
      d: "Time with the people you’ll work with, then an offer.",
    },
  ],
};

export const careersEnd = {
  title: ["Don’t see your role?", "Write to us anyway."],
  lead: "Send your CV and a line about what you’d like to work on. We read every one.",
  cta: "Send your CV",
  href: mail("Careers at PSQUARE"),
};

/** The close while no roles are open (careersEnd takes over when there are). */
export const careersClose = {
  title: ["Tell us what you’d", "like to build."],
  lead: "Send your CV and a line about what you’d like to work on. We read every one.",
  cta: "Send your CV",
  href: mail("Careers at PSQUARE"),
};
