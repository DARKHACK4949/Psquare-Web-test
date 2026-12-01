/**
 * Copy and themes for the dark homepage.
 */
import { wall } from "./shared";
import type { HomeContent, WallTile } from "./types";

export const previewHero = {
  lead: "We turn complex business processes into clear, useful digital products and systems.",
  /** The hero's background: the aura film, made interactive (see HeroFilm). */
  look: "film" as const,
  film: {
    webm: "/media/home/hero-aura-4.webm",
    mp4: "/media/home/hero-aura-4.mp4",
    poster: "/media/home/hero-aura-4-poster.jpg",
    phone: { webm: "/media/home/hero-aura-4-m.webm", mp4: "/media/home/hero-aura-4-m.mp4" },
  },
};

/** The showreel after the hero: a card that rises and grows into its own fold. */
export const showreel = {
  /** Names the section for screen readers. */
  eyebrow: "Showreel",
  play: "Play with sound",
  /** Accessible name of the silent, looping reel. */
  label: "PSQUARE COMPANY showreel, playing silently",
  /** Silent loop for the page; phones get a lighter cut. */
  video: {
    webm: "/media/home/showreel-3.webm",
    mp4: "/media/home/showreel-3.mp4",
    poster: "/media/home/showreel-3-poster.jpg",
    phone: { webm: "/media/home/showreel-3-m.webm", mp4: "/media/home/showreel-3-m.mp4" },
  },
  /** The cut with music, sound design and voice-over, opened in the player. */
  sound: "/media/home/showreel-sound-2.mp4",
};

export const workIntro = "Built for real work.";

/** Each project's background while it fills the screen (tokens in theme.css). */
export const workThemes: Record<string, string> = {
  tathasthu: "var(--work-tathasthu)",
  sline: "var(--work-sline)",
  arcgrow: "var(--work-arcgrow)",
  suryacon: "var(--work-suryacon)",
  "sline-services": "var(--work-sline-services)",
};

export const whatWeDo = {
  statement: "From problem to production.",
  /** Before the product name in each scene's credit line. */
  onScreen: "On screen",
  /**
   * Three disciplines, each shown through a product of ours where that
   * discipline mattered most, on a device in the brand light.
   */
  capabilities: [
    {
      name: "Strategy & Consulting",
      items: [
        {
          t: "Process mapping",
          d: "We sit with your team and map how work actually moves today, before anything is built.",
        },
        {
          t: "ERP and IT consultancy",
          d: "Which systems fit, what to replace, what to keep, and in what order.",
        },
        {
          t: "Product strategy",
          d: "What to build first, for whom, and how you will know it is working.",
        },
        {
          t: "AI strategy",
          d: "Where AI saves real hours in your operations, and where it does not.",
        },
      ],
      shot: {
        src: "/media/capabilities/strategy.webp",
        small: "/media/capabilities/strategy-sm.webp",
        alt: "Two hands holding a tablet showing the Suryacon construction dashboard",
      },
      product: { name: "Suryacon", line: "Construction operations", anchor: "suryacon" },
    },
    {
      name: "Design",
      items: [
        {
          t: "Experience design",
          d: "Flows shaped around the people who use them every day, on site and in the office.",
        },
        {
          t: "Design systems",
          d: "One set of components and rules, so every screen feels part of the same product.",
        },
        {
          t: "Interface and interaction",
          d: "Clear screens and small, honest details that make daily work faster.",
        },
        {
          t: "Prototyping",
          d: "Clickable versions your team can try before a line of production code.",
        },
      ],
      shot: {
        src: "/media/capabilities/design.webp",
        small: "/media/capabilities/design-sm.webp",
        alt: "A laptop showing ArcGrow's project gallery for an architecture studio",
      },
      product: { name: "ArcGrow", line: "Architecture studio platform", anchor: "arcgrow" },
    },
    {
      name: "Engineering",
      items: [
        {
          t: "Web and mobile apps",
          d: "Fast, dependable apps for the office, the field and your customers.",
        },
        {
          t: "ERP and custom platforms",
          d: "Systems built around your processes, not the other way round.",
        },
        {
          t: "AI and LLM integration",
          d: "Assistants and automation wired into the tools your team already uses.",
        },
        {
          t: "Integrations and data",
          d: "Your systems talking to each other, with data you can trust.",
        },
      ],
      shot: {
        src: "/media/capabilities/engineering.webp",
        small: "/media/capabilities/engineering-sm.webp",
        alt: "A hand holding a phone with the Sline Services app, an SOS service call in progress",
      },
      product: { name: "Sline Services", line: "Elevator field service", anchor: "sline-services" },
    },
  ],
  industries: {
    statement: ["Built around how each industry", "actually runs."],
    /** `plate` is a theme token; `image` takes an object render when one is ready. */
    items: [
      {
        name: "Elevator services",
        line: "From the breakdown call to the signed service report.",
        plate: "var(--work-sline-services)",
      },
      {
        name: "Construction",
        line: "Sites, stock and spend in one picture.",
        plate: "var(--work-suryacon)",
      },
      {
        name: "Architecture",
        line: "Many drawings, one version of the truth.",
        plate: "var(--work-arcgrow)",
      },
      {
        name: "Interior design",
        line: "Describe a room and see it designed.",
        plate: "var(--work-tathasthu)",
      },
      {
        name: "Sales teams",
        line: "Every lead and every deal, straight to site.",
        plate: "var(--work-sline)",
      },
      {
        name: "Automobile service",
        line: "Car in the bay, status where everyone can see it.",
        plate: "var(--night-surface)",
      },
      {
        name: "Gym & lifestyle",
        line: "Members who join, and stay.",
        plate: "var(--night-surface)",
      },
    ] as { name: string; line: string; plate: string; image?: string }[],
  },
};

/**
 * A studio-wall film: full cut, lighter phone cut and poster. /media is cached
 * as immutable, so a re-rendered film always ships under a new file name.
 */
const tile = (name: string, ratio: WallTile["ratio"], hero = false): WallTile => ({
  src: {
    webm: `/media/home/wall/studio-${name}.webm`,
    mp4: `/media/home/wall/studio-${name}.mp4`,
    poster: `/media/home/wall/studio-${name}-poster.jpg`,
    phone: {
      webm: `/media/home/wall/studio-${name}-m.webm`,
      mp4: `/media/home/wall/studio-${name}-m.mp4`,
    },
  },
  ratio,
  cover: true,
  hero,
});

/**
 * The studio device wall: real products in real device mockups on one grey
 * card, the breathing navigation phone as the hero. Angled devices face the
 * centre: the left column turns right, the right column (the mirrored "-l"
 * cuts) turns left. The phones turn slowly in place; laptops hold still while
 * their screens play.
 */
export const studioWall: HomeContent["wall"] = {
  title: wall.title,
  accent: wall.accent,
  // The first row is the entry point, so it carries the most vivid tiles, all
  // moving: the SOS press, Tathasthu's design renders and the turning ArcGrow
  // phone. The 3/4 laptops flank the hero phone as a mirrored pair.
  tiles: [
    [
      tile("sos", "45"),
      tile("arcgrow-dash", "45"),
      tile("pipeline-r", "45"),
      tile("tathasthu", "45"),
      tile("board", "45"),
      tile("livemap", "45"),
      tile("sales-home", "45"),
    ],
    [
      tile("tathasthu", "45"),
      tile("nav", "916", true),
      tile("suryacon", "45"),
      tile("sales-home", "45"),
      tile("pipeline", "45"),
      tile("tathasthu", "45"),
      tile("board", "45"),
    ],
    [
      tile("board", "45"),
      tile("livemap-l", "45"),
      tile("sales-home", "45"),
      tile("arcgrow-dash-l", "45"),
      tile("sos-l", "45"),
      tile("pipeline", "45"),
      tile("suryacon", "45"),
    ],
  ],
};
