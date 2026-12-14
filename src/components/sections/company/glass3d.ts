import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * The PSQUARE mark as a real piece of glass (three.js): the mark's own shapes
 * extruded with a rounded bevel, in a physical glass material (transmission,
 * index of refraction, a little dispersion at the edges, a clear coat) lit by
 * a studio environment.
 *
 * Behind it is the Journey's brand light, baked from the page at its final
 * state, drawn full frame. The canvas sits exactly over that light, so when it
 * fades in only the glass appears, and the glass refracts the very light the
 * visitor was looking at.
 *
 * Nothing renders on its own: the page sets the reveal (0 to 1) as it scrolls
 * and the mark's place in the frame on resize, and each change draws one frame.
 */

export type GlassOpts = {
  /** The baked light behind the mark (square, the canvas's own box). */
  background: string;
  /** The mark's outline, as the logo's SVG. */
  mark: string;
  /** The glass's body colour, seen where it is thickest. */
  tint: string;
  /** What the glass mirrors on paper (a mid grey), so its edges read; unused at night. */
  shade: string;
  /** Daylight: darker studio reflections so the glass reads on paper. */
  paper: boolean;
};

export type Glass = {
  /** The reveal: tilted and small at 0, flat and whole at 1. */
  setProgress: (p: number) => void;
  /** The mark's width as a share of the canvas's width. */
  setFit: (share: number) => void;
  resize: () => void;
  dispose: () => void;
};

const UNITS = 4071.2; // the logo's own viewBox
const DEPTH = 130;
const BEVEL = 30;

async function markGeometry(src: string) {
  const text = await (await fetch(src)).text();
  const data = new SVGLoader().parse(text);
  const parts: THREE.BufferGeometry[] = [];
  for (const path of data.paths) {
    for (const shape of SVGLoader.createShapes(path)) {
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
  return g;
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

/**
 * The brand light's two colours, read from the baked image itself: the
 * brightest pixel in its upper right (the blue-violet stream) and in its
 * lower left (the violet one).
 */
function streamColours(img: HTMLImageElement | ImageBitmap) {
  const n = 64;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const x = c.getContext("2d")!;
  x.drawImage(img as CanvasImageSource, 0, 0, n, n);
  const d = x.getImageData(0, 0, n, n).data;
  const best = (x0: number, y0: number, x1: number, y1: number) => {
    let top = -1;
    let col = new THREE.Color();
    for (let y = y0; y < y1; y++)
      for (let xx = x0; xx < x1; xx++) {
        const i = (y * n + xx) * 4;
        const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
        // The most coloured pixel: the stream's core, not the ground.
        const chroma = Math.max(r, g, b) - Math.min(r, g, b);
        if (chroma > top) {
          top = chroma;
          col = new THREE.Color(r / 255, g / 255, b / 255).convertSRGBToLinear();
        }
      }
    return col;
  };
  return { upper: best(n / 2, 0, n, n / 2), lower: best(0, n / 2, n / 2, n) };
}

/**
 * The studio the glass mirrors: the neutral room (soft white key light) with
 * two long panels in the brand light's colours, upper right and lower left,
 * so the glass catches the same violet and blue it stands in.
 */
function studio(upper: THREE.Color, lower: THREE.Color) {
  const room = new RoomEnvironment();
  const panel = (c: THREE.Color, k: number, pos: [number, number, number], rot: number) => {
    const m = new THREE.MeshBasicMaterial({ color: c.clone().multiplyScalar(k) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 3), m);
    p.position.set(...pos);
    p.rotation.set(0, 0, rot);
    p.lookAt(0, 0, 0);
    room.add(p);
  };
  panel(upper, 14, [5, 6, 4], 0.6);
  panel(lower, 14, [-6, -5, 4], 0.6);
  panel(upper, 6, [0, 0, -7], 0);
  return room;
}

function loadTexture(src: string) {
  return new Promise<THREE.Texture>((res, rej) =>
    new THREE.TextureLoader().load(
      src,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        res(t);
      },
      undefined,
      rej,
    ),
  );
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

const css = (c: THREE.Color, a: number) => {
  const s = c.clone().convertLinearToSRGB();
  return `rgba(${Math.round(s.r * 255)}, ${Math.round(s.g * 255)}, ${Math.round(s.b * 255)}, ${a})`;
};

/**
 * What the glass stands in front of: the baked light, with the brand light
 * gathered behind the mark (a soft halo, and a glow in the mark's own shape,
 * blue-violet above to violet below), so the frosted glass is lit from
 * within. It appears with the glass.
 */
function compose(
  out: HTMLCanvasElement,
  bake: HTMLImageElement,
  silhouette: HTMLImageElement,
  fit: number,
  upper: THREE.Color,
  lower: THREE.Color,
  paper: boolean,
  shade: string,
) {
  const n = out.width;
  const x = out.getContext("2d")!;
  x.globalCompositeOperation = "source-over";
  x.filter = "none";
  x.drawImage(bake, 0, 0, n, n);
  const w = n * fit;
  const o = (n - w) / 2;
  const blend = paper ? "multiply" : "screen";

  // The halo.
  const halo = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, w * 0.75);
  halo.addColorStop(0, css(upper.clone().lerp(lower, 0.5), paper ? 0.3 : 0.42));
  halo.addColorStop(1, css(lower, 0));
  x.globalCompositeOperation = blend;
  x.fillStyle = halo;
  x.fillRect(0, 0, n, n);

  // The glow in the mark's shape: the silhouette, filled with the two colours, blurred.
  const g = document.createElement("canvas");
  g.width = g.height = n;
  const gx = g.getContext("2d")!;
  gx.drawImage(silhouette, o, o, w, w);
  gx.globalCompositeOperation = "source-in";
  const grad = gx.createLinearGradient(o + w, o, o, o + w);
  grad.addColorStop(0, css(upper, 1));
  grad.addColorStop(1, css(lower, 1));
  gx.fillStyle = grad;
  gx.fillRect(0, 0, n, n);
  // On paper, the glass floats just above the page: a soft shadow below and to the right.
  if (paper) {
    const sh = document.createElement("canvas");
    sh.width = sh.height = n;
    const sx = sh.getContext("2d")!;
    sx.drawImage(silhouette, o + w * 0.02, o + w * 0.035, w, w);
    sx.globalCompositeOperation = "source-in";
    sx.fillStyle = shade;
    sx.fillRect(0, 0, n, n);
    x.globalCompositeOperation = "multiply";
    x.globalAlpha = 0.32;
    x.filter = `blur(${Math.round(w * 0.025)}px)`;
    x.drawImage(sh, 0, 0);
    x.globalAlpha = 1;
    x.filter = "none";
    x.globalCompositeOperation = blend;
  }

  // Wide and soft only: a little light behind the glass, never a fill inside it.
  x.globalAlpha = paper ? 0.25 : 0.4;
  x.filter = `blur(${Math.round(w * 0.06)}px)`;
  x.drawImage(g, 0, 0);
  x.globalAlpha = 1;
  x.filter = "none";
  x.globalCompositeOperation = "source-over";
}

export async function mountGlass(canvas: HTMLCanvasElement, o: GlassOpts): Promise<Glass> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const [bg, geometry, silhouette] = await Promise.all([
    loadTexture(o.background),
    markGeometry(o.mark),
    loadImage(o.mark),
  ]);
  const ground = document.createElement("canvas");
  ground.width = ground.height = 1280;
  const groundTex = new THREE.CanvasTexture(ground);
  groundTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = groundTex;

  const { upper, lower } = streamColours(bg.image as HTMLImageElement);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = studio(upper, lower);
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  scene.environmentIntensity = o.paper ? 0.9 : 1.6;

  // Clear glass: smooth transmission with real thickness, so the light behind
  // it visibly bends; a glossy clear coat for crisp highlights, a thin
  // iridescent film and a little dispersion at the edges.
  const material = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: o.paper ? 0.08 : 0.04,
    transmission: 1,
    thickness: 0.22,
    ior: 1.5,
    dispersion: 0.8,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    specularIntensity: 1,
    attenuationColor: new THREE.Color(o.tint).lerp(new THREE.Color(1, 1, 1), o.paper ? 0.6 : 0.2),
    attenuationDistance: o.paper ? 0.9 : 0.7,
    iridescence: 0.3,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [200, 400],
  });
  if (o.paper) {
    // On paper, mirror a darker studio so the edges and faces read as glass, not as nothing.
    material.specularColor = new THREE.Color(o.shade);
  }

  /*
   * The reveal: the glass forms along a diagonal, from the upper right (where
   * the light comes from) to the lower left. Ahead of the front there is no
   * glass; at the front a narrow band of the brand light glows, so the light
   * reads as turning into glass. uSpan is the mark's half-diagonal in world units.
   */
  const reveal = {
    uWipe: { value: 1 },
    uSpan: { value: 1 },
    uFront: { value: upper.clone().lerp(lower, 0.35).multiplyScalar(o.paper ? 1.2 : 2.6) },
  };
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, reveal);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vRevealXY;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvRevealXY = (modelMatrix * vec4(transformed, 1.0)).xy;",
      );
    sh.fragmentShader = sh.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vRevealXY;\nuniform float uWipe;\nuniform float uSpan;\nuniform vec3 uFront;",
      )
      .replace(
        "#include <clipping_planes_fragment>",
        `#include <clipping_planes_fragment>
        float rA = dot(vRevealXY, vec2(0.7071, 0.7071));
        float rEdge = mix(uSpan * 1.08, -uSpan * 1.08, uWipe);
        if (rA < rEdge) discard;`,
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float rBand = 1.0 - smoothstep(0.0, uSpan * 0.16, rA - rEdge);
        totalEmissiveRadiance += uFront * rBand * (1.0 - smoothstep(0.85, 1.0, uWipe));`,
      );
  };

  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  // A frame two units tall at z = 0.
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  camera.position.set(0, 0, 1 / Math.tan(THREE.MathUtils.degToRad(14)));

  let progress = 1;
  let fit = 0;
  let raf = 0;

  const draw = () => {
    raf = 0;
    // The first two thirds of the reveal form the glass; the last third sends
    // one highlight across it before it rests.
    const wipe = Math.min(1, progress / 0.68);
    const glint = Math.min(1, Math.max(0, (progress - 0.5) / 0.5));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    reveal.uWipe.value = ease(wipe);
    const s = 2 * fit * (0.985 + 0.015 * ease(wipe));
    group.scale.setScalar(s);
    // The mark spans about two thirds of its box; its half-diagonal in world units.
    reveal.uSpan.value = s * 0.48;
    scene.environmentRotation.set(0.12, -1.1 + 1.7 * ease(glint), 0);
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
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
      request();
    },
    setFit(share) {
      if (Math.abs(share - fit) > 0.002) {
        compose(ground, bg.image as HTMLImageElement, silhouette, share, upper, lower, o.paper, o.shade);
        groundTex.needsUpdate = true;
      }
      fit = share;
      request();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      geometry.dispose();
      material.dispose();
      bg.dispose();
      groundTex.dispose();
      env.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
