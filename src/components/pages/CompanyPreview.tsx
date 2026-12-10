import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { CultureFold } from "@/components/sections/company/CultureFold";
import { CompanyHero } from "@/components/sections/company/CompanyHero";
import { CountStage } from "@/components/sections/company/CountStage";
import { JourneyIntro } from "@/components/sections/company/JourneyIntro";
import { MindsetSteps } from "@/components/sections/company/MindsetSteps";
import { Founders } from "@/components/sections/company/Founders";
import { Leaders } from "@/components/sections/company/Leaders";
import { CareersClose } from "@/components/sections/company/CareersClose";
import { routesFor } from "@/lib/site";
import { regions, type Region } from "@/lib/region";
import { alternates } from "@/lib/seo";
import { aboutMeta } from "@/content/about";

const PATH = "/about";

export function aboutMetadata(region: Region): Metadata {
  const title = aboutMeta.title.replace(
    "PSQUARE COMPANY",
    `PSQUARE COMPANY${regions[region].titleSuffix}`,
  );
  const { description } = aboutMeta;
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
 * The Company page (/about and /na/about), in the dark design: all night,
 * words that resolve out of a blur, held screens. The moving brand-gradient
 * hero, the numbers, the journey drawing the PSQUARE mark year by year, the
 * mindset as a rise of light, the founders and the people who lead, culture,
 * and the invitation to join over the brand gradient.
 */
export function CompanyPreview({ region }: { region: Region }) {
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="co" startDark />
      <main id="main" tabIndex={-1}>
        <CompanyHero />
        <CountStage />
        <JourneyIntro />
        <MindsetSteps />
        <Founders />
        <Leaders />
        <CultureFold />
        <CareersClose href={routesFor(region).careers} />
      </main>
      <SiteFooter region={region} path="/about" tone="night" closing={false} />
      <PageReveal />
    </div>
  );
}
