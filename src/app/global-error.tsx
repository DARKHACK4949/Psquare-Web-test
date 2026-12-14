"use client";

import { useEffect } from "react";
import "@/app/globals.css";
import styles from "./global-error.module.css";

const KEY = "psq-recovered";

/**
 * The last safety net. Almost every error that reaches it on a site like this
 * is a page opened from an older deploy asking for code the new one no longer
 * serves, which a fresh load fixes. So it reloads the page once, quietly; only
 * if the same page fails again within a minute does it show this screen, in
 * the site's own night, with a way to try again or go home.
 */
export default function GlobalError({ error }: { error: unknown }) {
  useEffect(() => {
    console.error(error);
    try {
      const here = location.pathname + location.search;
      const last = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as {
        p: string;
        t: number;
      } | null;
      if (!last || last.p !== here || Date.now() - last.t > 60_000) {
        sessionStorage.setItem(KEY, JSON.stringify({ p: here, t: Date.now() }));
        location.reload();
      }
    } catch {
      // Storage blocked: show the screen rather than risk a reload loop.
    }
  }, [error]);

  return (
    <html lang="en">
      <body className={styles.body}>
        <title>Something went wrong | PSQUARE COMPANY</title>
        <main className={styles.main}>
          <h1 className={styles.title}>This page didn’t load.</h1>
          <p className={styles.lead}>Try again, or start from the home page.</p>
          <div className={styles.actions}>
            <button type="button" className={styles.primary} onClick={() => location.reload()}>
              Try again
            </button>
            {/* A full load on purpose: the client router is what failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className={styles.link} href="/">
              Home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
