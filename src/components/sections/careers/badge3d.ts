import * as THREE from "three";

/**
 * The badge, in real 3D: a printed card with a punched slot on a satin strap,
 * hung from a modelled end cap, D-ring, swivel and lobster clasp whose loop
 * passes through the slot.
 *
 * Physics: verlet, in three dimensions. The strap is a rope of points pinned
 * above the stage; the card is a rigid diamond of four points (the slot, the
 * foot, and the middles of its two long edges), so it swings, spins and can
 * show its back, and the strap twists with it. A gentle torsion brings it
 * back to face you. Grab anywhere on the card and it follows the pointer from
 * that spot, so an off-centre throw sets it spinning.
 *
 * Light: a studio of bright strips on black, so highlights sweep across the
 * card and the metal as they turn, and the darks stay dark.
 *
 * The canvas covers the whole section (the card can swing over the words);
 * it takes no pointer events itself: presses on the section are hit-tested
 * against the card, everything else passes through.
 */

export type Palette = {
  night: string;
  surface: string;
  line: string;
  text: string;
  body: string;
  muted: string;
  plum: string;
  /** The studio's light and the metal: always the night palette's, so the strap and hardware look the same in both themes. */
  light: string;
  metal: string;
  displayFont: string;
  sansFont: string;
};

type Opts = {
  cardW: number;
  cardH: number;
  team: string;
  nameLine: [string, string];
  place: string;
  colors: Palette;
  still: boolean;
};

type Pt = { x: number; y: number; z: number; px: number; py: number; pz: number };

const SLOT = 17; // the slot's centre, below the card's top edge
const SLOT_W = 40,
  SLOT_H = 8;
const T = 2.2; // card thickness (plus a 0.8 bevel each side)
const BEVEL = 0.8;
const CLASP = 98; // strap end to the slot's centre
const BAND = 40; // strap width

function roundRect(
  s: THREE.Shape | THREE.Path,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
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

export async function mountLanyard(section: HTMLElement, stage: HTMLElement, opts: Opts) {
  const { cardW: w, cardH: h, colors: c, still } = opts;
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

  // Theme colours may be in any CSS syntax (oklch included): let the browser
  // resolve each to sRGB by painting it once.
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
  const col = (css: string) => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = css;
    probe.fillRect(0, 0, 1, 1);
    const d = probe.getImageData(0, 0, 1, 1).data;
    return new THREE.Color(`rgb(${d[0]}, ${d[1]}, ${d[2]})`);
  };

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  const cv = renderer.domElement;
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText =
    "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2";
  section.appendChild(cv);

  /* ---------- Light: a studio of strips on black ---------- */

  const scene = new THREE.Scene();
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0, 0, 0);
  const strip = (
    wd: number,
    ht: number,
    pos: [number, number, number],
    k: number,
    tint = col(c.light),
  ) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(wd, ht),
      new THREE.MeshBasicMaterial({
        color: tint.clone().multiplyScalar(k),
        side: THREE.DoubleSide,
      }),
    );
    m.position.set(...pos);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  strip(14, 4, [0, 9, 3], 2.2); // the softbox overhead
  strip(2.2, 14, [-9, 1, 4], 3.2); // a tall strip to the left
  strip(1.2, 14, [9, 0, 2], 2.4); // a thinner one to the right
  strip(8, 2.5, [2, 6, 10], 2.6); // in front and above, for the face
  strip(10, 3, [0, -4, -9], 1.2, col(c.plum).lerp(col(c.light), 0.35)); // a plum glow behind
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(studio, 0.02).texture;
  scene.environment = env;
  const key = new THREE.DirectionalLight(col(c.light), 0.6);
  key.position.set(-300, 500, 600);
  scene.add(key);

  const camera = new THREE.PerspectiveCamera(18, 1, 1, 20000);

  /* ---------- The card ---------- */

  const S = 3; // texture pixels per CSS pixel
  const face = document.createElement("canvas");
  face.width = w * S;
  face.height = h * S;
  const back = document.createElement("canvas");
  back.width = w * S;
  back.height = h * S;

  const paintLight = (g: CanvasRenderingContext2D, alpha: number, from: number, to: number) => {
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
    // The light ends where its picture does (about three quarters down):
    // fade it out before then, or the picture's edge shows as a line.
    const end = (-h * 0.12 + lh) / h - 0.03;
    const m = lg.createLinearGradient(0, 0, 0, h);
    m.addColorStop(Math.min(from, end - 0.1), "#000");
    m.addColorStop(Math.min(to, end), "transparent");
    lg.fillStyle = m;
    lg.fillRect(0, 0, w, h);
    g.save();
    g.globalAlpha = alpha;
    g.drawImage(l, 0, 0, w, h);
    g.restore();
  };
  type Spaced = CanvasRenderingContext2D & { letterSpacing?: string };
  const track = (g: Spaced, v: string) => {
    if ("letterSpacing" in g) g.letterSpacing = v;
  };

  const paintFace = (team: string) => {
    const g = face.getContext("2d")! as Spaced;
    g.setTransform(S, 0, 0, S, 0, 0);
    // Printed stock: deep plum running into night, the brand light sweeping
    // through it, a fine grain like ink on card.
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
    const foot = g.createLinearGradient(0, h * 0.45, 0, h);
    foot.addColorStop(0, "transparent");
    foot.addColorStop(1, c.night);
    g.save();
    g.globalAlpha = 0.55;
    g.fillStyle = foot;
    g.fillRect(0, 0, w, h);
    g.restore();
    const pad = 22;
    g.drawImage(mark, pad, 40, 18, 18);
    g.fillStyle = c.text;
    g.font = `600 12px ${c.sansFont}`;
    g.textBaseline = "middle";
    track(g, "0.5px");
    g.fillText("PSQUARE COMPANY", pad + 26, 49.5);
    track(g, "0px");
    const footY = h - pad - 7;
    g.font = `400 12px ${c.sansFont}`;
    g.fillStyle = c.muted;
    g.textAlign = "left";
    g.fillText(opts.place, pad, footY);
    // The team, printed at the foot like the place: the name is the card's one big thing.
    g.textAlign = "right";
    g.fillStyle = c.text;
    g.font = `500 12px ${c.sansFont}`;
    g.fillText(team, w - pad, footY);
    g.textAlign = "left";
    g.fillStyle = c.line;
    g.fillRect(pad, footY - 21, w - pad * 2, 1);
    const nameFoot = footY - 21 - 4;
    g.fillStyle = c.text;
    const size = Math.round(w * 0.135);
    g.font = `400 ${size}px ${c.displayFont}`;
    track(g, `${-0.04 * size}px`);
    g.textBaseline = "alphabetic";
    g.fillText(opts.nameLine[1], pad, nameFoot - 14);
    g.fillText(opts.nameLine[0], pad, nameFoot - 14 - size * 0.98);
    track(g, "0px");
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

  const cardTex = (src: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(src);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    // Shape geometry uses its own x, y as UVs: map the card's box onto 0..1.
    t.repeat.set(1 / w, 1 / h);
    t.offset.set(0.5, (h - SLOT) / h);
    return t;
  };
  const faceTex = cardTex(face),
    backTex = cardTex(back);

  const outline = new THREE.Shape();
  roundRect(outline, -w / 2, -(h - SLOT), w, h, 18);
  const hole = new THREE.Path();
  roundRect(hole, -SLOT_W / 2, -SLOT_H / 2, SLOT_W, SLOT_H, SLOT_H / 2);
  outline.holes.push(hole);

  // Printed, laminated stock: the print reads in its own colours, and a
  // clear gloss on top catches the studio's strips.
  const printed = (map: THREE.Texture, side: THREE.Side) =>
    new THREE.MeshPhysicalMaterial({
      map,
      color: new THREE.Color(0.35, 0.35, 0.35),
      emissive: new THREE.Color(1, 1, 1),
      emissiveMap: map,
      emissiveIntensity: 0.8,
      roughness: 0.55,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side,
    });
  const card = new THREE.Group();
  const flat = new THREE.ShapeGeometry(outline, 24);
  const front = new THREE.Mesh(flat, printed(faceTex, THREE.FrontSide));
  front.position.z = T / 2 + BEVEL + 0.01;
  const rear = new THREE.Mesh(flat, printed(backTex, THREE.BackSide));
  rear.position.z = -(T / 2 + BEVEL + 0.01);
  const edgeGeo = new THREE.ExtrudeGeometry(outline, {
    depth: T,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 3,
    curveSegments: 24,
  });
  edgeGeo.translate(0, 0, -T / 2);
  const edge = new THREE.Mesh(edgeGeo, [
    new THREE.MeshBasicMaterial({ visible: false }),
    new THREE.MeshPhysicalMaterial({
      color: col(c.night).lerp(col(c.plum), 0.4),
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    }),
  ]);
  card.add(front, rear, edge);
  scene.add(card);

  /* ---------- The strap ---------- */
  // Dyed the brand plum, the same in both themes.

  const tile = BAND * 5.2; // two diagonals; the pattern repeats exactly
  const weave = document.createElement("canvas");
  weave.width = 128;
  weave.height = Math.round((128 * tile) / BAND);
  {
    const g = weave.getContext("2d")!;
    const k = 128 / BAND;
    g.scale(k, k);
    g.fillStyle = c.plum;
    g.fillRect(0, 0, BAND, tile);
    const step = BAND * 2.6;
    for (let y = -tile, i = 0; y < tile * 2; y += step, i++) {
      g.save();
      g.globalAlpha = i % 2 ? 0.07 : 0.035;
      g.fillStyle = c.light;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(BAND, y + BAND * 0.75);
      g.lineTo(BAND, y + BAND * 1.65);
      g.lineTo(0, y + BAND * 0.9);
      g.closePath();
      g.fill();
      g.restore();
    }
    g.fillStyle = c.plum;
    for (let y = 0; y < tile; y += 1.4) {
      g.globalAlpha = 0.5;
      g.fillRect(0, y, BAND, 0.45);
    }
    g.globalAlpha = 0.12;
    g.fillStyle = c.light;
    g.fillRect(0.6, 0, 0.7, tile);
    g.fillRect(BAND - 1.3, 0, 0.7, tile);
  }
  const weaveTex = new THREE.CanvasTexture(weave);
  weaveTex.colorSpace = THREE.SRGBColorSpace;
  weaveTex.wrapT = THREE.RepeatWrapping;
  weaveTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const satin = new THREE.MeshPhysicalMaterial({
    map: weaveTex,
    roughness: 0.38,
    metalness: 0,
    sheen: 1,
    sheenRoughness: 0.3,
    sheenColor: col(c.plum).lerp(col(c.metal), 0.25),
    side: THREE.DoubleSide,
  });
  const SAMPLES = 90;
  const strapPos = new Float32Array(SAMPLES * 2 * 3);
  const strapUv = new Float32Array(SAMPLES * 2 * 2);
  const strapIdx: number[] = [];
  for (let i = 0; i < SAMPLES - 1; i++) {
    const a0 = i * 2;
    strapIdx.push(a0, a0 + 1, a0 + 2, a0 + 1, a0 + 3, a0 + 2);
  }
  const strapGeo = new THREE.BufferGeometry();
  strapGeo.setAttribute(
    "position",
    new THREE.BufferAttribute(strapPos, 3).setUsage(THREE.DynamicDrawUsage),
  );
  strapGeo.setAttribute(
    "uv",
    new THREE.BufferAttribute(strapUv, 2).setUsage(THREE.DynamicDrawUsage),
  );
  strapGeo.setIndex(strapIdx);
  const strap = new THREE.Mesh(strapGeo, satin);
  strap.frustumCulled = false;
  scene.add(strap);

  /* ---------- The hardware: cap, fold, D-ring, swivel, lobster clasp ---------- */

  const steel = new THREE.MeshPhysicalMaterial({
    color: col(c.metal),
    metalness: 1,
    roughness: 0.16,
  });
  const capMat = new THREE.MeshPhysicalMaterial({
    color: col(c.plum),
    metalness: 0.4,
    roughness: 0.5,
    clearcoat: 0.6,
    clearcoatRoughness: 0.3,
  });
  const plainSatin = new THREE.MeshPhysicalMaterial({
    color: col(c.plum),
    roughness: 0.38,
    sheen: 1,
    sheenRoughness: 0.3,
    sheenColor: col(c.plum).lerp(col(c.metal), 0.25),
  });
  const hw = new THREE.Group();
  scene.add(hw);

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

  const barY = -36;
  const foldW = BAND - 8;
  const fold = new THREE.Mesh(new THREE.BoxGeometry(foldW, -barY - capH, 3.2), plainSatin);
  fold.position.y = (barY - capH) / 2;
  hw.add(fold);
  const wrap = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, foldW, 20, 1, true), plainSatin);
  wrap.rotation.z = Math.PI / 2;
  wrap.position.y = barY;
  hw.add(wrap);

  const R = foldW / 2 + 3,
    depthD = 12,
    tube = 1.7;
  const dPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * Math.PI;
    dPts.push(new THREE.Vector3(R * Math.cos(t), barY - depthD * Math.sin(t), 0));
  }
  hw.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dPts), 48, tube, 12, false),
      steel,
    ),
  );
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(tube, tube, R * 2, 12), steel);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = barY;
  hw.add(bar);
  const dBottom = barY - depthD;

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

  // The lobster clasp, turned so its loop passes through the card's slot.
  const claw = new THREE.Group();
  claw.rotation.y = 1.05;
  hw.add(claw);
  const y0 = dBottom - 16.5;
  const loopR = 2.5;
  const outer = -(CLASP + SLOT_H / 2 - 0.4); // the loop rests on the slot's lower edge
  const L = y0 - outer;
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
  ].map(([x, f]) => new THREE.Vector3(x, y0 + f * L, 0));
  claw.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(loopPts, true, "centripetal"),
        120,
        loopR,
        14,
        true,
      ),
      steel,
    ),
  );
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
  const rivet = new THREE.Mesh(new THREE.SphereGeometry(1.7, 16, 12), steel);
  rivet.position.set(0, y0 - 0.16 * L, 2.9);
  claw.add(rivet);
  const gate = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.2, y0 - 0.3 * L, 0),
    new THREE.Vector3(-6.2, y0 - 0.5 * L, 0),
    new THREE.Vector3(-4.6, y0 - 0.72 * L, 0),
  ]);
  claw.add(new THREE.Mesh(new THREE.TubeGeometry(gate, 24, 1.2, 10, false), steel));
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(5, 3.2, 2.6), steel);
  trigger.position.set(10, y0 - 0.26 * L, 0);
  trigger.rotation.z = -0.5;
  claw.add(trigger);

  /* ---------- Physics ---------- */

  const N = 10; // rope points; the first is pinned, the last is the strap's end
  const H2 = h - SLOT; // slot to foot
  const DIAG = Math.hypot(w / 2, H2 / 2);
  let Ws = 1,
    Hs = 1;
  let anchor = { x: 0, y: 0 };
  // Arrival: the strap's top starts high and comes down to its place, so the
  // card drops in from above the screen and the strap catches it.
  let homeY = 0,
    lift = 0,
    dropping = !still,
    dropAt = 0;
  const DROP_MS = 760;
  let seg = 20,
    ropeLen = 180;
  let rope: Pt[] = [];
  let A: Pt, B: Pt, Lp: Pt, Rp: Pt; // slot, foot, left and right edge middles
  const pt = (x: number, y: number, z = 0): Pt => ({ x, y, z, px: x, py: y, pz: z });

  const layout = () => {
    const sr = section.getBoundingClientRect(),
      tr = stage.getBoundingClientRect();
    Ws = sr.width;
    Hs = sr.height;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(Ws, Hs, false);
    camera.aspect = Ws / Hs;
    // One world unit is one CSS pixel on the plane z = 0.
    camera.position.set(0, 0, Hs / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.updateProjectionMatrix();
    // Hung from just above the stage's top, over its middle.
    homeY = Hs / 2 - (tr.top - sr.top) + 24;
    // Where the card rests: the stage's bottom padding above its foot when
    // the stage sets one, else a share of the stage's height.
    const hang = parseFloat(getComputedStyle(stage).paddingBottom) || 0;
    ropeLen = Math.max(
      90,
      hang > 0 ? tr.height + 24 - CLASP - H2 - hang : (tr.height - h) * 0.62 - CLASP + 24,
    );
    // High enough that the whole card starts above the section's top edge.
    if (dropping && !dropAt) lift = ropeLen + CLASP + h + 120;
    anchor = { x: tr.left - sr.left + tr.width / 2 - Ws / 2, y: homeY + lift };
    seg = ropeLen / (N - 1);
    rope = Array.from({ length: N }, (_, i) => pt(anchor.x, anchor.y - i * seg));
    const ay = anchor.y - ropeLen - CLASP;
    A = pt(anchor.x, ay);
    B = pt(anchor.x, ay - H2);
    Lp = pt(anchor.x - w / 2, ay - H2 / 2);
    Rp = pt(anchor.x + w / 2, ay - H2 / 2);
    if (!still) {
      // Arrive with a little life: a sway and a quarter turn unwinding.
      B.px -= 6;
      Rp.pz -= 10;
      Lp.pz += 10;
    }
  };

  const body4 = () => [A, B, Lp, Rp];
  const step = (p: Pt, g: number) => {
    const vx = (p.x - p.px) * 0.988,
      vy = (p.y - p.py) * 0.988,
      vz = (p.z - p.pz) * 0.985;
    p.px = p.x;
    p.py = p.y;
    p.pz = p.z;
    p.x += vx;
    p.y += vy - g;
    p.z += vz;
  };
  const link = (p: Pt, q: Pt, len: number, wp: number, wq: number) => {
    const dx = q.x - p.x,
      dy = q.y - p.y,
      dz = q.z - p.z;
    const d = Math.hypot(dx, dy, dz) || 1;
    const k = (d - len) / d / (wp + wq || 1);
    p.x += dx * k * wp;
    p.y += dy * k * wp;
    p.z += dz * k * wp;
    q.x -= dx * k * wq;
    q.y -= dy * k * wq;
    q.z -= dz * k * wq;
  };
  const cap = (p: Pt, m: number) => {
    const vx = p.x - p.px,
      vy = p.y - p.py,
      vz = p.z - p.pz;
    const v = Math.hypot(vx, vy, vz);
    if (v > m) {
      p.px = p.x - (vx / v) * m;
      p.py = p.y - (vy / v) * m;
      p.pz = p.z - (vz / v) * m;
    }
  };

  // The card's own axes from its four points.
  const ax = new THREE.Vector3(),
    ay = new THREE.Vector3(),
    az = new THREE.Vector3();
  const basis = () => {
    ay.set(A.x - B.x, A.y - B.y, A.z - B.z).normalize();
    ax.set(Rp.x - Lp.x, Rp.y - Lp.y, Rp.z - Lp.z);
    ax.addScaledVector(ay, -ax.dot(ay)).normalize();
    az.crossVectors(ax, ay);
  };

  // A grab: where on the card (in its own x, y from the slot), and its weights
  // over the four points so that pulling that spot turns the card too.
  let grab: {
    gx: number;
    gy: number;
    id: number;
    wa: number;
    wb: number;
    wl: number;
    wr: number;
    k: number;
  } | null = null;
  let target = { x: 0, y: 0 };

  const hold = () => {
    if (!grab) return;
    basis();
    const px = A.x + ax.x * grab.gx + ay.x * grab.gy,
      py = A.y + ax.y * grab.gx + ay.y * grab.gy,
      pz = A.z + ax.z * grab.gx + ay.z * grab.gy;
    // Never further from the anchor than the strap and the card allow.
    let tx = target.x,
      ty = target.y;
    const reach = ropeLen + CLASP + Math.hypot(grab.gx, grab.gy);
    const dx = tx - anchor.x,
      dy = ty - anchor.y;
    const d = Math.hypot(dx, dy);
    if (d > reach) {
      tx = anchor.x + (dx / d) * reach;
      ty = anchor.y + (dy / d) * reach;
    }
    const cx = tx - px,
      cy = ty - py,
      cz = -pz * 0.2;
    const pts: [Pt, number][] = [
      [A, grab.wa],
      [B, grab.wb],
      [Lp, grab.wl],
      [Rp, grab.wr],
    ];
    for (const [p, wt] of pts) {
      p.x += cx * wt * grab.k;
      p.y += cy * wt * grab.k;
      p.z += cz * wt * grab.k;
    }
  };

  const simulate = () => {
    const g = 0.55;
    for (let i = 1; i < N; i++) step(rope[i], g);
    for (const p of body4()) step(p, g);
    for (let it = 0; it < 18; it++) {
      const r0 = rope[0];
      r0.x = anchor.x;
      r0.y = anchor.y;
      r0.z = 0;
      for (let i = 0; i < N - 1; i++) link(rope[i], rope[i + 1], seg, i === 0 ? 0 : 1, 1);
      link(rope[N - 1], A, CLASP, 1, grab ? 0.25 : 1);
      // The card: a rigid diamond.
      link(A, B, H2, 1, 1);
      link(Lp, Rp, w, 1, 1);
      link(A, Lp, DIAG, 1, 1);
      link(A, Rp, DIAG, 1, 1);
      link(B, Lp, DIAG, 1, 1);
      link(B, Rp, DIAG, 1, 1);
      hold();
    }
    // The strap's torsion: it turns the card back to face you, slowly.
    basis();
    const facing = az.z; // 1 facing you, -1 showing its back
    const turn = Math.atan2(ax.z, ax.x); // how far it is turned about its axis
    const kT = 0.012 * (facing < 0 ? 1.6 : 1);
    Rp.z -= turn * kT * (w / 2);
    Lp.z += turn * kT * (w / 2);
    // Everything drifts back towards the plane it hangs in.
    for (const p of [...rope, ...body4()]) p.z *= 0.997;
    // A soft ceiling, so a hard throw bounces under the top of the section
    // (not while the card is still dropping in from above it).
    if (!dropping)
      for (const p of body4()) {
        const top = Hs / 2 - 30;
        if (p.y > top) {
          const vy = p.y - p.py;
          p.y = top;
          p.py = top + vy * 0.4;
        }
      }
    for (const p of [...rope, ...body4()]) cap(p, 42);
  };

  /* ---------- Draw ---------- */

  const v3 = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const curvePts = Array.from({ length: N + 1 }, () => new THREE.Vector3());
  const hx = new THREE.Vector3(),
    hy = new THREE.Vector3(),
    hz = new THREE.Vector3();
  const tangent = new THREE.Vector3(),
    across = new THREE.Vector3();

  const draw = () => {
    basis();
    m4.makeBasis(ax, ay, az).setPosition(A.x, A.y, A.z);
    card.matrixAutoUpdate = false;
    card.matrix.copy(m4);
    card.matrixWorldNeedsUpdate = true;

    // Hardware: from the strap's end towards the slot, turned with the card.
    const e = rope[N - 1];
    hy.set(e.x - A.x, e.y - A.y, e.z - A.z).normalize();
    hx.copy(ax).addScaledVector(hy, -ax.dot(hy)).normalize();
    hz.crossVectors(hx, hy);
    hw.matrixAutoUpdate = false;
    hw.matrix.makeBasis(hx, hy, hz).setPosition(e.x, e.y, e.z);
    hw.matrixWorldNeedsUpdate = true;

    // Strap: a ribbon along a smooth curve through the rope, from behind the
    // top of the stage down into the end cap, twisting to meet the clasp.
    curvePts[0].set(anchor.x, anchor.y + 60, -50);
    for (let i = 0; i < N; i++) curvePts[i + 1].set(rope[i].x, rope[i].y, rope[i].z);
    const curve = new THREE.CatmullRomCurve3(curvePts, false, "centripetal");
    const phi = Math.atan2(-hx.z, hx.x); // the clasp's turn about the vertical
    const total = curve.getLength();
    for (let i = 0; i < SAMPLES; i++) {
      const u = i / (SAMPLES - 1);
      curve.getPointAt(u, v3);
      curve.getTangentAt(u, tangent);
      const tw = phi * u * u;
      across.set(Math.cos(tw), 0, -Math.sin(tw));
      across.addScaledVector(tangent, -across.dot(tangent)).normalize();
      const k = i * 6;
      strapPos[k] = v3.x - (across.x * BAND) / 2;
      strapPos[k + 1] = v3.y - (across.y * BAND) / 2;
      strapPos[k + 2] = v3.z - (across.z * BAND) / 2;
      strapPos[k + 3] = v3.x + (across.x * BAND) / 2;
      strapPos[k + 4] = v3.y + (across.y * BAND) / 2;
      strapPos[k + 5] = v3.z + (across.z * BAND) / 2;
      const tv = -(u * total) / tile;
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

  /* ---------- Loop ---------- */

  const STEP = 1000 / 60;
  let raf = 0,
    awake = false,
    calm = 0,
    last = 0,
    acc = 0,
    inView = true;
  const motion = () => {
    let m = 0;
    for (const p of [...body4(), rope[N - 1]])
      m += Math.abs(p.x - p.px) + Math.abs(p.y - p.py) + Math.abs(p.z - p.pz);
    return m;
  };
  const frame = (now: number) => {
    if (dropping) {
      if (!dropAt) dropAt = now + 250;
      const t = Math.min(1, Math.max(0, (now - dropAt) / DROP_MS));
      // Falling: slow to leave, quick to arrive, then the strap takes the weight.
      anchor.y = homeY + lift * (1 - t * t);
      if (t >= 1) {
        dropping = false;
        lift = 0;
        anchor.y = homeY;
      }
    }
    acc += Math.min(100, now - (last || now - STEP));
    last = now;
    for (let n = 0; acc >= STEP && n < 6; n++) {
      simulate();
      acc -= STEP;
    }
    if (acc > STEP) acc = 0;
    draw();
    calm = motion() < 0.06 && !grab && !dropping ? calm + 1 : 0;
    if (calm > 45 || !inView) {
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

  /* ---------- Pointer ---------- */

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const hitCard = (e: PointerEvent) => {
    const r = section.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    card.updateMatrixWorld(true);
    return ray.intersectObjects([front, rear, edge], false)[0];
  };
  const toWorld = (e: PointerEvent) => {
    const r = section.getBoundingClientRect();
    return { x: e.clientX - r.left - Ws / 2, y: Hs / 2 - (e.clientY - r.top) };
  };
  const down = (e: PointerEvent) => {
    if (still || grab || e.button > 0) return;
    const hit = hitCard(e);
    if (!hit) return;
    e.preventDefault();
    basis();
    // Where on the card it was taken, in the card's own axes from the slot.
    const lx = hit.point.x - A.x,
      ly = hit.point.y - A.y,
      lz = hit.point.z - A.z;
    const gx = lx * ax.x + ly * ax.y + lz * ax.z;
    const gy = lx * ay.x + ly * ay.y + lz * ay.z;
    const wa = 1 + gy / H2,
      wb = -gy / H2,
      wr = gx / w,
      wl = -gx / w;
    grab = {
      gx,
      gy,
      id: e.pointerId,
      wa,
      wb,
      wl,
      wr,
      k: 1 / (wa * wa + wb * wb + wl * wl + wr * wr),
    };
    target = toWorld(e);
    section.setPointerCapture(e.pointerId);
    section.dataset.grab = "";
    wake();
  };
  let hoverQueued = false;
  const move = (e: PointerEvent) => {
    if (grab && e.pointerId === grab.id) {
      target = toWorld(e);
      return;
    }
    if (still || e.pointerType !== "mouse" || hoverQueued) return;
    hoverQueued = true;
    requestAnimationFrame(() => {
      hoverQueued = false;
      if (hitCard(e)) section.dataset.over = "";
      else delete section.dataset.over;
    });
  };
  const up = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return;
    grab = null;
    delete section.dataset.grab;
  };
  section.addEventListener("pointerdown", down);
  section.addEventListener("pointermove", move);
  section.addEventListener("pointerup", up);
  section.addEventListener("pointercancel", up);

  layout();
  draw();
  wake();

  const ro = new ResizeObserver(() => {
    layout();
    draw();
    wake();
  });
  ro.observe(section);
  const io = new IntersectionObserver(([en]) => {
    inView = en.isIntersecting;
    if (inView) wake();
  });
  io.observe(section);

  const setTeam = (team: string) => {
    paintFace(team);
    faceTex.needsUpdate = true;
    if (!awake) draw();
  };

  const dispose = () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    section.removeEventListener("pointerdown", down);
    section.removeEventListener("pointermove", move);
    section.removeEventListener("pointerup", up);
    section.removeEventListener("pointercancel", up);
    for (const s of [scene, studio])
      s.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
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

  return { setTeam, dispose };
}

export type Lanyard = Awaited<ReturnType<typeof mountLanyard>>;
