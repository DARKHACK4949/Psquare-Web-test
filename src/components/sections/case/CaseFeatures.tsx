"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP, EASE, type ScrollTrigger } from "@/lib/motion";
import { CaseShot } from "./CaseShot";
import type { CaseStudy } from "@/content/case-studies";
import styles from "./CaseStudy.module.css";

type Feature = CaseStudy["features"][number];

/**
 * The screen with numbered pins on the parts the feature is about. The camera
 * layer holds the screen and its pins together, so zooming moves them as one.
 */
function Pinned({ f, sizes, product }: { f: Feature; sizes: string; product: string }) {
  const screen = (
    <div className={styles.fClip}>
      <div className={styles.fCam} data-cam="">
        <CaseShot img={f.img} sizes={sizes} eager />
        {f.notes?.map((n, k) => (
          <span
            key={n.text}
            data-pin=""
            className={styles.fPin}
            style={{ left: `${n.x * 100}%`, top: `${n.y * 100}%` }}
          >
            <span className={styles.fPinDot}>{k + 1}</span>
          </span>
        ))}
      </div>
    </div>
  );
  return (
    <div
      className={styles.fPinned}
      data-kind={f.img.kind}
      style={{ "--ar": f.img.w / f.img.h } as React.CSSProperties}
    >
      {f.img.kind === "screen" ? (
        <div className={styles.fWin}>
          <div className={styles.fBar} aria-hidden="true">
            <span className={styles.fDots}>
              <span />
              <span />
              <span />
            </span>
            <span className={styles.fUrl}>{product}</span>
          </div>
          {screen}
        </div>
      ) : (
        screen
      )}
    </div>
  );
}

/* Scroll per feature: a short look at the whole screen, then the camera moves
   to each pin in turn, holds, and pulls back out to the whole screen. */
const HOLD = 0.6;
const MOVE = 1;
const MOTION = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";
const PHONE = "(max-width: 899px) and (prefers-reduced-motion: no-preference)";

/**
 * Three features of the product. Wide screens: the screen holds on the left
 * while the features scroll past on the right; the one crossing the middle of
 * the screen comes forward and its screen takes the stage, pinned where the
 * feature lives. Scrolling through a feature moves the camera from pin to
 * pin on that screen. Phones: each feature is held with its own screen over
 * its words while the camera makes the same tour. Reduced motion: each feature
 * stacks with its own still screen.
 */
export function CaseFeatures({
  features,
  product,
}: {
  features: CaseStudy["features"];
  product: string;
}) {
  const [active, setActive] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>("[data-i]") ?? []);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    items.forEach((it) => io.observe(it));
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      /* One feature's camera: a short look at the whole screen, then to each
         pin in turn, holding on each, and back out to the whole screen. */
      const tour = (
        i: number,
        cam: HTMLElement,
        item: HTMLElement,
        trigger: ScrollTrigger.Vars,
        edges: boolean,
      ) => {
        const f = features[i];
        const notes = f.notes ?? [];
        const pins = cam.querySelectorAll<HTMLElement>("[data-pin]");
        const keys = item.querySelectorAll<HTMLElement>("[data-note]");
        const device = f.img.kind === "device";
        const s = device ? 1.6 : 1.9;
        // Stay inside the screen's own edges, so it never shows a gap.
        const lim = device && !edges ? Infinity : ((s - 1) / 2) * 100;
        const aim = (v: number) => gsap.utils.clamp(-lim, lim, -s * (v - 0.5) * 100);
        const cur = { s: 1, x: 0, y: 0 };
        const arrive: number[] = [];
        const draw = () => {
          gsap.set(cam, { scale: cur.s, xPercent: cur.x, yPercent: cur.y });
          cam.style.setProperty("--inv", String(1 / cur.s));
        };
        const tl = gsap.timeline({
          scrollTrigger: { trigger: item, scrub: 0.8, ...trigger },
          onUpdate: () => {
            draw();
            const t = tl.time();
            const at = arrive.findIndex((a) => t >= a - 0.3 && t < a + HOLD + 0.3);
            pins.forEach((p, k) => p.toggleAttribute("data-on", t >= arrive[k] - 0.3));
            pins.forEach((p, k) => p.toggleAttribute("data-now", k === at));
            keys.forEach((n, k) => n.toggleAttribute("data-on", k === at));
          },
        });
        tl.to({}, { duration: HOLD });
        notes.forEach((n) => {
          tl.to(cur, { s, x: aim(n.x), y: aim(n.y), duration: MOVE, ease: EASE });
          arrive.push(tl.duration());
          tl.to({}, { duration: HOLD });
        });
        tl.to(cur, { s: 1, x: 0, y: 0, duration: MOVE, ease: EASE });
        tl.to({}, { duration: HOLD });
        draw();
      };
      mm.add(MOTION, () => {
        const shots = section.current?.querySelectorAll<HTMLElement>("[data-shot]") ?? [];
        const items = list.current?.querySelectorAll<HTMLElement>("[data-i]") ?? [];
        features.forEach((f, i) => {
          const cam = shots[i]?.querySelector<HTMLElement>("[data-cam]");
          if (!f.notes?.length || !cam || !items[i]) return;
          tour(i, cam, items[i], { start: "top center", end: "bottom center" }, false);
        });
      });
      /* Phones: each feature is held on screen, its own screen above its
         words, while the camera makes the same tour. */
      mm.add(PHONE, () => {
        const items = list.current?.querySelectorAll<HTMLElement>("[data-i]") ?? [];
        features.forEach((f, i) => {
          const item = items[i];
          const cam = item?.querySelector<HTMLElement>("[data-cam]");
          if (!f.notes?.length || !cam || !item) return;
          tour(i, cam, item, { start: "top top", end: "bottom bottom" }, true);
        });
      });
      return () => mm.revert();
    },
    { scope: section, dependencies: [features] },
  );

  return (
    <section ref={section} data-screen-label="07 Features" className={styles.features}>
      <div className={styles.fStage} aria-hidden="true">
        <div className={styles.fFrame}>
          {features.map((f, i) => (
            <div
              key={f.title}
              data-shot=""
              data-kind={f.img.kind}
              className={styles.fShot}
              data-on={active === i || undefined}
            >
              <Pinned f={f} product={product} sizes="(min-width: 900px) 90vw, 1px" />
            </div>
          ))}
        </div>
      </div>
      <ol ref={list} className={styles.fList}>
        {features.map((f, i) => (
          <li
            key={f.title}
            data-i={i}
            data-notes={f.notes?.length ? "" : undefined}
            className={styles.fItem}
            data-on={active === i || undefined}
            style={{ "--k": f.notes?.length ?? 0 } as React.CSSProperties}
          >
            <div className={styles.fHold}>
              <div className={styles.fStill}>
                <Pinned f={f} product={product} sizes="(min-width: 900px) 1px, 92vw" />
              </div>
              <div className={styles.fCopy}>
                <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                <h3 className={styles.fTitle}>{f.title}</h3>
                <p className={styles.fBody}>{f.body}</p>
                {f.notes && (
                  <ol className={styles.fNotes}>
                    {f.notes.map((n, k) => (
                      <li key={n.text} data-note="">
                        <span className={styles.fPinKey} aria-hidden="true">
                          {k + 1}
                        </span>
                        {n.text}
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
