/**
 * Copy and themes for the dark homepage.
 */
import type { WallContent, WallTile } from "./types";

export const previewHero = {
  lead: "We turn complex business processes into clear, useful digital products and systems.",
  /** The hero's background: the Interstella shader gradient (see HeroShader); the film stays for other looks. */
  look: "interstella" as const,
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
  /** Theme preview, light: the same reel made in daylight colours. */
  light: {
    video: {
      webm: "/media/home/showreel-light.webm",
      mp4: "/media/home/showreel-light.mp4",
      poster: "/media/home/showreel-light-poster.jpg",
      phone: {
        webm: "/media/home/showreel-light-m.webm",
        mp4: "/media/home/showreel-light-m.mp4",
      },
    },
    sound: "/media/home/showreel-light-sound.mp4",
  },
};

export const workIntro = "Built for real work.";

/** In-section navigation (theme preview): the accessible names of its bars. */
export const sectionIndex = {
  work: "Selected work",
  allWork: "Projects",
  capabilities: "What we do",
};

/** Each project's background while it fills the screen (tokens in theme.css). */
export const workThemes: Record<string, string> = {
  tathasthu: "var(--work-tathasthu)",
  sline: "var(--work-sline)",
  arcgrow: "var(--work-arcgrow)",
  suryacon: "var(--work-suryacon)",
  "sline-services": "var(--work-sline-services)",
  fitx: "var(--work-fitx)",
  homie: "var(--work-homie)",
  ceppl: "var(--work-ceppl)",
};

export const whatWeDo = {
  statement: "From problem to production.",
  /** Before the product name on a card's evidence image. */
  onScreen: "On screen",
  /**
   * The five capabilities, named as in the Capabilities menu, as stacked
   * cards. Each card's evidence is real work of ours for that discipline;
   * `media` is left out until the material is ready.
   */
  capabilities: [
    {
      id: "strategy",
      name: ["Strategy &", "consulting"],
      line: "Field research, process and transformation",
      chips: ["Process mapping", "ERP and IT consultancy", "Product strategy", "AI strategy"],
      text: "We sit with your team and map how work actually moves today, before anything is built. Then we decide what to build first, what to keep, and how you will know it is working.",
      media: {
        src: "/media/capabilities/strategy-v2.webp",
        alt: "An iPad on a stand showing the Suryacon construction dashboard: sites on a map, inventory, approvals and orders",
        product: "Suryacon",
        anchor: "suryacon",
      },
    },
    {
      id: "design",
      name: ["Product", "design"],
      line: "UX, UI and system architecture",
      chips: ["Experience design", "Design systems", "Interface and interaction", "Prototyping"],
      text: "Flows shaped around the people who use them every day, on site and in the office, built on one set of components so every screen feels part of the same product.",
      media: {
        src: "/media/capabilities/design-v2.webp",
        alt: "A studio display showing ArcGrow's project gallery for an architecture studio",
        product: "ArcGrow",
        anchor: "arcgrow",
      },
    },
    {
      id: "engineering",
      name: ["Engineering", ""],
      line: "Web platforms, mobile apps and testing",
      chips: [
        "Web and mobile apps",
        "ERP and custom platforms",
        "Integrations and data",
        "Testing",
      ],
      text: "Fast, dependable software for the office, the field and your customers, with your systems talking to each other and data you can trust.",
      media: {
        src: "/media/capabilities/engineering-v2.webp",
        alt: "An iPhone showing the Sline Services app with an SOS service call in progress",
        product: "Sline Services",
        anchor: "sline-services",
      },
    },
    {
      id: "ai",
      name: ["AI &", "automation"],
      line: "AI, IoT and predictive systems",
      chips: [
        "AI and LLM integration",
        "Workflow automation",
        "IoT and connected devices",
        "Predictive systems",
      ],
      // Draft copy: to confirm.
      text: "Assistants and automation wired into the tools your team already uses, used where they save real hours. In Tathasthu, a room described in plain words comes back as three designs.",
      media: {
        src: "/media/capabilities/ai-v2.webp",
        alt: 'A MacBook showing Tathasthu: the prompt "A calm bedroom, beige and white, warm lights" and three bedrooms designed by AI',
        product: "Tathasthu",
        anchor: "tathasthu",
      },
    },
    {
      id: "brand",
      name: ["Brand &", "growth"],
      line: "Brand strategy, design and marketing",
      chips: ["Brand strategy", "Identity design", "Websites", "Launch and marketing"],
      // Draft copy: to confirm.
      text: "A clear position, an identity people remember, and the site and launch that put the product in front of the right people.",
      media: {
        src: "/media/capabilities/brand-v2.webp",
        alt: "The Sline Technologies website on a studio display, with its mobile version on an iPhone",
        product: "Sline",
        anchor: "sline",
      },
    },
  ],
  industries: {
    statement: ["Built around how each industry", "actually runs."],
    /**
     * The industries of the Industries page, each with its photograph and the
     * anchor of its chapter there; each edition shows the ones its page has. `plate` shows while the photo loads.
     */
    items: [
      {
        name: "Elevator services",
        line: "From the breakdown call to the signed service report.",
        plate: "var(--work-sline-services)",
        image: "/media/industries/scene-elevator.webp",
        anchor: "elevator",
      },
      {
        name: "Construction",
        line: "Sites, stock and spend in one picture.",
        plate: "var(--work-suryacon)",
        image: "/media/industries/scene-construction.webp",
        anchor: "construction",
      },
      {
        name: "Architecture",
        line: "Many drawings, one version of the truth.",
        plate: "var(--work-arcgrow)",
        image: "/media/industries/scene-architecture.webp",
        anchor: "architecture",
      },
      {
        name: "Interior design",
        line: "Describe a room and see it designed.",
        plate: "var(--work-tathasthu)",
        image: "/media/industries/scene-interior.webp",
        anchor: "interior-design",
      },
      {
        name: "Automobile",
        line: "From the assembly line to the service bay.",
        plate: "var(--night-surface)",
        image: "/media/industries/scene-automobile.webp",
        anchor: "automobile",
      },
      {
        name: "Housing & real estate",
        line: "Residents, visitors and services in one app.",
        plate: "var(--night-surface)",
        image: "/media/industries/scene-real-estate.webp",
        anchor: "real-estate",
      },
      {
        name: "Gym & lifestyle",
        line: "Members who join, and stay.",
        plate: "var(--night-surface)",
        image: "/media/industries/scene-gym.webp",
        anchor: "gym",
      },
      {
        name: "Custom software",
        line: "Built around how your business runs.",
        plate: "var(--night-surface)",
        image: "/media/industries/scene-custom-software.webp",
        anchor: "custom-software",
      },
    ] as { name: string; line: string; plate: string; image?: string; anchor: string }[],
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
  light: {
    webm: `/media/home/wall/studio-${name}-light.webm`,
    mp4: `/media/home/wall/studio-${name}-light.mp4`,
    poster: `/media/home/wall/studio-${name}-light-poster.jpg`,
    phone: {
      webm: `/media/home/wall/studio-${name}-light-m.webm`,
      mp4: `/media/home/wall/studio-${name}-light-m.mp4`,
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
export const studioWall: WallContent = {
  title: "We design the products behind ambitious businesses.",
  accent: 2,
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
