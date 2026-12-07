import { Fragment, type CSSProperties } from "react";
import type { Metadata } from "next";
import { RootDocument, viewport } from "@/components/pages/RootDocument";
import { SiteNav } from "@/components/layout/SiteNav";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ButtonLink, TextLink } from "@/components/ui/Button";
import { notFound } from "@/content/not-found";
import styles from "./global-not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found | PSQUARE COMPANY",
  description: "The page you are looking for does not exist.",
};
export { viewport };

/**
 * Unmatched URLs in either edition (the site has two root layouts). The same
 * night and moving brand light as the heroes: the title resolves out of a
 * blur at the bottom left, the way back sits at the bottom right.
 */
export default function GlobalNotFound() {
  let i = 0;
  return (
    <RootDocument region="global">
      <div className="page" data-night-page="">
        <SiteNav region="global" current="none" startDark />
        <main id="main" tabIndex={-1}>
          <section className={styles.section} data-nav-dark="" aria-labelledby="nf-title">
            <div data-wash="" aria-hidden="true" className={styles.light}>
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
            <div aria-hidden="true" className={styles.grain} />
            <div aria-hidden="true" className={styles.fade} />

            <div className={styles.inner}>
              <div className={styles.titleBlock}>
                <p className={styles.code}>{notFound.code}</p>
                <h1 id="nf-title" className={styles.h1} aria-label={notFound.title.join(" ")}>
                  {notFound.title.map((line) => (
                    <span key={line} className={styles.line} aria-hidden="true">
                      {line.split(" ").map((w, k, all) => (
                        <Fragment key={w + k}>
                          <span className={styles.word} style={{ "--i": i++ } as CSSProperties}>
                            <span className={styles.sharp}>{w}</span>
                            <span className={styles.soft}>{w}</span>
                          </span>
                          {k < all.length - 1 ? " " : null}
                        </Fragment>
                      ))}
                    </span>
                  ))}
                </h1>
              </div>
              <div className={styles.side}>
                <p className={styles.lead}>{notFound.lead}</p>
                <div className={styles.actions}>
                  <ButtonLink href="/" tone="light">
                    {notFound.home}
                  </ButtonLink>
                  <TextLink href="/work" className={styles.link}>
                    {notFound.work}
                  </TextLink>
                </div>
              </div>
            </div>
          </section>
        </main>
        <SiteFooter region="global" tone="night" />
      </div>
    </RootDocument>
  );
}
