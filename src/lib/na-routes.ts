import { caseSlugs } from "@/lib/case-slugs";

/** Where src/proxy.ts sends a /na address that has no page. */
export const NA_NOT_FOUND = "/na/page-not-found";

/** The North America edition's pages: one entry per folder under
 * src/app/(north-america)/na (tests/na-routes.spec.ts keeps the two in step). */
export const NA_SECTIONS = [
  "about",
  "capabilities",
  "careers",
  "industries",
  "privacy",
  "sitemap",
  "start-a-project",
  "terms",
  "work",
] as const;

/** Files Next serves from the /na folder (the share images). */
const NA_FILES = ["opengraph-image", "twitter-image"];

/** Whether /na/... is a real page (or file) of the North America edition. */
export function naPathExists(pathname: string) {
  const parts = pathname.replace(/\/+$/, "").split("/").slice(2); // drop "" and "na"
  if (parts.length === 0) return true;
  const [first, second, ...rest] = parts;
  if (NA_FILES.some((f) => first.startsWith(f))) return parts.length === 1;
  if (!(NA_SECTIONS as readonly string[]).includes(first)) return false;
  if (second === undefined) return true;
  return first === "work" && rest.length === 0 && caseSlugs("na").includes(second);
}
