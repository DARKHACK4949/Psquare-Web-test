import Link from "next/link";
import Image from "next/image";
import type { WorkItem } from "@/content/home/types";
import { caseStudies, caseLabels } from "@/content/case-studies";
import styles from "./CaseMore.module.css";

/**
 * The close of a case study: the other projects as a row of cards, each the
 * product itself. A project with photographs shows the product in place; the
 * others show a real screen whole on the project's own colour (a phone where
 * there is one), never cropped. The name and one line sit under each card.
 */
export function CaseMore({ items, label }: { items: WorkItem[]; label: string }) {
  if (!items.length) return null;
  return (
    <section data-screen-label={label} data-nav-dark="" aria-labelledby="case-more" className={styles.more}>
      <div className={styles.head}>
        <span className={styles.label}>{caseLabels.more}</span>
        <h2 id="case-more" className={styles.h}>
          {caseLabels.moreHeading}
        </h2>
      </div>
      <ul className={styles.row}>
        {items.map((it) => {
          const cs = caseStudies[it.key];
          const photo = cs.scenes?.[0];
          const phone = [...(cs.pair ?? []), ...cs.features.map((f) => f.img)].find((i) => i.kind === "phone");
          return (
            <li key={it.key} className={styles.item}>
              <Link href={it.href} className={styles.link}>
                <span
                  className={styles.pic}
                  data-kind={photo ? "photo" : phone ? "phone" : "screen"}
                  style={{ background: it.bg }}
                >
                  {photo ? (
                    <Image src={photo.src} alt="" fill sizes="(min-width: 900px) 30vw, 80vw" quality={90} className={styles.photo} />
                  ) : phone ? (
                    <span className={styles.phone}>
                      <Image src={phone.src} alt="" width={phone.w} height={phone.h} sizes="(min-width: 900px) 12vw, 36vw" quality={90} className={styles.img} />
                    </span>
                  ) : (
                    <span className={styles.screen}>
                      <Image src={cs.wide.src} alt="" width={cs.wide.w} height={cs.wide.h} sizes="(min-width: 900px) 28vw, 76vw" quality={90} className={styles.img} />
                    </span>
                  )}
                  <span className={styles.tag}>{it.sector}</span>
                </span>
                <span className={styles.name}>{it.name}</span>
                <span className={styles.copy}>{it.copy}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
