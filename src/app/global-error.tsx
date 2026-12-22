"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { THEME_KEY } from "@/lib/theme";
import { fontVars } from "@/lib/fonts";
import "@/app/globals.css";
import styles from "./global-error.module.css";

const KEY = "psq-recovered";
const DELAYS = [0, 1500, 4000, 8000, 15000];

/**
 * The last safety net. Almost every error that reaches it on a site like this
 * is a page opened from an older deploy asking for code the new one no longer
 * serves, which a fresh load fixes. So it reloads the page, quietly,
 * showing nothing but the page's own ground in the meantime (no message
 * flashes). If that reload lands here again it shows this screen, in the
 * site's theme, with a way to try again or go home, while it tries four more
 * times over half a minute as a deploy settles (or the network comes back).
 */
export default function GlobalError({ error }: { error: unknown }) {
  const [shown, setShown] = useState(false);
  // The visitor's theme before paint, so the quiet reload never flashes the other ground.
  useLayoutEffect(() => {
    try {
      if (localStorage.getItem(THEME_KEY) === "light")
        document.documentElement.dataset.theme = "light";
    } catch {}
  }, []);
  useEffect(() => {
    console.error(error);
    let wait: ReturnType<typeof setTimeout> | undefined;
    let id = 0;
    let gone = false;
    // Refresh the browser's copy of the page first: a tab Chrome restores
    // after a while can come back from its cache, pointing at code an
    // earlier deploy had, and a plain reload could serve that copy again.
    // Never waits on it for long, though: past 800ms the reload goes ahead,
    // so the empty ground is on screen for a moment at most.
    const reload = () => {
      let done = false;
      const go = () => {
        if (done || gone) return;
        done = true;
        location.reload();
      };
      const cap = setTimeout(go, 800);
      fetch(location.href, { cache: "reload", credentials: "same-origin" })
        .catch(() => {})
        .finally(() => {
          clearTimeout(cap);
          go();
        });
    };
    // What failed, kept on this device, so a page that keeps failing can be
    // diagnosed (localStorage "psq-last-error").
    try {
      const e = error as Error & { digest?: string };
      localStorage.setItem(
        "psq-last-error",
        JSON.stringify({
          at: new Date().toISOString(),
          url: location.href,
          deploy: process.env.NEXT_PUBLIC_DEPLOYMENT_ID || null,
          name: e?.name,
          message: String(e?.message ?? error).slice(0, 400),
          digest: e?.digest,
          stack: String(e?.stack ?? "").slice(0, 1200),
        }),
      );
    } catch {}
    // Back from the background the phone may still be reconnecting: wait
    // for the network instead of spending the retries while it is down.
    const onOnline = () => reload();
    try {
      const here = location.pathname + location.search;
      const last = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as {
        p: string;
        t: number;
        n: number;
      } | null;
      const fresh = !last || last.p !== here || Date.now() - last.t > 120_000;
      const tries = fresh ? 0 : (last.n ?? 1);
      if (!navigator.onLine) {
        addEventListener("online", onOnline, { once: true });
        id = requestAnimationFrame(() => setShown(true));
        return () => {
          gone = true;
          cancelAnimationFrame(id);
          removeEventListener("online", onOnline);
        };
      }
      // A deploy can take a while to switch over: five quiet reloads, each
      // a little later, before the screen is shown.
      if (tries < DELAYS.length) {
        sessionStorage.setItem(
          KEY,
          JSON.stringify({ p: here, t: fresh ? Date.now() : last.t, n: tries + 1 }),
        );
        wait = setTimeout(reload, DELAYS[tries]);
        // Only the first reload is quiet: if it came back to this screen, say
        // so (with a way out) while the later tries run, rather than an
        // empty page for half a minute.
        if (tries > 0) id = requestAnimationFrame(() => setShown(true));
        return () => {
          gone = true;
          clearTimeout(wait);
          cancelAnimationFrame(id);
        };
      }
    } catch {
      // Storage blocked: show the screen rather than risk a reload loop.
    }
    // Next frame: the reload above, when it happens, wins before anything shows.
    id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [error]);

  // What failed, in one small line, so a screenshot of this screen says why.
  const detail =
    error instanceof Error
      ? [error.name, error.message, (error as Error & { digest?: string }).digest]
          .filter(Boolean)
          .join(": ")
          .slice(0, 160)
      : String(error).slice(0, 160);

  return (
    <html lang="en" className={fontVars} suppressHydrationWarning>
      <body className={styles.body}>
        <title>Something went wrong | PSQUARE COMPANY</title>
        <main className={styles.main} hidden={!shown}>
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
          <p className={styles.detail}>{detail}</p>
        </main>
      </body>
    </html>
  );
}
