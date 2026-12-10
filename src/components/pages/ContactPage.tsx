import type { Metadata } from "next";
import { Fragment, type CSSProperties } from "react";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ContactForm } from "@/components/sections/contact/ContactForm";
import { contactHero } from "@/content/contact";
import { CONTACT_EMAIL } from "@/lib/site";
import { regions, type Region } from "@/lib/region";
import { alternates } from "@/lib/seo";
import styles from "./ContactPage.module.css";
import { Glyph } from "@/components/ui/Glyph";

const PATH = "/start-a-project";

export function contactMetadata(region: Region): Metadata {
  const title = `Get in touch | PSQUARE COMPANY${regions[region].titleSuffix}`;
  const description =
    "Book a product demo, start a bespoke build or get software consultancy from PSQUARE COMPANY.";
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
 * Start a project, in the dark design: the brand's moving light rises behind
 * the page, the title resolves out of a blur (its second line a step quieter),
 * and the enquiry form sits on the right in a frosted night card. The intro
 * stays beside the form on wide screens while it scrolls.
 */
export function ContactPage({ region }: { region: Region }) {
  let w = 0;
  return (
    <div id="psq-page" className="page" data-night-page="">
      <SiteNav region={region} current="none" startDark />
      <main id="main" tabIndex={-1}>
        <section
          data-screen-label="01 Contact"
          data-noband=""
          data-nav-dark=""
          className={styles.section}
        >
          <div aria-hidden="true" className={styles.glowBox}>
            <div data-wash="" className={styles.light}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/company/hero-light-top.webp"
                alt=""
                className={`${styles.stream} ${styles.top}`}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/media/company/hero-light-bottom.webp"
                alt=""
                className={`${styles.stream} ${styles.bottom}`}
              />
            </div>
          </div>
          <div aria-hidden="true" className={styles.grain} />
          <div aria-hidden="true" className={styles.fade} />
          <div className={styles.grid}>
            <div className={styles.intro}>
              <h1 className={styles.h1} aria-label={contactHero.title.join(" ")}>
                {contactHero.title.map((part, p) => (
                  <span key={part} aria-hidden="true" className={styles.line}>
                    {part.split(" ").map((word, j, arr) => (
                      <Fragment key={j}>
                        <span className={styles.word} style={{ "--i": w++ } as CSSProperties}>
                          <span className={styles.sharp}>{word}</span>
                          <span className={styles.soft}>{word}</span>
                        </span>
                        {j < arr.length - 1 ? " " : null}
                      </Fragment>
                    ))}
                    {p < contactHero.title.length - 1 ? " " : null}
                  </span>
                ))}
              </h1>
              <p className={styles.lead}>{contactHero.lead}</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className={styles.email}>
                {CONTACT_EMAIL} <Glyph />
              </a>
            </div>
            <div className={styles.formCol} aria-label="Enquiry form">
              <ContactForm region={region} />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter region={region} path={PATH} tone="night" closing={false} />
    </div>
  );
}
