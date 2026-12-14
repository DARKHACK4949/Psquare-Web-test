import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { WorkHero } from "@/components/sections/work/WorkHero";
import { CapabilityMarks } from "@/components/sections/work/HeroBackdrops";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import { CapabilityBento } from "@/components/sections/home/what-we-do/CapabilityBento";
import { IndustryRow } from "@/components/sections/home/IndustryRow";
import { Faq } from "@/components/sections/home/Faq";
import { LogoMoment } from "@/components/sections/home/LogoMoment";
import { RiseSteps } from "@/components/sections/company/RiseSteps";
import { capabilitiesHero, capabilitiesMeta, capabilitiesProcess } from "@/content/capabilities";
import { homeContent } from "@/content/home";
import { whatWeDo } from "@/content/home/preview";
import { regions, type Region } from "@/lib/region";

/** In review: reachable by URL, not indexed and not yet linked from the live site. */
export function capabilitiesMetadata(region: Region): Metadata {
  return {
    title: {
      absolute: capabilitiesMeta.title.replace(
        "PSQUARE COMPANY",
        `PSQUARE COMPANY${regions[region].titleSuffix}`,
      ),
    },
    description: capabilitiesMeta.description,
    robots: { index: false, follow: false },
  };
}

/**
 * Capabilities, in the landing's night chapter: a film under a very large title,
 * the statement, the disciplines with their points, how a project runs, the
 * industries we build for, the clients, the questions people ask first, then
 * the close.
 */
export function CapabilitiesPage({ region }: { region: Region }) {
  const c = homeContent(region);
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="cap" startDark />
      <main id="main" tabIndex={-1}>
        <WorkHero
          hero={capabilitiesHero}
          backdrop={<CapabilityMarks />}
          label="01 Capabilities hero"
        />
        <ScrollStatement text={whatWeDo.statement} label="02 Statement" />
        <CapabilityBento what={whatWeDo} region={region} />
        <RiseSteps
          title={capabilitiesProcess.title}
          lead={capabilitiesProcess.lead}
          steps={capabilitiesProcess.steps.map((s, i) => ({ ...s, top: `Step ${i + 1}` }))}
          on={[3, 5, 7, 10]}
          cardWidth="clamp(240px, 19vw, 320px)"
          label="04 Process"
        />
        <IndustryRow industries={whatWeDo.industries} region={region} />
        <ScrollStatement text={c.trusted.title} label="06 Trusted by">
          <LogoMoment logos={c.trusted.logos} />
        </ScrollStatement>
        <Faq faq={c.faq} tone="night" />
      </main>
      <SiteFooter region={region} path="/capabilities" tone="night" />
      <PageReveal />
    </div>
  );
}
