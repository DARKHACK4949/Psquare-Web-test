import Image from "next/image";
import { TextLink } from "@/components/ui/Button";
import styles from "./CareersLife.module.css";

type Reason = { t: string; d: string; image: { src: string; alt: string; w: number; h: number } };

/**
 * What comes with the job: a photograph of a quiet room, a prism splitting
 * the evening light, held still (CSS sticky) while panes of frosted glass
 * rise over it, one for each reason, each carrying a photograph of the team
 * living it. The panes step across the screen as they climb.
 */
export function CareersLife({
  title,
  lead,
  link,
  why,
  backdrop,
}: {
  title: string[];
  lead: string;
  link: { href: string; label: string };
  why: Reason[];
  backdrop: string;
}) {
  return (
    <section
      data-screen-label="04 Life at PSQUARE"
      data-noband=""
      data-nav-dark="always"
      data-keep-night=""
      className={styles.section}
    >
      <div aria-hidden="true" className={styles.bg}>
        <Image src={backdrop} alt="" fill sizes="100vw" className={styles.bgImg} />
        <div className={styles.shade} />
      </div>

      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 className={styles.h2} aria-label={title.join(" ")}>
            <span>{title[0]}</span> <span className={styles.dim}>{title.slice(1).join(" ")}</span>
          </h2>
          <div className={styles.aside}>
            <p className={styles.lead}>{lead}</p>
            <TextLink href={link.href} className={styles.link}>
              {link.label}
            </TextLink>
          </div>
        </div>

        <ul className={styles.list}>
          {why.map((w) => (
            <li key={w.t} className={styles.pane} data-reveal="">
              <div className={styles.shot}>
                <Image
                  src={w.image.src}
                  alt={w.image.alt}
                  fill
                  sizes="(min-width: 900px) 40vw, 100vw"
                  className={styles.shotImg}
                />
              </div>
              <div className={styles.words}>
                <h3 className={styles.h3}>{w.t}</h3>
                <p className={styles.p}>{w.d}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
