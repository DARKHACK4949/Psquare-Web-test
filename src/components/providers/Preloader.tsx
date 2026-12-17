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
 * screen's pictures and films). Full, a breath, then it opens: the Z
 * settles away, the mark's two brackets become fine hairlines the height of
 * the screen, and they part to its edges like doors, taking the night with
 * them, while the hero's words resolve. The page cannot scroll until then.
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
    const levels = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=level]"));
    const halo = one("[data-pl=halo]");
    const cover = one("[data-pl=cover]");
    const [doorL, doorR] = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=door]"));
    const barL = one("[data-part=l]");
    const barR = one("[data-part=r]");
    const zed = one("[data-part=z]");
    const [hairL, hairR] = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=hair]"));
    const streams = Array.from(el.querySelectorAll<HTMLElement>("[data-pl=stream]"));
    const streamsA = streams.filter((_, i) => i % 2 === 0);
    const streamsB = streams.filter((_, i) => i % 2 === 1);
    // The bar's logo: hidden while the mark holds the screen, so there is only ever one.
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
    const minDur = reduce ? 0.35 : seen ? 0.5 : 1;
    const maxAt = 3000;
    let loaded = 0;
    const tasks = firstScreenAssets();
    tasks.forEach((t) => t.then(() => (loaded += 1)));
    const t0 = performance.now();
    let lastT = t0;
    let shown = 0;
    let exiting = false;
    let exitTl: Timeline | null = null;

    // Open: the mark opens the page. Its Z settles away while its two
    // brackets become fine hairlines the height of the screen; the night
    // between them clears onto the page, and the brackets part to the
    // screen's edges like doors, taking the night with them (two panels of
    // it, each keeping its grain). The bar's logo fades in.
    const open = (tl: Timeline) => {
      const vw = innerWidth;
      const vh = innerHeight;
      const s = box.getBoundingClientRect().width;
      // The brackets' centres, from the mark's centre (in the mark's own units).
      const l = (0.5 - 811.96 / 4071.2) * s;
      const r = (3284.46 / 4071.2 - 0.5) * s;
      // The doors: each panel's inner edge on its bracket, its grain held still.
      const door = (d: HTMLElement, x: number) => {
        gsap.set(d, { x });
        d.style.setProperty("--gx", `${-x}px`);
      };
      door(doorL, -(vw / 2 + l));
      door(doorR, vw / 2 + r);
      el.style.setProperty("--cl", `${vw / 2 - l}px`);
      el.style.setProperty("--cw", `${l + r}px`);
      gsap.set([doorL, doorR, cover], { opacity: 1 });
      // The brackets hand over to two hairlines, which carry the opening.
      const barH = (2658.1 / 4071.2) * s;
      gsap.set(hairL, { x: -l, scaleY: barH / vh, opacity: 0 });
      gsap.set(hairR, { x: r, scaleY: barH / vh, opacity: 0 });
      const part = { duration: 1, ease: EASE };
      tl.to(halo, { opacity: 0, duration: 0.4 }, "open")
        .to(zed, { scale: 0.9, opacity: 0, duration: 0.4, ease: "power2.in" }, "open")
        .to(ghost, { opacity: 0, duration: 0.2, ease: "none" }, "open")
        .to([barL, barR], { scaleY: 1.25, opacity: 0, duration: 0.4, ease: "power2.in" }, "open")
        .to([hairL, hairR], { opacity: 1, duration: 0.3, ease: "none" }, "open+=0.05")
        .to([hairL, hairR], { scaleY: 1, duration: 0.6, ease: EASE }, "open+=0.05")
        // The whole night stays over the doors until the gap clears, so no seam shows.
        .set(ground, { opacity: 0 }, "open+=0.35")
        .to(cover, { opacity: 0, duration: 0.35, ease: "power1.inOut" }, "open+=0.35")
        .call(release, [], "open+=0.4")
        .addLabel("part", "open+=0.5")
        .to(doorL, { x: -vw, ...part }, "part")
        .to(doorR, { x: vw, ...part }, "part")
        .to(hairL, { x: -vw / 2, ...part }, "part")
        .to(hairR, { x: vw / 2 - 1, ...part }, "part")
        .to([hairL, hairR], { opacity: 0, duration: 0.3, ease: "none" }, "part+=0.7")
        .call(unlock, [], "part+=0.5");
      if (navMark) tl.to(navMark, { opacity: 1, duration: 0.6, ease: "none" }, "part+=0.6");
    };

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
      // Full, a breath, then it opens.
      tl.addLabel("open", seen ? 0.05 : 0.15);
      open(tl);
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
      {/* The night again, as two doors that part when it opens. */}
      <div aria-hidden="true" data-pl="door" className={styles.door} />
      <div aria-hidden="true" data-pl="door" className={styles.door} />
      {/* The night between the brackets, until it clears. */}
      <div aria-hidden="true" data-pl="cover" className={styles.cover} />
      <div aria-hidden="true" data-pl="box" className={styles.box}>
        {/* The glow of the light, around the mark. */}
        <div data-pl="halo" className={styles.halo}>
          <Light />
        </div>
        {/* The mark's ghost, waiting to be filled. */}
        <div data-pl="ghost" className={`${styles.layer} ${styles.ghost}`} />
        {/* The brand light, rising inside the mark: its two brackets and its Z, apart. */}
        <Light part="l" />
        <Light part="z" />
        <Light part="r" />
      </div>
      {/* The two hairlines the brackets become, which open the page. */}
      <div aria-hidden="true" data-pl="hair" className={styles.hair} />
      <div aria-hidden="true" data-pl="hair" className={styles.hair} />
    </div>
  );
}

/** The brand light inside the mark (or one part of it): plum, with the heroes' two streams. */
function Light({ part }: { part?: "l" | "z" | "r" }) {
  return (
    <div
      data-part={part}
      className={`${styles.layer} ${styles.fill} ${part ? styles[`part${part.toUpperCase()}`] : ""}`}
    >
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
  );
}
