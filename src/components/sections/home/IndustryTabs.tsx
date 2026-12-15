"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { TextLink } from "@/components/ui/Button";
import type { homeIndustryTabs } from "@/content/industries";
import styles from "./IndustryTabs.module.css";

type Content = ReturnType<typeof homeIndustryTabs>;

/**
 * Every business has its own moving parts: one tab per sector the edition
 * leads with. A tab shows that sector's problem in two lines and the four
 * steps we take it through. The tabs follow the ARIA tabs pattern (arrow
 * keys, Home and End move between them); a new panel rises in.
 */
export function IndustryTabs({ content }: { content: Content }) {
  const [on, setOn] = useState(0);
  const id = useId();
  const list = useRef<HTMLDivElement>(null);
  const tab = content.tabs[on];

  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const n = content.tabs.length;
    const next =
      e.key === "ArrowRight"
        ? (on + 1) % n
        : e.key === "ArrowLeft"
          ? (on - 1 + n) % n
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? n - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    setOn(next);
    const b = list.current?.querySelectorAll<HTMLButtonElement>("[role=tab]")[next];
    b?.focus();
    b?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  return (
    <section
      data-screen-label="05 Industries"
      className={styles.section}
      aria-labelledby={`${id}-t`}
    >
      <div className={styles.inner}>
        <h2 id={`${id}-t`} className={styles.title}>
          {content.title}
        </h2>
        <div ref={list} role="tablist" aria-label="Industries" className={styles.tabs}>
          {content.tabs.map((t, i) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === on}
              aria-controls={`${id}-panel`}
              tabIndex={i === on ? 0 : -1}
              className={styles.tab}
              onClick={() => setOn(i)}
              onKeyDown={move}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div
          key={tab.id}
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${on}`}
          className={styles.panel}
        >
          <p className={styles.problem}>
            {tab.title[0]}
            <br />
            {tab.title[1]}
          </p>
          <ol className={styles.steps}>
            {tab.steps.map(([name, line], k) => (
              <li key={name} className={styles.step} style={{ "--k": k } as React.CSSProperties}>
                <span className={styles.n} aria-hidden="true">
                  {String(k + 1).padStart(2, "0")}
                </span>
                <span className={styles.name}>{name}</span>
                <span className={styles.line}>{line}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className={styles.foot}>
          <p>{content.footer}</p>
          <TextLink href={content.all.href} className={styles.all}>
            {content.all.label}
          </TextLink>
        </div>
      </div>
    </section>
  );
}
