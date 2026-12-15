"use client";

import { useEffect, useState } from "react";
import { getConsent, setConsent, track, type AnalyticsEvent } from "@/lib/analytics";
import { routesFor } from "@/lib/site";
import type { Region } from "@/lib/region";
import styles from "./Analytics.module.css";

/**
 * Wires declarative tracking (`data-track="cta_book_demo_click"` on any link)
 * and shows the cookie consent prompt until the visitor answers: a small
 * frosted night card that rises into place, and slides back down once answered.
 * Its privacy link stays in the visitor's edition.
 */
export function Analytics({ region }: { region: Region }) {
  const [ask, setAsk] = useState(false);
  // True while the card slides away after an answer (it unmounts once that ends).
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    // Read consent after mount so the server render never depends on storage.
    const t = setTimeout(() => setAsk(getConsent() === null), 1500);
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (el) track(el.dataset.track as AnalyticsEvent, { label: el.textContent?.trim() });
    };
    document.addEventListener("click", onClick);
    return () => {
      clearTimeout(t);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (!ask) return null;
  const answer = (v: "granted" | "denied") => {
    setConsent(v);
    setLeaving(true);
    setTimeout(() => setAsk(false), 240);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className={styles.banner}
      data-leaving={leaving || undefined}
    >
      <p className={styles.text}>
        We use analytics cookies to understand how the site is used.{" "}
        <a href={routesFor(region).privacy}>Privacy policy</a>
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.decline} onClick={() => answer("denied")}>
          Decline
        </button>
        <button type="button" className={styles.accept} onClick={() => answer("granted")}>
          Accept
        </button>
      </div>
    </div>
  );
}
