import { caseStudies } from "@/content/case-studies";
import { homeContent } from "@/content/home";
import type { Region } from "@/lib/region";

/** Projects that have a case study in this region, in the order of the work index.
 * Plain data only, so the proxy can use it too. */
export function caseSlugs(region: Region) {
  return homeContent(region)
    .allWork.map((w) => w.key)
    .filter((k) => k in caseStudies);
}
