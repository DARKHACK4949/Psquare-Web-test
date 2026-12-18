/**
 * Case studies: one page per project, all built from the same template.
 * The content lives in the CMS (src/content/projects/<slug>.json); this file
 * holds its shape and the page's own labels. Images are real product screens. Strings starting "Placeholder:" and the
 * quote, objectives and results are held places: replace them with the
 * project's real story, client quote and measured results before launch.
 */
export type CaseImage = {
  src: string;
  w: number;
  h: number;
  alt: string;
  /** device: the screen already sits in a real phone, so it gets no plate. */
  kind: "screen" | "phone" | "device";
};

export type CaseStudy = {
  platforms: string;
  services: string;
  statement: string;
  overview: { heading: string; body: string[] };
  wide: CaseImage;
  pair: [CaseImage, CaseImage];
  /**
   * Notes pin the parts of the screen a feature is about: x and y are where on
   * the image (0 to 1 across and down), text is what that part does.
   */
  features: {
    title: string;
    body: string;
    img: CaseImage;
    notes?: { x: number; y: number; text: string }[];
  }[];
  objectives: string[];
  quote: { text: string; name: string; role: string };
  results: { value: string; label: string; body: string }[];
  /** The story in three parts: who the client is, what was hard, what we built. */
  story?: { client: string; challenge: string; built: string };
  /** What made the work hard, as three short statements. */
  hardParts?: [string, string, string];
  /**
   * The product where it is used: photographs of the places it works, each
   * with the real screen on its device, held full screen in turn.
   */
  scenes?: {
    src: string;
    alt: string;
    place: string;
    line: string;
    /** Where the device sits across the photograph (0 to 1, left and right
     * edges). A phone held upright sees only a slice of the photograph, so
     * its camera pans across this span. */
    focus?: [number, number];
  }[];
  /**
   * The product's films, one for each app, played only when the visitor asks:
   * until then the page shows a frame of each and loads none of them. A film
   * lives on YouTube (youtube: its id) or in /media (src: the file).
   */
  films?: { label: string; youtube?: string; src?: string; poster: string }[];
  /** The line over the films. */
  filmHeading?: string;
};

/** Each project's case study, from its CMS file (see src/content/projects.ts). */
export { caseStudies } from "./projects";

export const caseLabels = {
  overview: "Overview",
  client: "The client",
  challenge: "The challenge",
  built: "What we built",
  hard: "What made it hard",
  hardHeading: "The work before the work",
  objectives: "Objectives",
  objectivesHeading: "What it had to do",
  product: "The product",
  quote: "In their words",
  film: "The film",
  films: "The films",
  play: "Play the film",
  results: "Results",
  more: "More work",
  /** The in-page navigation's heading and the names of its stops. */
  index: "On this page",
  features: "Features",
  moreHeading: "Other products we designed and built",
  morePrev: "Previous projects",
  moreNext: "Next projects",
};
