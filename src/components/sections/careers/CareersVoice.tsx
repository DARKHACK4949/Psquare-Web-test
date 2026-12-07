"use client";

import { useRef } from "react";
import Image from "next/image";
import { BlurWords, resolveWords } from "@/components/sections/company/BlurText";
import { gsap, useGSAP, FULL } from "@/lib/motion";
import styles from "./CareersVoice.module.css";

/**
 * Who hires, in her own words. Laid out like the founders on the Company
 * page: the portrait on the left, settling as it arrives, and the quote
 * resolving word by word beside it as the page scrolls.
 */
export function CareersVoice({
  title,
  quote,
  name,
  role,
  photo,
}: {
  title: string;
  quote: string;
  name: string;
  role: string;
  photo: string;
}) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(FULL, () => {
        const el = root.current!;
        const q = el.querySelector<HTMLElement>("[data-v=quote]")!;
        const pic = el.querySelector<HTMLElement>("[data-v=pic]")!;
        gsap.set(q.querySelectorAll("[data-w=sharp]"), { opacity: 0 });
        gsap.fromTo(
          pic,
          { scale: 1.12 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: 0.6 },
          },
        );
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: el, start: "top 65%", end: "center 45%", scrub: 0.6 },
        });
        resolveWords(tl, q, 0.1, 0.04, 0.2);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      data-screen-label="06 People and culture"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.inner}>
        <div className={styles.frame}>
          <div data-v="pic" className={styles.pic}>
            <Image
              src={photo}
              alt={`${name}, ${role}`}
              fill
              sizes="(min-width: 900px) 40vw, 100vw"
              className={styles.img}
            />
          </div>
        </div>
        <div className={styles.words}>
          <h2 className={styles.h2}>{title}</h2>
          <blockquote className={styles.quote}>
            <p data-v="quote" aria-label={`“${quote}”`}>
              <BlurWords text={`“${quote}”`} />
            </p>
          </blockquote>
          <p className={styles.who}>
            <span className={styles.name}>{name}</span>
            <span className={styles.role}>{role}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
