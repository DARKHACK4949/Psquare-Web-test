import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { CompanyHero } from "@/components/sections/company/CompanyHero";
import { CareersBadge } from "@/components/sections/careers/CareersBadge";
import { OpenRoles } from "@/components/sections/careers/OpenRoles";
import { CareersLife } from "@/components/sections/careers/CareersLife";
import { HiringTrack } from "@/components/sections/careers/HiringTrack";
import { CareersClose } from "@/components/sections/company/CareersClose";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import {
  badge,
  careersClose,
  careersEnd,
  careersStatement,
  careersHero,
  careersMeta,
  hiring,
  life,
  openRoles,
  roleHref,
  roles,
} from "@/content/careers";
import type { Region } from "@/lib/region";
import { globalPageMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL, routesFor } from "@/lib/site";
import styles from "./CareersPage.module.css";

export function careersMetadata(region: Region) {
  return globalPageMetadata(region, careersMeta.path, careersMeta.title, careersMeta.description);
}

/** JobPosting structured data, only while roles are open. */
function jobPostings() {
  return roles.map((r) => ({
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: r.t,
    description: `${r.t} (${r.team}) at ${SITE_NAME}. ${r.type}.`,
    ...(r.posted && { datePosted: r.posted }),
    employmentType: /part-time/i.test(r.type)
      ? "PART_TIME"
      : /contract/i.test(r.type)
        ? "CONTRACTOR"
        : /intern/i.test(r.type)
          ? "INTERN"
          : "FULL_TIME",
    hiringOrganization: { "@type": "Organization", name: SITE_NAME, sameAs: SITE_URL },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mohali",
        addressRegion: "Punjab",
        addressCountry: "IN",
      },
    },
    url: roleHref(r).startsWith("http") ? roleHref(r) : `${SITE_URL}${careersMeta.path}#roles`,
  }));
}

export function CareersPage({ region }: { region: Region }) {
  const routes = routesFor(region);
  const hasRoles = roles.length > 0;
  return (
    <div id="psq-page" className="page" data-night-page="">
      {hasRoles && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jobPostings()).replace(/</g, "\\u003c"),
          }}
        />
      )}
      <SiteNav region={region} current="co" startDark />
      <main id="main" tabIndex={-1} className={styles.night}>
        <CompanyHero
          title={careersHero.title as [string, string]}
          lead={careersHero.lead}
          label="01 Careers hero"
        >
          <a
            href="#roles"
            className={styles.heroLink}
            data-track={hasRoles ? undefined : "careers_introduce_click"}
          >
            {hasRoles ? careersHero.linkRoles : careersHero.linkIntro}
            <span aria-hidden="true">↓</span>
          </a>
        </CompanyHero>

        <ScrollStatement text={careersStatement} label="02 Statement" />

        <CareersLife
          title={life.title}
          lead={life.lead}
          link={{ href: routes.about, label: life.link }}
          why={life.why}
        />

        <CareersBadge
          title={badge.title as [string, string]}
          lead={badge.lead}
          teams={openRoles.teams}
          cta={badge.cta}
          href={badge.href}
          nameLine={badge.nameLine as [string, string]}
          place={badge.place}
        />

        <OpenRoles />

        <HiringTrack title={hiring.title} lead={hiring.lead} steps={hiring.steps} />

        <CareersClose
          href={hasRoles ? careersEnd.href : careersClose.href}
          content={hasRoles ? careersEnd : careersClose}
          label="07 Careers close"
        />
      </main>
      <SiteFooter region={region} path={careersMeta.path} tone="night" closing={false} />
      <PageReveal />
    </div>
  );
}
