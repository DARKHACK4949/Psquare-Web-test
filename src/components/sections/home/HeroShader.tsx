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

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  float t = uTime * 0.045;

  // Domain-warped noise: the slow, folding drift of the field.
  vec2 q = vec2(fbm(p * 1.1 + vec2(0.0, t)), fbm(p * 1.1 + vec2(5.2, -t)));
  float n = fbm(p * 1.3 + q * 1.8 + vec2(t * 0.7, -t * 0.5));

  // A soft diagonal ribbon from the top centre to the lower right, bent by the noise.
  vec2 dir = normalize(vec2(0.62, -0.78));
  float d = dot(uv - vec2(0.62, 1.0), vec2(-dir.y, dir.x)) + (n - 0.5) * 0.34;
  float ribbon = exp(-d * d / 0.018);
  float core = exp(-d * d / 0.0035);

  // Light gathers to the upper right and fades out toward the headline.
  float glow = smoothstep(1.25, 0.1, length((uv - vec2(1.0, 0.95)) * vec2(1.0, 1.25)));
  glow *= 0.55 + 0.45 * n;

  // Film grain that moves, as the old shader's did: a fresh pattern about
  // 18 times a second, centred on zero so it adds texture and never greys.
  float grain = grainHash(gl_FragCoord.xy + floor(uTime * 18.0) * vec2(113.0, 71.0)) - 0.5;

  vec3 col;
  if (uLight > 0.5) {
    // Daylight: a lilac wash over the whole paper, the light gathering in the
    // upper right, with peach and sky drifting through it.
    vec3 m = mix(uC2, uC1, smoothstep(0.42, 0.78, n) * 0.55);
    m = mix(m, uC3, smoothstep(0.52, 0.85, q.x) * 0.45);
    col = mix(uBg, m, 0.2 + 0.18 * n + glow * 0.62);
    col = mix(col, uC2, ribbon * (0.25 + 0.75 * glow) * 0.45);
    col = mix(col, uBg, core * glow * 0.2);
    col += grain * 0.035;
  } else {
    // Night: a plum ribbon through the glow.
    col = mix(uBg, uC2, glow);
    col = mix(col, uC1, ribbon * (0.25 + 0.75 * glow) * 0.85);
    col = mix(col, uC3, core * glow * 0.32);
    col += grain * 0.045;
  }
  // Dither so the long, soft ramps never band.
  col += (grainHash(gl_FragCoord.xy + 517.0) - 0.5) / 255.0;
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
        ["uRes", "uTime", "uLight", "uBg", "uC1", "uC2", "uC3"].map((k) => [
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
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restored);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
