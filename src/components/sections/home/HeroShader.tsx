"use client";

import { useEffect, useRef } from "react";
import { THEME_EVENT } from "@/components/ui/ThemeToggle";

/*
 * The hero's background: plum silk, folds of satin lit from the upper right,
 * with moving film grain. It recreates the earlier ShaderGradient look in one
 * small fragment shader on a flat quad, so there is no 3D sphere whose edge
 * could show as a grey band. Every pixel mixes the page's ground (--night)
 * with the theme colours (--shader-1..3); light theme is lilac silk on paper.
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

// The silk's surface: two slow layers of folds along a diagonal. Built from
// sines, not noise, so the folds stay large and smooth like satin.
float silk(vec2 q, float t) {
  return sin(q.x * 2.4 + 1.5 * sin(q.y * 1.1 + t * 0.8) + 0.9 * sin(q.x * 1.2 - t * 0.55))
    + 0.45 * sin(q.x * 4.6 + 1.8 * sin(q.y * 0.8 - t * 0.5) + 1.7);
}

void main() {
  vec2 fc = gl_FragCoord.xy;
  vec2 uv = fc / uRes;
  float t = uTime * 0.06;

  // Silk folds seen at a slant, lit like satin: the shading comes from the
  // surface's slope, so the light rolls over each fold as it moves.
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  vec2 r = mat2(0.6967, -0.7174, 0.7174, 0.6967) * p;
  float e = 0.002;
  float h0 = silk(r, t);
  float hx = silk(r + vec2(e, 0.0), t);
  float hy = silk(r + vec2(0.0, e), t);
  vec3 nrm = normalize(vec3(-(hx - h0) / e * 0.16, -(hy - h0) / e * 0.16, 1.0));

  // The light leans a little toward the pointer when there is one.
  vec2 lean = clamp((uPointer / uRes - 0.5) * 2.0, -1.0, 1.0) * uPointerOn;
  vec3 ld = normalize(vec3(0.55 + lean.x * 0.35, 0.7 + lean.y * 0.35, 0.55));
  float dif = clamp(dot(nrm, ld), 0.0, 1.0);
  float spec = pow(clamp(dot(reflect(-ld, nrm), vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 18.0);
  float lit = smoothstep(0.25, 0.97, dif);

  // The light gathers to the upper right; the headline's corner stays deep.
  float g = smoothstep(1.75, 0.05, length((uv - vec2(1.02, 1.0)) * vec2(1.0, 1.15)));

  vec3 col;
  if (uLight > 0.5) {
    // Daylight: lilac silk with paper-white sheens and a blush of peach.
    vec3 c = mix(uC2 * 0.92, mix(uC2, uBg, 0.55), smoothstep(0.2, 0.85, lit));
    c = mix(c, uC1, smoothstep(0.35, 0.7, h0 * 0.5 + 0.5) * 0.35);
    c = mix(c, uBg, spec * 0.6);
    col = mix(uBg, c, 0.35 + 0.6 * g);
  } else {
    // Night: plum silk, its crests catching a pale violet.
    col = mix(uBg, uC2, g * 0.85);
    col = mix(col, uC1, g * smoothstep(0.05, 0.8, lit) * 0.8);
    col = mix(col, uC3, g * pow(lit, 3.0) * 0.45 + spec * g * 0.2);
  }

  // Film grain that moves, as the old shader's did: a fresh pattern about
  // 18 times a second, centred on zero so it adds texture and never greys.
  float grain = grainHash(fc + floor(uTime * 18.0) * vec2(113.0, 71.0)) - 0.5;
  col += grain * (uLight > 0.5 ? 0.045 : 0.07);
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
    // Pointer in canvas pixels (y up): where it is, and where the light has eased to.
    const target = { x: 0, y: 0, on: 0 };
    const at = { x: 0, y: 0, on: 0 };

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
        ["uRes", "uTime", "uLight", "uBg", "uC1", "uC2", "uC3", "uPointer", "uPointerOn"].map((k) => [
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
      // Critically damped easing: the light follows the pointer without overshoot.
      at.x += (target.x - at.x) * 0.05;
      at.y += (target.y - at.y) * 0.05;
      at.on += (target.on - at.on) * 0.04;
      gl.uniform2f(u.uPointer, at.x, at.y);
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

    // A mouse over the hero leans the light toward it (touch has no hover).
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = r.bottom - e.clientY;
      const inside = x >= 0 && x <= r.width && y >= 0 && y <= r.height;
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
