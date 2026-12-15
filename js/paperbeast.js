// Paper monsters: every family of the bestiary as a jointed Paper Mario-style cut-out, inked and cel-shaded like the
// heroes (paperdoll.js). A monster is a tree of flat parts (body, head, jaw, legs, wings, tails, arms, tentacles), each
// hinged at a pivot and moved by its role: legs pounce, jaws snap, wings beat, tails sway, arms raise a club and bring it
// down. The battle drives four beats: rest, wind (rear back, or rise to cast), strike, and the flinch of a hit; down,
// the card falls over. Drawings live in beastart.js; the parts of one monster are packed into one texture.
import * as THREE from '../lib/three.module.min.js';
import { isPaper, easeBack, camYaw, VS, POP_T, toLayer } from './voxel.js?v=1';
import { PPU, INK, TAU } from './paperkit.js?v=1';
import { BUILD, palette } from './beastart.js?v=1';

// how tall a family stands in the world (before its own scale): small critters, the common run, the big brutes
const BIG = new Set(['dragon', 'hydra', 'ogre', 'golem', 'tree', 'beast', 'serpent', 'octopus', 'lord', 'mech', 'gargoyle', 'worm']);
const SMALL = new Set(['slime', 'bat', 'wisp', 'rabbit', 'eye', 'bomb', 'frog', 'plant', 'mushroom', 'insect', 'spider', 'puddle', 'gelstack', 'rootling', 'pudding', 'mimic', 'shellgel', 'wyrmgel', 'crab', 'cactus']);
export const hasBeast = (kind) => !!BUILD[kind];

// ---------------------------------------------------------------- rigs: built once per look, packed into one texture
const rigCache = new Map();
function rigFor(E, id) {
  const c = palette(E, id), key = E.kind + '|' + (id || '') + '|' + JSON.stringify(c);
  let R = rigCache.get(key); if (R) return R;
  const k = BUILD[E.kind](c, E, id || '');
  R = { P: k.P, B: k.B, hover: k.hover || 0, c };
  // the rest pose's bounds, to stand it on the ground and size it
  const M = {}; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const b of R.B) {
    const P = M[b.parent] || [1, 0, 0, 1, 0, 0], r = b.base || 0, q = b.s || 1, cs = Math.cos(r) * q, sn = Math.sin(r) * q;
    const T = [P[0] * cs + P[2] * sn, P[1] * cs + P[3] * sn, -P[0] * sn + P[2] * cs, -P[1] * sn + P[3] * cs, P[0] * b.x + P[2] * b.y + P[4], P[1] * b.x + P[3] * b.y + P[5]];
    M[b.name] = T;
    const p = R.P[b.name]; if (!p || b.noBounds) continue;
    for (const [u, v] of [[p.x0, -p.y0], [p.x0 + p.w, -p.y0], [p.x0, -(p.y0 + p.h)], [p.x0 + p.w, -(p.y0 + p.h)]]) {
      const X = T[0] * u + T[2] * v + T[4], Y = T[1] * u + T[3] * v + T[5];
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
  }
  R.bx = [x0, x1, y0, y1];
  rigCache.set(key, R);
  return R;
}
function texFor(R) {
  if (R.tex) return R.tex;
  const list = Object.entries(R.P).sort((a, b) => b[1].cv.height - a[1].cv.height), W = 1024, gap = 4;
  let x = 0, y = 0, row = 0;
  for (const [, p] of list) { if (x + p.cv.width > W) { x = 0; y += row + gap; row = 0; } p.ax = x; p.ay = y; x += p.cv.width + gap; row = Math.max(row, p.cv.height); }
  const H = y + row, atlas = document.createElement('canvas'); atlas.width = W; atlas.height = H;
  const ag = atlas.getContext('2d'); for (const [, p] of list) ag.drawImage(p.cv, p.ax, p.ay);
  const tex = new THREE.CanvasTexture(atlas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  R.G = {};
  for (const [k, p] of Object.entries(R.P)) {
    const x0 = p.x0, x1 = p.x0 + p.w, ya = -p.y0, yb = -(p.y0 + p.h), u0 = p.ax / W, u1 = (p.ax + p.cv.width) / W, v0 = 1 - p.ay / H, v1 = 1 - (p.ay + p.cv.height) / H;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([x0, yb, 0, x1, yb, 0, x1, ya, 0, x0, ya, 0], 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v1, u1, v1, u1, v0, u0, v0], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]); geo.computeBoundingSphere();
    R.G[k] = geo;
  }
  return (R.tex = tex);
}
// world height of a monster: its family's class, its own scale (gently), a boss stands taller
function worldH(E) {
  const base = BIG.has(E.kind) ? 2.85 : SMALL.has(E.kind) ? 1.85 : 2.3, s = E.scale || 1;
  return base * (s > 1 ? Math.pow(s, 0.75) : 1) * (E.boss ? 1.12 : 1);
}

// ---------------------------------------------------------------- motion: one bone's pivot, turn and stretch
// s: t (time), W (wind-up 0..1), H (strike 0..1), C (casting 0..1), h (flinch 0..1)
function boneXf(b, s) {
  const t = s.t, k = b.k ?? 1, sn = (rate, amp) => Math.sin(t * rate + (b.ph || 0)) * amp;
  let x = b.x, y = b.y, r = b.base || 0, sx = 1, sy = 1;
  const W = s.W, H = s.H, C = s.C, h = s.h;
  switch (b.role) {
    case 'body': {
      r += (W * 0.1 - H * 0.15 + h * 0.14 - C * 0.04) * k;
      x += (H * 1.6 - W * 0.9 - h * 0.8) * k;
      y += sn(b.rate || 2.2, b.amp ?? 0.25) + (b.hop ? Math.abs(Math.sin(t * (b.rate || 4) + (b.ph || 0))) * b.hop * (1 - H) : 0) + C * (b.lift ?? 0.8) - W * (b.crouch ?? 0.6);
      const q = b.squish || 0;
      if (q) { const v = Math.sin(t * 2.6 + (b.ph || 0)) * 0.035 + H * 0.12 - W * 0.2 + C * 0.06 - h * 0.12; sy = 1 + v * q; sx = 1 - v * q * 0.75; }
      break;
    }
    case 'head': r += sn(b.rate || 1.6, b.amp ?? 0.05) + (W * 0.26 - H * 0.3 + h * 0.3 + C * 0.2) * k; break;
    case 'jaw': r -= (0.04 + Math.max(0, Math.sin(t * 2.1 + (b.ph || 0))) * 0.05 + W * 0.5 + H * 0.25 + C * 0.35 + h * 0.25) * k; break;
    case 'legF': r += sn(b.rate || 2, b.amp ?? 0) + (-W * 0.3 + H * 0.7 - h * 0.25) * k; break;
    case 'legB': r += sn(b.rate || 2, b.amp ?? 0) + (W * 0.3 - H * 0.5 + h * 0.15) * k; break;
    case 'wing': r += sn(b.rate || 8, b.amp ?? 0.35) + (W * 0.55 - H * 0.7 + C * 0.5 + h * 0.3) * k; break;
    case 'tail': r += sn(b.rate || 2.2, (b.amp ?? 0.12) * (1 + W)) + (W * 0.3 - H * 0.25) * k; break;
    case 'arm': r += sn(b.rate || 1.4, b.amp ?? 0.05) + (W * 3.0 + H * 1.45 + C * 2.5 - h * 0.3) * k; break;
    case 'arm2': r += sn(b.rate || 1.4, b.amp ?? 0.05) + (W * 0.7 + H * 1.1 + C * 2.2 - h * 0.2) * k; break;
    case 'wpn': r += (-W * 1.5 - H * 2.2 - C * 1.3) * k; break;
    case 'wave': r += sn(b.rate || 3, b.amp ?? 0.15) + (W * 0.3 - H * 0.45 + C * 0.2 + h * 0.15) * k; break;
    case 'lid': r += sn(1.5, 0.05) + (W * 0.85 + H * 0.3 + C * 0.6 + h * 0.25) * k; break;
    case 'float': y += sn(b.rate || 2, b.amp ?? 0.5); r += sn((b.rate || 2) * 0.7, b.tilt ?? 0); break;
    case 'flick': { sy = 1 + sn(b.rate || 9, b.amp ?? 0.08) + H * 0.25 * k + C * 0.2; sx = 1 - (sy - 1) * 0.5; r += sn((b.rate || 9) * 0.6, 0.05); break; }
    case 'spin': r += t * (b.rate || 1); break;
    case 'pulse': { const v = sn(b.rate || 3, b.amp ?? 0.05) + (H * 0.14 + C * 0.1) * k; sx = sy = 1 + v; break; }
    case 'tongue': sx = 0.25 + H * 3.2 * k + W * 0.15; r += sn(3, 0.05); break;
  }
  if (b.s) { sx *= b.s; sy *= b.s; }
  return { x, y, r, sx, sy };
}

// ---------------------------------------------------------------- the monster in the 3D scene
export class PaperBeast {
  constructor(E, opts = {}) {
    this.voxel = true; this.beast = true; this.E = E;
    const R = this.R = rigFor(E, opts.id); texFor(R);
    this.glow = opts.glow ?? 0.16;
    this.mat = new THREE.MeshStandardMaterial({ map: R.tex, emissiveMap: R.tex, emissive: new THREE.Color(this.glow, this.glow, this.glow), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, metalness: 0 });
    this.mesh = new THREE.Group(); this.card = new THREE.Group(); this.mesh.add(this.card);
    this.flip = new THREE.Group(); this.card.add(this.flip); this.flip.scale.x = opts.face || 1;
    this.body = new THREE.Group(); this.flip.add(this.body);
    const [x0, x1, y0, y1] = R.bx, hU = y1 - y0, wU = x1 - x0;
    const k = (opts.height || worldH(E) * (opts.scale || 1)) / Math.max(hU, wU * 0.72);
    this.k = k; this.body.scale.setScalar(k); this.body.position.set(-(x0 + x1) / 2 * k * 0.35, (-y0 + R.hover) * k, 0);
    this.w = wU * k; this.h = (hU + R.hover) * k;
    this.bones = []; const by = {};
    for (const b of R.B) {
      const o = new THREE.Group(); (by[b.parent] || this.body).add(o); by[b.name] = o;
      let m = null; if (b.has) { m = new THREE.Mesh(R.G[b.name], this.mat); m.castShadow = true; o.add(m); }
      this.bones.push({ b, o, m });
    }
    toLayer(this.mesh);
    this.pop = isPaper() && !opts.noPop ? 0 : 1; this.popDelay = 0;
    this.t = Math.random() * 10; this.frame = 0; this.a = 0; this.aT = 0; this.c = 0; this.cT = 0; this.snap = false; this.hurtT = 0; this.ko = 0; this.dead = false; this.faceM = 'n';
    this.pose();
  }
  setFrame(i) { this.frame = i; if (i <= 1) { this.aT = 0; this.cT = 0; this.snap = false; } }
  // the battle's beats: rear back (or rise to cast), then the blow; a flinch when hit; down for good
  attack(kind) { if (kind === 'cast') { this.cT = 1; this.aT = 0; } else { this.aT = -1; this.cT = 0; } this.snap = false; this.frame = 2; }
  strike() { if (this.cT > 0) { this.cT = 0.5; this.aT = 0.5; } else this.aT = 1; this.snap = true; this.frame = 3; }
  hurt() { if (!this.dead) this.hurtT = 0.42; }
  die() { this.dead = true; this.hurtT = 0; this.aT = 0; this.cT = 0; }
  state() {
    const a = this.a;
    return { t: this.t, W: Math.max(0, -a), H: Math.max(0, a), C: this.c, h: this.hurtT > 0 ? Math.min(1, this.hurtT / 0.25) : 0 };
  }
  tick(dt = 0.016) {
    this.t += dt;
    const ka = Math.min(1, dt * (this.snap ? 30 : 11)); this.a += (this.aT - this.a) * ka; this.c += (this.cT - this.c) * Math.min(1, dt * 8);
    if (this.hurtT > 0) this.hurtT = Math.max(0, this.hurtT - dt);
    if (this.dead) this.ko = Math.min(1, this.ko + dt * 2.6);
    this.pose();
    if (this.pop < 1) { if (this.popDelay > 0) this.popDelay -= dt; else this.pop = Math.min(1, this.pop + dt / POP_T); }
    const up = this.pop >= 1 ? 1 : easeBack(this.pop);
    if (isPaper()) this.card.rotation.set(-0.15 - (Math.PI / 2 - 0.15) * (1 - up) - 1.25 * easeIn(this.ko), camYaw(this.mesh), 0, 'YXZ');
    else this.card.rotation.set(-1.25 * easeIn(this.ko), 0, 0);
  }
  pose() {
    const s = this.state(), mode = this.dead ? 'ko' : this.hurtT > 0 ? 'hurt' : 'n', G = this.R.G;
    for (const { b, o, m } of this.bones) {
      const f = boneXf(b, s); o.position.set(f.x, f.y, b.z); o.rotation.z = f.r; o.scale.set(f.sx, f.sy, 1);
      if (m && b.face && mode !== this.faceM) m.geometry = G[mode === 'n' ? b.name : b.name + '~' + mode];
    }
    this.faceM = mode;
  }
  // where its blows and spells come from: the far end of a weapon, else the mouth or the face
  tipWorld(v = new THREE.Vector3()) {
    this.mesh.updateMatrixWorld(true);
    if (this.tipB === undefined) this.tipB = ['wpn', 'jaw', 'head', 'h2', 'h1', 'h0', 'ceph', 'ball', 'core', 'mantle', 'sheet', 'trunk', 'root', 'stem', 'shell', 'torso', 'lid'].map((n) => this.bones.find((x) => x.b.name === n && x.m)).find(Boolean) || null;
    const B = this.tipB; if (!B) { this.mesh.getWorldPosition(v); v.y += this.h * 0.5; return v; }
    const p = this.R.P[B.b.name];
    v.set(B.b.name === 'wpn' ? 0 : p.x0 + p.w * 0.75, B.b.name === 'wpn' ? -(p.y0 + p.h) * 0.92 : -(p.y0 + p.h * 0.55), 0);
    return B.o.localToWorld(v);
  }
  dispose() { this.mat.dispose(); }
}
const easeIn = (x) => x * x;

export function beastModel(E, opts = {}) { return new PaperBeast(E, opts); }

// ---------------------------------------------------------------- a flat picture for the bestiary and the gallery
// pose: 'idle' | 'wind' | 'strike' | 'cast' | 'hurt' | 'ko'. Returns a canvas W x H with the monster fitted in, cut out of the
// page with a thin dark edge and a soft shadow, like the heroes' portraits.
export function renderBeast(E, id, o = {}) {
  const R = rigFor(E, id), W = o.w || 160, Hh = o.h || 140, pose = o.pose || 'idle';
  const s = { t: o.t ?? 0.6, W: pose === 'wind' ? 1 : 0, H: pose === 'strike' ? 1 : 0, C: pose === 'cast' ? 1 : 0, h: pose === 'hurt' ? 1 : 0 };
  const mode = pose === 'hurt' ? 'hurt' : pose === 'ko' ? 'ko' : 'n';
  // compose the bones in 2D (y up), then fit the drawn bounds into the canvas
  const M = {}, Z = {}, items = [];
  for (const b of R.B) {
    const f = boneXf(b, s), P = M[b.parent] || new DOMMatrix();
    const T = P.translate(f.x, f.y).rotate(f.r * 180 / Math.PI).scale(f.sx, f.sy); M[b.name] = T;
    Z[b.name] = (Z[b.parent] || 0) + b.z; // depth: the sum of the layers up the chain, as in the scene
    if (b.has) items.push({ T, zz: Z[b.name], p: R.P[mode === 'n' || !b.face ? b.name : b.name + '~' + mode] });
  }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const { T, p } of items) for (const [u, v] of [[p.x0, -p.y0], [p.x0 + p.w, -p.y0], [p.x0, -(p.y0 + p.h)], [p.x0 + p.w, -(p.y0 + p.h)]]) {
    const q = T.transformPoint(new DOMPoint(u, v)); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
  }
  const pad = 6, S = Math.min((W - pad * 2) / (x1 - x0), (Hh - pad * 2) / (y1 - y0)) * (o.zoom || 1), sx = o.face === -1 ? -1 : 1;
  const base = document.createElement('canvas'); base.width = W; base.height = Hh; const g = base.getContext('2d');
  const cx = (x0 + x1) / 2, O = new DOMMatrix([S * sx, 0, 0, -S, W / 2 - S * sx * cx, Hh - pad - (Hh - pad * 2 - (y1 - y0) * S) / 2 + S * y0]);
  items.sort((a, b) => a.zz - b.zz);
  for (const { T, p } of items) { g.setTransform(O.multiply(T).multiply(new DOMMatrix([1 / PPU, 0, 0, -1 / PPU, p.x0, -p.y0]))); g.drawImage(p.cv, 0, 0); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sil = document.createElement('canvas'); sil.width = W; sil.height = Hh; const sg = sil.getContext('2d');
  sg.drawImage(base, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = INK; sg.fillRect(0, 0, W, Hh);
  const out = document.createElement('canvas'); out.width = W; out.height = Hh; const og = out.getContext('2d');
  og.globalAlpha = 0.22; og.filter = 'brightness(0)'; og.drawImage(sil, 2, 3); og.filter = 'none'; og.globalAlpha = 1;
  for (let i = 0; i < 12; i++) og.drawImage(sil, Math.cos(i / 12 * TAU) * 1.1, Math.sin(i / 12 * TAU) * 1.1);
  og.drawImage(base, 0, 0);
  return out;
}
