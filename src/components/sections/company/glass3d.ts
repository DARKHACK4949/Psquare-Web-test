import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The PSQUARE mark in coloured, frosted glass (three.js), built by the
 * Journey: the mark's outline is one extruded, bevelled shape, and each part
 * of it only exists where the Journey's lines have already drawn, so the glass
 * grows behind each year's bright point until the logo stands whole.
 *
 * The glass: a translucent body in the brand light's two colours (blue-violet
 * above, violet below), a soft frost, a bright rim where the surface turns
 * away, a clear coat for highlights and a faint iridescent film. The canvas is
 * transparent, so the page's own light (which grows year by year) shows
 * through it.
 *
 * Nothing renders on its own: the page reports how far each line has drawn,
 * the closing highlight's progress and the mark's place in the frame, and each
 * change draws one frame.
 */

export type Segment = { a: { x: number; y: number }; b: { x: number; y: number } };

export type GlassOpts = {
  /** The Journey's light, baked (the night one, whose streams are the saturated brand violets): its two colours are read from it. */
  light: string;
  /** The mark's outline (one fused shape), as SVG. */
  mark: string;
  /** The lines that build the mark, in the logo's own units. */
  segments: Segment[];
  /** The brand's deep accent (a touch of it deepens the violet on paper). */
  tint: string;
  paper: boolean;
};

export type Glass = {
  /** How far each line has drawn, 0 to 1, in the order of `segments`. */
  setDrawn: (drawn: number[]) => void;
  /** The closing highlight, 0 to 1. */
  setProgress: (p: number) => void;
  /** The mark's width as a share of the canvas's width. */
  setFit: (share: number) => void;
  /** Paper (light theme) or night: changes the glass's colours in place, no rebuild. */
  setPaper: (paper: boolean) => void;
  resize: () => void;
  dispose: () => void;
};

const UNITS = 4071.2; // the logo's own viewBox
const DEPTH = 150;
const BEVEL = 46;
/** How far glass reaches from a drawn line, in logo units (bars are ~250 wide, plus their round ends). */
const REACH = 200;
const MAX_SEGS = 16;

async function markGeometry(src: string) {
  const text = await (await fetch(src)).text();
  const data = new SVGLoader().parse(text);
  const parts: THREE.BufferGeometry[] = [];
  for (const path of data.paths) {
    for (const shape of path.toShapes()) {
      parts.push(
        new THREE.ExtrudeGeometry(shape, {
          depth: DEPTH,
          bevelEnabled: true,
          bevelThickness: BEVEL,
          bevelSize: BEVEL * 0.9,
          // Grow the bevel inward, so the glass keeps the mark's exact outline.
          bevelOffset: -BEVEL * 0.9,
          bevelSegments: 10,
          curveSegments: 28,
        }),
      );
    }
  }
  const g = mergeGeometries(parts)!;
  parts.forEach((p) => p.dispose());
  // SVG's y runs down; centre the mark on the origin, facing the camera.
  g.scale(1 / UNITS, -1 / UNITS, 1 / UNITS);
  g.computeBoundingBox();
  const c = new THREE.Vector3();
  g.boundingBox!.getCenter(c);
  g.translate(-c.x, -c.y, -c.z);
  g.computeVertexNormals();
  return { geometry: g, centre: c };
}

/** Any CSS colour (oklch included) as a hex three.js can read, via one painted pixel. */
export function cssColor(value: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d")!;
  x.fillStyle = value;
  x.fillRect(0, 0, 1, 1);
  const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

/**
 * The brand light's two colours, read from the baked light itself: the most
 * coloured pixel in its upper right (the blue-violet stream) and in its lower
 * left (the violet one).
 */
function streamColours(img: HTMLImageElement) {
  const n = 64;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d")!;
  x.drawImage(img, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data;
  const best = (x0: number, y0: number, x1: number, y1: number) => {
    let top = -1;
    let col = new THREE.Color();
    for (let y = y0; y < y1; y++)
      for (let xx = x0; xx < x1; xx++) {
        const i = (y * n + xx) * 4;
        const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        if (chroma > top) {
          top = chroma;
          col = new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
        }
      }
    return col;
  };
  return { upper: best(n / 2, 0, n, n / 2), lower: best(0, n / 2, n / 2, n) };
}

/**
 * The studio the glass mirrors: the neutral room (soft white key light) with
 * long panels in the brand light's colours, so its edges catch violet and blue.
 */
function studio(upper: THREE.Color, lower: THREE.Color) {
  const room = new RoomEnvironment();
  const panel = (c: THREE.Color, k: number, pos: [number, number, number]) => {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(9, 3),
      new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k) }),
    );
    p.position.set(...pos);
    p.lookAt(0, 0, 0);
    room.add(p);
  };
  panel(upper, 10, [5, 6, 4]);
  panel(lower, 10, [-6, -5, 4]);
  return room;
}

export async function mountGlass(canvas: HTMLCanvasElement, o: GlassOpts): Promise<Glass> {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const [{ geometry, centre }, lightImg] = await Promise.all([
    markGeometry(o.mark),
    loadImage(o.light),
  ]);

  const { upper, lower } = streamColours(lightImg);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio(upper, lower);
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;

  // The glass's two colours: the light's, lifted toward white at night (lit
  // glass); on paper the light's own saturated violets (jewel-toned, not
  // greyed toward the deep accent), so it holds at least 3:1 against the page
  // (WCAG non-text contrast) and still reads as clear, lit glass.
  const deep = new THREE.Color(o.tint);
  const white = new THREE.Color(1, 1, 1);
  const look = (paper: boolean) => ({
    top: paper ? upper.clone().lerp(white, 0.1) : upper.clone().lerp(white, 0.08),
    bottom: paper ? lower.clone().lerp(deep, 0.12) : lower.clone(),
    rim: paper ? upper.clone().lerp(white, 0.55) : upper.clone().lerp(white, 0.6),
    rimK: paper ? 0.6 : 1.7,
    // Kept low: a strong core reads as a bright line down each bar.
    coreK: paper ? 0.25 : 0.45,
    roughness: paper ? 0.14 : 0.22,
    opacity: paper ? 0.78 : 0.36,
    env: paper ? 0.55 : 1.8,
  });
  const first = look(o.paper);

  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: first.roughness,
    transparent: true,
    opacity: first.opacity,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    specularIntensity: 1,
    iridescence: 0.45,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [200, 420],
    side: THREE.FrontSide,
    depthWrite: true,
  });
  scene.environmentIntensity = first.env;

  const segA = Array.from({ length: MAX_SEGS }, () => new THREE.Vector2());
  const segB = Array.from({ length: MAX_SEGS }, () => new THREE.Vector2());
  o.segments.slice(0, MAX_SEGS).forEach((s, i) => {
    segA[i].set(s.a.x, s.a.y);
    segB[i].set(s.a.x, s.a.y);
  });
  const u = {
    uSegA: { value: segA },
    uSegB: { value: segB },
    uCount: { value: Math.min(o.segments.length, MAX_SEGS) },
    uCentre: { value: new THREE.Vector2(centre.x, centre.y) },
    uTop: { value: first.top },
    uBottom: { value: first.bottom },
    uRim: { value: first.rim },
    uRimK: { value: first.rimK },
    uCoreK: { value: first.coreK },
  };

  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vMark;\nuniform vec2 uCentre;")
      .replace(
        "#include <begin_vertex>",
        // Back to the logo's own units (y down), where the lines are defined.
        `#include <begin_vertex>
        vMark = vec2((position.x + uCentre.x) * ${UNITS.toFixed(1)}, -(position.y + uCentre.y) * ${UNITS.toFixed(1)});`,
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec2 vMark;
        uniform vec2 uSegA[${MAX_SEGS}];
        uniform vec2 uSegB[${MAX_SEGS}];
        uniform int uCount;
        uniform vec3 uTop;
        uniform vec3 uBottom;
        uniform vec3 uRim;
        uniform float uRimK;
        uniform float uCoreK;
        float segDist(vec2 p, vec2 a, vec2 b) {
          vec2 ab = b - a;
          float l = dot(ab, ab);
          float t = l > 0.0 ? clamp(dot(p - a, ab) / l, 0.0, 1.0) : 0.0;
          return length(p - (a + ab * t));
        }`,
      )
      .replace(
        "#include <clipping_planes_fragment>",
        // Glass only where a line has already drawn: the nearest drawn line decides.
        `#include <clipping_planes_fragment>
        float dMin = 1e5;
        for (int i = 0; i < ${MAX_SEGS}; i++) {
          if (i >= uCount) break;
          if (distance(uSegA[i], uSegB[i]) < 1.0) continue;
          dMin = min(dMin, segDist(vMark, uSegA[i], uSegB[i]));
        }
        float grown = 1.0 - smoothstep(${(REACH * 0.7).toFixed(1)}, ${REACH.toFixed(1)}, dMin);
        if (grown < 0.01) discard;`,
      )
      .replace(
        "#include <color_fragment>",
        // The body: blue-violet above to violet below, across the mark's diagonal.
        `#include <color_fragment>
        float gT = clamp((vMark.x - vMark.y) / ${(UNITS * 1.3).toFixed(1)} + 0.5, 0.0, 1.0);
        diffuseColor.rgb *= mix(uBottom, uTop, gT);
        diffuseColor.a *= grown;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        // The rim: where the surface turns away, the glass lights up at its edge.
        `#include <emissivemap_fragment>
        float fres = pow(1.0 - clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0), 2.4);
        totalEmissiveRadiance += uRim * fres * uRimK * grown;
        // Light carried inside the glass: brightest along each bar's centre line.
        float core = pow(1.0 - clamp(dMin / ${REACH.toFixed(1)}, 0.0, 1.0), 1.6);
        totalEmissiveRadiance += mix(uBottom, uTop, gT) * core * uCoreK * grown;`,
      );
  };

  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  // A frame two units tall at z = 0.
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 1 / Math.tan(THREE.MathUtils.degToRad(14)));

  let progress = 0;
  let fit = 0.5;
  let raf = 0;

  const draw = () => {
    raf = 0;
    const e = 1 - Math.pow(1 - progress, 3);
    group.scale.setScalar(2 * fit);
    // One highlight crosses the finished glass, then it rests.
    scene.environmentRotation.set(0.12, -0.9 + 1.5 * e, 0);
    renderer.render(scene, camera);
  };
  const request = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height;
    camera.updateProjectionMatrix();
    request();
  };
  resize();

  return {
    setDrawn(drawn) {
      o.segments.slice(0, MAX_SEGS).forEach((s, i) => {
        const t = Math.min(1, Math.max(0, drawn[i] ?? 0));
        segB[i].set(s.a.x + (s.b.x - s.a.x) * t, s.a.y + (s.b.y - s.a.y) * t);
      });
      request();
    },
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
      request();
    },
    setFit(share) {
      fit = share;
      request();
    },
    setPaper(paper) {
      const l = look(paper);
      u.uTop.value = l.top;
      u.uBottom.value = l.bottom;
      u.uRim.value = l.rim;
      u.uRimK.value = l.rimK;
      u.uCoreK.value = l.coreK;
      material.roughness = l.roughness;
      material.opacity = l.opacity;
      scene.environmentIntensity = l.env;
      request();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      geometry.dispose();
      material.dispose();
      env.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
      // Hand the context back: browsers allow only a few at once.
      renderer.forceContextLoss();
    },
  };
}
