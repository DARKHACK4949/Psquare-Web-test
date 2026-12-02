"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { prefersReducedMotion } from "@/lib/motion";
import type { Badge3D } from "./badge3d";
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
  const hardwareFront = useRef<HTMLImageElement>(null);
  const teamNow = useRef(teams[0]);
  const words = useRef({ nameLine, place });
  const api = useRef<{ team: (t: string) => void } | null>(null);
  useEffect(() => {
    teamNow.current = team;
    api.current?.team(team);
  }, [team]);

  useEffect(() => {
    const st = stage.current!;
    const cv = canvas.current!;
    const el = card.current!;
    const ctx = cv.getContext("2d")!;
    const still = prefersReducedMotion();
    // The strap's colours come from the theme tokens.
    const css = getComputedStyle(st);
    const tok = (n: string) => css.getPropertyValue(n).trim();
    const satin = tok("--night-surface"),
      light = tok("--night-text"),
      shade = tok("--night");
    // The hardware (end cap, ring, clasp) is a photograph, 130 × 336 px, whose
    // top centre is where the strap goes in and whose hook bottoms out at
    // y = 325. Everything is scaled from the strap's width (105 px in it).
    const BAND = 48; // strap width
    const HW = BAND / 105;
    const HW_W = 130 * HW,
      HW_H = 336 * HW;
    let CLASP = 325 * HW; // strap end to the hook in the card's slot (3D: its own)
    const SLOT = 17; // where the card's slot sits below its top edge
    const hwFront = hardwareFront.current!;
    for (const im of [hwFront]) {
      im.style.width = `${HW_W}px`;
      im.style.height = `${HW_H}px`;
      im.style.transformOrigin = `${HW_W / 2}px 0`;
    }
    // The clasp hangs in front of the card and its loop drops into the slot:
    // everything below the middle of the slot is through it, out of sight.
    hwFront.style.clipPath = `inset(0 0 ${HW_H - CLASP - 3}px 0)`;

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
    let view: Badge3D | null = null;
    let viewSize = "";
    let disposed = false;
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
      view?.resize(W, H);
      seg = Math.max(12, ((H - cardH) * 0.62 - CLASP) / (N - 1));
      el.style.transformOrigin = `50% ${SLOT}px`;
      const x0 = W / 2;
      pts = Array.from({ length: N }, (_, i) => ({ x: x0, y: i * seg, px: x0, py: i * seg }));
      const top = (N - 1) * seg + CLASP;
      a = { x: x0, y: top, px: x0, py: top };
      b = { x: x0, y: top + cardH - SLOT, px: x0, py: top + cardH - SLOT };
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
      const max = (N - 1) * seg + CLASP + cardH * (drag ? drag.t : 0);
      const dx = target.x - W / 2,
        dy = Math.max(target.y, 140);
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
        link(pts[N - 1], a, CLASP, 1, drag ? 0 : 1);
        link(a, b, cardH - SLOT, 1, 1);
        hold();
      }
      // A soft ceiling: thrown up, the card bounces off the top of the
      // stage instead of leaving it.
      for (const p of [a, b]) {
        const top = 36;
        if (p.y < top) {
          const vy = p.y - p.py;
          p.y = top;
          p.py = top + vy * 0.4;
        }
      }
      // A hard throw still reads as a throw, not a teleport.
      for (const p of [a, b]) cap(p, 46);
      for (let i = 1; i < N; i++) cap(pts[i], 46);
    };

    // The strap's centre line as a dense polyline, from above the stage to
    // the fold at the clasp: the rope's points smoothed with quadratic curves.
    // The strap's centre line as a dense polyline, from above the stage to
    // the end cap: the rope's points smoothed with quadratic curves.
    const centreLine = () => {
      const out: { x: number; y: number }[] = [{ x: pts[0].x, y: pts[0].y - 40 }];
      let sx = pts[0].x,
        sy = pts[0].y;
      out.push({ x: sx, y: sy });
      for (let i = 0; i < N - 1; i++) {
        const ex = i === N - 2 ? pts[N - 1].x : (pts[i].x + pts[i + 1].x) / 2;
        const ey = i === N - 2 ? pts[N - 1].y : (pts[i].y + pts[i + 1].y) / 2;
        const cx = i === 0 ? sx : pts[i].x,
          cy = i === 0 ? sy : pts[i].y;
        for (let k = 1; k <= 10; k++) {
          const t = k / 10,
            u = 1 - t;
          out.push({ x: u * u * sx + 2 * u * t * cx + t * t * ex, y: u * u * sy + 2 * u * t * cy + t * t * ey });
        }
        sx = ex;
        sy = ey;
      }
      return out;
    };

    // The satin strap, woven once into a long straight strip: graphite with
    // large tonal diagonals, a fine weave, a sheen down the middle and darker
    // rolled edges. It is then laid along the curve slice by slice, so the
    // pattern stays on the fabric as it bends.
    let tex: HTMLCanvasElement | null = null;
    const TEX_SCALE = 2;
    const weave = (len: number) => {
      const c = document.createElement("canvas");
      c.width = Math.ceil(BAND * TEX_SCALE);
      c.height = Math.ceil(len * TEX_SCALE);
      const g = c.getContext("2d")!;
      g.scale(TEX_SCALE, TEX_SCALE);
      g.fillStyle = satin;
      g.fillRect(0, 0, BAND, len);
      // Tonal diagonals, like the slashes of the mark, two tones, alternating.
      const step = BAND * 2.6;
      for (let y = -BAND * 2, i = 0; y < len + BAND; y += step, i++) {
        g.save();
        g.globalAlpha = i % 2 ? 0.1 : 0.055;
        g.fillStyle = light;
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(BAND, y + BAND * 0.75);
        g.lineTo(BAND, y + BAND * 0.75 + BAND * 0.9);
        g.lineTo(0, y + BAND * 0.9);
        g.closePath();
        g.fill();
        g.restore();
      }
      // The weave: fine cross threads.
      g.save();
      for (let y = 0; y < len; y += 1.5) {
        g.globalAlpha = 0.16;
        g.fillStyle = shade;
        g.fillRect(0, y, BAND, 0.5);
      }
      g.restore();
      // Rolled edges darker, a satin sheen just off centre.
      const across = g.createLinearGradient(0, 0, BAND, 0);
      across.addColorStop(0, shade);
      across.addColorStop(0.12, "transparent");
      across.addColorStop(0.88, "transparent");
      across.addColorStop(1, shade);
      g.save();
      g.globalAlpha = 0.7;
      g.fillStyle = across;
      g.fillRect(0, 0, BAND, len);
      g.restore();
      const sheen = g.createLinearGradient(0, 0, BAND, 0);
      sheen.addColorStop(0.2, "transparent");
      sheen.addColorStop(0.42, light);
      sheen.addColorStop(0.62, "transparent");
      g.save();
      g.globalAlpha = 0.06;
      g.fillStyle = sheen;
      g.fillRect(0, 0, BAND, len);
      g.restore();
      // A fine bright selvedge on each edge.
      g.save();
      g.globalAlpha = 0.16;
      g.fillStyle = light;
      g.fillRect(0.5, 0, 0.75, len);
      g.fillRect(BAND - 1.25, 0, 0.75, len);
      g.restore();
      return c;
    };

    const drawStrap = () => {
      const line = centreLine();
      let total = 0;
      for (let i = 1; i < line.length; i++) total += Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y);
      if (!tex || tex.height < (total + 80) * TEX_SCALE) tex = weave(total + 200);
      // Its shadow on the night behind.
      ctx.save();
      ctx.globalAlpha = 0.55;
      ctx.translate(8, 12);
      ctx.beginPath();
      ctx.moveTo(line[0].x, line[0].y);
      for (const q of line) ctx.lineTo(q.x, q.y);
      ctx.strokeStyle = shade;
      ctx.lineWidth = BAND + 4;
      ctx.filter = "blur(6px)";
      ctx.stroke();
      ctx.restore();
      // The fabric, slice by slice. Each slice is a sliver of the strip,
      // turned to its own direction, overlapping the next a little.
      let walked = 0;
      for (let i = 1; i < line.length; i++) {
        const p0 = line[i - 1],
          p1 = line[i];
        const l = Math.hypot(p1.x - p0.x, p1.y - p0.y);
        if (l < 0.01) continue;
        ctx.save();
        ctx.translate(p0.x, p0.y);
        ctx.rotate(Math.atan2(p1.y - p0.y, p1.x - p0.x) - Math.PI / 2);
        ctx.drawImage(tex, 0, walked * TEX_SCALE, tex.width, (l + 1) * TEX_SCALE, -BAND / 2, 0, BAND, l + 1);
        ctx.restore();
        walked += l;
      }
    };

    const placeHardware = () => {
      const e = pts[N - 1];
      const ang = Math.atan2(a.y - e.y, a.x - e.x) - Math.PI / 2;
      const t = `translate3d(${e.x - HW_W / 2}px, ${e.y}px, 0) rotate(${ang}rad)`;
      hwFront.style.transform = t;
    };

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      if (!view) {
        drawStrap();
        placeHardware();
      }

      const ang = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2;
      const vx = (a.x - a.px + b.x - b.px) / 2;
      const tilt = Math.max(-28, Math.min(28, vx * 2.2));
      el.style.transform = `translate3d(${a.x - cardW / 2}px, ${a.y - SLOT}px, 0) rotate(${ang}rad) rotateY(${tilt}deg)`;
      view?.render({ line: centreLine(), e: pts[N - 1], a, angle: ang, tilt });
      return Math.abs(b.x - b.px) + Math.abs(b.y - b.py) + Math.abs(a.x - a.px) + Math.abs(a.y - a.py);
    };

    // The physics steps at a fixed 60 per second whatever the screen's
    // refresh rate, catching up (a few steps at most) on slow frames.
    const STEP = 1000 / 60;
    let last = 0,
      acc = 0;
    const frame = (now: number) => {
      acc += Math.min(100, now - (last || now - STEP));
      last = now;
      for (let n = 0; acc >= STEP && n < 6; n++) {
        simulate();
        acc -= STEP;
      }
      if (acc > STEP) acc = 0;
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
      last = 0;
      acc = 0;
      raf = requestAnimationFrame(frame);
    };

    // The real 3D badge loads when the section comes near; until then (or
    // without WebGL) the flat drawing stands in.
    const palette = () => ({
      night: tok("--night"),
      surface: tok("--night-surface"),
      line: tok("--night-line"),
      text: tok("--night-text"),
      body: tok("--night-body"),
      muted: tok("--night-muted"),
      plum: tok("--plum"),
      displayFont: tok("--font-display"),
      sansFont: tok("--font-sans"),
    });
    let loading = false;
    const mount3d = async () => {
      if (loading || disposed) return;
      loading = true;
      try {
        if (!document.createElement("canvas").getContext("webgl2")) return;
        const m = await import("./badge3d");
        const size = `${el.offsetWidth}x${el.offsetHeight}`;
        const v = await m.createBadge3D(st, {
          cardW: el.offsetWidth,
          cardH: el.offsetHeight,
          slot: SLOT,
          team: teamNow.current,
          nameLine: words.current.nameLine,
          place: words.current.place,
          colors: palette(),
        });
        if (disposed) {
          v.dispose();
          return;
        }
        view?.dispose();
        view = v;
        viewSize = size;
        CLASP = m.CLASP_3D;
        layout();
        st.dataset.three = "";
        if (still) draw();
        else wake();
      } catch {
        // Stay with the flat drawing.
      } finally {
        loading = false;
      }
    };
    api.current = {
      team: (t: string) => {
        view?.setTeam(t);
        if (still || !awake) draw();
      },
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
      if (view && viewSize !== `${el.offsetWidth}x${el.offsetHeight}`) void mount3d();
      if (still) draw();
      else wake();
    });
    ro.observe(st);
    const io = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      if (inView) {
        if (!view) void mount3d();
        wake();
      }
    }, { rootMargin: "600px 0px" });
    io.observe(st);
    return () => {
      disposed = true;
      view?.dispose();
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
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={hardwareFront} src="/media/careers/clasp.webp" alt="" aria-hidden="true" className={styles.hwFront} />
        </div>
      </div>
    </section>
  );
}
