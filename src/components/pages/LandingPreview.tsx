import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { HeroAurora } from "@/components/sections/home/HeroAurora";
import { ReelReveal } from "@/components/sections/home/ReelReveal";
import { DeviceWall } from "@/components/sections/home/DeviceWall";
import { WorkFolds } from "@/components/sections/home/WorkFolds";
import { CapabilityBento } from "@/components/sections/home/what-we-do/CapabilityBento";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import { LogoMoment } from "@/components/sections/home/LogoMoment";
import { homeContent } from "@/content/home";
import { homeIndustryTabs, projectIndustries } from "@/content/industries";
import { IndustryTabs } from "@/components/sections/home/IndustryTabs";
import {
  previewHero,
  sectionIndex,
  showreel,
  studioWall,
  whatWeDo,
  workIntro,
  workThemes,
} from "@/content/home/preview";
import { regions, type Region } from "@/lib/region";
import { alternates } from "@/lib/seo";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL, social } from "@/lib/site";

export function homeMetadata(region: Region): Metadata {
  const { title, description } = homeContent(region).meta;
  const alt = alternates(region, "/");
  return {
    title: { absolute: title },
    description,
    alternates: alt,
    openGraph: { title, description, url: alt.canonical },
    twitter: { title, description },
  };
}

/** The site's Organization structured data, for the homepage of each edition. */
function OrganizationJsonLd({ region }: { region: Region }) {
  const { areaServed } = regions[region];
  const home = alternates(region, "/").canonical;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}${home === "/" ? "" : home}`,
    logo: `${SITE_URL}/images/psquare-mark.svg`,
    email: CONTACT_EMAIL,
    ...(areaServed && { areaServed }),
    sameAs: social.map((s) => s.href),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * The homepage (/ and /na), in the dark design: dark aurora hero, the
 * showreel opening to full screen, the device wall running straight into the
 * dark work chapter (one screen per project, each in its own colour), then
 * What we do, Trusted by and the dark close.
 */
export function LandingPreview({
  region,
  themeToggle = true,
  sectionNav = true,
  heroLook,
}: {
  region: Region;
  /** The light / dark switch in the nav. */
  themeToggle?: boolean;
  /** In-section navigation (with headings) for the projects and the capabilities. */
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
            /* North America keeps its own line under the title. */
            lead={region === "ca" ? c.hero.lead : previewHero.lead}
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
          {/* North America leads with its sectors, as on its first site. */}
          {region === "ca" && <IndustryTabs content={homeIndustryTabs(region)} />}
          <ScrollStatement text={whatWeDo.statement} label="05a What we do" />
          <CapabilityBento
            what={whatWeDo}
            region={region}
            projects={c.allWork.map((w) => w.key)}
            index={sectionNav ? sectionIndex.capabilities : undefined}
          />
          <ScrollStatement text={c.trusted.title} label="06 Trusted by">
            <LogoMoment logos={c.trusted.logos} />
          </ScrollStatement>
        </main>
        <SiteFooter region={region} tone="night" closing />
        <PageReveal />
      </div>
    </>
  );
}
