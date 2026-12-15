import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { WorkHero } from "@/components/sections/work/WorkHero";
import { WorkShelf } from "@/components/sections/work/HeroBackdrops";
import { CareersClose } from "@/components/sections/company/CareersClose";
import { WorkFolds } from "@/components/sections/home/WorkFolds";
import { homeContent } from "@/content/home";
import { projectIndustries } from "@/content/industries";
import { sectionIndex, workThemes } from "@/content/home/preview";
import { workClose, workHero, workIntroLine, workMeta } from "@/content/work";
import { regions, type Region } from "@/lib/region";
import { alternates } from "@/lib/seo";

export function workMetadata(region: Region): Metadata {
  const title = workMeta.title.replace(
    "PSQUARE COMPANY",
    `PSQUARE COMPANY${regions[region].titleSuffix}`,
  );
  const { description } = workMeta;
  const alt = alternates(region, "/work");
  return {
    title: { absolute: title },
    description,
    alternates: alt,
    openGraph: { title, description, url: alt.canonical },
    twitter: { title, description },
  };
}

/**
 * Work, in the same night chapter as the landing preview: the showreel under a
 * very large title, then every project as its own full-screen chapter in its
 * colour (held places for case studies still in production), then the close.
 */
export function WorkPage({ region }: { region: Region }) {
  const c = homeContent(region);
  const work = { ...c.work, items: c.allWork };
  const close = workClose(region);
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="work" startDark />
      <main id="main" tabIndex={-1}>
        <WorkHero hero={workHero} photo backdrop={<WorkShelf {...workHero.shelf} />} />
        <WorkFolds
          work={work}
          intro={workIntroLine}
          themes={workThemes}
          industries={projectIndustries(region, work.items)}
          exit="dark"
          index={sectionIndex.allWork}
        />
        <CareersClose href={close.href} content={close} label="Work close" />
      </main>
      <SiteFooter region={region} path="/work" tone="night" closing={false} />
      <PageReveal />
    </div>
  );
}
