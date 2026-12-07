import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { CareersHero } from "@/components/sections/careers/CareersHero";
import { OpenRoles } from "@/components/sections/careers/OpenRoles";
import { CareersLife } from "@/components/sections/careers/CareersLife";
import { CareersVoice } from "@/components/sections/careers/CareersVoice";
import { RiseSteps } from "@/components/sections/company/RiseSteps";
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
  voice,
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
        <CareersHero
          title={careersHero.title as [string, string]}
          lead={careersHero.lead}
          teams={openRoles.teams}
          teamsLabel={badge.teamsLabel}
          hint={badge.hint}
          cta={badge.cta}
          nameLine={badge.nameLine as [string, string]}
          place={badge.place}
        >
          <a
            href="#roles"
            className={styles.heroLink}
            data-track={hasRoles ? undefined : "careers_introduce_click"}
          >
            {hasRoles ? careersHero.linkRoles : careersHero.linkIntro}
            <span aria-hidden="true">↓</span>
          </a>
        </CareersHero>

        <ScrollStatement text={careersStatement} label="02 Statement" />

        <CareersLife
          title={life.title}
          lead={life.lead}
          link={{ href: routes.about, label: life.link }}
          why={life.why}
        />

        <CareersVoice
          title={voice.title}
          quote={voice.quote}
          name={voice.name}
          role={voice.role}
          photo={voice.photo}
        />

        <OpenRoles />

        <RiseSteps
          title={hiring.title.join(" ")}
          lead={hiring.lead}
          steps={hiring.steps.map((s, i) => ({
            title: s.t,
            copy: s.d,
            top: `Step ${i + 1}`,
            meta: s.when,
          }))}
          on={[3, 5, 7, 10]}
          cardWidth="clamp(240px, 18vw, 300px)"
          label="06 Hiring process"
        />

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
