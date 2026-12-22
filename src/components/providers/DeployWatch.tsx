"use client";

import { useEffect } from "react";

/** How often a tab that stays open and in view checks for a newer deploy (ms). */
const EVERY = 10 * 60 * 1000;

/**
 * Keeps a tab that was opened before a deploy from mixing two deploys.
 *
 * Each page knows the deploy it came from (built into its code). When the
 * tab comes back into view (switched to, restored by the browser, back
 * online) and now and then while it stays open, it asks which deploy is
 * live. If a newer one is, the next link the visitor follows is opened as a
 * plain page load of the new deploy: one ordinary navigation, instead of the
 * old page asking the new deploy for pages and code, which ended in a
 * reload or the error screen. Nothing changes until the visitor clicks, so
 * the page never reloads under them.
 */
export function DeployWatch() {
  useEffect(() => {
    const own = process.env.NEXT_PUBLIC_DEPLOYMENT_ID;
    if (!own) return; // Local builds carry no deploy id.
    let stale = false;
    let busy = false;

    const check = async () => {
      if (stale || busy || document.visibilityState !== "visible" || !navigator.onLine) return;
      busy = true;
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (res.ok) {
          const { id } = (await res.json()) as { id: string | null };
          if (id && id !== own) stale = true;
        }
      } catch {
        // Offline or blocked: try again next time.
      } finally {
        busy = false;
      }
    };

    // Capture phase, ahead of the router: on a stale tab, an internal link
    // becomes an ordinary page load of the new deploy.
    const onClick = (e: MouseEvent) => {
      if (!stale || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      // A jump within this page needs nothing from the server.
      if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
      e.preventDefault();
      e.stopPropagation();
      location.assign(url.href);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) void check();
    };
    const onOnline = () => void check();

    document.addEventListener("click", onClick, true);
    document.addEventListener("visibilitychange", onVisible);
    addEventListener("pageshow", onShow);
    addEventListener("focus", onOnline);
    addEventListener("online", onOnline);
    const timer = setInterval(() => void check(), EVERY);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("visibilitychange", onVisible);
      removeEventListener("pageshow", onShow);
      removeEventListener("focus", onOnline);
      removeEventListener("online", onOnline);
      clearInterval(timer);
    };
  }, []);
  return null;
}
