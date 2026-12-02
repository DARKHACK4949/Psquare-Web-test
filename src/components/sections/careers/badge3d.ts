import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * The badge in real 3D, drawn with three.js: a printed card with a punched
 * slot, a satin strap that twists as it swings, and a modelled metal end cap,
 * D-ring, swivel and lobster clasp whose loop passes through the slot. The
 * physics stays in CareersBadge (a rope and a rigid card in the page's plane);
 * this only renders the state it is given, in stage pixels (x right, y down).
 */

export type Palette = {
  night: string;
  surface: string;
  line: string;
  text: string;
  body: string;
  muted: string;
  plum: string;
  displayFont: string;
  sansFont: string;
};

export type BadgeState = {
  /** The strap's centre line, from above the stage down to the end cap. */
  line: { x: number; y: number }[];
  /** The end of the strap (top of the end cap) and the slot in the card. */
  e: { x: number; y: number };
  a: { x: number; y: number };
  /** The card's angle in the plane (0 hanging straight) and its tilt in depth. */
  angle: number;
  tilt: number;
};

/** Strap end to the middle of the card's slot, in px. The physics uses it. */
export const CLASP_3D = 98;
export const BAND_3D = 40;

const T = 2.6; // card thickness
const SLOT_W = 40,
  SLOT_H = 8;

function roundRect(s: THREE.Shape | THREE.Path, x: number, y: number, w: number, h: number, r: number) {
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
}

function load(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => {
    const im = new Image();
    im.decoding = "async";
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = src;
  });
}

export async function createBadge3D(
  host: HTMLElement,
  opts: { cardW: number; cardH: number; slot: number; team: string; nameLine: [string, string]; place: string; colors: Palette },
) {
  const { cardW: w, cardH: h, slot: SLOT, colors: c } = opts;
  const [lightTop, lightBottom, mark, grain] = await Promise.all([
    load("/media/company/hero-light-top.webp"),
    load("/media/company/hero-light-bottom.webp"),
    load("/images/psquare-mark-white.svg"),
    load("/media/company/hero-grain.webp"),
  ]);
  await Promise.all([
    document.fonts.load(`400 40px ${c.displayFont}`),
    document.fonts.load(`600 12px ${c.sansFont}`),
  ]).catch(() => undefined);

  // Theme colours may be written in any CSS syntax (oklch included): let the
  // browser resolve each to sRGB by painting it once.
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const col = (css: string) => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return new THREE.Color(`rgb(${d[0]}, ${d[1]}, ${d[2]})`);
  };

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const cv = renderer.domElement;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4";
  host.appendChild(cv);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  // The studio's reflections belong to the metal (given its own map below);
  // everything else sees only a whisper of them, so the darks stay dark.
  scene.environmentIntensity = 0.12;
  const key = new THREE.DirectionalLight(col(c.text), 1.4);
  key.position.set(-420, 620, 700);
  scene.add(key);
  const rim = new THREE.DirectionalLight(col(c.plum).lerp(col(c.text), 0.5), 1.1);
  rim.position.set(600, -200, -300);
  scene.add(rim);

  const camera = new THREE.PerspectiveCamera(18, 1, 1, 20000);
  let W = 1,
    H = 1;
  const resize = (nw: number, nh: number) => {
    W = nw;
    H = nh;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    // One world unit is one CSS pixel on the card's plane.
    camera.position.set(0, 0, H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
  };
  const X = (x: number) => x - W / 2,
    Y = (y: number) => H / 2 - y;

  /* ---------- The card ---------- */

  const S = 3; // texture pixels per CSS pixel
  const face = document.createElement("canvas");
  face.width = w * S;
  face.height = h * S;
  const back = document.createElement("canvas");
  back.width = w * S;
  back.height = h * S;

  const paintLight = (g: CanvasRenderingContext2D, alpha: number, from: number, to: number) => {
    // The brand light, held in the top of the card, fading out downwards.
    const l = document.createElement("canvas");
    l.width = w * S;
    l.height = h * S;
    const lg = l.getContext("2d")!;
    lg.scale(S, S);
    const lw = w * 1.4,
      lh = h * 0.62 * 1.4;
    lg.drawImage(lightTop, (w - lw) / 2, -h * 0.12, lw, lh);
    lg.drawImage(lightBottom, (w - lw) / 2, -h * 0.12, lw, lh);
    lg.globalCompositeOperation = "destination-in";
    const m = lg.createLinearGradient(0, 0, 0, h);
    m.addColorStop(from, "#000");
    m.addColorStop(to, "transparent");
    lg.fillStyle = m;
    lg.fillRect(0, 0, w, h);
    g.save();
    g.globalAlpha = alpha;
    g.drawImage(l, 0, 0, w, h);
    g.restore();
  };

  const paintFace = (team: string) => {
    const g = face.getContext("2d")!;
    g.setTransform(S, 0, 0, S, 0, 0);
    // Printed stock: deep plum running into night, the brand light sweeping
    // through it, and a fine grain like ink on card.
    const base = g.createLinearGradient(0, 0, w * 0.55, h);
    base.addColorStop(0, c.plum);
    base.addColorStop(0.55, c.night);
    base.addColorStop(1, c.night);
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    paintLight(g, 1, 0.3, 0.78);
    g.save();
    g.globalCompositeOperation = "overlay";
    g.globalAlpha = 0.14;
    g.fillStyle = g.createPattern(grain, "repeat")!;
    g.fillRect(0, 0, w, h);
    g.restore();
    // Keep the foot calm for the type.
    const foot = g.createLinearGradient(0, h * 0.45, 0, h);
    foot.addColorStop(0, "transparent");
    foot.addColorStop(1, c.night);
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = foot;
    g.fillRect(0, 0, w, h);
    g.restore();
    const pad = 22;
    // Brand row.
    g.drawImage(mark, pad, 40, 18, 18);
    g.fillStyle = c.text;
    g.font = `600 12px ${c.sansFont}`;
    g.textBaseline = "middle";
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0.5px";
    g.fillText("PSQUARE COMPANY", pad + 26, 49.5);
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
    // Foot.
    const footY = h - pad - 7;
    g.font = `400 12px ${c.sansFont}`;
    g.fillStyle = c.muted;
    g.textAlign = "left";
    g.fillText(opts.place, pad, footY);
    g.textAlign = "right";
    g.fillText("Team member", w - pad, footY);
    g.textAlign = "left";
    g.fillStyle = c.line;
    g.fillRect(pad, footY - 21, w - pad * 2, 1);
    // Team pill.
    g.font = `500 12px ${c.sansFont}`;
    const pw = g.measureText(team).width + 20,
      pillTop = footY - 21 - 18 - 26;
    g.fillStyle = c.plum;
    g.beginPath();
    g.roundRect(pad, pillTop, pw, 26, 13);
    g.fill();
    g.fillStyle = c.text;
    g.fillText(team, pad + 10, pillTop + 13.5);
    // Name, two lines, above the pill.
    const size = Math.round(w * 0.135);
    g.font = `400 ${size}px ${c.displayFont}`;
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-0.04 * size}px`;
    g.textBaseline = "alphabetic";
    g.fillText(opts.nameLine[1], pad, pillTop - 14);
    g.fillText(opts.nameLine[0], pad, pillTop - 14 - size * 0.98);
    if ("letterSpacing" in g) (g as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
  };

  const paintBack = () => {
    const g = back.getContext("2d")!;
    g.setTransform(-S, 0, 0, S, w * S, 0); // seen from behind, so drawn mirrored
    const base = g.createLinearGradient(w, 0, 0, h);
    base.addColorStop(0, c.plum);
    base.addColorStop(0.6, c.night);
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    paintLight(g, 0.35, 0.3, 0.9);
    g.drawImage(mark, w / 2 - 22, h / 2 - 34, 44, 44);
    g.fillStyle = c.muted;
    g.font = `500 12px ${c.sansFont}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("psquarecompany.com", w / 2, h / 2 + 32);
  };
  paintFace(opts.team);
  paintBack();

  const tex = (cv2: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(cv2);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // Shape geometry uses its own x, y as UVs: map the card's box onto 0..1.
    t.repeat.set(1 / w, 1 / h);
    t.offset.set(0.5, (h - SLOT) / h);
    return t;
  };
  const faceTex = tex(face),
    backTex = tex(back);

  // The card's outline with the slot punched through, the slot at the origin.
  const outline = new THREE.Shape();
  roundRect(outline, -w / 2, -(h - SLOT), w, h, 18);
  const hole = new THREE.Path();
  roundRect(hole, -SLOT_W / 2, -SLOT_H / 2, SLOT_W, SLOT_H, SLOT_H / 2);
  outline.holes.push(hole);

  const card = new THREE.Group();
  card.rotation.order = "ZYX";
  // The print is lit by the scene, so its base is toned down to come out at
  // the card's own colours under the key light.
  // The print shows its own colours (emissive), with only a soft light and a
  // faint gloss travelling over it as it turns.
  const faceMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.18, 0.18, 0.18),
    map: faceTex,
    emissive: new THREE.Color(1, 1, 1),
    emissiveMap: faceTex,
    emissiveIntensity: 0.88,
    roughness: 0.38,
    metalness: 0,
    specularIntensity: 0.35,
    envMapIntensity: 0.06,
  });
  const backMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0.18, 0.18, 0.18),
    map: backTex,
    emissive: new THREE.Color(1, 1, 1),
    emissiveMap: backTex,
    emissiveIntensity: 0.88,
    roughness: 0.45,
    specularIntensity: 0.3,
    envMapIntensity: 0.06,
    side: THREE.BackSide,
  });
  const flat = new THREE.ShapeGeometry(outline, 24);
  const front = new THREE.Mesh(flat, faceMat);
  front.position.z = T / 2;
  const rear = new THREE.Mesh(flat, backMat);
  rear.position.z = -T / 2;
  const edgeGeo = new THREE.ExtrudeGeometry(outline, { depth: T, bevelEnabled: false, curveSegments: 24 });
  edgeGeo.translate(0, 0, -T / 2);
  const edge = new THREE.Mesh(edgeGeo, [
    new THREE.MeshBasicMaterial({ visible: false }),
    new THREE.MeshStandardMaterial({ color: col(c.surface).lerp(col(c.text), 0.12), roughness: 0.45, envMapIntensity: 0.2 }),
  ]);
  card.add(front, rear, edge);
  scene.add(card);

  /* ---------- The strap ---------- */

  const BAND = BAND_3D;
  const tile = BAND * 5.2; // two diagonals; the pattern repeats exactly
  const weave = document.createElement("canvas");
  weave.width = 128;
  weave.height = Math.round((128 * tile) / BAND);
  {
    const g = weave.getContext("2d")!;
    const k = 128 / BAND;
    g.scale(k, k);
    g.fillStyle = c.night;
    g.fillRect(0, 0, BAND, tile);
    const step = BAND * 2.6;
    for (let y = -tile, i = 0; y < tile * 2; y += step, i++) {
      g.save();
      g.globalAlpha = i % 2 ? 0.075 : 0.04;
      g.fillStyle = c.text;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(BAND, y + BAND * 0.75);
      g.lineTo(BAND, y + BAND * 1.65);
      g.lineTo(0, y + BAND * 0.9);
      g.closePath();
      g.fill();
      g.restore();
    }
    // Fine cross threads, and a light selvedge on each edge.
    g.fillStyle = c.night;
    for (let y = 0; y < tile; y += 1.4) {
      g.globalAlpha = 0.5;
      g.fillRect(0, y, BAND, 0.45);
    }
    g.globalAlpha = 0.14;
    g.fillStyle = c.text;
    g.fillRect(0.6, 0, 0.7, tile);
    g.fillRect(BAND - 1.3, 0, 0.7, tile);
  }
  const weaveTex = new THREE.CanvasTexture(weave);
  weaveTex.colorSpace = THREE.SRGBColorSpace;
  weaveTex.wrapS = THREE.ClampToEdgeWrapping;
  weaveTex.wrapT = THREE.RepeatWrapping;
  weaveTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const satin = new THREE.MeshPhysicalMaterial({
    map: weaveTex,
    envMapIntensity: 0.12,
    roughness: 0.5,
    metalness: 0,
    specularIntensity: 0.5,
    sheen: 0.5,
    sheenRoughness: 0.35,
    sheenColor: col(c.night).lerp(col(c.body), 0.12),
    side: THREE.DoubleSide,
  });
  const MAXP = 160;
  const strapPos = new Float32Array(MAXP * 2 * 3);
  const strapUv = new Float32Array(MAXP * 2 * 2);
  const strapIdx: number[] = [];
  for (let i = 0; i < MAXP - 1; i++) {
    const a0 = i * 2,
      b0 = a0 + 1,
      a1 = a0 + 2,
      b1 = a0 + 3;
    strapIdx.push(a0, b0, a1, b0, b1, a1);
  }
  const strapGeo = new THREE.BufferGeometry();
  strapGeo.setAttribute("position", new THREE.BufferAttribute(strapPos, 3).setUsage(THREE.DynamicDrawUsage));
  strapGeo.setAttribute("uv", new THREE.BufferAttribute(strapUv, 2).setUsage(THREE.DynamicDrawUsage));
  strapGeo.setIndex(strapIdx);
  const strap = new THREE.Mesh(strapGeo, satin);
  strap.frustumCulled = false;
  scene.add(strap);

  /* ---------- The hardware: cap, fold, D-ring, swivel, lobster clasp ---------- */

  const steel = new THREE.MeshStandardMaterial({ color: col(c.body), metalness: 1, roughness: 0.24, envMap: env, envMapIntensity: 1 });
  const capMat = new THREE.MeshStandardMaterial({ color: col(c.night), metalness: 0.65, roughness: 0.42, envMap: env, envMapIntensity: 0.35 });
  const plainSatin = new THREE.MeshPhysicalMaterial({
    color: col(c.night),
    envMapIntensity: 0.12,
    roughness: 0.5,
    specularIntensity: 0.5,
    sheen: 0.5,
    sheenRoughness: 0.35,
    sheenColor: col(c.night).lerp(col(c.body), 0.12),
  });
  const hw = new THREE.Group();
  hw.rotation.order = "ZYX";
  scene.add(hw);

  // End cap: a rounded block the strap disappears into.
  const capW = BAND + 6,
    capH = 24,
    capD = 9;
  const capShape = new THREE.Shape();
  roundRect(capShape, -capW / 2, -capH, capW, capH, 2.5);
  const capGeo = new THREE.ExtrudeGeometry(capShape, {
    depth: capD - 2,
    bevelEnabled: true,
    bevelThickness: 1,
    bevelSize: 1,
    bevelSegments: 3,
    curveSegments: 6,
  });
  capGeo.translate(0, 0, -(capD - 2) / 2);
  hw.add(new THREE.Mesh(capGeo, capMat));

  // The strap folded back through the ring, and the fold round its bar.
  const barY = -36;
  const foldW = BAND - 8;
  const fold = new THREE.Mesh(new THREE.BoxGeometry(foldW, -barY - capH, 3.2), plainSatin);
  fold.position.y = (barY - capH) / 2;
  hw.add(fold);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, foldW, 20, 1, true), plainSatin);
  wrap.rotation.z = Math.PI / 2;
  wrap.position.y = barY;
  hw.add(wrap);

  // D-ring: a bar with a half-ellipse hanging below it, as one tube.
  const R = foldW / 2 + 3,
    depthD = 12,
    tube = 1.7;
  const dPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI;
    dPts.push(new THREE.Vector3(R * Math.cos(t), barY - depthD * Math.sin(t), 0));
  }
  const dCurve = new THREE.CatmullRomCurve3(dPts);
  hw.add(new THREE.Mesh(new THREE.TubeGeometry(dCurve, 48, tube, 12, false), steel));
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(tube, tube, R * 2, 12), steel);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = barY;
  hw.add(bar);
  const dBottom = barY - depthD;

  // Eyelet linking the ring, then the swivel barrel.
  const eye = new THREE.Mesh(new THREE.TorusGeometry(3.4, 1.35, 12, 28), steel);
  eye.rotation.y = Math.PI / 2;
  eye.position.y = dBottom - 2.6;
  hw.add(eye);
  const swivel = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.4, 8, 24), steel);
  swivel.position.y = dBottom - 10;
  hw.add(swivel);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 3, 16), steel);
  neck.position.y = dBottom - 15;
  hw.add(neck);

  // The lobster clasp, turned so its loop can pass through the card's slot.
  const claw = new THREE.Group();
  claw.rotation.y = 1.05;
  hw.add(claw);
  const y0 = dBottom - 16.5; // top of the clasp's body
  const loopR = 2.5;
  // The loop's bottom passes through the slot and rests on its lower edge.
  const outer = -(CLASP_3D + SLOT_H / 2 - 0.4);
  const L = y0 - outer; // body top to the loop's outer bottom
  const loopPts = [
    [0, 0],
    [5.5, -0.12],
    [8.6, -0.32],
    [8.8, -0.55],
    [7.2, -0.78],
    [3.8, -0.95],
    [0, -1],
    [-3.8, -0.95],
    [-7.2, -0.78],
    [-8.8, -0.55],
    [-8.6, -0.32],
    [-5.5, -0.12],
  ].map(([x, f]) => new THREE.Vector3(x, y0 + f * L + (f === 0 ? 0 : 0), 0));
  const loopCurve = new THREE.CatmullRomCurve3(loopPts, true, "centripetal");
  claw.add(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 120, loopR, 14, true), steel));
  // The solid shoulders of the body, where the two sides meet the swivel.
  const body = new THREE.Shape();
  body.moveTo(0, y0 + 1.5);
  body.bezierCurveTo(5, y0 + 1, 8.4, y0 - 0.12 * L, 8.4, y0 - 0.3 * L);
  body.lineTo(-8.4, y0 - 0.3 * L);
  body.bezierCurveTo(-8.4, y0 - 0.12 * L, -5, y0 + 1, 0, y0 + 1.5);
  const bodyGeo = new THREE.ExtrudeGeometry(body, {
    depth: 2.4,
    bevelEnabled: true,
    bevelThickness: 1.1,
    bevelSize: 1.1,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -1.2);
  claw.add(new THREE.Mesh(bodyGeo, steel));
  // Rivet, spring gate and trigger.
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 12), steel);
  rivet.position.set(0, y0 - 0.16 * L, 2.9);
  claw.add(rivet);
  const gateCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, y0 - 0.3 * L, 0),
    new THREE.Vector3(-6.2, y0 - 0.5 * L, 0),
    new THREE.Vector3(-4.6, y0 - 0.72 * L, 0),
  ]);
  claw.add(new THREE.Mesh(new THREE.TubeGeometry(gateCurve, 24, 1.2, 10, false), steel));
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 2.6), steel);
  trigger.position.set(10, y0 - 0.26 * L, 0);
  trigger.rotation.z = -0.5;
  claw.add(trigger);

  /* ---------- Each frame ---------- */

  const v = new THREE.Vector3();
  const render = (s: BadgeState) => {
    // Card: pivot at the slot.
    card.position.set(X(s.a.x), Y(s.a.y), 0);
    card.rotation.set(0, THREE.MathUtils.degToRad(s.tilt), -s.angle);

    // Hardware: hangs from the strap's end towards the slot.
    const ha = Math.atan2(s.a.y - s.e.y, s.a.x - s.e.x) - Math.PI / 2;
    hw.position.set(X(s.e.x), Y(s.e.y), 0);
    hw.rotation.set(0, THREE.MathUtils.degToRad(s.tilt) * 0.6, -ha);

    // Strap: a ribbon along the line, its far end curving away into depth,
    // twisting towards the card's tilt near the bottom.
    const n = Math.min(MAXP, s.line.length);
    let total = 0;
    const lens = [0];
    for (let i = 1; i < n; i++) {
      total += Math.hypot(s.line[i].x - s.line[i - 1].x, s.line[i].y - s.line[i - 1].y);
      lens.push(total);
    }
    const twistEnd = THREE.MathUtils.degToRad(s.tilt) * 0.6;
    for (let i = 0; i < MAXP; i++) {
      const j = Math.min(i, n - 1);
      const p = s.line[j],
        q = s.line[Math.min(j + 1, n - 1)],
        o = s.line[Math.max(j - 1, 0)];
      let tx = q.x - o.x,
        ty = q.y - o.y;
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      // Across the strap, in world axes (y flipped), then twisted round the tangent.
      const u = lens[j] / (total || 1);
      const th = twistEnd * u * u;
      const nx = -ty,
        ny = -tx; // perpendicular of (tx, -ty) in world space
      const ax = nx * Math.cos(th),
        ay = ny * Math.cos(th),
        az = Math.sin(th);
      const cz = -70 * (1 - u) * (1 - u);
      v.set(X(p.x), Y(p.y), cz);
      const k = i * 6;
      strapPos[k] = v.x - (ax * BAND) / 2;
      strapPos[k + 1] = v.y - (ay * BAND) / 2;
      strapPos[k + 2] = v.z - (az * BAND) / 2;
      strapPos[k + 3] = v.x + (ax * BAND) / 2;
      strapPos[k + 4] = v.y + (ay * BAND) / 2;
      strapPos[k + 5] = v.z + (az * BAND) / 2;
      const tv = -lens[j] / tile;
      strapUv[i * 4] = 0;
      strapUv[i * 4 + 1] = tv;
      strapUv[i * 4 + 2] = 1;
      strapUv[i * 4 + 3] = tv;
    }
    strapGeo.attributes.position.needsUpdate = true;
    strapGeo.attributes.uv.needsUpdate = true;
    strapGeo.computeVertexNormals();

    renderer.render(scene, camera);
  };

  const setTeam = (team: string) => {
    paintFace(team);
    faceTex.needsUpdate = true;
  };

  const dispose = () => {
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mt of mats) {
        (mt as THREE.MeshStandardMaterial).map?.dispose();
        mt.dispose();
      }
    });
    env.dispose();
    pmrem.dispose();
    renderer.dispose();
    cv.remove();
  };

  return { render, resize, setTeam, dispose };
}

export type Badge3D = Awaited<ReturnType<typeof createBadge3D>>;
