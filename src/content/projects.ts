import type { CaseImage, CaseStudy } from "./case-studies";
import type { WorkItem } from "./home/types";
import { palettes, type PaletteId } from "./cms/palettes";
import { imageSizes, projectFiles } from "./projects.generated";
import order from "./work-order.json";

/**
 * The projects, as the CMS keeps them (src/content/projects/<slug>.json, see
 * src/content/cms/projects.ts), turned into what the pages read: a work item
 * for Work and the homepage, and a case study. Empty optional fields drop out.
 */

type Shot = { src: string; alt: string; kind: CaseImage["kind"] };
type ProjectFile = {
  name: string;
  sector: string;
  title: string[];
  copy: string;
  palette: PaletteId;
  ratio: string;
  film: { webm: string; mp4: string; poster: string; phoneWebm?: string; phoneMp4?: string };
  statement: string;
  platforms: string;
  services: string;
  overview: { heading: string; body: string[] };
  story: { client?: string; challenge?: string; built?: string };
  hardParts: string[];
  wide: Shot;
  pair: Shot[];
  objectives: string[];
  features: {
    title: string;
    body: string;
    img: Shot;
    notes: { text: string; x: number | null; y: number | null }[];
  }[];
  scenes: {
    src: string;
    alt: string;
    place: string;
    line: string;
    focusFrom?: number | null;
    focusTo?: number | null;
  }[];
  filmHeading?: string;
  films: { label: string; youtube?: string; file?: string | null; poster: string }[];
  quote: { text?: string; name?: string; role?: string };
  results: { value: string; label: string; body: string }[];
};

const files = projectFiles as unknown as Record<string, ProjectFile>;

const image = ({ src, alt, kind }: Shot): CaseImage => {
  const [w, h] = imageSizes[src] ?? [1600, 1000];
  return { src, w, h, alt, kind };
};

/** A project's chapter on Work and the homepage, before its link is added. */
export type ProjectItem = Omit<WorkItem, "href">;

const toItem = (slug: string, p: ProjectFile): ProjectItem => {
  const { webm, mp4, poster, phoneWebm, phoneMp4 } = p.film;
  return {
    key: slug,
    name: p.name,
    sector: p.sector,
    title: [p.title[0] ?? "", p.title[1] ?? "", p.title[2] ?? ""],
    copy: p.copy,
    bg: (palettes[p.palette] ?? palettes.sline).bg,
    ratio: p.ratio,
    video: {
      webm,
      mp4,
      poster,
      ...(phoneWebm && phoneMp4 && { phone: { webm: phoneWebm, mp4: phoneMp4 } }),
    },
  };
};

const toCase = (p: ProjectFile): CaseStudy => {
  const story = p.story;
  const films = p.films
    .filter((f) => f.youtube || f.file)
    .map((f) => ({
      label: f.label,
      ...(f.youtube ? { youtube: f.youtube } : { src: f.file! }),
      poster: f.poster,
    }));
  return {
    platforms: p.platforms,
    statement: p.statement,
    overview: { heading: p.overview.heading, body: p.overview.body },
    wide: image(p.wide),
    pair: [image(p.pair[0]), image(p.pair[1] ?? p.pair[0])],
    features: p.features.map((f) => {
      const notes = f.notes
        .filter((n) => n.text && n.x != null && n.y != null)
        .map((n) => ({ x: n.x!, y: n.y!, text: n.text }));
      return { title: f.title, body: f.body, img: image(f.img), ...(notes.length && { notes }) };
    }),
    services: p.services,
    ...(story.client &&
      story.challenge &&
      story.built && {
        story: { client: story.client, challenge: story.challenge, built: story.built },
      }),
    ...(p.hardParts.length === 3 && {
      hardParts: [p.hardParts[0], p.hardParts[1], p.hardParts[2]] as [string, string, string],
    }),
    ...(p.scenes.length && {
      scenes: p.scenes.map(({ src, alt, place, line, focusFrom, focusTo }) => ({
        src,
        ...(focusFrom != null &&
          focusTo != null && { focus: [focusFrom, focusTo] as [number, number] }),
        alt,
        place,
        line,
      })),
    }),
    ...(p.filmHeading && { filmHeading: p.filmHeading }),
    ...(films.length && { films }),
    objectives: p.objectives,
    quote: { text: p.quote.text ?? "", name: p.quote.name ?? "", role: p.quote.role ?? "" },
    results: p.results,
  };
};

export const projectItems: Record<string, ProjectItem> = Object.fromEntries(
  Object.entries(files).map(([slug, p]) => [slug, toItem(slug, p)]),
);

export const caseStudies: Record<string, CaseStudy> = Object.fromEntries(
  Object.entries(files).map(([slug, p]) => [slug, toCase(p)]),
);

/** Each project's chapter colour (a theme token, light and dark). */
export const workThemes: Record<string, string> = Object.fromEntries(
  Object.entries(files).map(([slug, p]) => [
    slug,
    `var(--work-${p.palette in palettes ? p.palette : "sline"})`,
  ]),
);

/**
 * Which projects each edition shows, in order; a deleted project drops out.
 * A project added in the CMS but missing from the global list joins its end,
 * so a new project always has a page; the other lists are chosen by hand.
 */
const known = (slugs: string[]) => slugs.filter((s) => s in files);
const globalAll = known(order.globalAll);
export const workOrder = {
  globalHome: known(order.globalHome),
  globalAll: [...globalAll, ...Object.keys(files).filter((s) => !globalAll.includes(s))],
  naHome: known(order.naHome),
  naAll: known(order.naAll),
};
