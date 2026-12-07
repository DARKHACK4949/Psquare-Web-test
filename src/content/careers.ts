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

const pic = (name: string) => `/images/careers/${name}.webp`;

export const careersHero = {
  image: pic("hero"),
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

/**
 * The teams, one scene each (a held screen whose picture changes with the
 * team): what the team does, and the work you would do in it.
 */
export const teams = {
  title: "Find your team",
  writeTo: "Write to the team",
  scenes: [
    {
      name: "Engineering",
      d: "Web and mobile products, and the systems behind them.",
      image: pic("engineering"),
      work: [
        { t: "Web and mobile", d: "Products people use every day, in the office and on site." },
        { t: "Integrations", d: "The systems behind them, joined up and tested." },
        { t: "AI and automation", d: "Practical intelligence, built around real workflows." },
      ],
    },
    {
      name: "Design",
      d: "Product, interface and brand, from the first sketch to the shipped screen.",
      image: pic("design"),
      work: [
        { t: "User journeys", d: "How the work really flows, before a screen is drawn." },
        { t: "UX and UI", d: "Interfaces shaped around the people who use them every day." },
        { t: "System architecture", d: "The structure underneath, designed with the build." },
      ],
    },
    {
      name: "Strategy",
      d: "Mapping how a business really works, before anything is built.",
      image: pic("strategy"),
      work: [
        { t: "Field research", d: "Time on site with the people who do the work." },
        { t: "Process mapping", d: "How a business runs, drawn out plainly." },
        { t: "Requirements", d: "A shared understanding before the build begins." },
      ],
    },
    {
      name: "Growth",
      d: "Telling the story of the work, and finding the next people to do it for.",
      image: pic("growth"),
      work: [
        { t: "The story of the work", d: "Case studies and films from real go-lives." },
        { t: "Brand", d: "How PSQUARE looks, sounds and shows up." },
        { t: "New partners", d: "Finding the next businesses to build for." },
      ],
    },
  ],
};

/** The backdrops of the reasons and the hiring steps. */
export const backdrops = {
  life: pic("perks"),
  hiring: pic("sky"),
};

/** Who hires, in her own words: the Company page's note on culture. */
export const voice = team.culture;

export const openRoles = {
  title: "Open roles",
  all: "All",
  teams: ["Engineering", "Design", "Strategy", "Growth"],
  teamHref: (team: string) => mail(`Introduction — ${team} — Careers at PSQUARE`),
  empty: {
    status: "No open roles right now",
    title: "We’re not hiring for a specific role, but we’re always glad to meet good people.",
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

export const careersFaq = {
  title: "Questions, answered.",
  items: [
    {
      q: "Where can I apply?",
      a: `Open roles are listed on this page. If none fits, write to ${CONTACT_EMAIL} with your CV or portfolio and a line about what you’d like to work on.`,
    },
    {
      q: "What if there’s no role for me right now?",
      a: "Introduce yourself anyway. We keep every introduction on file and reach out first when a role opens.",
    },
    {
      q: "How long does hiring take?",
      a: "Four steps, usually within two weeks: apply, an intro call, a craft round and meeting the team. You’ll hear back at every stage.",
    },
    {
      q: "What will I work on?",
      a: "Real products people use every day, alongside the people who use them, from your first week.",
    },
    {
      q: "Where is the team?",
      a: "Our studio is in Mohali, India. Each role says how it works when it opens.",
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
