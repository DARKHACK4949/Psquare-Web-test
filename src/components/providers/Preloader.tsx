"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, EASE, prefersReducedMotion } from "@/lib/motion";
import { LOADING_ATTR, REVEAL_EVENT } from "@/lib/reveal";
import { useSmoothScroll } from "./SmoothScroll";
import styles from "./Preloader.module.css";

/** Remembered for the tab: a visitor who has seen the opening gets a shorter one. */
const SEEN_KEY = "psq-opened";

/** What the opening waits for: the type, and the pictures and films of the first screen. */
function firstScreenAssets(): Promise<unknown>[] {
  const inView = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
  };
  const tasks: Promise<unknown>[] = [document.fonts?.ready ?? Promise.resolve()];
  document.querySelectorAll<HTMLImageElement>("main img").forEach((im) => {
    if (im.loading === "lazy" || !inView(im)) return;
    tasks.push(im.complete ? Promise.resolve() : im.decode().catch(() => {}));
  });
  document.querySelectorAll<HTMLVideoElement>("main video").forEach((v) => {
    if (!inView(v) || v.readyState >= 2) return;
    tasks.push(
      new Promise<void>((res) => {
        v.addEventListener("loadeddata", () => res(), { once: true });
        v.addEventListener("error", () => res(), { once: true });
      }),
    );
  });
  tasks.push(
    document.readyState === "complete"
      ? Promise.resolve()
      : new Promise<void>((res) => window.addEventListener("load", () => res(), { once: true })),
  );
  // No single picture or film may hold the opening for long.
  const cap = <T,>(t: Promise<T>) => Promise.race([t, new Promise((res) => setTimeout(res, 1500))]);
  return tasks.map(cap);
}

type Timeline = ReturnType<typeof gsap.timeline>;

/**
 * The opening, on every full page load (never on a client-side navigation).
 *
 * On the night, a ghost of the PSQUARE mark. The brand light (the violet and
 * magenta streams of the heroes) rises inside it as the page loads, drifting
 * as it fills: the fill is the real progress (the type, and the first
 * screen's pictures and films). Full, one highlight crosses it, as it does
 * the glass mark on the Company page. Then the mark goes home: it flies to
 * the navigation bar and lands on the logo there, while the night clears and
 * the hero's words resolve. The page cannot scroll until then.
 *
 * Reduced motion: the mark stands filled, still, and the screen fades once loaded.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const { lock } = useSmoothScroll();

  useEffect(() => {
    const el = root.current;
    const html = document.documentElement;
    // Already handed over (the boot script's safety net fired): nothing to do.
    if (!el || !html.hasAttribute(LOADING_ATTR)) {
      setDone(true);
      return;
    }
    lock(true);
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === "1";
      sessionStorage.setItem(SEEN_KEY, "1");
    } catch {}
    const reduce = prefersReducedMotion();
    const one = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const ground = one("[data-pl=ground]");
    const box = one("[data-pl=box]");
    const ghost = one("[data-pl=ghost]");
    const fill = one("[data-pl=fill]");
    const levels = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=level]"));
    const halo = one("[data-pl=halo]");
    const solid = one("[data-pl=solid]");
    const sheen = one("[data-pl=sheen]");
    const streams = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=stream]"));
    const streamsA = streams.filter((_, i) => i % 2 === 0);
    const streamsB = streams.filter((_, i) => i % 2 === 1);
    // The logo the mark lands on: hidden until it arrives, so there is only ever one.
    const navMark = document.querySelector<HTMLElement>("[data-nav-mark]");
    if (navMark && !reduce) navMark.style.opacity = "0";
    const showNavMark = () => {
      if (navMark) navMark.style.opacity = "";
    };

    let released = false;
    const release = () => {
      if (released) return;
      released = true;
      // Once the page shows through, clicks reach it; the fading mark is only light.
      el.style.pointerEvents = "none";
      html.removeAttribute(LOADING_ATTR);
      window.dispatchEvent(new Event(REVEAL_EVENT));
    };
    let unlocked = false;
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      lock(false);
    };
    const finish = () => {
      release();
      unlock();
      showNavMark();
      setDone(true);
    };

    // The light inside the mark drifts all the while, slowly, against itself.
    const drift = reduce
      ? null
      : gsap
          .timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", duration: 2.4 } })
          .fromTo(streamsA, { xPercent: 6, yPercent: -4 }, { xPercent: -8, yPercent: 6 }, 0)
          .fromTo(streamsB, { xPercent: -6, yPercent: 5 }, { xPercent: 7, yPercent: -6 }, 0);

    // The fill, scrubbed by the loading: the light's level rises up the mark.
    gsap.set(levels, { yPercent: reduce ? 0 : 100 });
    if (reduce) gsap.set(halo, { opacity: 0.55 });
    const build: Timeline = gsap
      .timeline({ paused: true, defaults: { ease: "none" } })
      .fromTo(ghost, { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0)
      .fromTo(box, { scale: 0.96 }, { scale: 1, duration: 1, ease: EASE }, 0)
      .fromTo(levels, { yPercent: 100 }, { yPercent: 0, duration: 1 }, 0)
      .fromTo(halo, { opacity: 0 }, { opacity: 0.55, duration: 1, ease: "power1.in" }, 0);

    // The shown progress: time carries it steadily to nine tenths, the page
    // having loaded gives the last tenth, a slow load creeps on rather than
    // stalling, and nobody waits past a few seconds. Eased by time, not by
    // frames, so a slow device is not held longer.
    const minDur = reduce ? 0.35 : seen ? 0.6 : 1.4;
    const maxAt = 3000;
    let loaded = 0;
    const tasks = firstScreenAssets();
    tasks.forEach((t) => t.then(() => (loaded += 1)));
    const t0 = performance.now();
    let lastT = t0;
    let shown = 0;
    let exiting = false;
    let exitTl: Timeline | null = null;

    const exit = () => {
      exiting = true;
      gsap.ticker.remove(tick);
      if (reduce) {
        release();
        exitTl = gsap
          .timeline({ onComplete: finish })
          .to(el, { opacity: 0, duration: 0.3, ease: "none" });
        return;
      }
      build.progress(1);
      const tl = gsap.timeline({ onComplete: finish });
      // Full: one highlight crosses the mark, along the line of its Z.
      tl.fromTo(
        sheen,
        { xPercent: -120, opacity: 1 },
        { xPercent: 120, duration: seen ? 0.4 : 0.6, ease: "power2.inOut" },
        seen ? 0 : 0.1,
      );

      const m = box.getBoundingClientRect();
      const n = navMark?.getBoundingClientRect();
      if (navMark && n && n.width > 0 && n.bottom > 0) {
        // Home: the mark flies to the bar and lands on its logo, taking the
        // logo's own colour as it arrives.
        const dx = n.left + n.width / 2 - (m.left + m.width / 2);
        const dy = n.top + n.height / 2 - (m.top + m.height / 2);
        const s = n.width / m.width;
        const onNight = getComputedStyle(navMark).filter.includes("invert");
        solid.style.background = onNight ? "var(--night-text)" : "var(--plum)";
        tl.addLabel("fly", ">-0.15")
          .to(box, { x: dx, y: dy, scale: s, duration: 1.15, ease: "expo.inOut" }, "fly")
          .to(solid, { opacity: 1, duration: 0.45, ease: "power1.inOut" }, "fly+=0.45")
          .to([fill, ghost, halo], { opacity: 0, duration: 0.4, ease: "none" }, "fly+=0.55")
          // The night clears beneath it, and the hero's words resolve.
          .to(ground, { opacity: 0, duration: 0.9, ease: EASE }, "fly+=0.3")
          .call(release, [], "fly+=0.35")
          .call(unlock, [], "fly+=0.9");
      } else {
        // No bar to land on: the mark opens out and melts into the night as it clears.
        tl.to(box, { scale: 1.12, opacity: 0, duration: 0.9, ease: EASE }, ">-0.1")
          .to(ground, { opacity: 0, duration: 0.9, ease: EASE }, "<0.15")
          .call(release, [], "<");
      }
      exitTl = tl;
    };

    const tick = () => {
      if (exiting) return;
      const now = performance.now();
      const t = (now - t0) / 1000;
      const ready = loaded >= tasks.length || now >= maxAt;
      const paced = Math.min(1, t / minDur);
      const goal = ready ? paced : Math.min(paced * 0.9, 0.9 + Math.min(0.07, (t - minDur) * 0.02));
      const dt = Math.min(0.25, (now - lastT) / 1000);
      lastT = now;
      shown = Math.max(shown, shown + (goal - shown) * (1 - Math.exp(-dt * 9)));
      if (goal >= 1 && 1 - shown < 0.004) shown = 1;
      if (!reduce) build.progress(shown);
      if (shown >= 1) exit();
    };
    gsap.ticker.add(tick);

    // The boot script's safety net let go first: follow it.
    const onEarly = () => {
      released = true;
      if (!exiting) exit();
    };
    window.addEventListener(REVEAL_EVENT, onEarly, { once: true });

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener(REVEAL_EVENT, onEarly);
      build.kill();
      drift?.kill();
      exitTl?.kill();
      release();
      unlock();
      showNavMark();
    };
  }, [lock]);

  if (done) return null;

  return (
    <div ref={root} data-preloader="" className={styles.root} role="status" aria-live="polite">
      <span className={styles.sr}>Loading PSQUARE COMPANY</span>
      <div aria-hidden="true" data-pl="ground" className={styles.ground} />
      <div aria-hidden="true" data-pl="box" className={styles.box}>
        {/* The glow of the light, around the mark. */}
        <div data-pl="halo" className={styles.halo}>
          <div className={`${styles.layer} ${styles.fill}`}>
            <div data-pl="level" className={styles.level}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                data-pl="stream"
                src="/media/company/hero-light-top.webp"
                alt=""
                className={`${styles.stream} ${styles.sTop}`}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                data-pl="stream"
                src="/media/company/hero-light-bottom.webp"
                alt=""
                className={`${styles.stream} ${styles.sBottom}`}
              />
            </div>
          </div>
        </div>
        {/* The mark's ghost, waiting to be filled. */}
        <div data-pl="ghost" className={`${styles.layer} ${styles.ghost}`} />
        {/* The brand light, rising inside the mark. */}
        <div data-pl="fill" className={`${styles.layer} ${styles.fill}`}>
          <div data-pl="level" className={styles.level}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-pl="stream"
              src="/media/company/hero-light-top.webp"
              alt=""
              className={`${styles.stream} ${styles.sTop}`}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              data-pl="stream"
              src="/media/company/hero-light-bottom.webp"
              alt=""
              className={`${styles.stream} ${styles.sBottom}`}
            />
          </div>
        </div>
        {/* One highlight, crossing once it is full. */}
        <div className={`${styles.layer} ${styles.sheenBox}`}>
          <div data-pl="sheen" className={styles.sheen} />
        </div>
        {/* The logo's own colour, taken on as it lands in the bar. */}
        <div data-pl="solid" className={`${styles.layer} ${styles.solid}`} />
      </div>
    </div>
  );
}
