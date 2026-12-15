import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { IndustriesHero } from "@/components/sections/industries/IndustriesHero";
import { IndustryChapters } from "@/components/sections/industries/IndustryChapters";
import { CareersClose } from "@/components/sections/company/CareersClose";
import { industriesContent, industriesMeta } from "@/content/industries";
import type { Region } from "@/lib/region";
import { regions } from "@/lib/region";
import { alternates } from "@/lib/seo";
import type { Metadata } from "next";

const PATH = "/industries";

export function industriesMetadata(region: Region): Metadata {
  const title = industriesMeta.title.replace(
    "PSQUARE COMPANY",
    `PSQUARE COMPANY${regions[region].titleSuffix}`,
  );
  const description = industriesMeta.description[region];
  const alt = alternates(region, PATH);
  return {
    title: { absolute: title },
    description,
    alternates: alt,
    openGraph: { title, description, url: alt.canonical },
    twitter: { title, description },
  };
}

/**
 * The Industries page (/industries and /na/industries), in the dark design:
 * a hero with the index of industries, one held chapter per industry (its
 * film, its problem, and the workflow filling in as the page scrolls), and
 * the invitation for every other sector over the brand gradient.
 */
export function IndustriesPage({ region }: { region: Region }) {
  const c = industriesContent(region);
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="ind" startDark />
      <main id="main" tabIndex={-1}>
        <IndustriesHero
          title={c.hero.title.join(" ")}
          lead={c.hero.lead}
          cta={c.hero.cta}
          chapters={c.chapters}
        />
        <IndustryChapters
          chapters={c.chapters}
          projectLink={c.projectLink}
          projectLabel={c.projectLabel}
        />
        <CareersClose href={c.close.href} content={c.close} label="Industries close" />
      </main>
      <SiteFooter region={region} tone="night" closing={false} />
      <PageReveal />
    </div>
  );
}
