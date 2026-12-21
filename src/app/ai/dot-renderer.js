
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";

export function mountPortrait(page) {
  const BUST_URL = "/ai-portrait/portrait.glb";
  const abort = new AbortController();
  let frameId;
  let release = () => {};
  function fallback() {
    if (abort.signal.aborted) return;
    page.dataset.phase = 'ready';
    page.dataset.fallback = 'true';
    stage.textContent = 'AI';
  }
const DOTS = 66000;
const DEBUG = /[?&]debug\b/.test(location.search);

const VERT = `
  attribute vec3 aNormal;
  attribute float aPart;
  attribute float aRand;
  attribute vec2 aShade;
  uniform float uTime, uAssemble, uSize, uGlint, uShine;
  uniform vec2 uHead;
  uniform vec3 uLight, uRingCenter;
  uniform float uRingRadius;
  varying float vBright, vGlint, vAlpha, vShine, vPart, vLens;

  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1., 0., 0., 0., c, s, 0., -s, c); }
  float hash(float n) { return fract(sin(n) * 43758.5453); }

  void main() {
    vec3 home = position;
    vec3 n = aNormal;

    // The head turns on the neck; the shoulders follow a little.
    float head = smoothstep(-1.3, -.6, home.y);
    mat3 turn = rotY(uHead.x * (.25 + .75 * head)) * rotX(uHead.y * head);
    vec3 pivot = vec3(0., -1., 0.);
    home = turn * (home - pivot) + pivot;
    n = turn * n;

    // Breathing: every dot drifts a hair along its normal on its own clock.
    home += n * sin(uTime * 1.4 + aRand * 60.) * .006;

    // The entrance: dots leave the loader ring in a sweep and arc forward into place.
    float r2 = hash(aRand * 91.7);
    float t = clamp((uAssemble - aRand * .45) / .55, 0., 1.);
    float e = t < .5 ? 4. * t * t * t : 1. - pow(-2. * t + 2., 3.) / 2.;
    float ang = aRand * 6.2831853;
    vec3 start = uRingCenter + vec3(cos(ang), sin(ang), 0.) * uRingRadius * (1. + (r2 - .5) * .06);
    vec3 p = mix(start, home, e);
    float arc = sin(e * 3.1415926);
    p += vec3(sin(aRand * 40. + uTime * .3), cos(aRand * 31.), .9 + r2 * 1.4) * arc * .45;

    vec4 world = modelMatrix * vec4(p, 1.);
    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    // Light: a soft key from the top left, the cursor's light up close, and a rim.
    vec3 wn = normalize(mat3(modelMatrix) * n);
    vec3 toLight = uLight - world.xyz;
    float lit = max(dot(wn, normalize(toLight)), 0.) / (1. + dot(toLight, toLight) * .32);
    float key = max(dot(wn, normalize(vec3(-.5, .6, .7))), 0.);
    float facing = (viewMatrix * vec4(wn, 0.)).z;
    float rim = pow(1. - abs(facing), 3.);
    // Mostly an even tone, like a scan: the shape comes from the outline, the light only adds to it.
    float b = .3 + key * .22 + lit * 1.5 + rim * .14;
    b *= mix(.55, 1., smoothstep(-.3, .25, facing));
    // Depth: ridges catch the light, creases fall into shadow, loose strands lift out of the dark.
    float ridge = aShade.x, thin = aShade.y;
    b *= 1. + ridge * (ridge > 0. ? .7 : .5);
    b += thin * (.26 + key * .3);
    float leaves = step(1.5, aPart) * step(aPart, 2.5);
    float visor = step(2.5, aPart), lens = step(3.5, aPart);
    b *= 1. - leaves * .1;
    b *= 1. - visor * .22; // the frame sits in the same soft tone as the rest of her
    b *= 1. - lens * .3;  // the lens is a faint tint; the frame carries the shape
    b *= .7 + r2 * .5;
    // A glint runs across the visor and the leaves every few seconds.
    vGlint = (leaves + visor) * smoothstep(.09, 0., abs(position.x - uGlint));
    vLens = lens;
    b += vGlint * 1.2;
    // The shine: once everyone has landed, one band of light sweeps down the bust from the top left.
    float band = home.y - home.x * .5 - uShine;
    float shine = exp(-band * band * 4.);
    b += shine * 1.3;
    vBright = b;
    vShine = shine;
    vPart = leaves;
    vAlpha = mix(.75, 1., e);

    float size = uSize * (.45 + r2 * r2 * 1.3) * (1. + shine * .6);
    gl_PointSize = size / -mv.z;
  }
`;
const FRAG = `
  uniform vec3 uInk, uBlue, uCream;
  uniform float uDebug;
  varying float vBright, vGlint, vAlpha, vShine, vPart, vLens;
  void main() {
    vec2 c = gl_PointCoord - .5;
    float r = length(c);
    if (r > .5) discard;
    float a = exp(-r * r * 16.) * vAlpha;
    vec3 ink = mix(uInk, uCream, clamp(vShine, 0., 1.) * .6);
    ink = mix(ink, uBlue, vLens * .6);
    ink = mix(ink, vec3(1., .2, .2), vPart * uDebug);
    gl_FragColor = vec4(mix(ink, uBlue, clamp(vGlint, 0., 1.) * .7) * vBright * a, 1.);
  }
`;
const DUST_VERT = `
  attribute float aRand;
  uniform float uTime, uSize, uOn;
  varying float vB;
  void main() {
    vec3 p = position;
    p.y = mod(p.y + uTime * (.03 + aRand * .05) + 6., 12.) - 6.;
    p.x += sin(uTime * .2 + aRand * 40.) * .15;
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (.5 + aRand) / -mv.z;
    vB = (.1 + aRand * .18) * uOn;
  }
`;
const DUST_FRAG = `
  uniform vec3 uInk;
  varying float vB;
  void main() {
    float r = length(gl_PointCoord - .5);
    if (r > .5) discard;
    gl_FragColor = vec4(uInk * vB * exp(-r * r * 16.), 1.);
  }
`;
const LIGHT_VERT = `
  uniform float uSize, uOn;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uOn / -mv.z;
  }
`;
const LIGHT_FRAG = `
  void main() {
    float r = length(gl_PointCoord - .5) * 2.;
    float core = smoothstep(.14, .08, r);
    float glow = exp(-r * 4.) * .45 + exp(-r * 12.) * .7;
    gl_FragColor = vec4(vec3(core + glow), 1.);
  }
`;


const stage = page.querySelector("#stage");
const ring = page.querySelector("#ring");
const countEl = page.querySelector("#count");
const loaderEl = page.querySelector("#loader");

// The loader ring: 96 dots that switch on with the real download.
const ringDots = [];
for (let i = 0; i < 96; i++) {
  const a = i / 96 * Math.PI * 2 - Math.PI / 2;
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  c.setAttribute("cx", (92 * Math.cos(a)).toFixed(2));
  c.setAttribute("cy", (92 * Math.sin(a)).toFixed(2));
  c.setAttribute("r", "1.6");
  ring.appendChild(c);
  ringDots.push(c);
}
function setProgress(f) {
  const pct = Math.round(100 * f);
  countEl.textContent = String(pct).padStart(3, "0");
  loaderEl.setAttribute("aria-valuenow", pct);
  ringDots.forEach((c, i) => { if (i / 96 < f) c.setAttribute("data-on", ""); else c.removeAttribute("data-on"); });
}

// The model is a clay bust; these place it in the frame (top of the bun near the top edge, the bust cropped by the bottom).
const SCALE = 2.8, LIFT = -0.68;
// The leaf sprig tucked into the bun, in the model's own units.
function isLeaf(x, y, z) {
  return x > 0.13 && y > 0.6 && (x - 0.02) * (x - 0.02) + (z + 0.06) * (z + 0.06) > 0.035;
}

// A single wraparound visor, drawn as its own dots like the original's specs: a dense bright bar along the top,
// a finer edge underneath with a notch over the nose, short arms back into the hair, and a faint tinted lens.
// It is one rigid curve (z falls off with x squared), fitted from a height map of her face so it clears the skin everywhere.
// Returns [x, y, z, nx, ny, nz, part] in model units; part 3 = frame, 4 = lens.
function buildVisor(cp, cn, CAND) {
  const HC = .01, hz = new Map();
  for (let i = 0; i < CAND; i++) {
    if (cn[i * 3 + 2] < .2) continue;
    const x = cp[i * 3], y = cp[i * 3 + 1];
    if (x < -.32 || x > .32 || y < .2 || y > .45) continue;
    const k = Math.round(x / HC) * 1000 + Math.round(y / HC);
    if (!hz.has(k) || cp[i * 3 + 2] > hz.get(k)) hz.set(k, cp[i * 3 + 2]);
  }
  const face = (x, y) => {
    let best = -9;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const k = (Math.round(x / HC) + dx) * 1000 + Math.round(y / HC) + dy;
      if (hz.has(k)) best = Math.max(best, hz.get(k));
    }
    return best;
  };
  const W = .215, CLEAR = .028;
  const top = x => .378 - .022 * (x / W) ** 2;
  const bot = x => .282 + .032 * Math.exp(-((x / .034) ** 2)) + .026 * (x / W) ** 4;
  // Fit the curve: the front sits just ahead of the face's highest point, the wrap as tight as the face allows.
  let front = -9;
  for (let x = -.06; x <= .06; x += .01) for (let y = .3; y <= .36; y += .01) front = Math.max(front, face(x, y));
  front += CLEAR;
  let wrap = 9;
  for (let x = -W; x <= W; x += .01) {
    if (Math.abs(x) < .05) continue;
    let need = -9;
    for (let y = bot(x); y <= top(x); y += .01) need = Math.max(need, face(x, y));
    if (need < -1) continue;
    wrap = Math.min(wrap, (front - need - CLEAR * .7) / (x * x));
  }
  if (!(wrap > 0 && wrap < 9)) wrap = 2.4;
  const lensZ = x => front - wrap * x * x;
  const normalAt = x => { const nx = 2 * wrap * x, l = Math.hypot(nx, 1); return [nx / l, 0, 1 / l]; };
  const out = [];
  const jit = s => (Math.random() - .5) * s;
  const add = (x, y, zoff, pt) => { const [nx, ny, nz] = normalAt(x); out.push([x, y, lensZ(x) + zoff, nx, ny, nz, pt]); };
  for (let i = 0; i < 950; i++) { const x = -W + 2 * W * Math.random(); add(x + jit(.004), top(x) - Math.pow(Math.random(), 1.6) * .016, .004, 3); } // top bar
  for (let i = 0; i < 380; i++) { const x = -W + 2 * W * Math.random(); add(x + jit(.004), bot(x) + jit(.006), .002, 3); }            // lower edge
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) { const t = Math.random(), x = s * (W - .005 * Math.random()); add(x, bot(x) + (top(x) - bot(x)) * t, .002, 3); } // ends
  for (let i = 0; i < 1500; i++) { const x = -W + 2 * W * Math.random(), t = Math.random(); add(x, bot(x) + (top(x) - bot(x)) * t, 0, 4); } // lens
  // Arms: from each end, a short way back along the temple into the hair.
  for (const s of [-1, 1]) for (let i = 0; i < 70; i++) {
    const t = Math.random(), x0 = s * W, z0 = lensZ(x0);
    out.push([x0 + s * .03 * t + jit(.004), top(x0) - .008 + jit(.005), z0 - .15 * t, s, 0, 0, 3]);
  }
  return out;
}

function buildDots(gltf) {
  let mesh = null;
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o => { if (o.isMesh && !mesh) mesh = o; });
  const geo = mesh.geometry.clone();
  geo.applyMatrix4(mesh.matrixWorld);
  if (!geo.attributes.normal) geo.computeVertexNormals();
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geo)).build();
  // Sample far more than needed, then thin by a voxel grid, so the hair's folded strands
  // don't eat all the dots and the face reads as evenly as a scan.
  const CAND = DOTS * 5, VOX = 0.022;
  const cp = new Float32Array(CAND * 3), cn = new Float32Array(CAND * 3), cell = new Int32Array(CAND);
  const p = new THREE.Vector3(), n = new THREE.Vector3();
  const cells = new Map();
  for (let i = 0; i < CAND; i++) {
    sampler.sample(p, n);
    cp[i * 3] = p.x; cp[i * 3 + 1] = p.y; cp[i * 3 + 2] = p.z;
    cn[i * 3] = n.x; cn[i * 3 + 1] = n.y; cn[i * 3 + 2] = n.z;
    const k = (Math.floor(p.x / VOX) + 512) * 1048576 + (Math.floor(p.y / VOX) + 512) * 1024 + (Math.floor(p.z / VOX) + 512);
    let id = cells.get(k);
    if (id === undefined) { id = cells.size; cells.set(k, id); }
    cell[i] = id;
  }
  const per = new Int32Array(cells.size);
  for (let i = 0; i < CAND; i++) per[cell[i]]++;
  const visor = buildVisor(cp, cn, CAND);

  // The leaf sprig keeps every candidate (like the original's hand-drawn specs, it needs more dots than its area gives it).
  const leafIdx = [], rest = [];
  for (let i = 0; i < CAND; i++) (isLeaf(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2]) ? leafIdx : rest).push(i);
  const leafKeep = leafIdx.slice(0, Math.floor(leafIdx.length * .6));
  const need = (DOTS - leafKeep.length - visor.length) * 1.8;
  let cap = 1;
  for (;; cap++) { let s = 0; for (let c = 0; c < per.length; c++) s += Math.min(per[c], cap); if (s >= need) break; }
  const used = new Int32Array(cells.size), pool = [];
  for (const i of rest) if (used[cell[i]] < cap) { used[cell[i]]++; pool.push(i); }
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const keep = leafKeep.concat(pool.slice(0, DOTS - leafKeep.length - visor.length));
  const pos = new Float32Array(DOTS * 3), nor = new Float32Array(DOTS * 3), part = new Float32Array(DOTS), rnd = new Float32Array(DOTS);
  for (let v = 0; v < visor.length; v++) {
    const d = keep.length + v, [x, y, z, nx, ny, nz, pt] = visor[v];
    pos[d * 3] = x * SCALE; pos[d * 3 + 1] = y * SCALE + LIFT; pos[d * 3 + 2] = z * SCALE;
    nor[d * 3] = nx; nor[d * 3 + 1] = ny; nor[d * 3 + 2] = nz;
    part[d] = pt;
    rnd[d] = Math.random();
  }
  for (let d = 0; d < keep.length; d++) {
    const i = keep[d];
    const x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2];
    pos[d * 3] = x * SCALE; pos[d * 3 + 1] = y * SCALE + LIFT; pos[d * 3 + 2] = z * SCALE;
    nor[d * 3] = cn[i * 3]; nor[d * 3 + 1] = cn[i * 3 + 1]; nor[d * 3 + 2] = cn[i * 3 + 2];
    part[d] = isLeaf(x, y, z) ? 2 : 1;
    rnd[d] = Math.random();
  }
  geo.dispose();

  // Depth, read off the bust's own dots: for each dot, where does it sit against its neighbours?
  // Standing proud along its normal = a ridge (bun twists, leaf edges, collar points) and catches light;
  // sunk below them = a crease (under the bun, inside the collar, between locks) and falls into shadow.
  // Few neighbours = a thin loose strand, which gets a little lift so it reads against the dark.
  const R = .03, R2 = R * R, NB = Math.floor(CAND / 2);
  const grid = new Map();
  const gk = (x, y, z) => (Math.floor(x / R) + 512) * 1048576 + (Math.floor(y / R) + 512) * 1024 + (Math.floor(z / R) + 512);
  for (let i = 0; i < NB; i++) {
    const k = gk(cp[i * 3], cp[i * 3 + 1], cp[i * 3 + 2]);
    let a = grid.get(k);
    if (!a) grid.set(k, a = []);
    a.push(i);
  }
  const cav = new Float32Array(DOTS), cnt = new Float32Array(DOTS);
  for (let d = 0; d < DOTS; d++) {
    const i = keep[d], x = cp[i * 3], y = cp[i * 3 + 1], z = cp[i * 3 + 2];
    const gx = Math.floor(x / R), gy = Math.floor(y / R), gz = Math.floor(z / R);
    let sx = 0, sy = 0, sz = 0, c = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) {
      const list = grid.get((gx + a + 512) * 1048576 + (gy + b + 512) * 1024 + (gz + e + 512));
      if (!list) continue;
      for (const j of list) {
        const dx = cp[j * 3] - x, dy = cp[j * 3 + 1] - y, dz = cp[j * 3 + 2] - z;
        if (dx * dx + dy * dy + dz * dz < R2) { sx += dx; sy += dy; sz += dz; c++; }
      }
    }
    cnt[d] = c;
    // The neighbours' centre, seen along this dot's normal: below it means the dot stands proud.
    cav[d] = c > 2 ? -(sx * cn[i * 3] + sy * cn[i * 3 + 1] + sz * cn[i * 3 + 2]) / c / R : 0;
  }
  const sortedAbs = Float32Array.from(cav, Math.abs).sort(), sortedCnt = cnt.slice().sort();
  const cavScale = sortedAbs[Math.floor(DOTS * .9)] || 1, medCnt = sortedCnt[DOTS >> 1] || 1;
  const shade = new Float32Array(DOTS * 2);
  for (let d = 0; d < DOTS; d++) {
    shade[d * 2] = Math.max(-1, Math.min(1, cav[d] / cavScale));
    shade[d * 2 + 1] = Math.max(0, Math.min(1, 1 - cnt[d] / (medCnt * .55)));
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("aShade", new THREE.BufferAttribute(shade, 2));
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aNormal", new THREE.BufferAttribute(nor, 3));
  g.setAttribute("aPart", new THREE.BufferAttribute(part, 1));
  g.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  let lx0 = 9, lx1 = -9;
  for (let i = 0; i < DOTS; i++) if (part[i] > 1.5) { lx0 = Math.min(lx0, pos[i * 3]); lx1 = Math.max(lx1, pos[i * 3]); }
  return { g, leafX: lx1 > lx0 ? [lx0, lx1] : [0, 1] };
}

function start(geometry, leafX, reduced, onReady) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
  const dpr = Math.min(devicePixelRatio, 2);
  renderer.setPixelRatio(dpr);
  stage.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, .1, 100);
  const target = new THREE.Vector3(0, -.15, 0);
  const css = getComputedStyle(page);
  const col = (v, f) => new THREE.Color(css.getPropertyValue(v).trim() || f);
  renderer.setClearColor(col("--color-night", "#0f110d"));

  const U = {
    uTime: { value: 0 }, uAssemble: { value: reduced ? 1 : 0 }, uSize: { value: 26 * dpr },
    uGlint: { value: -9 }, uShine: { value: 99 }, uHead: { value: new THREE.Vector2() },
    uLight: { value: new THREE.Vector3(-1.4, 1.2, 1.6) }, uRingCenter: { value: new THREE.Vector3() }, uRingRadius: { value: 1 },
    uInk: { value: col("--color-dots", "#c9d4b8") }, uBlue: { value: col("--color-tech", "#7fa8a3") },
    uCream: { value: col("--color-paper", "#f0e5c8") }, uDebug: { value: DEBUG ? 1 : 0 }
  };
  const bust = new THREE.Points(geometry, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  bust.frustumCulled = false;
  scene.add(bust);

  const LU = { uSize: { value: 240 * dpr }, uOn: { value: 0 } };
  const lg = new THREE.BufferGeometry();
  lg.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const light = new THREE.Points(lg, new THREE.ShaderMaterial({ vertexShader: LIGHT_VERT, fragmentShader: LIGHT_FRAG, uniforms: LU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  light.frustumCulled = false;
  scene.add(light);

  const dp = new Float32Array(2700), dr = new Float32Array(900);
  for (let i = 0; i < 900; i++) { dp.set([(Math.random() - .5) * 18, (Math.random() - .5) * 12, -6 + 8 * Math.random()], i * 3); dr[i] = Math.random(); }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  dg.setAttribute("aRand", new THREE.BufferAttribute(dr, 1));
  const DU = { uTime: U.uTime, uSize: { value: 22 * dpr }, uOn: { value: reduced ? 1 : 0 }, uInk: U.uInk };
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ vertexShader: DUST_VERT, fragmentShader: DUST_FRAG, uniforms: DU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  dust.frustumCulled = false;
  scene.add(dust);

  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tn = Math.tan(THREE.MathUtils.degToRad(15));
    const dist = Math.max(2.35 / tn, 1.7 / (tn * camera.aspect));
    camera.position.set(0, target.y, dist);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    const px = 2 * dist * tn / h;
    U.uRingCenter.value.set(0, target.y, 0);
    U.uRingRadius.value = 92 * px;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  release = () => {
    observer.disconnect();
    scene.traverse(object => {
      object.geometry?.dispose();
      object.material?.dispose();
    });
    renderer.dispose();
    renderer.domElement.remove();
  };

  const pointer = new THREE.Vector2(), head = new THREE.Vector2();
  let lastMove = -1, touch = false;
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -2.6);
  const want = new THREE.Vector3(-1.4, 1.2, 1.5);
  const onMove = ev => {
    const r = stage.getBoundingClientRect();
    pointer.set((ev.clientX - r.left) / r.width * 2 - 1, -(2 * ((ev.clientY - r.top) / r.height)) + 1);
    touch = ev.pointerType === "touch";
    lastMove = performance.now();
  };
  page.addEventListener("pointermove", onMove, { signal: abort.signal });
  page.addEventListener("pointerdown", onMove, { signal: abort.signal });
  page.addEventListener("pointerleave", () => { lastMove = -1; }, { signal: abort.signal });

  const t0 = performance.now();
  let prev = t0, readied = false, nextGlint = t0 + 4600;
  const tmp = new THREE.Vector2();
  const frame = now => {
    frameId = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - prev) / 1000);
    prev = now;
    const t = (now - t0) / 1000;
    U.uTime.value = reduced ? 0 : t;
    if (!reduced) U.uAssemble.value = Math.min(1, t / 2.6);
    const assembled = U.uAssemble.value;
    if (!readied && assembled > .55) { readied = true; onReady(); }
    const ease = k => 1 - Math.exp(-dt * k);
    if (lastMove < 0 || (touch && now - lastMove > 1500)) {
      want.set(1.9 * Math.sin(.45 * t), .5 + .8 * Math.cos(.33 * t), 2.6);
      head.lerp(tmp.set(.35 * Math.sin(.45 * t), .12 * Math.cos(.33 * t)), ease(1.5));
    } else {
      ray.setFromCamera(pointer, camera);
      ray.ray.intersectPlane(plane, want);
      head.lerp(tmp.set(.5 * pointer.x, .18 * pointer.y), ease(3));
    }
    if (reduced) head.set(0, 0);
    U.uLight.value.lerp(want, ease(reduced ? 60 : 5));
    light.position.copy(U.uLight.value);
    U.uHead.value.set(head.x, -head.y);
    LU.uOn.value += (Math.min(1, 1.6 * assembled) - LU.uOn.value) * ease(4);
    DU.uOn.value += (1 - DU.uOn.value) * ease(.8);
    if (!reduced) {
      const s = (t - 2.34) / 2.2;
      U.uShine.value = s < 0 || s > 1 ? 99 : 2.8 - (1 - (1 - s) ** 2) * 7.4;
    }
    if (!reduced && now > nextGlint) {
      const g = (now - nextGlint) / 900;
      U.uGlint.value = (leafX[0] - .15) + (leafX[1] - leafX[0] + .3) * g;
      if (g > 1) { nextGlint = now + 4200; U.uGlint.value = -9; }
    }
    renderer.render(scene, camera);
  };
  frameId = requestAnimationFrame(frame);
}

(async () => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  try {
    const res = await fetch(BUST_URL, { signal: abort.signal });
    if (!res.ok || !res.body) throw new Error(String(res.status));
    const total = Number(res.headers.get("content-length")) || 0;
    const reader = res.body.getReader();
    const chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      got += value.length;
      setProgress(total ? got / total : Math.min(.95, got / 1.5e6));
    }
    const buf = new Uint8Array(got);
    let o = 0;
    for (const c of chunks) { buf.set(c, o); o += c.length; }
    const gltf = await new GLTFLoader().parseAsync(buf.buffer, "");
    const { g, leafX } = buildDots(gltf);
    setProgress(1);
    await new Promise(r => setTimeout(r, reduced ? 0 : 380));
    if (abort.signal.aborted) { g.dispose(); return; }
    start(g, leafX, reduced, () => { page.dataset.phase = "ready"; });
  } catch {
    if (!abort.signal.aborted) fallback();
  }
})();
  return () => {
    abort.abort();
    cancelAnimationFrame(frameId);
    release();
    ring.replaceChildren();
  };
}
