export type WorkItem = {
  key: string;
  name: string;
  sector: string;
  title: [string, string, string];
  copy: string;
  href: string;
  bg: string;
  ratio: string;
  /**
   * The product film. `phone` is an upright 720x1080 cut of the same film,
   * cropped where phones already frame it, so a phone never downloads the
   * full 1080p landscape film to show a slice of it.
   */
  video: { webm: string; mp4: string; poster: string; phone?: { webm: string; mp4: string } };
};

export type Link = { label: string; href: string };

export type Logo = {
  src: string;
  alt: string;
  w: number;
  h: number;
  size: string;
  /** The client's own full-colour mark (same size and framing as src), shown on hover. */
  color?: string;
};

export type IndustryTab = {
  label: string;
  title: [string, string];
  steps: [string, string][];
};

export type HomeContent = {
  meta: { title: string; description: string };
  hero: {
    lines: string[];
    lead: string;
    primary: Link;
    secondary: Link;
    reel: {
      webm: string;
      mp4: string;
      poster: string;
      /** 4:3 cut for phones (below 640px); tablets and desktop use the 16:9 reel. */
      phone: { webm: string; mp4: string; poster: string };
    };
  };
  work: { title: string; lead: string; items: WorkItem[]; all: Link };
  /** Every project, for the Work page (the landing shows a selection). */
  allWork: WorkItem[];
  trusted: {
    title: string;
    titleShort: string;
    eyebrowShort: string;
    link: Link;
    logos: Logo[];
  };
  faq: { title: string; items: { q: string; a: string }[] };
  nextStep: {
    eyebrow: string;
    title: [string, string];
    lead: string;
    leadShort: string;
    cta: Link;
  };
};

/** A device wall: pinned tiles of product clips. */
export type WallContent = {
  /** Headline words; the last `accent` words render in the accent colour. */
  title: string;
  accent: number;
  tiles: WallTile[][];
};

export type WallTile = {
  src: {
    webm: string;
    mp4: string;
    poster: string;
    /** Lighter cut for phones. */
    phone: { webm: string; mp4: string };
  };
  /** The same film rendered on the light card, used in the light theme. */
  light?: {
    webm: string;
    mp4: string;
    poster: string;
    phone: { webm: string; mp4: string };
  };
  /** Tile shape: the portrait phone clip, 4:3, 4:5 or 9:16. */
  ratio: "portrait" | "43" | "45" | "916";
  /** Fill the tile (abstract or exact-ratio clips); devices are never cropped otherwise. */
  cover?: boolean;
  /** The tile the scroll centres while the headline shows. */
  hero?: boolean;
};
