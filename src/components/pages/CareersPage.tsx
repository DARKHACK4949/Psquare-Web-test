import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { CareersHero } from "@/components/sections/careers/CareersHero";
import { OpenRoles } from "@/components/sections/careers/OpenRoles";
import { CareersLife } from "@/components/sections/careers/CareersLife";
import { CareersVoice } from "@/components/sections/careers/CareersVoice";
import { CareersTeams } from "@/components/sections/careers/CareersTeams";
import { CareersHiring } from "@/components/sections/careers/CareersHiring";
import { CultureFold } from "@/components/sections/company/CultureFold";
import { Faq } from "@/components/sections/home/Faq";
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
  teams,
  backdrops,
  careersFaq,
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
          image={careersHero.image}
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

        <CareersTeams
          title={teams.title}
          writeTo={teams.writeTo}
          scenes={teams.scenes}
          teamHref={teams.scenes.map((t) => openRoles.teamHref(t.name))}
        />

        <CareersLife
          title={life.title}
          lead={life.lead}
          link={{ href: routes.about, label: life.link }}
          why={life.why}
          backdrop={backdrops.life}
        />

        <CareersHiring
          title={hiring.title.join(" ")}
          lead={hiring.lead}
          steps={hiring.steps}
          backdrop={backdrops.hiring}
        />

        <CareersVoice
          title={voice.title}
          quote={voice.quote}
          name={voice.name}
          role={voice.role}
          photo={voice.photo}
        />

        <CultureFold />

        <OpenRoles />

        <Faq faq={careersFaq} tone="night" />

        <CareersClose
          href={hasRoles ? careersEnd.href : careersClose.href}
          content={hasRoles ? careersEnd : careersClose}
          label="10 Careers close"
        />
      </main>
      <SiteFooter region={region} path={careersMeta.path} tone="night" closing={false} />
      <PageReveal />
    </div>
  );
}
