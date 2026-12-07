"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { TextLink } from "@/components/ui/Button";
import styles from "./CareersLife.module.css";

type Reason = { t: string; d: string; image: { src: string; alt: string; w: number; h: number } };

/**
 * Life at PSQUARE: the reasons scroll by on the left while a photograph of
 * each holds still on the right. The reason in the middle of the screen is
 * the one lit, and its picture comes forward (opacity and a slow settle of
 * scale). On phones, each reason simply carries its own picture.
 */
export function CareersLife({
  title,
  lead,
  link,
  why,
}: {
  title: string[];
  lead: string;
  link: { href: string; label: string };
  why: Reason[];
}) {
  const [on, setOn] = useState(0);
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = Array.from(list.current!.children) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) setOn(items.indexOf(e.target as HTMLElement));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.forEach((i) => io.observe(i));
    return () => io.disconnect();
  }, []);

  return (
    <section
      data-screen-label="03 Life at PSQUARE"
      data-noband=""
      data-nav-dark=""
      className={styles.section}
    >
      <div className={styles.head}>
        <h2 className={styles.h2} aria-label={title.join(" ")}>
          <span>{title[0]}</span> <span className={styles.dim}>{title.slice(1).join(" ")}</span>
        </h2>
        <div className={styles.aside} data-reveal="">
          <p className={styles.lead}>{lead}</p>
          <TextLink href={link.href}>{link.label}</TextLink>
        </div>
      </div>

      <div className={styles.body}>
        <ol ref={list} className={styles.list}>
          {why.map((w, i) => (
            <li key={w.t} className={styles.item} data-on={i === on ? "" : undefined}>
              <div className={styles.inline}>
                <Image
                  src={w.image.src}
                  alt={w.image.alt}
                  width={w.image.w}
                  height={w.image.h}
                  sizes="(min-width: 900px) 1px, 100vw"
                  className={styles.inlineImg}
                />
              </div>
              <h3 className={styles.h3}>{w.t}</h3>
              <p className={styles.p}>{w.d}</p>
            </li>
          ))}
        </ol>
        <div className={styles.stage} aria-hidden="true">
          <div className={styles.frame}>
            {why.map((w, i) => (
              <Image
                key={w.t}
                src={w.image.src}
                alt=""
                fill
                sizes="(min-width: 900px) 50vw, 1px"
                className={styles.shot}
                data-on={i === on ? "" : undefined}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
