import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { PageReveal } from "@/components/providers/PageReveal";
import Image from "next/image";
import { WorkHero } from "@/components/sections/work/WorkHero";
import { ScrollStatement } from "@/components/sections/home/ScrollStatement";
import { CaseShot } from "@/components/sections/case/CaseShot";
import { CaseFeatures } from "@/components/sections/case/CaseFeatures";
import { CaseObjectives } from "@/components/sections/case/CaseObjectives";
import { CaseScene } from "@/components/sections/case/CaseScene";
import { caseLabels as L, caseStudies } from "@/content/case-studies";
import { homeContent } from "@/content/home";
import { regions, type Region } from "@/lib/region";
import styles from "@/components/sections/case/CaseStudy.module.css";

/** Held text reads quieter, so it is never mistaken for finished copy. */
/** Copy still to be written starts "Placeholder": it is kept out of the page until it is real. */
const isHeld = (s: string) => s.startsWith("Placeholder");
const real = (list: string[]) => list.filter((s) => !isHeld(s));

/** Projects that have a case study in this region, in the order of the work index. */
export function caseSlugs(region: Region) {
  return homeContent(region)
    .work.items.map((w) => w.key)
    .filter((k) => k in caseStudies);
}

/** In review: reachable by URL, not indexed and not yet linked from the live site. */
export function caseMetadata(region: Region, slug: string): Metadata {
  const item = homeContent(region).work.items.find((w) => w.key === slug);
  const cs = caseStudies[slug];
  if (!item || !cs) return {};
  return {
    title: { absolute: `${item.name}, case study | PSQUARE COMPANY${regions[region].titleSuffix}` },
    description: cs.statement,
    robots: { index: false, follow: false },
  };
}

/**
 * One project, in the night design: the product film held still while its
 * name rises over it, what we did in one sentence resolving as you scroll, the
 * facts in a row, the product wide on a glow of the brand light, the story,
 * two views at different sizes, the objectives, three features held on
 * scroll, the client's words, the results, then the next project as a large
 * picture. The page then lifts away to the footer.
 */
export function CaseStudyPage({ region, slug }: { region: Region; slug: string }) {
  const c = homeContent(region);
  const items = c.work.items.filter((w) => w.key in caseStudies);
  const at = items.findIndex((w) => w.key === slug);
  const item = items[at];
  const cs = caseStudies[slug];
  const results = cs.results.filter((x) => !isHeld(x.body) && !isHeld(x.label));
  const next = items[(at + 1) % items.length];
  const nextCs = next ? caseStudies[next.key] : undefined;

  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="work" startDark />
      <main id="main" tabIndex={-1} className={styles.page}>
        <WorkHero
          hero={{ title: item.name, lead: cs.services, film: item.video }}
          label="01 Case hero"
        />

        {/* What we did, resolving as the page scrolls; the facts beneath it. */}
        <ScrollStatement text={cs.statement} label="02 Case intro">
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

        {/* The story: told in three parts when it is written, else the short overview. */}
        {cs.story ? (
          <section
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
          <section data-screen-label="04 Overview" data-nav-dark="" className={styles.overview}>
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
          <section data-screen-label="05 Challenge" data-nav-dark="" className={styles.hard}>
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
        {real(cs.objectives).length > 0 && (
          <CaseObjectives items={real(cs.objectives)} label="06 Objectives" />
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

        <CaseFeatures features={cs.features} backdrop={cs.scenes?.[cs.scenes.length - 1]?.src} />

        {/* The client's words */}
        {!isHeld(cs.quote.text) && (
          <section data-screen-label="08 Quote" data-nav-dark="" className={styles.quote}>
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
          <section data-screen-label="09 Results" data-nav-dark="" className={styles.results}>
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

        {/* The next project, as a large picture of it. */}
        {next && nextCs && next.key !== slug && (
          <section data-screen-label="10 Next" data-nav-dark="" className={styles.next}>
            {/* Night in both themes, like the photographs, so the name reads over the picture. */}
            <Link href={next.href} data-keep-night="" className={styles.nextLink}>
              <span className={styles.nextHead}>
                <span className={styles.nextLabel}>{L.next}</span>
                <span className={styles.nextName}>{next.name}</span>
              </span>
              {nextCs.scenes?.[0] ? (
                // The product in place: a photograph, which can take the card's shape.
                <span className={styles.nextPic}>
                  <Image
                    src={nextCs.scenes[0].src}
                    alt=""
                    fill
                    sizes="(min-width: 900px) 92vw, 100vw"
                    quality={90}
                    className={styles.nextImg}
                  />
                </span>
              ) : (
                // A screen is never cropped: shown whole, over a blur of itself.
                <span className={styles.nextPic} data-screen="">
                  <Image src={nextCs.wide.src} alt="" fill sizes="40vw" className={styles.nextBlur} />
                  <span className={styles.nextScreen}>
                    <Image
                      src={nextCs.wide.src}
                      alt=""
                      width={nextCs.wide.w}
                      height={nextCs.wide.h}
                      sizes="(min-width: 900px) 50vw, 88vw"
                      quality={90}
                      className={styles.nextImg}
                    />
                  </span>
                </span>
              )}
            </Link>
          </section>
        )}
      </main>
      <SiteFooter region={region} path={`/work/${slug}`} tone="night" />
      <PageReveal />
    </div>
  );
}
