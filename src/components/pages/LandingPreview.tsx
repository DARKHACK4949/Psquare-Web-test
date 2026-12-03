import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { OrganizationJsonLd } from "@/components/pages/HomePage";
import { PageReveal } from "@/components/providers/PageReveal";
import { HeroAurora } from "@/components/sections/home/HeroAurora";
import { ReelReveal } from "@/components/sections/home/ReelReveal";
import { DeviceWall } from "@/components/sections/home/DeviceWall";
import { WorkFolds } from "@/components/sections/home/WorkFolds";
import { CapabilityBento } from "@/components/sections/home/what-we-do/CapabilityBento";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import { LogoMoment } from "@/components/sections/home/LogoMoment";
import { homeContent } from "@/content/home";
import { projectIndustries } from "@/content/industries";
import {
  previewHero,
  sectionIndex,
  showreel,
  studioWall,
  whatWeDo,
  workIntro,
  workThemes,
} from "@/content/home/preview";
import type { Region } from "@/lib/region";

/**
 * The homepage (/ and /ca), in the dark design: dark aurora hero, the
 * showreel opening to full screen, the device wall running straight into the
 * dark work chapter (one screen per project, each in its own colour), then
 * What we do, Trusted by and the dark close.
 */
export function LandingPreview({
  region,
  themeToggle = false,
  sectionNav = false,
  heroLook,
}: {
  region: Region;
  /** Theme preview: show the light / dark switch in the nav. */
  themeToggle?: boolean;
  /** Preview: in-section navigation for the projects and the capabilities. */
  sectionNav?: boolean;
  /** Preview: try another hero background. */
  heroLook?: "ribbons" | "film" | "shader" | "interstella";
}) {
  const c = homeContent(region);
  return (
    <>
      <OrganizationJsonLd region={region} />
      <div id="psq-page" className="page" data-night-page="">
        <SiteNav region={region} current="home" startDark themeToggle={themeToggle} />
        <main id="main" tabIndex={-1}>
          <HeroAurora
            hero={c.hero}
            lead={previewHero.lead}
            look={heroLook ?? previewHero.look}
            film={previewHero.film}
          />
          <ReelReveal reel={showreel} />
          <DeviceWall wall={studioWall} enter="dark" exit="dark" studio />
          <WorkFolds
            work={c.work}
            intro={workIntro}
            themes={workThemes}
            industries={projectIndustries(region, c.work.items)}
            exit="dark"
            index={sectionNav ? sectionIndex.work : undefined}
          />
          <ScrollStatement text={whatWeDo.statement} label="05a What we do" />
          <CapabilityBento
            what={whatWeDo}
            region={region}
            index={sectionNav ? sectionIndex.capabilities : undefined}
          />
          <ScrollStatement text={c.trusted.title} label="06 Trusted by">
            <LogoMoment logos={c.trusted.logos} />
          </ScrollStatement>
        </main>
        <SiteFooter region={region} path="/" tone="night" closing />
        <PageReveal />
      </div>
    </>
  );
}
