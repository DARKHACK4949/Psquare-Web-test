"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT } from "@/components/ui/ThemeToggle";

/*
 * The hero's background: a slow field of light drawn by one small fragment
 * shader on a flat full-screen quad. It has no geometry, camera or lighting,
 * so nothing can show an edge or go grey: every pixel is a mix of the page's
 * ground (--night) and the three theme colours (--shader-1..3).
 *
 * Both themes: light gathers at the upper right with a ribbon sweeping
 * through it. Dark is plum; light is a lilac wash on paper with peach and
 * sky drifting through it. Both carry moving film grain.
 */

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uLight;
uniform vec3 uBg;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec2 uPointer;
uniform vec2 uTrail;
uniform float uPointerOn;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
// Even, pattern-free noise for grain and dither (Dave Hoskins' hash12).
float grainHash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

// The ambient light: gathers to the upper right and drifts, with a slow sweep
// along the mark's 45-degree slant.
float light(vec2 uv, float t) {
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  float n = fbm(p * 1.1 + vec2(t * 0.6, -t * 0.4));
  float g = smoothstep(1.3, 0.05, length((uv - vec2(1.0, 0.95)) * vec2(1.0, 1.2)));
  float s = dot(uv - vec2(0.75 + 0.18 * sin(t * 1.3), 0.7), vec2(0.7071));
  return g * (0.45 + 0.55 * n) + exp(-s * s / 0.03) * g * 0.6;
}
// Distance from p to the segment ab: the pointer and its lagging trail.
float seg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  float t = uTime * 0.045;

  // A field of small squares, the P-square, each lit by the passing light.
  float cs = uRes.x < 700.0 ? 26.0 : 34.0;
  vec2 cell = floor(fc / cs);
  vec2 f = fract(fc / cs) - 0.5;
  vec2 cc = (cell + 0.5) * cs;
  float L = light(cc / uRes, t);
  float r = grainHash(cell * 7.1);
  float tw = 0.6 + 0.4 * sin(uTime * 0.8 + r * 6.283);

  // The pointer lights the squares around it, with a short trail behind.
  float dm = seg(cc, uPointer, uTrail);
  float P = uPointerOn * exp(-dm * dm / 9000.0) * (0.55 + 0.45 * r);

  float on = clamp(smoothstep(0.2, 1.0, L * tw) * 0.85 + P, 0.0, 1.0);
  float d = max(abs(f.x), abs(f.y));
  float sq = smoothstep(0.33, 0.315, d);
  float ring = smoothstep(0.33, 0.32, d) - smoothstep(0.305, 0.295, d);

  vec3 c;
  if (uLight > 0.5) {
    // Daylight: lilac squares only, pale to full; mixing peach and sky in a
    // single square turns it grey.
    c = mix(mix(uBg, uC2, 0.45), uC2 * 0.9, on);
  } else {
    c = mix(uC2, uC1, on);
    c = mix(c, uC3, smoothstep(0.8, 1.3, L * tw + P * 0.6) * 0.6);
  }
  vec3 col = mix(uBg, c, sq * on * 0.95);
  // Every square's outline, faint, so the grid is there before it is lit.
  col = mix(col, uLight > 0.5 ? uC2 : uC1, ring * (0.05 + 0.25 * L + 0.4 * P));

  float grain = grainHash(fc + floor(uTime * 18.0) * vec2(113.0, 71.0)) - 0.5;
  col += grain * (uLight > 0.5 ? 0.03 : 0.04);
  col += (grainHash(fc + 517.0) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

function rgb(css: string, fallback: [number, number, number]): [number, number, number] {
  const m = css.trim().match(/^#([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const v = parseInt(m[1], 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export default function HeroShader({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let gl: WebGLRenderingContext | null = null;
    let u: Record<string, WebGLUniformLocation | null> = {};
    let raf = 0;
    let onScreen = true;
    let shown = false;
    const start = performance.now();
    // Pointer in canvas pixels (y up): where it is, the eased light, and a slower trail.
    const target = { x: -9999, y: -9999, on: 0 };
    const at = { x: -9999, y: -9999, on: 0 };
    const trail = { x: -9999, y: -9999 };

    const init = () => {
      gl = canvas.getContext("webgl", { antialias: false, alpha: false, depth: false });
      if (!gl) return false;
      const compile = (type: number, src: string) => {
        const s = gl!.createShader(type)!;
        gl!.shaderSource(s, src);
        gl!.compileShader(s);
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      u = Object.fromEntries(
        ["uRes", "uTime", "uLight", "uBg", "uC1", "uC2", "uC3", "uPointer", "uTrail", "uPointerOn"].map((k) => [
          k,
          gl!.getUniformLocation(prog, k),
        ]),
      );
      colours();
      return true;
    };

    // Reads the theme's colours; called again whenever the theme changes.
    const colours = () => {
      if (!gl) return;
      const cs = getComputedStyle(document.documentElement);
      const light = document.documentElement.dataset.theme === "light";
      const get = (n: string) => cs.getPropertyValue(n);
      gl.uniform1f(u.uLight, light ? 1 : 0);
      gl.uniform3fv(u.uBg, rgb(get("--night"), light ? [0.98, 0.98, 0.97] : [0.06, 0.055, 0.075]));
      gl.uniform3fv(u.uC1, rgb(get("--shader-1"), [0.42, 0.17, 0.57]));
      gl.uniform3fv(u.uC2, rgb(get("--shader-2"), [0.11, 0.05, 0.15]));
      gl.uniform3fv(u.uC3, rgb(get("--shader-3"), [0.78, 0.63, 0.87]));
      if (still) draw();
    };

    const draw = () => {
      if (!gl || gl.isContextLost()) return;
      // Soft gradients need no more than one pixel per CSS pixel.
      const w = Math.max(1, Math.round(canvas.clientWidth));
      const h = Math.max(1, Math.round(canvas.clientHeight));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(u.uRes, w, h);
      at.x += (target.x - at.x) * 0.25;
      at.y += (target.y - at.y) * 0.25;
      at.on += (target.on - at.on) * 0.06;
      trail.x += (at.x - trail.x) * 0.06;
      trail.y += (at.y - trail.y) * 0.06;
      gl.uniform2f(u.uPointer, at.x, at.y);
      gl.uniform2f(u.uTrail, trail.x, trail.y);
      gl.uniform1f(u.uPointerOn, still ? 0 : at.on);
      // Reduced motion: one still frame, part way into the drift.
      gl.uniform1f(u.uTime, still ? 40 : 40 + (performance.now() - start) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!shown) {
        shown = true;
        canvas.dataset.on = "";
      }
    };

    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    const run = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (still) draw();
      else if (onScreen && !document.hidden) raf = requestAnimationFrame(loop);
    };

    if (!init()) return;
    run();

    // Only draws while the hero is near the screen and the tab is visible.
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        run();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(() => still && draw());
    ro.observe(canvas);
    document.addEventListener("visibilitychange", run);
    window.addEventListener(THEME_EVENT, colours);

    // A mouse over the hero lights the squares around it (touch has no hover).
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = r.bottom - e.clientY;
      const inside = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
      if (inside && target.on === 0) {
        // Enter: the light starts where the pointer is, not where it left.
        at.x = trail.x = x;
        at.y = trail.y = y;
      }
      target.x = x;
      target.y = y;
      target.on = inside ? 1 : 0;
    };
    const leave = () => (target.on = 0);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);

    // A lost context (GPU reset, too many tabs) is rebuilt as it was.
    const lost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const restored = () => {
      if (init()) run();
    };
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restored);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener(THEME_EVENT, colours);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
