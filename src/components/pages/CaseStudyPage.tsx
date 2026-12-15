import type { Metadata } from "next";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import { WorkHero } from "@/components/sections/work/WorkHero";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import { CaseShot } from "@/components/sections/case/CaseShot";
import { CaseFeatures } from "@/components/sections/case/CaseFeatures";
import { CaseObjectives } from "@/components/sections/case/CaseObjectives";
import { CaseMore } from "@/components/sections/case/CaseMore";
import { CaseScene } from "@/components/sections/case/CaseScene";
import { CaseFilm } from "@/components/sections/case/CaseFilm";
import { SectionIndex } from "@/components/ui/SectionIndex";
import { caseLabels as L, caseStudies } from "@/content/case-studies";
import { homeContent } from "@/content/home";
import { REGIONS, regions, type Region } from "@/lib/region";
import { alternates } from "@/lib/seo";
import styles from "@/components/sections/case/CaseStudy.module.css";

/** Held text reads quieter, so it is never mistaken for finished copy. */
/** Copy still to be written starts "Placeholder": it is kept out of the page until it is real. */
const isHeld = (s: string) => s.startsWith("Placeholder");
const real = (list: string[]) => list.filter((s) => !isHeld(s));

/** Projects that have a case study in this region, in the order of the work index. */
export function caseSlugs(region: Region) {
  return homeContent(region)
    .allWork.map((w) => w.key)
    .filter((k) => k in caseStudies);
}

export function caseMetadata(region: Region, slug: string): Metadata {
  const item = homeContent(region).allWork.find((w) => w.key === slug);
  const cs = caseStudies[slug];
  if (!item || !cs) return {};
  const title = `${item.name}, case study | PSQUARE COMPANY${regions[region].titleSuffix}`;
  const description = cs.statement;
  // Linked only to the editions that carry this project.
  const alt = alternates(region, `/work/${slug}`, REGIONS.filter((r) => caseSlugs(r).includes(slug)));
  return {
    title: { absolute: title },
    description,
    alternates: alt,
    openGraph: { title, description, url: alt.canonical },
    twitter: { title, description },
  };
}

/**
 * One project, in the night design: the product film held still while its
 * name rises over it, what we did in one sentence resolving as you scroll, the
 * facts in a row, the product wide on a glow of the brand light, the story,
 * two views at different sizes, the objectives, three features held on
 * scroll, the client's words, the results, then the other projects as a row
 * of the products themselves. The page then lifts away to the footer.
 */
export function CaseStudyPage({ region, slug }: { region: Region; slug: string }) {
  const c = homeContent(region);
  const items = c.allWork.filter((w) => w.key in caseStudies);
  const at = items.findIndex((w) => w.key === slug);
  const item = items[at];
  const cs = caseStudies[slug];
  const results = cs.results.filter((x) => !isHeld(x.body) && !isHeld(x.label));
  // The other projects, starting with the one after this.
  const others = items.slice(at + 1).concat(items.slice(0, at));
  const objectives = real(cs.objectives);
  const quote = !isHeld(cs.quote.text);
  // The in-page navigation: only the chapters this case study has.
  const stops = [
    { id: "case-overview", label: L.overview },
    cs.hardParts && { id: "case-challenge", label: L.hard },
    objectives.length > 0 && { id: "case-objectives", label: L.objectives },
    { id: "case-features", label: L.features },
    cs.films &&
      cs.filmHeading && { id: "case-film", label: cs.films.length > 1 ? L.films : L.film },
    quote && { id: "case-quote", label: L.quote },
    results.length > 0 && { id: "case-results", label: L.results },
    { id: "case-more", label: L.more },
  ].filter((s): s is { id: string; label: string } => !!s);

  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="work" startDark />
      <main id="main" tabIndex={-1} className={styles.page}>
        <WorkHero
          hero={{ title: item.name, lead: cs.services, film: item.video }}
          label="01 Case hero"
          night
        />

        {/* What we did, resolving as the page scrolls; the facts beneath it.
            It keeps the film's night, so the opening runs dark into the scenes. */}
        <ScrollStatement text={cs.statement} label="02 Case intro" keepNight>
          <dl className={styles.facts}>
            <div>
              <dt>Industry</dt>
              <dd>{item.sector}</dd>
            </div>
            <div>
              <dt>Platforms</dt>
              <dd>{cs.platforms}</dd>
            </div>
            <div>
              <dt>What we did</dt>
              <dd>{cs.services}</dd>
            </div>
          </dl>
        </ScrollStatement>

        {/* The product: where it is used when there is a scene, else wide on the brand light. */}
        {cs.scenes ? (
          <CaseScene scenes={cs.scenes} label="03 In use" />
        ) : (
          <figure className={styles.wide} data-reveal="">
            <CaseShot img={cs.wide} sizes="(min-width: 900px) 90vw, 100vw" />
          </figure>
        )}

        <div id="case-chapters">
          <SectionIndex
            label={L.index}
            items={stops}
            within="case-chapters"
            wide="tabs"
            className={styles.index}
          />

          {/* The story: told in three parts when it is written, else the short overview. */}
          {cs.story ? (
            <section
              id="case-overview"
              data-screen-label="04 Overview"
              data-nav-dark=""
              className={`${styles.story} ${styles.split}`}
            >
              <div className={styles.sideHead} data-reveal="">
                <span className={styles.label}>{L.overview}</span>
                <h2 className={styles.h2}>{cs.overview.heading}</h2>
              </div>
              <dl className={styles.parts}>
                {(
                  [
                    [L.client, cs.story.client],
                    [L.challenge, cs.story.challenge],
                    [L.built, cs.story.built],
                  ] as const
                ).map(([k, v]) => (
                  <div key={k} data-reveal="">
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ) : (
            <section
              id="case-overview"
              data-screen-label="04 Overview"
              data-nav-dark=""
              className={styles.overview}
            >
              <h2 className={styles.h2} data-reveal="">
                {cs.overview.heading}
              </h2>
              <div className={styles.body} data-reveal="">
                {real(cs.overview.body).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          )}

          {/* What made it hard */}
          {cs.hardParts && (
            <section
              id="case-challenge"
              data-screen-label="05 Challenge"
              data-nav-dark=""
              className={styles.hard}
            >
              <div className={styles.sideHead} data-reveal="">
                <span className={styles.label}>{L.hard}</span>
                <h2 className={styles.h3}>{L.hardHeading}</h2>
              </div>
              <ol className={styles.hList}>
                {cs.hardParts.map((h, i) => (
                  <li key={h} data-reveal="">
                    <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                    <p>{h}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* Objectives */}
          {objectives.length > 0 && (
            <div id="case-objectives">
              <CaseObjectives items={objectives} label="06 Objectives" />
            </div>
          )}

          {/* Two views at different sizes, when there is no scene to show the product. */}
          {!cs.scenes && (
            <section data-screen-label="07 Views" data-nav-dark="" className={styles.pair}>
              <figure className={styles.pairSmall} data-reveal="">
                <CaseShot img={cs.pair[0]} sizes="(min-width: 900px) 34vw, 92vw" />
              </figure>
              <figure className={styles.pairLarge} data-reveal="">
                <CaseShot img={cs.pair[1]} sizes="(min-width: 900px) 56vw, 92vw" />
              </figure>
            </section>
          )}

          <div id="case-features">
            <CaseFeatures features={cs.features} product={item.name} />
          </div>

          {/* The film, played only when asked for. */}
          {cs.films && cs.filmHeading && (
            <div id="case-film">
              <CaseFilm
                films={cs.films}
                heading={cs.filmHeading}
                product={item.name}
                label="08 Film"
              />
            </div>
          )}

          {/* The client's words */}
          {quote && (
            <section
              id="case-quote"
              data-screen-label="08 Quote"
              data-nav-dark=""
              className={styles.quote}
            >
              <blockquote data-reveal="">
                <p>{cs.quote.text}</p>
                <footer>
                  {cs.quote.name}, {cs.quote.role}
                </footer>
              </blockquote>
            </section>
          )}

          {/* Results */}
          {results.length > 0 && (
            <section
              id="case-results"
              data-screen-label="09 Results"
              data-nav-dark=""
              className={styles.results}
            >
              <h2 className={styles.h3} data-reveal="">
                {L.results}
              </h2>
              <ul className={styles.rList}>
                {results.map((x, i) => (
                  <li key={i} data-reveal="">
                    <span className={styles.rValue}>{x.value}</span>
                    <span className={styles.rLabel}>{x.label}</span>
                    <p>{x.body}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* The other projects, as a row of the products themselves. */}
          <div id="case-more">
            <CaseMore items={others} label="10 More work" />
          </div>
        </div>
      </main>
      <SiteFooter region={region} path={`/work/${slug}`} tone="night" />
      <PageReveal />
    </div>
  );
}
