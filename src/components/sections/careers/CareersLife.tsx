import Image from "next/image";
import { TextLink } from "@/components/ui/Button";
import { BrandLight } from "@/components/ui/BrandLight";
import styles from "./CareersLife.module.css";

type Reason = { t: string; d: string };
type Voice = { title: string; name: string; role: string; quote: string; photo: string };

/**
 * What comes with the job: the brand light, held still (CSS sticky) while
 * panes of frosted glass
 * rise over it, one for each reason, stepping across the screen as they
 * climb. The last, widest pane is who hires, in her own words, beside her
 * portrait.
 */
export function CareersLife({
  title,
  lead,
  link,
  why,
  voice,
}: {
  title: string[];
  lead: string;
  link: { href: string; label: string };
  why: Reason[];
  voice: Voice;
}) {
  return (
    <section
      data-screen-label="04 Life at PSQUARE"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div aria-hidden="true" className={styles.bg}>
        <BrandLight only="bottom" still className={styles.night} />
        {/* Light theme: the site's daylight wash in place of the violet stream. */}
        <div className={styles.day} />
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
              <h3 className={styles.h3}>{w.t}</h3>
              <p className={styles.p}>{w.d}</p>
            </li>
          ))}
        </ul>

        <figure className={styles.voice} data-reveal="">
          <div className={styles.portrait}>
            <Image
              src={voice.photo}
              alt={`${voice.name}, ${voice.role}`}
              fill
              sizes="(min-width: 900px) 30vw, 100vw"
              className={styles.portraitImg}
            />
          </div>
          <div className={styles.voiceWords}>
            <p className={styles.voiceTitle}>{voice.title}</p>
            <blockquote className={styles.quote}>
              <p>“{voice.quote}”</p>
            </blockquote>
            <figcaption className={styles.who}>
              <span className={styles.name}>{voice.name}</span>
              <span className={styles.role}>{voice.role}</span>
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
