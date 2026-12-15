import type { MetadataRoute } from "next";
import { REGIONS, regionPath, regions } from "@/lib/region";
import { SITE_URL } from "@/lib/site";
import { caseSlugs } from "@/components/pages/CaseStudyPage";

const abs = (p: string) => `${SITE_URL}${p === "/" ? "" : p}`;

/** Pages that exist once; their North America copies point canonical at these. */
const globalOnly = [
  { path: "/careers", priority: 0.6 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
  { path: "/sitemap", priority: 0.2 },
];

/** Every page in both editions, each listing its regional twins as hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1 },
    { path: "/work", priority: 0.9 },
    { path: "/capabilities", priority: 0.8 },
    { path: "/start-a-project", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/industries", priority: 0.7 },
  ];
  const single: MetadataRoute.Sitemap = globalOnly.map((p) => ({
    url: abs(p.path),
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: p.priority,
  }));
  const both: MetadataRoute.Sitemap = pages.flatMap((p) => {
    const languages = Object.fromEntries([
      ...REGIONS.map((r) => [regions[r].lang, abs(regionPath(r, p.path))]),
      ["x-default", abs(p.path)],
    ]);
    return REGIONS.map((r) => ({
      url: abs(regionPath(r, p.path)),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: r === "global" ? p.priority : p.priority * 0.9,
      alternates: { languages },
    }));
  });
  // Each project in the editions that carry it, linked to its twin where there is one.
  const slugs = [...new Set(REGIONS.flatMap((r) => caseSlugs(r)))];
  const cases: MetadataRoute.Sitemap = slugs.flatMap((slug) => {
    const path = `/work/${slug}`;
    const editions = REGIONS.filter((r) => caseSlugs(r).includes(slug));
    const languages = Object.fromEntries([
      ...editions.map((r) => [regions[r].lang, abs(regionPath(r, path))]),
      ["x-default", abs(path)],
    ]);
    return editions.map((r) => ({
      url: abs(regionPath(r, path)),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: r === "global" ? 0.7 : 0.6,
      alternates: { languages },
    }));
  });
  return [...both, ...cases, ...single];
}
