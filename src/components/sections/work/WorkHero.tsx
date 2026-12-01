import type { ReactNode } from "react";
import { LoopVideo } from "@/components/sections/about/LoopVideo";
import { Words } from "@/components/ui/Words";
import type { VideoSrc } from "@/content/about";
import styles from "./WorkHero.module.css";

/**
 * An index page (Work, Capabilities) opens on its own backdrop filling the
 * screen (a film, or what the page is about), the page's one word set very
 * large at the bottom left and a single line beside it. The backdrop sinks
 * into the night at the bottom so the page follows on.
 */
export function WorkHero({
  hero,
  backdrop,
  label = "01 Work hero",
}: {
  hero: {
    title: string;
    lead: string;
    film?: VideoSrc & { phone?: { webm: string; mp4: string } };
  };
  /** Shown instead of a film: what the page is about. */
  backdrop?: ReactNode;
  label?: string;
}) {
  return (
    <section data-screen-label={label} data-noband="" data-nav-dark="" className={styles.hero}>
      <div aria-hidden={backdrop ? undefined : true} className={styles.film}>
        {backdrop ??
          (hero.film ? <LoopVideo src={hero.film} className={styles.video} eager /> : null)}
      </div>
      <div className={styles.inner}>
        <h1 className={styles.title} data-split="" aria-label={hero.title}>
          <Words text={hero.title} />
        </h1>
        <p className={styles.lead} data-reveal="">
          {hero.lead}
        </p>
      </div>
    </section>
  );
}
