"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/motion";
import styles from "./CareersBadge.module.css";

type P = { x: number; y: number; px: number; py: number };

/**
 * Your PSQUARE badge: an ID card on a lanyard that hangs in the section and
 * can be grabbed, swung and thrown; it springs back and settles. The strap is
 * a short rope (verlet points pinned at the top) drawn on a canvas; the card
 * is a rigid body on its end, so it swings as a pendulum, tilting in depth as
 * it moves. The simulation sleeps when the card is still. Choosing a team
 * prints it on the card. Reduced motion: the card simply hangs.
 */
export function CareersBadge({
  title,
  lead,
  teams,
  cta,
  href,
  nameLine,
  place,
}: {
  title: [string, string];
  lead: string;
  teams: string[];
  cta: string;
  href: string;
  nameLine: [string, string];
  place: string;
}) {
  const [team, setTeam] = useState(teams[0]);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const st = stage.current!;
    const cv = canvas.current!;
    const el = card.current!;
    const ctx = cv.getContext("2d")!;
    const still = prefersReducedMotion();
    // The strap's colours come from the theme tokens.
    const css = getComputedStyle(st);
    const tok = (n: string) => css.getPropertyValue(n).trim();
    const edge = tok("--night-border"),
      band = tok("--night-surface"),
      ring = tok("--night-body");

    let W = 0,
      H = 0,
      dpr = 1,
      cardW = 0,
      cardH = 0,
      seg = 0;
    const N = 9; // strap points (the first is pinned)
    let pts: P[] = [];
    let a: P, b: P; // the card: a = clip at its top, b = the middle of its foot
    // t: how far down the card it was grabbed (0 = the clip, 1 = the foot).
    let drag: { t: number; id: number } | null = null;
    let target = { x: 0, y: 0 };
    let raf = 0,
      awake = false,
      calm = 0,
      inView = true;

    const layout = () => {
      const r = st.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cardW = el.offsetWidth;
      cardH = el.offsetHeight;
      seg = Math.max(12, (H - cardH) * 0.62 / (N - 1));
      const x0 = W / 2;
      pts = Array.from({ length: N }, (_, i) => ({ x: x0, y: i * seg, px: x0, py: i * seg }));
      const top = (N - 1) * seg;
      a = { x: x0, y: top, px: x0, py: top };
      b = { x: x0, y: top + cardH, px: x0, py: top + cardH };
      // A little sway to start, so it arrives alive.
      if (!still) {
        b.px -= 10;
        a.px -= 4;
      }
    };

    const stepPoint = (p: P, g: number) => {
      const vx = (p.x - p.px) * 0.985;
      const vy = (p.y - p.py) * 0.985;
      p.px = p.x;
      p.py = p.y;
      p.x += vx;
      p.y += vy + g;
    };
    const link = (p: P, q: P, len: number, wp: number, wq: number) => {
      const dx = q.x - p.x,
        dy = q.y - p.y;
      const d = Math.hypot(dx, dy) || 1;
      const k = (d - len) / d / (wp + wq);
      p.x += dx * k * wp;
      p.y += dy * k * wp;
      q.x -= dx * k * wq;
      q.y -= dy * k * wq;
    };

    // Where the grabbed spot should be: the pointer, but never further from
    // the anchor than the strap and the card allow.
    const reach = () => {
      const max = (N - 1) * seg + seg * 0.6 + cardH * (drag ? drag.t : 0);
      const dx = target.x - W / 2,
        dy = target.y;
      const d = Math.hypot(dx, dy) || 1;
      return d <= max ? target : { x: W / 2 + (dx / d) * max, y: (dy / d) * max };
    };
    const hold = () => {
      if (!drag) return;
      const to = reach();
      const gx = a.x + (b.x - a.x) * drag.t,
        gy = a.y + (b.y - a.y) * drag.t;
      a.x += to.x - gx;
      a.y += to.y - gy;
      b.x += to.x - gx;
      b.y += to.y - gy;
    };
    const cap = (p: P, m: number) => {
      const vx = p.x - p.px,
        vy = p.y - p.py;
      const v = Math.hypot(vx, vy);
      if (v > m) {
        p.px = p.x - (vx / v) * m;
        p.py = p.y - (vy / v) * m;
      }
    };

    const simulate = () => {
      const g = 0.55;
      for (let i = 1; i < N; i++) stepPoint(pts[i], g);
      stepPoint(a, g);
      stepPoint(b, g * 1.6);
      for (let it = 0; it < 16; it++) {
        pts[0].x = W / 2;
        pts[0].y = 0;
        for (let i = 0; i < N - 1; i++) link(pts[i], pts[i + 1], seg, i === 0 ? 0 : 1, 1);
        // Held, the card leads and the strap follows; let go, they share.
        link(pts[N - 1], a, seg * 0.6, 1, drag ? 0 : 1);
        link(a, b, cardH, 1, 1);
        hold();
      }
      // A hard throw still reads as a throw, not a teleport.
      for (const p of [a, b]) cap(p, 46);
      for (let i = 1; i < N; i++) cap(pts[i], 46);
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      // The strap: a dark band with a fine light edge, through the rope's points.
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y - 20);
        for (let i = 0; i < N - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2,
            my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(a.x, a.y);
      };
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      path();
      ctx.strokeStyle = edge;
      ctx.lineWidth = 18;
      ctx.stroke();
      path();
      ctx.strokeStyle = band;
      ctx.lineWidth = 16;
      ctx.stroke();
      // The clip: a small steel ring at the card's top.
      ctx.beginPath();
      ctx.arc(a.x, a.y, 9, 0, Math.PI * 2);
      ctx.strokeStyle = ring;
      ctx.lineWidth = 3;
      ctx.stroke();

      const ang = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
      const vx = (a.x - a.px + b.x - b.px) / 2;
      const tilt = Math.max(-28, Math.min(28, vx * 2.2));
      el.style.transform = `translate3d(${a.x - cardW / 2}px, ${a.y}px, 0) rotate(${ang}rad) rotateY(${tilt}deg)`;
      return Math.abs(b.x - b.px) + Math.abs(b.y - b.py) + Math.abs(a.x - a.px) + Math.abs(a.y - a.py);
    };

    const frame = () => {
      simulate();
      const motion = draw();
      calm = motion < 0.05 && !drag ? calm + 1 : 0;
      if (calm > 40 || !inView) {
        awake = false;
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (still || awake) return;
      awake = true;
      calm = 0;
      raf = requestAnimationFrame(frame);
    };

    layout();
    if (still) draw();
    else wake();

    const local = (e: PointerEvent) => {
      const r = st.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const down = (e: PointerEvent) => {
      if (still) return;
      if (drag) return; // one finger at a time
      const p = local(e);
      const ax = b.x - a.x,
        ay = b.y - a.y;
      const t = ((p.x - a.x) * ax + (p.y - a.y) * ay) / (ax * ax + ay * ay || 1);
      drag = { t: Math.max(0, Math.min(1, t)), id: e.pointerId };
      target = p;
      el.setPointerCapture(e.pointerId);
      el.dataset.grab = "";
      wake();
    };
    const move = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      target = local(e);
    };
    const up = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag = null;
      delete el.dataset.grab;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    const ro = new ResizeObserver(() => {
      layout();
      if (still) draw();
      else wake();
    });
    ro.observe(st);
    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView) wake();
    });
    io.observe(st);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <section data-screen-label="03 Your badge" data-noband="" data-nav-dark="" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.copy}>
          <h2 className={styles.h2}>
            <span>{title[0]}</span> <span className={styles.dim}>{title[1]}</span>
          </h2>
          <p className={styles.lead}>{lead}</p>
          <div role="group" aria-label="Choose a team for your badge" className={styles.teams}>
            {teams.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={team === t}
                className={styles.team}
                onClick={() => setTeam(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <a href={href} className={styles.cta}>
            {cta}
          </a>
        </div>

        <div ref={stage} className={styles.stage}>
          <canvas ref={canvas} aria-hidden="true" className={styles.strap} />
          <div
            ref={card}
            className={styles.card}
            role="img"
            aria-label={`Your PSQUARE badge: ${nameLine.join(" ")}, ${team} team, ${place}`}
          >
            <div className={styles.face}>
              <div className={styles.art} aria-hidden="true">
                <Image src="/media/company/hero-light-top.webp" alt="" fill sizes="320px" className={styles.artImg} />
                <Image src="/media/company/hero-light-bottom.webp" alt="" fill sizes="320px" className={styles.artImg} />
              </div>
              <span aria-hidden="true" className={styles.slot} />
              <div className={styles.brand} aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/psquare-mark.svg" alt="" className={styles.mark} />
                <span>PSQUARE COMPANY</span>
              </div>
              <div className={styles.who} aria-hidden="true">
                <span className={styles.name}>
                  {nameLine[0]}
                  <br />
                  {nameLine[1]}
                </span>
                <span className={styles.role}>{team}</span>
              </div>
              <div className={styles.foot} aria-hidden="true">
                <span>{place}</span>
                <span>Team member</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
