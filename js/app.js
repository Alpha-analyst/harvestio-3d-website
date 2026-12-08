import * as THREE from '../vendor/three.module.js';

/* ---------- helpers ---------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const easeIO = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isSmall = () => innerWidth < 760;

let seed = 7;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const range = (a, b) => a + (b - a) * rnd();

function hash(x, y, z) {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
    const h = hash(xi + dx, yi + dy, zi + dz);
    r += h * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  }
  return r;
}

/* ---------- page state: smoothed scroll, sections, colours ---------- */
const root = document.documentElement;
const scenes = [...document.querySelectorAll('[data-scene]')];
const bgSections = [...document.querySelectorAll('[data-bg]')];
const lands = [...document.querySelectorAll('#land .land')];
// load the landscapes after the first one is on screen
addEventListener('load', () => {
  const order = bgSections.map(s => s.dataset.land);
  lands.sort((x, y) => order.indexOf(x.dataset.key) - order.indexOf(y.dataset.key))
    .forEach((L, i) => { const im = L.querySelector('img'); if (im.dataset.src) setTimeout(() => { im.src = im.dataset.src; }, 150 * i); });
});
let sy = scrollY;

const hexToRgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
bgSections.forEach(s => s._rgb = hexToRgb(s.dataset.bg));

function sectionProgress(el, vh) {
  const r = el.getBoundingClientRect();
  const dy = sy - scrollY;               // smoothed offset
  const top = r.top - dy;
  if (r.height > vh + 10 && !isSmall()) return clamp(-top / (r.height - vh));
  return clamp((vh - top) / (vh + r.height));
}

function updatePage() {
  const vh = innerHeight;
  // section progress -> CSS vars
  for (const el of scenes) {
    const p = reduced ? 1 : sectionProgress(el, vh);
    el._p = sectionProgress(el, vh);
    el.style.setProperty('--p', p.toFixed(4));
    el.style.setProperty('--in', ease(p / .22).toFixed(4));
    el.style.setProperty('--out', clamp((p - .82) / .18).toFixed(4));
    if (el.classList.contains('chapter')) {
      const steps = el.querySelectorAll('.journey li');
      const on = Math.floor(clamp((p - .18) / .6) * steps.length + (reduced ? steps.length : 0));
      steps.forEach((s, i) => s.classList.toggle('on', i < Math.max(1, on)));
    }
    if (el.id === 'export') {
      const idx = Math.min(3, Math.floor(clamp(p) * 4));
      el.querySelectorAll('.ex-step').forEach((s, i) => s.classList.toggle('on', i === idx));
    }
    if (el.id === 'intro') {
      const words = el._words || (el._words = [...el.querySelectorAll('.hl')]);
      const n = Math.round(clamp((p - .1) / .65) * words.length);
      words.forEach((w, i) => w.classList.toggle('lit', reduced || i < n));
    }
  }
  // background blend
  let tot = 0, c = [0, 0, 0];
  const a = vh * .3, b = vh * .7;
  for (const s of bgSections) {
    const r = s.getBoundingClientRect();
    const w = Math.max(0, Math.min(b, r.bottom) - Math.max(a, r.top));
    if (w > 0) { tot += w; c[0] += s._rgb[0] * w; c[1] += s._rgb[1] * w; c[2] += s._rgb[2] * w; }
  }
  if (tot) {
    const rgb = c.map(v => Math.round(v / tot)).join(',');
    root.style.setProperty('--tint', `rgba(${rgb},.58)`);
    root.style.setProperty('--hdr', scrollY > 40 ? `rgba(${rgb},.55)` : 'transparent');
    root.style.setProperty('--hb', scrollY > 40 ? '14px' : '0px');
  }
  // farmland crossfade: each section shows its own landscape
  const lw = {};
  let lt = 0;
  for (const s of bgSections) {
    const k = s.dataset.land; if (!k) continue;
    const r = s.getBoundingClientRect();
    const w = Math.max(0, Math.min(b, r.bottom) - Math.max(a, r.top));
    if (w > 0) { lw[k] = (lw[k] || 0) + w; lt += w; s._landOn = true; }
  }
  for (const L of lands) {
    const w = lt ? (lw[L.dataset.key] || 0) / lt : 0;
    L.style.opacity = w.toFixed(3);
    if (w > 0) {
      const sec = bgSections.find(s => s.dataset.land === L.dataset.key && s._p !== undefined) || null;
      const p = sec ? sec._p : .5;
      L.style.setProperty('--z', (1.14 - p * .1).toFixed(4));
      L.style.setProperty('--ty', ((p - .5) * -2.5).toFixed(2) + '%');
    }
  }
  // header ink
  const cur = bgSections.find(s => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; });
  if (cur) root.dataset.ink = cur.dataset.ink || 'light';
}

/* ---------- 3D ---------- */
const canvas = document.getElementById('gl');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) { canvas.remove(); }

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, .1, 200);
camera.position.set(0, 0, 24);

if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  scene.add(new THREE.HemisphereLight(0xfff1d6, 0x3a2614, 1.4));
  const key = new THREE.DirectionalLight(0xffe2b0, 2.6); key.position.set(6, 9, 10); scene.add(key);
  const rim = new THREE.DirectionalLight(0xffb36b, 1.4); rim.position.set(-10, -3, -6); scene.add(rim);
  const fill = new THREE.DirectionalLight(0xc8e0ff, .5); fill.position.set(-4, 2, 12); scene.add(fill);
}

function paint(geo, fn) {
  const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { fn(c, pos.getX(i), pos.getY(i), pos.getZ(i)); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}
function merge(list) {
  const geos = list.map(g => g.index ? g.toNonIndexed() : g);
  let n = 0; geos.forEach(g => n += g.attributes.position.count);
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let o = 0;
  for (const g of geos) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.color) col.set(g.attributes.color.array, o * 3);
    o += g.attributes.position.count;
  }
  const m = new THREE.BufferGeometry();
  m.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  m.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  m.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return m;
}
function displace(geo, fn) {
  const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}

/* Each crop is modelled in code from primitives + noise. */
const builders = {
  pepper() {
    const g = displace(new THREE.IcosahedronGeometry(.42, 5), v => {
      const n = noise(v.x * 9, v.y * 9, v.z * 9) * .7 + noise(v.x * 22, v.y * 22, v.z * 22) * .3;
      v.multiplyScalar(1 + (n - .5) * .22);
    });
    return paint(g, (c, x, y, z) => c.setRGB(.13, .085, .06).lerp(new THREE.Color(.24, .15, .09), noise(x * 14, y * 14, z * 14)));
  },
  cardamom() {
    const g = displace(new THREE.SphereGeometry(.5, 48, 32), v => {
      const a = Math.atan2(v.z, v.x);
      const ridge = 1 + .09 * Math.cos(3 * a) + .025 * Math.cos(9 * a);
      const tip = 1 - Math.pow(Math.abs(v.y) / .5, 6) * .35;
      v.x *= .72 * ridge * tip; v.z *= .72 * ridge * tip; v.y *= 1.75;
      if (v.y > .82) { v.x *= .7; v.z *= .7; }
    });
    return paint(g, (c, x, y, z) => c.setRGB(.42, .5, .2).lerp(new THREE.Color(.62, .66, .33), noise(x * 6, y * 3, z * 6)));
  },
  clove() {
    const stem = new THREE.CylinderGeometry(.075, .045, 1.05, 10); stem.translate(0, -.42, 0);
    const head = new THREE.SphereGeometry(.17, 18, 14); head.translate(0, .24, 0);
    const parts = [stem, head];
    for (let k = 0; k < 4; k++) {
      const s = new THREE.ConeGeometry(.07, .26, 6); s.translate(0, .13, 0);
      s.rotateZ(.85); s.rotateY(k * Math.PI / 2); s.translate(0, .12, 0); parts.push(s);
    }
    const g = merge(parts);
    return paint(g, (c, x, y, z) => c.setRGB(.26, .12, .07).lerp(new THREE.Color(.4, .2, .1), clamp(y + .5)));
  },
  nutmeg() {
    const g = displace(new THREE.SphereGeometry(.5, 40, 28), v => {
      v.y *= 1.18;
      const n = noise(v.x * 7, v.y * 7, v.z * 7);
      v.multiplyScalar(1 + (n - .5) * .08 + Math.sin(v.y * 26 + n * 6) * .012);
    });
    return paint(g, (c, x, y, z) => c.setRGB(.36, .22, .13).lerp(new THREE.Color(.55, .38, .24), noise(x * 10, y * 4, z * 10)));
  },
  turmeric() {
    const pts = [], parts = [];
    for (let i = 0; i < 5; i++) pts.push(new THREE.Vector3(i * .42 - .84, Math.sin(i * 1.3) * .14, Math.cos(i * 1.7) * .1));
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = displace(new THREE.TubeGeometry(curve, 48, .19, 14, false), v => {
      const ring = Math.sin(v.x * 24) * .012;
      v.y += ring; v.z += ring * .5;
    });
    parts.push(tube);
    const e1 = new THREE.SphereGeometry(.19, 14, 10); e1.translate(pts[0].x, pts[0].y, pts[0].z); parts.push(e1);
    const e2 = new THREE.SphereGeometry(.19, 14, 10); e2.translate(pts[4].x, pts[4].y, pts[4].z); parts.push(e2);
    const br = new THREE.CapsuleGeometry(.13, .42, 6, 12); br.rotateZ(.9); br.translate(.1, .34, 0); parts.push(br);
    const g = merge(parts);
    return paint(g, (c, x, y, z) => c.setRGB(.66, .38, .12).lerp(new THREE.Color(.84, .55, .2), noise(x * 8, y * 8, z * 8)));
  },
  chilli() {
    const prof = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; prof.push(new THREE.Vector2(Math.max(.006, .2 * Math.pow(1 - t, .65) * (1 - Math.pow(1 - t, 12) * .4)), t * 2.2)); }
    const body = displace(new THREE.LatheGeometry(prof, 22), v => {
      const t = v.y / 2.2, ang = t * t * 1.1;
      const x = v.x, y = v.y - 1.1;
      v.x = x * Math.cos(ang) - y * Math.sin(ang) + Math.sin(t * 3) * .05;
      v.y = x * Math.sin(ang) + y * Math.cos(ang);
      v.multiplyScalar(1 + (noise(v.x * 6, v.y * 6, v.z * 6) - .5) * .06);
    });
    paint(body, (c, x, y, z) => c.setRGB(.55, .05, .03).lerp(new THREE.Color(.72, .09, .05), noise(x * 5, y * 5, z * 5)));
    const cap = new THREE.CylinderGeometry(.21, .17, .1, 18); cap.translate(0, -1.12, 0);
    const stem = new THREE.CylinderGeometry(.035, .045, .42, 8); stem.rotateZ(.4); stem.translate(-.08, -1.32, 0);
    paint(cap, c => c.setRGB(.25, .33, .12)); paint(stem, c => c.setRGB(.3, .38, .15));
    const g = merge([body, cap, stem]); g.scale(.8, .8, .8);
    return g;
  },
  coffee() {
    const g = displace(new THREE.SphereGeometry(.5, 48, 32), v => {
      v.x *= 1; v.y *= .72; v.z *= .52;
      if (v.z > 0) v.z *= .55;
      const groove = Math.exp(-Math.pow(v.x / .05, 2)) * (v.z > 0 ? .11 : 0) * (1 - Math.abs(v.y) / .4);
      v.z -= groove;
    });
    g.rotateX(-.3);
    return paint(g, (c, x, y, z) => c.setRGB(.24, .12, .06).lerp(new THREE.Color(.38, .2, .1), noise(x * 8, y * 8, z * 8)));
  },
  cashew() {
    const R = .55, arc = Math.PI * 1.12;
    const g = displace(new THREE.TorusGeometry(R, .23, 20, 48, arc), v => {
      const phi = Math.atan2(v.y, v.x) < 0 ? Math.atan2(v.y, v.x) + Math.PI * 2 : Math.atan2(v.y, v.x);
      const t = clamp(phi / arc);
      const cx = R * Math.cos(phi), cy = R * Math.sin(phi);
      const f = .72 + .42 * Math.sin(Math.PI * t);
      v.set(cx + (v.x - cx) * f, cy + (v.y - cy) * f, v.z * f * .95);
    });
    g.rotateZ(-arc / 2 + Math.PI / 2); g.translate(0, -.2, 0);
    return paint(g, (c, x, y, z) => c.setRGB(.86, .74, .52).lerp(new THREE.Color(.95, .86, .66), noise(x * 6, y * 6, z * 6)));
  },
};

const typeMat = {
  pepper: { roughness: .85 }, cardamom: { roughness: .7 }, clove: { roughness: .8 }, nutmeg: { roughness: .75 },
  turmeric: { roughness: .8 }, chilli: { roughness: .32 }, coffee: { roughness: .5 }, cashew: { roughness: .62 },
};
const typeScale = { pepper: .62, cardamom: .62, clove: .7, nutmeg: .78, turmeric: .72, chilli: .62, coffee: .72, cashew: .78 };

const COUNT = isSmall() ? 12 : 34;
let introT = reduced ? 1 : 0;
const crops = {};
const dummy = new THREE.Object3D();

if (renderer) {
  for (const [name, build] of Object.entries(builders)) {
    const geo = build();
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, ...typeMat[name] });
    const mesh = new THREE.InstancedMesh(geo, mat, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    const inst = [];
    for (let i = 0; i < COUNT; i++) {
      // scatter: biased away from the centre so the headline stays clear
      let x = range(-1, 1), y = range(-1, 1);
      if (Math.abs(x) < .45 && Math.abs(y) < .45) { x = Math.sign(x || 1) * range(.5, 1); }
      // keep the headline and buttons (lower left) clear
      if (x < .25 && y < -.15) { x = range(.35, 1); }
      inst.push({
        sx: x, sy: y, sz: range(-7, 5),
        a: (i / COUNT) * Math.PI * 2 + range(-.12, .12), rj: range(.82, 1.18), hj: range(-1, 1), dj: range(-.6, .6),
        sp: range(.08, .16) * (rnd() > .5 ? 1 : -1),
        ax: new THREE.Vector3(range(-1, 1), range(-1, 1), range(-1, 1)).normalize(), rs: range(.2, .7), r0: range(0, 6.28),
        s: range(.75, 1.25), ph: range(0, 6.28), cz: range(-.5, .5), cy: range(-.5, .5),
        lp: null,
      });
    }
    scene.add(mesh);
    crops[name] = { mesh, inst, vis: 0, ring: 0, load: 0 };
  }
}


/* ---------- 3D logo: the Harvestio leaf ---------- */
// outline traced from the logo (1000x1000 artboard, tip at 250, base at 730), normalised to height 2
const leafShape = new THREE.Shape();
{
  const P = (x, y) => [(x - 500) / 240, -(y - 490) / 240];
  leafShape.moveTo(...P(500, 250));
  leafShape.bezierCurveTo(...P(580, 330), ...P(660, 440), ...P(660, 550));
  leafShape.bezierCurveTo(...P(660, 650), ...P(590, 730), ...P(500, 730));
  leafShape.bezierCurveTo(...P(410, 730), ...P(340, 650), ...P(340, 550));
  leafShape.bezierCurveTo(...P(340, 440), ...P(420, 330), ...P(500, 250));
}
const leafPoly = leafShape.getPoints(64);
function inLeaf(x, y) {
  let ins = false;
  for (let i = 0, k = leafPoly.length - 1; i < leafPoly.length; k = i++) {
    const a = leafPoly[i], b = leafPoly[k];
    if (((a.y > y) !== (b.y > y)) && (x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x)) ins = !ins;
  }
  return ins;
}
function leafPoint() {
  for (let t = 0; t < 200; t++) {
    const x = range(-.7, .7), y = range(-1.05, 1.05);
    if (inLeaf(x, y) && Math.abs(x) > .04) return [x, y];
  }
  return [0, 0];
}

const logo = new THREE.Group();
let logoMat;
if (renderer) {
  const geo = new THREE.ExtrudeGeometry(leafShape, { depth: .16, bevelEnabled: true, bevelThickness: .07, bevelSize: .06, bevelSegments: 6, curveSegments: 48 });
  geo.translate(0, 0, -.08);
  logoMat = new THREE.MeshPhysicalMaterial({ color: 0xF8F5EE, roughness: .32, metalness: 0, clearcoat: .7, clearcoatRoughness: .25, sheen: .4, sheenColor: new THREE.Color(0xffffff), transparent: true });
  const body = new THREE.Mesh(geo, logoMat);
  logo.add(body);
  // the midrib: an emerald inlay on both faces
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x0F5C45, roughness: .45, metalness: .1, transparent: true });
  const ribGeo = new THREE.BoxGeometry(.058, 1.62, .03);
  for (const z of [.155, -.155]) { const r = new THREE.Mesh(ribGeo, ribMat); r.position.set(0, -(505 - 490) / 240, z); logo.add(r); }
  logo.userData.ribMat = ribMat;
  // a tangerine glow ring that pulses once as the leaf forms
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, .012, 8, 120), new THREE.MeshBasicMaterial({ color: 0xF28C28, transparent: true, opacity: 0 }));
  logo.add(ring); logo.userData.ring = ring;
  logo.visible = false;
  scene.add(logo);
}
const markEl = document.querySelector('.site-head .mark');

/* shipping container, built from boxes, with a painted side label */
const container = new THREE.Group();
if (renderer) {
  const green = new THREE.MeshStandardMaterial({ color: 0x0F5C45, roughness: .5, metalness: .25 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0a3f30, roughness: .6, metalness: .3 });
  const L = 6, H = 2.6, D = 2.5;
  const body = new THREE.Mesh(new THREE.BoxGeometry(L, H, D), green); container.add(body);
  const ribGeo = new THREE.BoxGeometry(.07, H * .92, .05);
  const ribs = new THREE.InstancedMesh(ribGeo, dark, 2 * 34);
  let k = 0;
  for (const side of [-1, 1]) for (let i = 0; i < 34; i++) {
    dummy.position.set(-L / 2 + .2 + i * (L - .4) / 33, 0, side * (D / 2 + .02)); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
    dummy.updateMatrix(); ribs.setMatrixAt(k++, dummy.matrix);
  }
  container.add(ribs);
  const railGeo = new THREE.BoxGeometry(L + .1, .14, D + .1);
  const top = new THREE.Mesh(railGeo, dark); top.position.y = H / 2; container.add(top);
  const bot = new THREE.Mesh(railGeo, dark); bot.position.y = -H / 2; container.add(bot);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(.16, H + .1, .16), dark);
    post.position.set(sx * L / 2, 0, sz * D / 2); container.add(post);
  }
  // label
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256;
  const cx = cv.getContext('2d');
  cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillRect(0, 0, 1024, 256);
  cx.fillStyle = '#ffffff'; cx.font = '400 150px Qasira, "Yatra One", "Bricolage Grotesque", sans-serif'; cx.textBaseline = 'middle';
  cx.fillText('Harvestio', 30, 120);
  cx.font = '500 34px "JetBrains Mono", monospace'; cx.fillStyle = '#F28C28'; cx.fillText('COIMBATORE · INDIA', 36, 215);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const label = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  label.position.set(-.1, .2, D / 2 + .06); container.add(label);
  container.userData.label = { cv, cx, tex };
  container.scale.setScalar(0); container.visible = false;
  scene.add(container);
  document.fonts?.ready.then(() => {
    cx.clearRect(0, 0, 1024, 256);
    cx.fillStyle = '#ffffff'; cx.font = '400 150px Qasira, "Yatra One", "Bricolage Grotesque", sans-serif'; cx.fillText('Harvestio', 30, 120);
    cx.font = '500 34px "JetBrains Mono", monospace'; cx.fillStyle = '#F28C28'; cx.fillText('COIMBATORE · INDIA', 36, 215);
    tex.needsUpdate = true;
  });
}

/* screen <-> world at z=0 */
const viewH = () => 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
function rectToWorld(r) {
  const vh = viewH(), vw = vh * camera.aspect;
  return {
    x: ((r.left + r.width / 2) / innerWidth - .5) * vw,
    y: -((r.top + r.height / 2) / innerHeight - .5) * vh,
    w: r.width / innerWidth * vw, h: r.height / innerHeight * vh,
  };
}

function resize() {
  if (!renderer) return;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
addEventListener('pointermove', e => { pointer.tx = e.clientX / innerWidth - .5; pointer.ty = e.clientY / innerHeight - .5; });

/* what the 3D layer should be doing, from which scene is on screen */
function sceneState() {
  const vh = innerHeight;
  const st = { mode: 'none', types: [], p: 0, anchor: null, heroP: 0 };
  for (const el of scenes) {
    const r = el.getBoundingClientRect();
    if (r.top > vh * .55 || r.bottom < vh * .45) continue;
    const kind = el.dataset.scene;
    if (kind === 'hero') { st.mode = 'hero'; st.heroP = el._p || 0; }
    else if (kind === 'intro') { st.mode = 'intro'; st.p = el._p || 0; }
    else if (kind === 'chapter') {
      st.mode = 'chapter'; st.types = el.dataset.type.split(' '); st.p = el._p || 0;
      const ph = el.querySelector('.ch-photo'); if (ph) st.anchor = ph.getBoundingClientRect();
    } else if (kind === 'export') { st.mode = 'export'; st.p = el._p || 0; const a = el.querySelector('.ex-stage'); if (a) st.anchor = a.getBoundingClientRect(); }
    break;
  }
  return st;
}

let t0 = performance.now(), last = t0, running = true;
document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { last = performance.now(); requestAnimationFrame(frame); } });

function frame(now) {
  if (!running) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const time = reduced ? 0 : (now - t0) / 1000;
  const k = reduced ? 1 : 1 - Math.pow(.0009, dt);         // frame-rate independent smoothing
  sy = reduced ? scrollY : lerp(sy, scrollY, 1 - Math.pow(.0004, dt));
  updatePage();

  if (renderer) {
    pointer.x = lerp(pointer.x, pointer.tx, k * .6); pointer.y = lerp(pointer.y, pointer.ty, k * .6);
    const pf = 1 - clamp(sy / (innerHeight * 1.1)) * (sy < innerHeight * 1.3 ? 1 : 0);
    camera.position.x = pointer.x * 1.2 * pf; camera.position.y = -pointer.y * .8 * pf; camera.lookAt(0, 0, 0);

    const st = sceneState();
    const vh = viewH(), vw = vh * camera.aspect;
    const anchor = st.anchor ? rectToWorld(st.anchor) : null;

    // logo: forms from the crops on load, then flies into the header as you scroll
    if (!reduced) introT = Math.min(1, introT + dt / 3.2);
    const fly = easeIO(clamp(sy / (innerHeight * (isSmall() ? .7 : 1.1))));
    const home = isSmall() ? { x: 0, y: vh * .16, s: vh * .12 } : { x: vw * .24, y: vh * .13, s: vh * .19 };
    let tgt = home;
    if (markEl) {
      const mr = markEl.getBoundingClientRect();
      const m = rectToWorld(mr);
      tgt = { x: m.x, y: m.y, s: m.h * .5 * .9 };
    }
    const form = easeIO(clamp((introT - .34) / .3));       // solid leaf appears
    const burst = ease(clamp((introT - .48) / .5));        // crops leave the leaf
    logo.visible = !!renderer && fly < .995 && form > .001;
    if (logo.visible) {
      const s = lerp(home.s, tgt.s, fly) * (.55 + .45 * form);
      logo.position.set(lerp(home.x, tgt.x, fly), lerp(home.y, tgt.y, fly) + Math.sin(time * 1.1) * .08 * (1 - fly), lerp(0, 0, fly));
      logo.scale.setScalar(s);
      const idle = (Math.sin(time * .6) * .45 + pointer.x * .6) * (1 - fly);
      logo.rotation.set((Math.sin(time * .5) * .08 - pointer.y * .25) * (1 - fly), idle + (1 - form) * Math.PI * 1.5 + fly * Math.PI * 2, 0);
      logoMat.opacity = form; logo.userData.ribMat.opacity = form;
      const ring = logo.userData.ring;
      const rp = clamp((introT - .55) / .4);
      ring.material.opacity = Math.sin(rp * Math.PI) * .9 * (1 - fly);
      ring.scale.setScalar(.8 + rp * .9);
    }
    root.style.setProperty('--mark', clamp((fly - .9) / .08).toFixed(3));

    for (const [name, c] of Object.entries(crops)) {
      let vis = 0, ring = 0, load = 0;
      if (st.mode === 'hero') vis = 1 - clamp((st.heroP - .55) / .45) * .6;
      if (st.mode === 'hero' && introT < .2) c.vis = 1;
      else if (st.mode === 'intro') vis = .0;
      else if (st.mode === 'chapter' && st.types.includes(name)) {
        const p = st.p;
        vis = clamp(p / .12) * (1 - clamp((p - .92) / .08));
        ring = vis;
      } else if (st.mode === 'export') {
        vis = 1 - clamp((st.p - .62) / .1); load = easeIO(clamp((st.p - .08) / .5));
      }
      c.vis = lerp(c.vis, vis, k * .9); c.ring = lerp(c.ring, ring, k * .8); c.load = lerp(c.load, load, k);
      c.mesh.visible = c.vis > .003;
      if (!c.mesh.visible) continue;

      const types = st.types.length || 1, slot = st.types.indexOf(name);
      c.inst.forEach((o, i) => {
        // scattered home position, drifting slowly
        const hx = o.sx * vw * .52 + Math.sin(time * .3 + o.ph) * .25;
        const hy = o.sy * vh * .52 + Math.cos(time * .25 + o.ph) * .25 + (st.mode === 'hero' ? st.heroP * vh * .35 * (o.sy + .3) : 0);
        const hz = o.sz;
        let x = hx, y = hy, z = hz;
        if (st.mode === 'hero' && burst < 1) {
          if (!o.lp) o.lp = leafPoint();
          const lx = home.x + o.lp[0] * home.s * 1.15, ly = home.y + o.lp[1] * home.s * 1.15, lz = range(-.3, .3) * 0 + Math.sin(o.ph) * .4;
          const gather = easeIO(clamp(introT / .3 - o.ph * .015));   // fly in from the edges to form the leaf
          const fx = lerp(hx * 1.6, lx, gather), fy = lerp(hy * 1.6, ly, gather), fz = lerp(hz + 6, lz, gather);
          x = lerp(fx, hx, burst); y = lerp(fy, hy, burst); z = lerp(fz, hz, burst);
        }
        if (st.mode === 'export' && anchor) { x = anchor.x + (o.sx * .5 + .22) * anchor.w; y = anchor.y + o.sy * anchor.h * .75 + 1.2; }
        if (c.ring > .002 && anchor) {
          const rx = anchor.w * .62 * o.rj + .9, ry = anchor.h * .55 * o.rj + .6;
          const ang = o.a + time * o.sp + st.p * Math.PI * (slot === 1 ? -1.2 : 1.2) + (slot > 0 ? Math.PI / COUNT : 0);
          const tilt = .32;
          const rxp = anchor.x + Math.cos(ang) * rx;
          const ryp = anchor.y + Math.sin(ang) * ry * .9 + o.hj * .35;
          const rzp = Math.sin(ang) * 3.2 * tilt + o.dj + (Math.cos(ang) > 0 ? 1.2 : -.6);
          const e = easeIO(c.ring);
          x = lerp(hx, rxp, e); y = lerp(hy, ryp, e); z = lerp(hz, rzp, e);
        }
        if (c.load > .002 && anchor) {
          const e = c.load;
          const tx = anchor.x - anchor.w * .32 + o.cz * .9, ty = anchor.y + o.cy * 1.1, tz = .4;
          const arcY = Math.sin(e * Math.PI) * 2.5;
          x = lerp(x, tx, e); y = lerp(y, ty, e) + arcY * (1 - e) * .6; z = lerp(z, tz, e);
        }
        const sc = typeScale[name] * o.s * easeIO(c.vis) * (1 - c.load * .55) * (isSmall() ? .8 : 1) * (st.mode === 'hero' ? lerp(.34, 1, burst) : 1);
        dummy.position.set(x, y, z);
        dummy.quaternion.setFromAxisAngle(o.ax, o.r0 + time * o.rs);
        dummy.scale.setScalar(Math.max(sc, 0.0001));
        dummy.updateMatrix();
        c.mesh.setMatrixAt(i, dummy.matrix);
      });
      c.mesh.instanceMatrix.needsUpdate = true;
    }

    // container
    let cs = 0;
    if (st.mode === 'export' && anchor) {
      const p = st.p;
      cs = clamp(p / .1);
      const away = easeIO(clamp((p - .66) / .3));
      const fit = Math.min(anchor.w / 6.4, anchor.h / 3.2);
      container.position.set(anchor.x + away * vw * .7, anchor.y - .2 + Math.sin(time * 1.4) * .04 * (1 - away), -away * 4);
      container.rotation.set(.18 + pointer.y * .1, -.55 + pointer.x * .3 + away * .25, 0);
      container.userData.fit = fit;
    }
    container.userData.cs = lerp(container.userData.cs || 0, cs, k);
    container.visible = container.userData.cs > .003;
    container.scale.setScalar(easeIO(container.userData.cs) * (container.userData.fit || 1));

    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* hero entrance */
requestAnimationFrame(() => root.classList.add('ready'));

/* mobile menu */
const mb = document.querySelector('.menu-btn');
mb?.addEventListener('click', () => {
  const open = root.classList.toggle('menu-open');
  mb.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('.nav-links a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu-open'); mb?.setAttribute('aria-expanded', 'false'); }));

/* form confirmation after a real Netlify submit */
if (location.search.includes('sent=1')) {
  const n = document.getElementById('form-note');
  if (n) { n.textContent = 'Thank you, your enquiry has been sent. We reply the same working day.'; n.classList.add('ok'); }
}
document.getElementById('yr').textContent = new Date().getFullYear();
